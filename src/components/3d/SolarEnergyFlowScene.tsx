import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  checkWebGLSupport,
  createArchitecturalTextures,
  detectSoftwareGl,
  disposeObject3D,
  scheduleAfterDraw,
  setupStudioRenderer,
} from './webglUtils';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface SolarEnergyFlowSceneProps {
  activeStage: number;
  scrollProgress: number; // 0..1 continuous forward & reverse
  onSelectStage: (stageIndex: number) => void;
}

const CAMERA_POS_WAYPOINTS = [
  new THREE.Vector3(10.4, 8.2, 11.2), // 0: Sunlight
  new THREE.Vector3(6.8, 6.4, 8.0),   // 1: Solar Panels
  new THREE.Vector3(7.8, 4.6, 7.6),   // 2: DC Flow
  new THREE.Vector3(7.0, 2.9, 6.0),   // 3: Inverter
  new THREE.Vector3(5.6, 3.9, 9.6),   // 4: Building Load
  new THREE.Vector3(9.8, 4.4, 9.0),   // 5: Storage & Grid
];

const CAMERA_LOOK_WAYPOINTS = [
  new THREE.Vector3(0.0, 2.8, 0.0),
  new THREE.Vector3(-0.8, 3.1, 0.0),
  new THREE.Vector3(1.6, 2.3, 0.2),
  new THREE.Vector3(2.6, 1.5, 0.5),
  new THREE.Vector3(-0.6, 1.6, 0.5),
  new THREE.Vector3(3.4, 1.4, -0.3),
];

const posCurve = new THREE.CatmullRomCurve3(CAMERA_POS_WAYPOINTS, false, 'catmullrom', 0.35);
const lookCurve = new THREE.CatmullRomCurve3(CAMERA_LOOK_WAYPOINTS, false, 'catmullrom', 0.35);

const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _currLook = new THREE.Vector3(0, 2.5, 0);
const _ndc = new THREE.Vector2();

function createFlowSkyDome(): THREE.Mesh {
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color('#0A1420') },
      midColor: { value: new THREE.Color('#14263A') },
      horizonColor: { value: new THREE.Color('#2B4660') },
      sunColor: { value: new THREE.Color('#F3C969') },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 sunColor;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.3, h));
        col = mix(col, topColor, smoothstep(0.3, 0.85, h));
        float sun = max(0.0, dot(dir, normalize(vec3(-0.55, 0.62, -0.24))));
        col = mix(col, sunColor, pow(sun, 14.0) * 0.55);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(42, 32, 20), skyMat);
}

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
  grad.addColorStop(0, 'rgba(255, 244, 214, 1)');
  grad.addColorStop(0.22, 'rgba(243, 201, 105, 0.65)');
  grad.addColorStop(0.55, 'rgba(240, 100, 59, 0.16)');
  grad.addColorStop(1, 'rgba(240, 100, 59, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function SolarEnergyFlowScene({
  activeStage,
  scrollProgress,
  onSelectStage,
}: SolarEnergyFlowSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);
  const reducedMotion = useReducedMotion();

  const stageRef = useRef(activeStage);
  const progressRef = useRef(scrollProgress);
  const onSelectRef = useRef(onSelectStage);
  const nudgeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stageRef.current = activeStage;
    nudgeRef.current?.();
  }, [activeStage]);

  useEffect(() => {
    progressRef.current = scrollProgress;
    nudgeRef.current?.();
  }, [scrollProgress]);

  useEffect(() => {
    onSelectRef.current = onSelectStage;
  }, [onSelectStage]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (reducedMotion || !checkWebGLSupport()) {
      setFallbackMode(true);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    let disposed = false;
    let isVisible = true;
    let frameId = 0;
    let timerId = 0;
    let renderer: THREE.WebGLRenderer;
    let envMap: THREE.Texture;

    try {
      const setup = setupStudioRenderer(container, isSoftwareGl, { exposure: 1.06 });
      renderer = setup.renderer;
      envMap = setup.envMap;
    } catch {
      setFallbackMode(true);
      return;
    }

    const textures = createArchitecturalTextures(renderer);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0D1B2A');
    scene.fog = new THREE.Fog('#0D1B2A', 18, 44);
    scene.environment = envMap;
    scene.add(createFlowSkyDome());

    const camera = new THREE.PerspectiveCamera(
      35,
      (container.clientWidth || 800) / (container.clientHeight || 520),
      0.1,
      80,
    );
    camera.position.copy(CAMERA_POS_WAYPOINTS[0]);
    camera.lookAt(_currLook);

    const hemi = new THREE.HemisphereLight('#9cb6d1', '#0d1b2a', 0.78);
    scene.add(hemi);

    const sunDir = new THREE.DirectionalLight('#fff0d4', 2.3);
    sunDir.position.set(-7, 11, 5);
    if (!isSoftwareGl) {
      sunDir.castShadow = true;
      sunDir.shadow.mapSize.set(1024, 1024);
      sunDir.shadow.camera.left = -9;
      sunDir.shadow.camera.right = 9;
      sunDir.shadow.camera.top = 9;
      sunDir.shadow.camera.bottom = -9;
      sunDir.shadow.bias = -0.0005;
    }
    scene.add(sunDir);

    const rimLight = new THREE.DirectionalLight('#6284a8', 0.75);
    rimLight.position.set(10, 6, -8);
    scene.add(rimLight);

    // Architectural Exhibition Plinth (Midnight Blue)
    const basePlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(7.4, 7.8, 0.36, 48),
      new THREE.MeshStandardMaterial({ color: '#14263A', roughness: 0.7, metalness: 0.25 }),
    );
    basePlinth.position.set(0.8, -0.18, 0);
    basePlinth.receiveShadow = true;
    scene.add(basePlinth);

    const ringEdge = new THREE.Mesh(
      new THREE.RingGeometry(7.35, 7.45, 64),
      new THREE.MeshBasicMaterial({ color: '#F0643B', side: THREE.DoubleSide, transparent: true, opacity: 0.35 }),
    );
    ringEdge.rotation.x = -Math.PI / 2;
    ringEdge.position.set(0.8, 0.01, 0);
    scene.add(ringEdge);

    // Architectural Building Shell (Porcelain)
    const buildingMat = new THREE.MeshStandardMaterial({
      color: '#F5F3ED',
      map: textures.concreteMap,
      bumpMap: textures.concreteBump,
      bumpScale: 0.02,
      roughness: 0.82,
      metalness: 0.04,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: '#1b2d42',
      roughness: 0.35,
      metalness: 0.8,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#0b1724',
      roughness: 0.07,
      metalness: 0.76,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.3,
    });
    const bronzeDetailMat = new THREE.MeshStandardMaterial({
      color: '#6a5540',
      roughness: 0.34,
      metalness: 0.82,
    });

    const buildingGroup = new THREE.Group();
    buildingGroup.position.set(-0.9, 0, 0.2);
    scene.add(buildingGroup);

    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.7, 3.8), buildingMat);
    mainBody.position.set(0, 1.35, 0);
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    buildingGroup.add(mainBody);

    // Low side wing gives the massing an architectural, non-generic silhouette
    const sideWing = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.05, 2.9), buildingMat);
    sideWing.position.set(3.3, 1.02, -0.35);
    sideWing.castShadow = true;
    sideWing.receiveShadow = true;
    buildingGroup.add(sideWing);
    const wingGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.35, 2.3), glassMat);
    wingGlass.position.set(4.26, 1.1, -0.35);
    buildingGroup.add(wingGlass);

    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 4.2), darkMetalMat);
    roofSlab.position.set(0, 2.82, 0);
    roofSlab.rotation.z = -0.12;
    roofSlab.castShadow = true;
    buildingGroup.add(roofSlab);

    const wingRoof = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.18, 3.05), darkMetalMat);
    wingRoof.position.set(3.3, 2.12, -0.35);
    wingRoof.castShadow = true;
    buildingGroup.add(wingRoof);

    // Roof fascia and shadow reveal
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(5.64, 0.09, 4.24), bronzeDetailMat);
    fascia.position.set(0, 2.68, 0);
    fascia.rotation.z = -0.12;
    buildingGroup.add(fascia);

    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.85, 0.1), glassMat);
    frontGlass.position.set(0, 1.15, 1.92);
    buildingGroup.add(frontGlass);

    // Expressed glazing mullions and spandrel
    for (let m = 0; m < 8; m++) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.85, 0.06), darkMetalMat);
      mullion.position.set(-1.95 + m * 0.56, 1.15, 1.98);
      buildingGroup.add(mullion);
    }
    const spandrel = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.09, 0.08), darkMetalMat);
    spandrel.position.set(0, 2.04, 1.98);
    buildingGroup.add(spandrel);

    // Stage 4: Building Load Interior Illumination (Voltage Yellow)
    const interiorGlowMat = new THREE.MeshStandardMaterial({
      color: '#F3C969',
      emissive: '#F3C969',
      emissiveIntensity: 0.15,
      roughness: 0.4,
    });
    const interiorGlow = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.5, 2.6), interiorGlowMat);
    interiorGlow.position.set(0, 1.1, 0.3);
    buildingGroup.add(interiorGlow);

    // Entrance canopy, door and address band
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.9), darkMetalMat);
    canopy.position.set(1.5, 1.95, 2.28);
    canopy.castShadow = true;
    buildingGroup.add(canopy);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.55, 0.06), glassMat);
    door.position.set(1.5, 0.8, 1.96);
    buildingGroup.add(door);
    const addressBand = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.09, 0.04), bronzeDetailMat);
    addressBand.position.set(1.5, 1.75, 1.99);
    buildingGroup.add(addressBand);

    // Stage 0: Solar Irradiance Source & Directional Beams
    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 24),
      new THREE.MeshBasicMaterial({ color: '#FFF3D3' }),
    );
    sunOrb.position.set(-4.2, 6.2, -1.8);
    scene.add(sunOrb);

    const glowTexture = createGlowTexture();
    const sunGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    sunGlow.position.copy(sunOrb.position);
    sunGlow.scale.set(3.4, 3.4, 1);
    scene.add(sunGlow);

    const beamMat = new THREE.MeshBasicMaterial({
      color: '#F3C969',
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const beamsGroup = new THREE.Group();
    const beamOrigin = new THREE.Vector3(-4.2, 5.9, -1.5);
    const beamTarget = new THREE.Vector3(-1.2, 3.15, 0.0);
    const beamDir = new THREE.Vector3().subVectors(beamTarget, beamOrigin);
    const beamLength = beamDir.length();
    const softCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 1.45, beamLength, 18, 1, true),
      beamMat,
    );
    softCone.position.copy(beamOrigin).addScaledVector(beamDir, 0.5);
    softCone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), beamDir.clone().normalize());
    beamsGroup.add(softCone);
    for (let i = 0; i < 3; i++) {
      const thinRay = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.05, beamLength * 0.96, 8, 1, true),
        beamMat,
      );
      thinRay.position.copy(beamOrigin).addScaledVector(beamDir, 0.48);
      thinRay.position.x += (i - 1) * 0.36;
      thinRay.position.z += (i % 2) * 0.22;
      thinRay.quaternion.copy(softCone.quaternion);
      beamsGroup.add(thinRay);
    }
    scene.add(beamsGroup);

    // Stage 1: Rooftop Solar Panels
    const panelGroup = new THREE.Group();
    panelGroup.position.set(-0.9, 3.05, 0.2);
    panelGroup.rotation.z = -0.12;
    scene.add(panelGroup);

    const panelCellMat = new THREE.MeshStandardMaterial({
      color: '#0e1722',
      map: textures.solarCellMap,
      bumpMap: textures.solarCellBump,
      bumpScale: 0.025,
      roughness: 0.16,
      metalness: 0.55,
      emissive: '#F3C969',
      emissiveIntensity: 0.0,
    });

    const panelMeshes: THREE.Mesh[] = [];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.06, 1.55), panelCellMat);
        p.position.set((c - 1.5) * 1.15, 0.12, (r - 0.5) * 1.65);
        p.castShadow = true;
        panelGroup.add(p);
        panelMeshes.push(p);

        // Panel frame edge
        const panelFrame = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.035, 1.6),
          darkMetalMat,
        );
        panelFrame.position.copy(p.position);
        panelFrame.position.y -= 0.04;
        panelGroup.add(panelFrame);
      }
    }

    // Mounting rails beneath the array
    for (let r = 0; r < 2; r++) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.05, 0.08), darkMetalMat);
      rail.position.set(0, 0.04, (r - 0.5) * 1.65);
      panelGroup.add(rail);
    }

    // Stage 3: Hybrid Inverter Unit
    const inverterMat = new THREE.MeshStandardMaterial({
      color: '#F5F3ED',
      roughness: 0.28,
      metalness: 0.3,
    });
    const inverterUnit = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.2, 0.35), inverterMat);
    inverterUnit.position.set(2.5, 1.45, 0.5);
    inverterUnit.castShadow = true;
    scene.add(inverterUnit);

    const inverterCoreMat = new THREE.MeshStandardMaterial({
      color: '#F0643B',
      emissive: '#F0643B',
      emissiveIntensity: 0.25,
      roughness: 0.2,
    });
    const inverterCore = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 0.05), inverterCoreMat);
    inverterCore.position.set(2.5, 1.75, 0.7);
    scene.add(inverterCore);

    // Cooling fins and status screen
    for (let i = 0; i < 9; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.025, 0.04), darkMetalMat);
      fin.position.set(2.5, 1.12 + i * 0.045, 0.7);
      scene.add(fin);
    }
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.16, 0.02),
      new THREE.MeshStandardMaterial({ color: '#0d1b2a', roughness: 0.25, metalness: 0.4 }),
    );
    screen.position.set(2.5, 1.42, 0.705);
    scene.add(screen);
    const wallMount = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.5), darkMetalMat);
    wallMount.position.set(2.5, 2.08, 0.5);
    scene.add(wallMount);

    // Stage 5: LFP Battery Storage + Grid Export Pylon
    const batteryUnit = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.65, 0.55),
      new THREE.MeshStandardMaterial({ color: '#1b2d42', roughness: 0.35, metalness: 0.6 }),
    );
    batteryUnit.position.set(3.8, 0.85, 0.2);
    batteryUnit.castShadow = true;
    scene.add(batteryUnit);

    // Stacked module seams
    for (let i = 1; i < 4; i++) {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.025, 0.02), darkMetalMat);
      seam.position.set(3.8, 0.85 - 0.62 + i * 0.31, 0.48);
      scene.add(seam);
    }

    const batteryGaugeMat = new THREE.MeshStandardMaterial({
      color: '#F3C969',
      emissive: '#F3C969',
      emissiveIntensity: 0.2,
    });
    const batteryGauge = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.09, 0.04), batteryGaugeMat);
    batteryGauge.position.set(3.8, 1.5, 0.49);
    scene.add(batteryGauge);

    // Grid pylon with crossarms and transformer, reads as real infrastructure
    const pylonGroup = new THREE.Group();
    pylonGroup.position.set(5.4, 0, -1.3);
    scene.add(pylonGroup);

    const pylonPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.12, 3.0, 8),
      darkMetalMat,
    );
    pylonPost.position.set(0, 1.5, 0);
    pylonPost.castShadow = true;
    pylonGroup.add(pylonPost);
    for (let i = 0; i < 2; i++) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.05), darkMetalMat);
      arm.position.set(0, 2.5 + i * 0.34, 0);
      pylonGroup.add(arm);
      for (const side of [-1, 1]) {
        const insulator = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.035, 0.16, 6),
          new THREE.MeshStandardMaterial({ color: '#8a949c', roughness: 0.5, metalness: 0.2 }),
        );
        insulator.position.set(side * 0.62, (2.5 + i * 0.34) + 0.1, 0);
        pylonGroup.add(insulator);
      }
    }
    const transformer = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.62, 0.55),
      new THREE.MeshStandardMaterial({ color: '#3b4a55', roughness: 0.6, metalness: 0.35 }),
    );
    transformer.position.set(-0.75, 0.31, 0.2);
    transformer.castShadow = true;
    pylonGroup.add(transformer);
    for (let i = 0; i < 6; i++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.02, 0.57), darkMetalMat);
      rib.position.set(-0.75, 0.1 + i * 0.085, 0.2);
      pylonGroup.add(rib);
    }

    const gridPylon = pylonPost;

    // Conduit Paths (DC Bus, AC Load, Surplus Storage/Grid)
    const dcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.6, 2.8, 0.2),
      new THREE.Vector3(1.8, 2.4, 0.35),
      new THREE.Vector3(2.5, 1.8, 0.5),
    ]);
    const acLoadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.5, 1.2, 0.5),
      new THREE.Vector3(1.5, 0.9, 0.6),
      new THREE.Vector3(0.2, 1.0, 0.5),
    ]);
    const surplusCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.5, 1.3, 0.4),
      new THREE.Vector3(3.8, 1.1, 0.2),
      new THREE.Vector3(5.2, 2.2, -1.2),
    ]);

    const createConduitTube = (curve: THREE.CatmullRomCurve3, color: string) => {
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 32, 0.045, 8, false),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45 }),
      );
      scene.add(tube);
      return tube;
    };

    createConduitTube(dcCurve, '#F3C969');
    createConduitTube(acLoadCurve, '#F0643B');
    createConduitTube(surplusCurve, '#F3C969');

    // Traveling energy spheres for each circuit
    const makePulses = (count: number, color: string) => {
      const arr: { mesh: THREE.Mesh; offset: number }[] = [];
      const mat = new THREE.MeshBasicMaterial({ color });
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), mat);
        scene.add(m);
        arr.push({ mesh: m, offset: i / count });
      }
      return arr;
    };

    const dcPulses = makePulses(3, '#F3C969');
    const acPulses = makePulses(3, '#F0643B');
    const surplusPulses = makePulses(3, '#F3C969');

    // Interactive click raycasting mapped to stages
    const clickableTargets: { obj: THREE.Object3D; stage: number }[] = [
      { obj: sunOrb, stage: 0 },
      ...panelMeshes.map((p) => ({ obj: p, stage: 1 })),
      { obj: inverterUnit, stage: 3 },
      { obj: mainBody, stage: 4 },
      { obj: batteryUnit, stage: 5 },
      { obj: gridPylon, stage: 5 },
    ];

    const raycaster = new THREE.Raycaster();
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      requestRenderRef.current?.();
    };
    const onClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const clickNdc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(clickNdc, camera);
      const hits = raycaster.intersectObjects(
        clickableTargets.map((t) => t.obj),
        false,
      );
      if (hits.length > 0) {
        const found = clickableTargets.find((t) => t.obj === hits[0].object);
        if (found) onSelectRef.current(found.stage);
      }
    };

    const requestRenderRef = { current: null as (() => void) | null };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRenderRef.current?.();
    };
    window.addEventListener('resize', onResize);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) requestRenderRef.current?.();
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    let lastTime = performance.now();
    let elapsed = 0;

    const tick = () => {
      if (disposed || !isVisible) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const t = Math.min(1, Math.max(0, progressRef.current));
      posCurve.getPointAt(t, _camTargetPos);
      lookCurve.getPointAt(t, _camTargetLook);

      _camTargetPos.x += _ndc.x * 0.35;
      _camTargetPos.y -= _ndc.y * 0.2;

      const alpha = isSoftwareGl ? 0.25 : 0.1;
      camera.position.lerp(_camTargetPos, alpha);
      _currLook.lerp(_camTargetLook, alpha);
      camera.lookAt(_currLook);

      // Continuous stage-synchronized lighting & energy intensities
      const stage = stageRef.current;
      beamMat.opacity = stage === 0 ? 0.38 : 0.14;
      panelCellMat.emissiveIntensity = stage === 1 ? 0.28 : 0.04;
      inverterCoreMat.emissiveIntensity = stage === 3 ? 1.6 : 0.35;
      interiorGlowMat.emissiveIntensity = stage >= 4 ? 0.75 : 0.18;
      batteryGaugeMat.emissiveIntensity = stage === 5 ? 1.25 : 0.25;

      for (const p of dcPulses) {
        const u = (elapsed * 0.45 + p.offset) % 1;
        dcCurve.getPointAt(u, p.mesh.position);
        p.mesh.visible = t >= 0.25;
      }
      for (const p of acPulses) {
        const u = (elapsed * 0.52 + p.offset) % 1;
        acLoadCurve.getPointAt(u, p.mesh.position);
        p.mesh.visible = t >= 0.5;
      }
      for (const p of surplusPulses) {
        const u = (elapsed * 0.4 + p.offset) % 1;
        surplusCurve.getPointAt(u, p.mesh.position);
        p.mesh.visible = t >= 0.75;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, () => {
          if (!disposed && isVisible) frameId = requestAnimationFrame(tick);
        }, (id) => {
          timerId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    nudgeRef.current = () => {
      if (!disposed && isVisible && !frameId && !timerId) {
        frameId = requestAnimationFrame(tick);
      }
    };
    requestRenderRef.current = nudgeRef.current;

    renderer.render(scene, camera);
    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);
      disposeObject3D(scene);
      textures.dispose();
      glowTexture.dispose();
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  if (fallbackMode) {
    return (
      <div className="flex h-full min-h-[380px] items-center justify-center bg-[#0D1B2A] p-8 text-center">
        <div className="max-w-md space-y-3">
          <p className="font-mono-tech text-xs tracking-widest text-[#F3C969] uppercase">
            6-Stage Solar Circuit
          </p>
          <p className="text-sm text-[#D7DFE5]">
            Daylight → DC Array → Conduit Bus → Hybrid Inverter → Building Load → LFP Storage &amp; Grid
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="h-full min-h-[420px] w-full cursor-pointer lg:min-h-[540px]"
      aria-label="Interactive 3D solar energy conversion circuit"
    />
  );
}
