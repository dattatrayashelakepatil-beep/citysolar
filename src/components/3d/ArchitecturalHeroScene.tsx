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
import { COMPANY_CONFIG } from '../../config/company';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export type HeroHotspotId = 'overview' | 'panels' | 'inverter' | 'battery';

interface ArchitecturalHeroSceneProps {
  activeHotspot: HeroHotspotId;
  onSelectHotspot: (id: HeroHotspotId) => void;
  scrollProgress: number;
}

// Composed so the architectural villa sits cleanly right-of-center, leaving clear editorial space on the left
const CAMERA_PRESETS: Record<
  HeroHotspotId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: { pos: [11.6, 5.4, 15.6], target: [-2.4, 1.9, -0.2] },
  panels: { pos: [5.4, 7.2, 8.8], target: [-0.8, 3.85, -0.5] },
  inverter: { pos: [9.4, 2.6, 5.4], target: [4.4, 1.9, -0.4] },
  battery: { pos: [9.8, 2.0, 6.8], target: [4.4, 1.3, 0.9] },
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(-2.4, 1.9, -0.2);
const _mouseNdc = new THREE.Vector2();

function createGoldenHourSkyDome(): THREE.Mesh {
  const skyGeo = new THREE.SphereGeometry(95, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color('#27353f') },
      midColor: { value: new THREE.Color('#6f7e82') },
      horizonColor: { value: new THREE.Color('#dec59e') },
      groundColor: { value: new THREE.Color('#474e46') },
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
      uniform vec3 groundColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col = horizonColor;
        if (h >= 0.0) {
          float t1 = smoothstep(0.0, 0.24, h);
          float t2 = smoothstep(0.24, 0.78, h);
          col = mix(horizonColor, midColor, t1);
          col = mix(col, topColor, t2);
        } else {
          col = mix(horizonColor, groundColor, smoothstep(0.0, -0.25, h));
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(skyGeo, skyMat);
}

export function ArchitecturalHeroScene({
  activeHotspot,
  onSelectHotspot,
  scrollProgress,
}: ArchitecturalHeroSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [sceneState, setSceneState] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const reducedMotion = useReducedMotion();

  const activeHotspotRef = useRef<HeroHotspotId>(activeHotspot);
  const scrollProgressRef = useRef<number>(scrollProgress);
  const onSelectRef = useRef(onSelectHotspot);
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeHotspotRef.current = activeHotspot;
    requestRenderRef.current?.();
  }, [activeHotspot]);

  useEffect(() => {
    scrollProgressRef.current = scrollProgress;
    requestRenderRef.current?.();
  }, [scrollProgress]);

  useEffect(() => {
    onSelectRef.current = onSelectHotspot;
  }, [onSelectHotspot]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isMobileViewport = window.innerWidth < 768;
    if (reducedMotion || isMobileViewport || !checkWebGLSupport()) {
      setSceneState('fallback');
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let needsMoreMotion = false;

    let renderer: THREE.WebGLRenderer;
    let envMap: THREE.Texture;

    try {
      const setup = setupStudioRenderer(container, isSoftwareGl, { exposure: 1.04 });
      renderer = setup.renderer;
      envMap = setup.envMap;
    } catch {
      setSceneState('fallback');
      return;
    }

    const textures = createArchitecturalTextures(renderer);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#c8baa3');
    scene.fog = new THREE.Fog('#c8baa3', 28, 74);
    scene.environment = envMap;

    // Golden-hour atmospheric sky dome
    scene.add(createGoldenHourSkyDome());

    const camera = new THREE.PerspectiveCamera(
      34,
      (container.clientWidth || 1280) / (container.clientHeight || 720),
      0.2,
      160,
    );
    camera.position.set(...CAMERA_PRESETS.overview.pos);
    camera.lookAt(_currentLook);

    // Golden-hour warm key sunlight + cool twilight sky hemisphere fill
    const hemiLight = new THREE.HemisphereLight('#d6e2ec', '#4a5244', 0.78);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#ffdca8', 2.45);
    sunLight.position.set(18, 15, 11);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.left = -16;
      sunLight.shadow.camera.right = 16;
      sunLight.shadow.camera.top = 16;
      sunLight.shadow.camera.bottom = -16;
      sunLight.shadow.camera.near = 2;
      sunLight.shadow.camera.far = 52;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#93aec4', 0.6);
    rimLight.position.set(-15, 11, -14);
    scene.add(rimLight);

    // Subtle interior architectural warm point light
    const interiorGlowLight = new THREE.PointLight('#f4b459', 2.4, 12, 2);
    interiorGlowLight.position.set(0.2, 2.3, 0.2);
    scene.add(interiorGlowLight);

    // 1. Sculpted Coastal Meadow Terrain
    const groundGeo = new THREE.PlaneGeometry(160, 160, 28, 28);
    groundGeo.rotateX(-Math.PI / 2);
    const posAttr = groundGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const gx = posAttr.getX(i);
      const gz = posAttr.getZ(i);
      const dist = Math.hypot(gx, gz);
      const hill =
        dist > 12
          ? Math.sin(gx * 0.075) * Math.cos(gz * 0.07) * Math.min(3.2, (dist - 12) * 0.1)
          : 0;
      posAttr.setY(i, hill - 0.04);
    }
    groundGeo.computeVertexNormals();

    const meadowMat = new THREE.MeshStandardMaterial({
      color: '#5b6654',
      roughness: 0.95,
      metalness: 0.0,
    });
    const groundMesh = new THREE.Mesh(groundGeo, meadowMat);
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    // Contact shadow plane grounded under villa
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(19, 15),
      new THREE.MeshBasicMaterial({
        map: textures.contactShadowMap,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      }),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, 0.015, 0.3);
    scene.add(contactShadow);

    // Refined Architectural Materials (varied roughness >= 0.25 between adjacent parts)
    const concreteMat = new THREE.MeshStandardMaterial({
      color: '#cbc3b5',
      map: textures.concreteMap,
      bumpMap: textures.concreteBump,
      bumpScale: 0.032,
      roughness: 0.86,
      metalness: 0.04,
    });
    const darkStoneMat = new THREE.MeshStandardMaterial({
      color: '#2d322f',
      roughness: 0.78,
      metalness: 0.08,
    });
    const darkAnodizedMat = new THREE.MeshStandardMaterial({
      color: '#171c19',
      roughness: 0.3,
      metalness: 0.76,
    });
    const bronzeFrameMat = new THREE.MeshStandardMaterial({
      color: '#3c3127',
      roughness: 0.34,
      metalness: 0.72,
    });
    const cedarWoodMat = new THREE.MeshStandardMaterial({
      color: '#8c613e',
      roughness: 0.72,
      metalness: 0.04,
    });
    const roofMetalMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: textures.standingSeamMap,
      roughness: 0.38,
      metalness: 0.56,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#1d282c',
      roughness: 0.06,
      metalness: 0.18,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.44,
    });
    const warmInteriorMat = new THREE.MeshStandardMaterial({
      color: '#f2d8a6',
      emissive: '#e9a943',
      emissiveIntensity: 0.68,
      roughness: 0.85,
    });
    const solarCellMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      map: textures.solarCellMap,
      bumpMap: textures.solarCellBump,
      bumpScale: 0.009,
      roughness: 0.14,
      metalness: 0.3,
      clearcoat: 0.94,
      clearcoatRoughness: 0.1,
    });
    const inverterChassisMat = new THREE.MeshStandardMaterial({
      color: '#e6e3dc',
      roughness: 0.26,
      metalness: 0.48,
    });
    const batteryChassisMat = new THREE.MeshStandardMaterial({
      color: '#181d1b',
      roughness: 0.3,
      metalness: 0.66,
    });
    const amberAccentMat = new THREE.MeshStandardMaterial({
      color: '#e9a943',
      emissive: '#e9a943',
      emissiveIntensity: 1.15,
      roughness: 0.2,
    });

    // 2. Contemporary Architectural Villa (Composite Multi-Part Group)
    const villaGroup = new THREE.Group();
    scene.add(villaGroup);

    // Dual-level Travertine & Dark Basalt Terrace Plinth
    const lowerPlinth = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.22, 8.6), darkStoneMat);
    lowerPlinth.position.set(0, 0.11, 0.4);
    lowerPlinth.receiveShadow = true;
    villaGroup.add(lowerPlinth);

    const upperPlinth = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.22, 7.6), concreteMat);
    upperPlinth.position.set(0, 0.33, 0.25);
    upperPlinth.castShadow = true;
    upperPlinth.receiveShadow = true;
    villaGroup.add(upperPlinth);

    // Floating architectural entry pavers + subtle path edge strip
    for (let i = 0; i < 4; i++) {
      const paver = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.62), concreteMat);
      paver.position.set(-2.3, 0.04, 5.1 + i * 0.92);
      paver.receiveShadow = true;
      villaGroup.add(paver);
    }

    // Minimalist Reflecting Pool with Dark Basalt Coping
    const poolRim = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.24, 2.4), darkStoneMat);
    poolRim.position.set(2.9, 0.12, 5.4);
    villaGroup.add(poolRim);

    const poolWater = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 2.0),
      new THREE.MeshPhysicalMaterial({
        color: '#213136',
        roughness: 0.04,
        metalness: 0.25,
        clearcoat: 1.0,
      }),
    );
    poolWater.rotation.x = -Math.PI / 2;
    poolWater.position.set(2.9, 0.25, 5.4);
    villaGroup.add(poolWater);

    // Architectural Board-Formed Concrete Shear Walls
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(2.7, 3.1, 5.9), concreteMat);
    leftWall.position.set(-4.0, 1.99, -0.35);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    villaGroup.add(leftWall);

    // Vertical cedar architectural louvers accenting left wing
    for (let l = 0; l < 6; l++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.9, 0.22), cedarWoodMat);
      louver.position.set(-5.38, 1.98, -2.2 + l * 0.72);
      louver.castShadow = true;
      villaGroup.add(louver);
    }

    const rearWall = new THREE.Mesh(new THREE.BoxGeometry(9.8, 3.1, 0.45), concreteMat);
    rearWall.position.set(0.15, 1.99, -3.05);
    rearWall.castShadow = true;
    rearWall.receiveShadow = true;
    villaGroup.add(rearWall);

    const rightUtilityWall = new THREE.Mesh(new THREE.BoxGeometry(1.75, 3.1, 5.4), concreteMat);
    rightUtilityWall.position.set(3.95, 1.99, -0.35);
    rightUtilityWall.castShadow = true;
    rightUtilityWall.receiveShadow = true;
    villaGroup.add(rightUtilityWall);

    // Warm Illuminated Architectural Living Interior
    const interiorBack = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 2.85), warmInteriorMat);
    interiorBack.position.set(0.1, 1.95, -2.76);
    villaGroup.add(interiorBack);

    const interiorCeiling = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.12, 5.2), cedarWoodMat);
    interiorCeiling.position.set(0.1, 3.46, -0.2);
    villaGroup.add(interiorCeiling);

    const kitchenIsland = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.88, 0.9), darkStoneMat);
    kitchenIsland.position.set(-0.2, 0.88, -0.85);
    villaGroup.add(kitchenIsland);

    // Recessed warm architectural soffit light bar
    const soffitLightBar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.04, 0.08), amberAccentMat);
    soffitLightBar.position.set(0.2, 3.42, 2.65);
    villaGroup.add(soffitLightBar);

    // Floor-to-Ceiling Glazing & Anodized Bronze Mullions
    const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 2.95), glassMat);
    frontGlass.position.set(0.2, 1.94, 2.38);
    frontGlass.renderOrder = 2;
    villaGroup.add(frontGlass);

    for (let m = 0; m <= 4; m++) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.05, 0.15), bronzeFrameMat);
      mullion.position.set(-2.65 + m * 1.42, 1.96, 2.4);
      mullion.castShadow = true;
      villaGroup.add(mullion);
    }
    const transom = new THREE.Mesh(new THREE.BoxGeometry(5.95, 0.08, 0.15), bronzeFrameMat);
    transom.position.set(0.2, 2.96, 2.4);
    villaGroup.add(transom);

    // Cantilevered Low-Pitch Architectural Roof Deck + Cedar Soffit + Bronze Fascia
    const roofGroup = new THREE.Group();
    roofGroup.position.set(0, 3.68, -0.15);
    roofGroup.rotation.x = 0.08;
    villaGroup.add(roofGroup);

    const roofSoffit = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.1, 7.6), cedarWoodMat);
    roofSoffit.position.set(0, -0.05, 0.25);
    roofGroup.add(roofSoffit);

    const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.22, 7.9), roofMetalMat);
    roofDeck.position.set(0, 0.12, 0.25);
    roofDeck.castShadow = true;
    roofDeck.receiveShadow = true;
    roofGroup.add(roofDeck);

    const fasciaFront = new THREE.Mesh(new THREE.BoxGeometry(12.68, 0.28, 0.1), bronzeFrameMat);
    fasciaFront.position.set(0, 0.11, 4.22);
    roofGroup.add(fasciaFront);

    // 3. Flush-Mounted Monocrystalline Rooftop Solar Array (16 Panels + Anodized Rails)
    const arrayGroup = new THREE.Group();
    arrayGroup.position.set(0, 0.28, 0.12);
    roofGroup.add(arrayGroup);

    for (let r = 0; r < 4; r++) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.045, 0.06), darkAnodizedMat);
      rail.position.set(0, 0.02, -1.78 + r * 1.18);
      arrayGroup.add(rail);
    }

    const panelCols = 8;
    const panelRows = 2;
    const panelW = 1.14;
    const panelD = 1.9;
    const gap = 0.065;

    const panelFrameGeo = new THREE.BoxGeometry(panelW, 0.044, panelD);
    const panelFaceGeo = new THREE.PlaneGeometry(panelW - 0.05, panelD - 0.05);
    panelFaceGeo.rotateX(-Math.PI / 2);

    for (let row = 0; row < panelRows; row++) {
      for (let col = 0; col < panelCols; col++) {
        const px = -((panelCols - 1) * (panelW + gap)) / 2 + col * (panelW + gap);
        const pz = -((panelRows - 1) * (panelD + gap * 1.5)) / 2 + row * (panelD + gap * 1.5);

        const frame = new THREE.Mesh(panelFrameGeo, darkAnodizedMat);
        frame.position.set(px, 0.065, pz);
        frame.castShadow = true;
        arrayGroup.add(frame);

        const cellFace = new THREE.Mesh(panelFaceGeo, solarCellMat);
        cellFace.position.set(px, 0.09, pz);
        arrayGroup.add(cellFace);
      }
    }

    const arrayHighlightMat = new THREE.MeshBasicMaterial({
      color: '#e9a943',
      transparent: true,
      opacity: 0.0,
    });
    const arrayHighlight = new THREE.Mesh(
      new THREE.BoxGeometry(9.8, 0.02, 4.05),
      arrayHighlightMat,
    );
    arrayHighlight.position.set(0, 0.04, 0);
    arrayGroup.add(arrayHighlight);

    // 4. Wall-Mounted Hybrid Inverter & Modular LFP Battery on Utility Facade
    const inverterGroup = new THREE.Group();
    inverterGroup.position.set(4.88, 2.12, -0.55);
    villaGroup.add(inverterGroup);

    const invBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.8, 0.56), inverterChassisMat);
    invBody.castShadow = true;
    inverterGroup.add(invBody);

    const invTrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.72, 0.48), darkAnodizedMat);
    invTrim.position.set(-0.02, 0, 0);
    inverterGroup.add(invTrim);

    const invStatusBar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, 0.24), amberAccentMat);
    invStatusBar.position.set(0.125, 0.18, 0);
    inverterGroup.add(invStatusBar);

    const batteryGroup = new THREE.Group();
    batteryGroup.position.set(4.92, 0.44, 0.78);
    villaGroup.add(batteryGroup);

    const batPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.76), darkAnodizedMat);
    batPlinth.position.set(0, 0.06, 0);
    batteryGroup.add(batPlinth);

    for (let b = 0; b < 3; b++) {
      const mod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 0.72), batteryChassisMat);
      mod.position.set(0, 0.36 + b * 0.47, 0);
      mod.castShadow = true;
      batteryGroup.add(mod);

      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.02, 0.66), amberAccentMat);
      seam.position.set(0.005, 0.56 + b * 0.47, 0);
      batteryGroup.add(seam);
    }

    const conduitCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(4.84, 3.55, -0.55),
      new THREE.Vector3(4.84, 2.52, -0.55),
      new THREE.Vector3(4.84, 1.62, -0.55),
      new THREE.Vector3(4.84, 1.62, 0.78),
      new THREE.Vector3(4.84, 1.9, 0.78),
    ]);
    const conduitMesh = new THREE.Mesh(
      new THREE.TubeGeometry(conduitCurve, 24, 0.032, 8, false),
      darkAnodizedMat,
    );
    villaGroup.add(conduitMesh);

    // 5. Refined Architectural Cypress Silhouettes (Tall tapered multi-tier cypresses — never chunky blobs)
    const cypressSpots: [number, number, number][] = [
      [-11.8, 0, -7.5],
      [-9.6, 0, -9.8],
      [9.4, 0, -7.6],
      [11.2, 0, -5.8],
      [13.4, 0, -8.5],
      [-14.5, 0, -2.5],
    ];
    const trunkGeo = new THREE.CylinderGeometry(0.09, 0.16, 2.2, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#3f3831', roughness: 0.94 });
    const cypressGeo = new THREE.ConeGeometry(0.75, 4.6, 12);
    const cypressMat = new THREE.MeshStandardMaterial({ color: '#39473a', roughness: 0.9 });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, cypressSpots.length);
    const foliage = new THREE.InstancedMesh(cypressGeo, cypressMat, cypressSpots.length);
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();

    cypressSpots.forEach(([tx, ty, tz], idx) => {
      const s = 0.85 + ((idx * 29) % 35) / 100;
      dummy.position.set(tx, ty + 1.0 * s, tz);
      dummy.scale.set(s, s, s);
      dummy.rotation.set(0, idx * 0.7, 0);
      dummy.updateMatrix();
      trunks.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(tx, ty + 3.4 * s, tz);
      dummy.scale.set(s, s * 1.15, s);
      dummy.updateMatrix();
      foliage.setMatrixAt(idx, dummy.matrix);
      tint.set('#374639').offsetHSL(0, 0, ((idx % 3) - 1) * 0.025);
      foliage.setColorAt(idx, tint);
    });
    trunks.instanceMatrix.needsUpdate = true;
    foliage.instanceMatrix.needsUpdate = true;
    if (foliage.instanceColor) foliage.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    foliage.computeBoundingSphere();
    scene.add(trunks, foliage);

    // 6. Invisible Raycasting Proxy Boxes
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
    const panelProxy = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.8, 4.4), proxyMat);
    panelProxy.position.set(0, 0.4, 0.1);
    panelProxy.userData.hotspot = 'panels';
    roofGroup.add(panelProxy);

    const inverterProxy = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.1, 0.9), proxyMat);
    inverterProxy.position.set(4.88, 2.12, -0.55);
    inverterProxy.userData.hotspot = 'inverter';
    villaGroup.add(inverterProxy);

    const batteryProxy = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.8, 1.1), proxyMat);
    batteryProxy.position.set(4.92, 1.25, 0.78);
    batteryProxy.userData.hotspot = 'battery';
    villaGroup.add(batteryProxy);

    const interactables = [panelProxy, inverterProxy, batteryProxy];
    const raycaster = new THREE.Raycaster();

    let pointerParallaxX = 0;
    let pointerParallaxY = 0;
    let lastRaycastTime = 0;

    const handlePointerMove = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      pointerParallaxX = nx * 0.75;
      pointerParallaxY = ny * 0.3;

      const now = performance.now();
      if (now - lastRaycastTime > 70) {
        lastRaycastTime = now;
        _mouseNdc.set(nx, ny);
        raycaster.setFromCamera(_mouseNdc, camera);
        const hits = raycaster.intersectObjects(interactables, false);
        renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default';
      }
      requestRender();
    };

    const handleClick = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _mouseNdc.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(_mouseNdc, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length > 0) {
        const picked = hits[0].object.userData.hotspot as HeroHotspotId;
        onSelectRef.current(picked === activeHotspotRef.current ? 'overview' : picked);
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('click', handleClick);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setSceneState('fallback');
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let lastTime = performance.now();

    function renderFrame() {
      if (disposed) return;
      renderDirty = false;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const presetKey = activeHotspotRef.current;
      const preset = CAMERA_PRESETS[presetKey];
      const scrollT = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

      const scrollOffsetX = presetKey === 'overview' ? -3.0 * scrollT : 0;
      const scrollOffsetY = presetKey === 'overview' ? 1.6 * scrollT : 0;
      const scrollOffsetZ = presetKey === 'overview' ? -3.8 * scrollT : 0;

      _targetPos.set(
        preset.pos[0] + scrollOffsetX + pointerParallaxX,
        preset.pos[1] + scrollOffsetY + pointerParallaxY,
        preset.pos[2] + scrollOffsetZ,
      );
      _targetLook.set(preset.target[0], preset.target[1], preset.target[2]);

      const dampFactor = isSoftwareGl ? 1 : 1 - Math.exp(-5.5 * dt);
      camera.position.lerp(_targetPos, dampFactor);
      _currentLook.lerp(_targetLook, dampFactor);
      camera.lookAt(_currentLook);

      arrayHighlightMat.opacity = presetKey === 'panels' ? 0.28 : 0;
      invStatusBar.scale.setScalar(presetKey === 'inverter' ? 1.45 : 1);

      renderer.render(scene, camera);

      const posDelta = camera.position.distanceToSquared(_targetPos);
      const lookDelta = _currentLook.distanceToSquared(_targetLook);
      needsMoreMotion = !isSoftwareGl && (posDelta > 0.0008 || lookDelta > 0.0008);

      const finish = () => {
        renderBusy = false;
        if (!disposed && (renderDirty || needsMoreMotion)) {
          requestRender();
        }
      };

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, finish, (id) => {
          timerId = id;
        });
      } else {
        finish();
      }
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(renderFrame);
    }

    requestRenderRef.current = requestRender;

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    requestRender();
    setSceneState('ready');

    return () => {
      disposed = true;
      requestRenderRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('click', handleClick);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      disposeObject3D(scene);
      textures.dispose();
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-[#101412]"
      data-testid="hero-3d-viewport"
      data-scene-state={sceneState}
    >
      <img
        src={COMPANY_CONFIG.media.heroVilla}
        alt="Contemporary architectural residence equipped with a flush-mounted rooftop solar array"
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover transition-opacity duration-700 ${
          sceneState === 'ready' ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <div
        ref={mountRef}
        className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
          sceneState === 'ready' ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />
    </div>
  );
}
