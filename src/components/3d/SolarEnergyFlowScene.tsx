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
  onSelectStage: (stageIndex: number) => void;
}

const STAGE_CAMERA: { pos: [number, number, number]; target: [number, number, number] }[] = [
  { pos: [9.8, 7.8, 10.6], target: [0.0, 2.5, 0.0] }, // 0: Sunlight
  { pos: [6.4, 6.2, 7.6], target: [-0.8, 3.1, 0.0] }, // 1: Solar Panels
  { pos: [7.6, 4.4, 7.4], target: [1.8, 2.3, 0.2] }, // 2: DC Flow
  { pos: [7.2, 2.8, 5.8], target: [2.6, 1.5, 0.5] }, // 3: Inverter
  { pos: [5.4, 3.8, 9.2], target: [-0.6, 1.6, 0.5] }, // 4: Building Load
  { pos: [9.6, 4.2, 8.8], target: [3.4, 1.4, -0.4] }, // 5: Storage & Grid
];

const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _currLook = new THREE.Vector3(0, 2.2, 0);
const _ndc = new THREE.Vector2();

export function SolarEnergyFlowScene({
  activeStage,
  onSelectStage,
}: SolarEnergyFlowSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);
  const reducedMotion = useReducedMotion();

  const stageRef = useRef(activeStage);
  const onSelectRef = useRef(onSelectStage);
  const nudgeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stageRef.current = activeStage;
    nudgeRef.current?.();
  }, [activeStage]);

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
      const setup = setupStudioRenderer(container, isSoftwareGl, { exposure: 1.05 });
      renderer = setup.renderer;
      envMap = setup.envMap;
    } catch {
      setFallbackMode(true);
      return;
    }

    const textures = createArchitecturalTextures(renderer);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#101412');
    scene.fog = new THREE.Fog('#101412', 18, 42);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 800) / (container.clientHeight || 520),
      0.1,
      80,
    );
    camera.position.set(...STAGE_CAMERA[0].pos);
    camera.lookAt(_currLook);

    const hemi = new THREE.HemisphereLight('#b5c9d8', '#1a201c', 0.68);
    scene.add(hemi);

    const sunDir = new THREE.DirectionalLight('#ffdf9e', 2.2);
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

    const rimLight = new THREE.DirectionalLight('#829186', 0.7);
    rimLight.position.set(10, 6, -8);
    scene.add(rimLight);

    // Grounded architectural exhibition plinth
    const basePlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(7.2, 7.6, 0.36, 48),
      new THREE.MeshStandardMaterial({ color: '#1a201d', roughness: 0.72, metalness: 0.2 }),
    );
    basePlinth.position.set(0.8, -0.18, 0);
    basePlinth.receiveShadow = true;
    scene.add(basePlinth);

    // Subtle architectural grid lines on plinth
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(6.95, 7.02, 64),
      new THREE.MeshBasicMaterial({ color: '#2d3531', side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0.8, 0.015, 0);
    scene.add(ring);

    // Materials
    const buildingConcrete = new THREE.MeshStandardMaterial({
      color: '#b6b0a3',
      map: textures.concreteMap,
      roughness: 0.85,
      metalness: 0.05,
    });
    const darkMetal = new THREE.MeshStandardMaterial({
      color: '#1c221f',
      roughness: 0.34,
      metalness: 0.74,
    });
    const solarMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      map: textures.solarCellMap,
      roughness: 0.14,
      metalness: 0.28,
      clearcoat: 0.92,
    });
    const interiorGlowMat = new THREE.MeshStandardMaterial({
      color: '#f2dcb2',
      emissive: '#e9a943',
      emissiveIntensity: 0.28,
      roughness: 0.85,
    });
    const inverterMat = new THREE.MeshStandardMaterial({
      color: '#dddad2',
      roughness: 0.28,
      metalness: 0.48,
      emissive: '#e9a943',
      emissiveIntensity: 0.0,
    });
    const batteryMat = new THREE.MeshStandardMaterial({
      color: '#202623',
      roughness: 0.34,
      metalness: 0.62,
      emissive: '#e9a943',
      emissiveIntensity: 0.0,
    });

    // 1. Sun Sphere
    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 24, 24),
      new THREE.MeshStandardMaterial({
        color: '#f7c96c',
        emissive: '#e9a943',
        emissiveIntensity: 1.6,
        roughness: 0.2,
      }),
    );
    sunOrb.position.set(-4.8, 6.2, -1.6);
    sunOrb.userData.stageIndex = 0;
    scene.add(sunOrb);

    // 2. Architectural Cutaway Building (clean flush geometry — zero wall/roof clipping)
    const houseGroup = new THREE.Group();
    houseGroup.position.set(-1.1, 0, 0);
    scene.add(houseGroup);

    const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.22, 4.4), buildingConcrete);
    floorSlab.position.set(0, 0.11, 0);
    floorSlab.receiveShadow = true;
    houseGroup.add(floorSlab);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.35, 0.24), buildingConcrete);
    backWall.position.set(0, 1.38, -2.0);
    backWall.castShadow = true;
    houseGroup.add(backWall);

    const sideWallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.35, 4.2), buildingConcrete);
    sideWallLeft.position.set(-2.7, 1.38, 0);
    sideWallLeft.castShadow = true;
    houseGroup.add(sideWallLeft);

    const sideWallRight = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.35, 4.2), buildingConcrete);
    sideWallRight.position.set(2.7, 1.38, 0);
    sideWallRight.castShadow = true;
    houseGroup.add(sideWallRight);

    // Illuminated interior volume (representing AC building loads) + front dark architectural mullions
    const interiorBlock = new THREE.Mesh(new THREE.BoxGeometry(4.9, 1.85, 3.2), interiorGlowMat);
    interiorBlock.position.set(0, 1.15, -0.15);
    interiorBlock.userData.stageIndex = 4;
    houseGroup.add(interiorBlock);

    for (const mx of [-1.4, 0, 1.4]) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.35, 0.1), darkMetal);
      mullion.position.set(mx, 1.38, 2.02);
      houseGroup.add(mullion);
    }

    // Horizontal Architectural Cantilever Roof Deck (sits flush atop y = 2.56 walls)
    const roofAssembly = new THREE.Group();
    roofAssembly.position.set(0, 2.66, 0);
    houseGroup.add(roofAssembly);

    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.2, 4.7), darkMetal);
    roofSlab.castShadow = true;
    roofAssembly.add(roofSlab);

    // Angled precision racked solar array mounted cleanly above flat roof deck
    const panelGroup = new THREE.Group();
    panelGroup.position.set(-0.1, 0.26, 0);
    panelGroup.rotation.z = -0.16;
    roofAssembly.add(panelGroup);

    const pGeo = new THREE.BoxGeometry(1.24, 0.05, 1.88);
    const pTopGeo = new THREE.PlaneGeometry(1.18, 1.82);
    pTopGeo.rotateX(-Math.PI / 2);

    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 2; r++) {
        const px = -2.05 + c * 1.38;
        const pz = -0.98 + r * 1.98;
        const frame = new THREE.Mesh(pGeo, darkMetal);
        frame.position.set(px, 0.14, pz);
        frame.userData.stageIndex = 1;
        panelGroup.add(frame);

        const cell = new THREE.Mesh(pTopGeo, solarMat);
        cell.position.set(px, 0.17, pz);
        cell.userData.stageIndex = 1;
        panelGroup.add(cell);
      }
    }

    // 3. Hybrid Inverter mounted on right exterior wall
    const inverterMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, 0.64), inverterMat);
    inverterMesh.position.set(1.9, 1.65, 0.35);
    inverterMesh.castShadow = true;
    inverterMesh.userData.stageIndex = 3;
    scene.add(inverterMesh);

    // 4. Modular Battery Storage Stack
    const batteryGroup = new THREE.Group();
    batteryGroup.position.set(3.2, 0, 0.45);
    scene.add(batteryGroup);
    for (let i = 0; i < 3; i++) {
      const bMod = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.46, 0.82), batteryMat);
      bMod.position.set(0, 0.25 + i * 0.49, 0);
      bMod.castShadow = true;
      bMod.userData.stageIndex = 5;
      batteryGroup.add(bMod);
    }

    // 5. Utility Grid Connection Pylon
    const gridGroup = new THREE.Group();
    gridGroup.position.set(4.8, 0, -1.2);
    scene.add(gridGroup);
    const pylonMast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 3.6, 8), darkMetal);
    pylonMast.position.set(0, 1.8, 0);
    pylonMast.userData.stageIndex = 5;
    gridGroup.add(pylonMast);
    const crossArm1 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.08), darkMetal);
    crossArm1.position.set(0, 3.2, 0);
    gridGroup.add(crossArm1);
    const crossArm2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.08), darkMetal);
    crossArm2.position.set(0, 2.75, 0);
    gridGroup.add(crossArm2);

    // 6. Energy Flow Paths (Curves + Animated Pulses)
    const curves = [
      // 0: Sun -> Panels
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.2, 5.5, -1.2),
        new THREE.Vector3(-2.6, 4.3, -0.4),
        new THREE.Vector3(-1.2, 3.1, 0.1),
      ]),
      // 1: Across Panels -> Roof Junction
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.0, 3.25, 0.2),
        new THREE.Vector3(-0.6, 2.95, 0.2),
        new THREE.Vector3(1.5, 2.6, 0.35),
      ]),
      // 2: Roof Junction -> Inverter (DC Conduit)
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.5, 2.6, 0.35),
        new THREE.Vector3(1.9, 2.45, 0.35),
        new THREE.Vector3(1.9, 2.08, 0.35),
      ]),
      // 3: Inverter -> Switchboard / Building AC
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.75, 1.45, 0.35),
        new THREE.Vector3(0.8, 1.35, 0.35),
        new THREE.Vector3(-0.8, 1.25, 0.2),
      ]),
      // 4: Inverter -> Battery & Utility Grid
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(2.05, 1.4, 0.35),
        new THREE.Vector3(3.2, 1.15, 0.45),
        new THREE.Vector3(4.1, 0.45, -0.4),
        new THREE.Vector3(4.8, 2.7, -1.2),
      ]),
    ];

    const pipeMats = curves.map(
      () =>
        new THREE.MeshStandardMaterial({
          color: '#34403a',
          emissive: '#e9a943',
          emissiveIntensity: 0.15,
          roughness: 0.4,
        }),
    );

    curves.forEach((curve, i) => {
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.045, 8, false), pipeMats[i]);
      tube.userData.stageIndex = Math.min(5, i + 1);
      scene.add(tube);
    });

    // Animated pulse spheres (2 per curve)
    const pulseGeo = new THREE.SphereGeometry(0.11, 12, 12);
    const pulseMat = new THREE.MeshBasicMaterial({ color: '#f6c86e' });
    const pulses: { mesh: THREE.Mesh; curveIdx: number; offset: number }[] = [];
    curves.forEach((_, idx) => {
      for (let k = 0; k < 2; k++) {
        const mesh = new THREE.Mesh(pulseGeo, pulseMat);
        scene.add(mesh);
        pulses.push({ mesh, curveIdx: idx, offset: k * 0.5 });
      }
    });

    // Click picking on key components
    const pickTargets: THREE.Object3D[] = [
      sunOrb,
      panelGroup,
      inverterMesh,
      interiorBlock,
      batteryGroup,
      gridGroup,
    ];
    const raycaster = new THREE.Raycaster();

    const handleClick = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(_ndc, camera);
      const hits = raycaster.intersectObjects(pickTargets, true);
      if (hits.length > 0) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj && obj.userData.stageIndex === undefined) {
          obj = obj.parent;
        }
        if (obj && typeof obj.userData.stageIndex === 'number') {
          onSelectRef.current(obj.userData.stageIndex);
        }
      }
    };
    renderer.domElement.addEventListener('click', handleClick);

    // Pause animation when scrolled off-screen
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !disposed) {
          scheduleNext();
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let elapsed = 0;
    let lastStamp = performance.now();
    let loopActive = false;

    function tick() {
      if (disposed || !isVisible) {
        loopActive = false;
        return;
      }
      loopActive = true;
      const now = performance.now();
      const dt = Math.min((now - lastStamp) / 1000, 0.12);
      lastStamp = now;
      elapsed += dt;

      const stage = stageRef.current;
      const camCfg = STAGE_CAMERA[stage] || STAGE_CAMERA[0];
      _camTargetPos.set(...camCfg.pos);
      _camTargetLook.set(...camCfg.target);

      const damp = isSoftwareGl ? 0.35 : 1 - Math.exp(-4.5 * dt);
      camera.position.lerp(_camTargetPos, damp);
      _currLook.lerp(_camTargetLook, damp);
      camera.lookAt(_currLook);

      // Highlight active stage components
      interiorGlowMat.emissiveIntensity = stage >= 4 ? 0.65 : 0.18;
      inverterMat.emissiveIntensity = stage === 3 ? 0.42 : 0.0;
      batteryMat.emissiveIntensity = stage === 5 ? 0.36 : 0.0;

      pipeMats.forEach((mat, idx) => {
        const isActivePipe =
          (stage === 0 && idx === 0) ||
          (stage === 1 && idx <= 1) ||
          (stage === 2 && idx === 2) ||
          (stage === 3 && (idx === 2 || idx === 3)) ||
          (stage === 4 && idx === 3) ||
          (stage === 5 && idx === 4);
        mat.emissiveIntensity = isActivePipe ? 0.85 : 0.1;
      });

      // Advance energy flow pulse beads
      pulses.forEach((p) => {
        const t = (elapsed * 0.42 + p.offset) % 1;
        curves[p.curveIdx].getPoint(t, p.mesh.position);
        const visibleForStage =
          (stage === 0 && p.curveIdx === 0) ||
          (stage === 1 && p.curveIdx <= 1) ||
          (stage === 2 && p.curveIdx <= 2) ||
          (stage === 3 && p.curveIdx <= 3) ||
          (stage === 4 && p.curveIdx === 3) ||
          (stage === 5 && (p.curveIdx === 3 || p.curveIdx === 4));
        p.mesh.visible = visibleForStage;
      });

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    function scheduleNext() {
      if (!loopActive && !disposed) {
        lastStamp = performance.now();
        frameId = requestAnimationFrame(tick);
      }
    }

    nudgeRef.current = scheduleNext;

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      scheduleNext();
    };
    window.addEventListener('resize', handleResize);

    scheduleNext();

    return () => {
      disposed = true;
      nudgeRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('click', handleClick);
      disposeObject3D(scene);
      textures.dispose();
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  if (fallbackMode) {
    // Accessible architectural schematic fallback for reduced motion or non-WebGL browsers
    const nodes = [
      { idx: 0, label: '01 Sunlight', x: 70, y: 55 },
      { idx: 1, label: '02 Solar Array', x: 200, y: 120 },
      { idx: 2, label: '03 DC Conduit', x: 330, y: 150 },
      { idx: 3, label: '04 Inverter', x: 455, y: 185 },
      { idx: 4, label: '05 Building AC', x: 325, y: 265 },
      { idx: 5, label: '06 Storage & Grid', x: 560, y: 265 },
    ];
    return (
      <div
        className="flex h-full min-h-[380px] w-full items-center justify-center bg-[#151A17] p-6"
        data-testid="solar-flow-fallback"
      >
        <svg viewBox="0 0 660 330" className="h-auto w-full max-w-2xl" role="img" aria-label="Solar energy flow architectural schematic">
          <path
            d="M 70 55 L 200 120 L 330 150 L 455 185 L 325 265 M 455 185 L 560 265"
            fill="none"
            stroke="#829186"
            strokeOpacity="0.4"
            strokeWidth="2"
          />
          {nodes.map((node) => {
            const active = activeStage === node.idx;
            return (
              <g
                key={node.idx}
                onClick={() => onSelectStage(node.idx)}
                className="cursor-pointer"
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={active ? 14 : 9}
                  fill={active ? '#E9A943' : '#252A27'}
                  stroke={active ? '#F5F4EF' : '#829186'}
                  strokeWidth="2"
                />
                <text
                  x={node.x}
                  y={node.y + 30}
                  textAnchor="middle"
                  fill={active ? '#F5F4EF' : '#A6ACA7'}
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  return (
    <div
      className="relative h-full min-h-[420px] w-full overflow-hidden bg-[#101412]"
      data-testid="solar-flow-3d"
      data-active-stage={activeStage}
    >
      <div ref={mountRef} className="h-full w-full" aria-hidden="true" />
      <p className="pointer-events-none absolute bottom-4 left-5 font-mono-tech text-[11px] tracking-wide text-[#A6ACA7]">
        Click any component in the model to inspect its role
      </p>
    </div>
  );
}
