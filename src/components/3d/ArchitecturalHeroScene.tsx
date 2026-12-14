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

// Composed so the interconnected urban solar complex sits right-of-center, leaving clean editorial space on the left
const CAMERA_PRESETS: Record<
  HeroHotspotId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: { pos: [13.5, 6.8, 17.2], target: [-2.2, 2.4, -0.2] },
  panels: { pos: [5.8, 8.8, 9.2], target: [0.6, 5.1, -0.6] },
  inverter: { pos: [8.4, 2.8, 7.6], target: [3.2, 1.5, 1.8] },
  battery: { pos: [9.8, 2.5, 8.6], target: [4.6, 1.3, 0.2] },
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(-2.2, 2.4, -0.2);
const _mouseNdc = new THREE.Vector2();

function createSolarSignalSkyDome(): THREE.Mesh {
  const skyGeo = new THREE.SphereGeometry(110, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color('#0D1B2A') },
      midColor: { value: new THREE.Color('#14263A') },
      horizonColor: { value: new THREE.Color('#27415C') },
      sunGlowColor: { value: new THREE.Color('#F3C969') },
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
      uniform vec3 sunGlowColor;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        vec3 col = horizonColor;
        if (h >= 0.0) {
          float t1 = smoothstep(0.0, 0.22, h);
          float t2 = smoothstep(0.22, 0.72, h);
          col = mix(horizonColor, midColor, t1);
          col = mix(col, topColor, t2);
        } else {
          col = mix(horizonColor, topColor, smoothstep(0.0, -0.25, h));
        }
        // Subtle directional solar horizon warmth on the right
        float sunAmt = max(0.0, dot(dir, normalize(vec3(0.7, 0.28, -0.5))));
        col = mix(col, sunGlowColor, pow(sunAmt, 8.0) * 0.28);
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
    let isVisible = true;
    let frameId = 0;
    let timerId = 0;
    let renderer: THREE.WebGLRenderer;
    let envMap: THREE.Texture;

    try {
      const setup = setupStudioRenderer(container, isSoftwareGl, { exposure: 1.08 });
      renderer = setup.renderer;
      envMap = setup.envMap;
    } catch {
      setSceneState('fallback');
      return;
    }

    const textures = createArchitecturalTextures(renderer);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#14263A');
    scene.fog = new THREE.Fog('#14263A', 26, 75);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(
      34,
      (container.clientWidth || 1280) / (container.clientHeight || 720),
      0.1,
      180,
    );
    camera.position.set(...CAMERA_PRESETS.overview.pos);
    camera.lookAt(_currentLook);

    scene.add(createSolarSignalSkyDome());

    // Architectural Lighting: directional golden-hour key + cool midnight sky fill
    const hemi = new THREE.HemisphereLight('#8fa8c2', '#0d1b2a', 0.52);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight('#fff0d4', 3.15);
    sunLight.position.set(16, 18, 9);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.left = -14;
      sunLight.shadow.camera.right = 14;
      sunLight.shadow.camera.top = 14;
      sunLight.shadow.camera.bottom = -14;
      sunLight.shadow.bias = -0.0005;
    }
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#6284a8', 0.8);
    rimLight.position.set(-14, 8, -10);
    scene.add(rimLight);

    // Architectural Materials (Solar Signal palette)
    const urbanDeckMat = new THREE.MeshStandardMaterial({
      color: '#16283a',
      roughness: 0.9,
      metalness: 0.1,
    });
    const concreteMat = new THREE.MeshStandardMaterial({
      color: '#d9d6ce',
      map: textures.concreteMap,
      bumpMap: textures.concreteBump,
      bumpScale: 0.02,
      roughness: 0.8,
      metalness: 0.05,
    });
    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: '#182838',
      roughness: 0.35,
      metalness: 0.78,
    });
    const anodizedFrameMat = new THREE.MeshStandardMaterial({
      color: '#101c29',
      roughness: 0.32,
      metalness: 0.85,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#0b1724',
      roughness: 0.06,
      metalness: 0.78,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      reflectivity: 0.9,
      envMapIntensity: 1.35,
    });
    const warmInteriorMat = new THREE.MeshStandardMaterial({
      color: '#f3c969',
      emissive: '#f3c969',
      emissiveIntensity: 0.48,
      roughness: 0.5,
    });
    const solarCellMat = new THREE.MeshStandardMaterial({
      color: '#0e1722',
      map: textures.solarCellMap,
      bumpMap: textures.solarCellBump,
      bumpScale: 0.025,
      roughness: 0.16,
      metalness: 0.55,
      envMapIntensity: 1.5,
    });
    const inverterMat = new THREE.MeshStandardMaterial({
      color: '#f5f3ed',
      roughness: 0.28,
      metalness: 0.25,
    });
    const batteryMat = new THREE.MeshStandardMaterial({
      color: '#22364c',
      roughness: 0.38,
      metalness: 0.52,
    });
    const orangeAccentMat = new THREE.MeshStandardMaterial({
      color: '#f0643b',
      emissive: '#f0643b',
      emissiveIntensity: 1.1,
      roughness: 0.3,
    });
    const yellowPulseMat = new THREE.MeshStandardMaterial({
      color: '#f3c969',
      emissive: '#f3c969',
      emissiveIntensity: 1.35,
      roughness: 0.2,
    });

    // Urban Architectural Plaza & Grid Base
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(36, 0.4, 28), urbanDeckMat);
    plaza.position.set(2, -0.2, -1);
    plaza.receiveShadow = true;
    scene.add(plaza);

    // Broad inlaid paving bands instead of a CAD grid, for architectural scale
    const pavingBandMat = new THREE.MeshStandardMaterial({
      color: '#243a4f',
      roughness: 0.55,
      metalness: 0.15,
    });
    for (let i = 0; i < 5; i++) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(30, 0.02, 0.16), pavingBandMat);
      band.position.set(2, 0.015, -11 + i * 5);
      band.receiveShadow = true;
      scene.add(band);
    }
    const spineBand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 24), pavingBandMat);
    spineBand.position.set(-6.4, 0.015, -1);
    scene.add(spineBand);

    // Contact shadows grounding each mass on the plaza
    const addContactShadow = (x: number, z: number, w: number, d: number) => {
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshBasicMaterial({
          map: textures.contactShadowMap,
          transparent: true,
          depthWrite: false,
          opacity: 0.55,
        }),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.set(x, 0.03, z);
      scene.add(shadow);
    };

    // Stylised architectural planting to give the plaza human scale
    const planterMat = new THREE.MeshStandardMaterial({
      color: '#3a4a55',
      roughness: 0.72,
      metalness: 0.1,
    });
    const soilMat = new THREE.MeshStandardMaterial({ color: '#1c211c', roughness: 0.95 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#4a4034', roughness: 0.9 });
    const canopyMat = new THREE.MeshStandardMaterial({
      color: '#2f4436',
      roughness: 0.9,
      metalness: 0.02,
    });
    const addTree = (x: number, z: number, scale = 1) => {
      const planter = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 1.3), planterMat);
      planter.position.set(x, 0.21, z);
      planter.castShadow = true;
      planter.receiveShadow = true;
      scene.add(planter);

      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.05, 1.14), soilMat);
      soil.position.set(x, 0.43, z);
      scene.add(soil);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 1.1, 7), trunkMat);
      trunk.position.set(x, 0.95 * scale, z);
      trunk.scale.setScalar(scale);
      trunk.castShadow = true;
      scene.add(trunk);

      // Columnar architectural cypress rather than a cartoon canopy
      const crownGeo = new THREE.ConeGeometry(0.46, 2.5, 8);
      const crown = new THREE.Mesh(crownGeo, canopyMat);
      crown.position.set(x, 2.0 * scale, z);
      crown.scale.setScalar(scale);
      crown.castShadow = true;
      scene.add(crown);

      const crownUpper = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.5, 8), canopyMat);
      crownUpper.position.set(x, 3.05 * scale, z);
      crownUpper.scale.setScalar(scale);
      crownUpper.castShadow = true;
      scene.add(crownUpper);
    };
    addTree(-8.4, 4.4, 0.92);
    addTree(-6.4, -6.2, 0.82);
    addTree(9.9, -0.6, 0.9);

    // Low bollard lights washing the plaza edge
    const bollardMat = new THREE.MeshStandardMaterial({
      color: '#1a2b3d',
      roughness: 0.4,
      metalness: 0.7,
    });
    for (let i = 0; i < 6; i++) {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.55, 8), bollardMat);
      bollard.position.set(-8.5 + i * 4.2, 0.27, 7.2);
      bollard.castShadow = true;
      scene.add(bollard);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.045, 8), yellowPulseMat);
      cap.position.set(-8.5 + i * 4.2, 0.55, 7.2);
      scene.add(cap);
    }

    const complex = new THREE.Group();
    complex.position.set(1.2, 0, -0.4);
    scene.add(complex);

    const interactiveMeshes: { mesh: THREE.Object3D; id: HeroHotspotId }[] = [];

    // Helper to build a precision rooftop solar array
    const addSolarArray = (
      parent: THREE.Group,
      rows: number,
      cols: number,
      origin: [number, number, number],
      tiltX: number,
      hotspotId: HeroHotspotId,
    ) => {
      const arrayGroup = new THREE.Group();
      arrayGroup.position.set(...origin);
      arrayGroup.rotation.x = tiltX;

      const modW = 1.12;
      const modH = 1.65;
      const gap = 0.08;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = (c - (cols - 1) / 2) * (modW + gap);
          const z = (r - (rows - 1) / 2) * (modH + gap);

          const frame = new THREE.Mesh(
            new THREE.BoxGeometry(modW, 0.045, modH),
            anodizedFrameMat,
          );
          frame.position.set(x, 0.14, z);
          frame.castShadow = true;
          arrayGroup.add(frame);

          const cell = new THREE.Mesh(
            new THREE.BoxGeometry(modW - 0.05, 0.05, modH - 0.05),
            solarCellMat,
          );
          cell.position.set(x, 0.145, z);
          arrayGroup.add(cell);
          interactiveMeshes.push({ mesh: cell, id: hotspotId });
        }
      }
      parent.add(arrayGroup);
      return arrayGroup;
    };

    // BUILDING 1: Mid-Rise Commercial Tower (Back-Center-Right)
    const tower = new THREE.Group();
    tower.position.set(0.2, 0, -2.0);
    complex.add(tower);

    const towerCore = new THREE.Mesh(new THREE.BoxGeometry(5.8, 5.2, 4.2), concreteMat);
    towerCore.position.set(0, 2.6, 0);
    towerCore.castShadow = true;
    towerCore.receiveShadow = true;
    tower.add(towerCore);

    // Curtain wall glazing bands with expressed vertical mullions
    const mullionMat = new THREE.MeshStandardMaterial({
      color: '#0c1620',
      roughness: 0.34,
      metalness: 0.86,
    });
    for (let floor = 0; floor < 3; floor++) {
      const y = 1.1 + floor * 1.45;
      const glassBand = new THREE.Mesh(new THREE.BoxGeometry(5.84, 0.98, 3.64), glassMat);
      glassBand.position.set(0, y, 0.1);
      tower.add(glassBand);

      const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.26, 2.6), warmInteriorMat);
      glowStrip.position.set(0, y - 0.18, 0);
      tower.add(glowStrip);

      // Transom line
      const transom = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.05, 3.68), mullionMat);
      transom.position.set(0, y + 0.5, 0.1);
      tower.add(transom);

      // Vertical mullions on front and rear glazing
      for (let m = 0; m < 9; m++) {
        const mx = -2.6 + m * 0.65;
        const finFront = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.98, 0.07), mullionMat);
        finFront.position.set(mx, y, 1.94);
        tower.add(finFront);
        const finBack = finFront.clone();
        finBack.position.set(mx, y, -1.72);
        tower.add(finBack);
      }
      // Side fins
      for (let m = 0; m < 6; m++) {
        const mz = -1.5 + m * 0.6;
        const finSide = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.98, 0.05), mullionMat);
        finSide.position.set(2.94, y, mz);
        tower.add(finSide);
        const finSideAlt = finSide.clone();
        finSideAlt.position.set(-2.94, y, mz);
        tower.add(finSideAlt);
      }
    }

    // Cornice shadow reveal at each floor line
    for (let floor = 0; floor < 4; floor++) {
      const y = 0.38 + floor * 1.45;
      const reveal = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.07, 4.26), darkSteelMat);
      reveal.position.set(0, y, 0);
      tower.add(reveal);
    }

    // Side elevations: framed ribbon windows so no blank concrete wall reads unfinished
    for (let floor = 0; floor < 3; floor++) {
      const y = 1.1 + floor * 1.45;
      for (const side of [-1, 1]) {
        const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 3.0), glassMat);
        sideGlass.position.set(side * 2.92, y, 0.1);
        tower.add(sideGlass);
        for (let m = 0; m < 5; m++) {
          const sideFin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.05), mullionMat);
          sideFin.position.set(side * 2.95, y, -1.3 + m * 0.7);
          tower.add(sideFin);
        }
        const sideSill = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 3.1), mullionMat);
        sideSill.position.set(side * 2.95, y - 0.5, 0.1);
        tower.add(sideSill);
      }
    }

    // Ground floor lobby: dark glazing, warm interior, entrance canopy
    const lobbyGlass = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.5, 0.08), glassMat);
    lobbyGlass.position.set(0, 0.86, 2.12);
    tower.add(lobbyGlass);
    const lobbyGlow = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 0.03), warmInteriorMat);
    lobbyGlow.position.set(0, 1.35, 2.17);
    tower.add(lobbyGlow);
    for (let m = 0; m < 7; m++) {
      const doorFin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.5, 0.1), mullionMat);
      doorFin.position.set(-2.55 + m * 0.85, 0.86, 2.14);
      tower.add(doorFin);
    }
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.1, 1.1), darkSteelMat);
    canopy.position.set(0, 1.72, 2.55);
    canopy.castShadow = true;
    tower.add(canopy);
    const entranceSign = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.04), orangeAccentMat);
    entranceSign.position.set(0, 1.58, 2.18);
    tower.add(entranceSign);

    const towerRoofParapet = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.25, 4.5), darkSteelMat);
    towerRoofParapet.position.set(0, 5.25, 0);
    towerRoofParapet.castShadow = true;
    tower.add(towerRoofParapet);

    // Rooftop guardrail for believable scale
    const railMat = new THREE.MeshStandardMaterial({
      color: '#1b2b3a',
      roughness: 0.4,
      metalness: 0.8,
    });
    for (let i = 0; i < 9; i++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.42, 0.035), railMat);
      post.position.set(-2.85 + i * 0.71, 5.58, 2.18);
      tower.add(post);
      const postBack = post.clone();
      postBack.position.set(-2.85 + i * 0.71, 5.58, -2.18);
      tower.add(postBack);
    }
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(5.75, 0.035, 0.035), railMat);
    topRail.position.set(0, 5.79, 2.18);
    tower.add(topRail);
    const topRailBack = topRail.clone();
    topRailBack.position.set(0, 5.79, -2.18);
    tower.add(topRailBack);

    addSolarArray(tower, 2, 4, [0, 5.4, 0], 0.18, 'panels');
    addContactShadow(1.4, -2.4, 8.6, 7.2);

    // BUILDING 2: Cantilevered Architectural Pavilion (Front-Left of complex)
    const pavilion = new THREE.Group();
    pavilion.position.set(-2.4, 0, 2.2);
    complex.add(pavilion);

    const pavBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 3.2), concreteMat);
    pavBase.position.set(0, 1.1, 0);
    pavBase.castShadow = true;
    pavBase.receiveShadow = true;
    pavilion.add(pavBase);

    const pavGlazing = new THREE.Mesh(new THREE.BoxGeometry(3.9, 1.7, 3.26), glassMat);
    pavGlazing.position.set(0, 1.05, 0);
    pavilion.add(pavGlazing);

    const pavGlow = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.02, 2.5), warmInteriorMat);
    pavGlow.position.set(0, 0.94, 0);
    pavilion.add(pavGlow);

    // Bronze-toned vertical mullions across the glazed pavilion
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: '#6a5540',
      roughness: 0.32,
      metalness: 0.85,
    });
    for (let m = 0; m < 7; m++) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.7, 0.06), bronzeMat);
      mullion.position.set(-1.8 + m * 0.6, 1.05, 1.66);
      pavilion.add(mullion);
      const mullionBack = mullion.clone();
      mullionBack.position.set(-1.8 + m * 0.6, 1.05, -1.62);
      pavilion.add(mullionBack);
    }
    for (let m = 0; m < 5; m++) {
      const sideMullion = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.7, 0.045), bronzeMat);
      sideMullion.position.set(1.96, 1.05, -1.25 + m * 0.62);
      pavilion.add(sideMullion);
      const sideMullionAlt = sideMullion.clone();
      sideMullionAlt.position.set(-1.96, 1.05, -1.25 + m * 0.62);
      pavilion.add(sideMullionAlt);
    }

    const pavRoof = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.22, 3.7), darkSteelMat);
    pavRoof.position.set(0, 2.3, 0);
    pavRoof.castShadow = true;
    pavilion.add(pavRoof);

    const pavFascia = new THREE.Mesh(new THREE.BoxGeometry(4.94, 0.06, 3.74), bronzeMat);
    pavFascia.position.set(0, 2.17, 0);
    pavilion.add(pavFascia);

    addSolarArray(pavilion, 1, 3, [0, 2.42, 0], 0.16, 'panels');
    addContactShadow(0.2, 3.2, 6.8, 5.4);

    // BUILDING 3: Technical Plant & Storage Hub (Right Wing)
    const hub = new THREE.Group();
    hub.position.set(3.8, 0, 1.4);
    complex.add(hub);

    const hubBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.4, 3.4), darkSteelMat);
    hubBody.position.set(0, 1.2, 0);
    hubBody.castShadow = true;
    hubBody.receiveShadow = true;
    hub.add(hubBody);

    // Expressed plant-room detailing: louvres, warning stripe, service door
    for (let i = 0; i < 7; i++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.06), mullionMat);
      louver.position.set(0.2, 0.55 + i * 0.11, 1.72);
      hub.add(louver);
    }
    const hazardStripe = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.07, 0.04), orangeAccentMat);
    hazardStripe.position.set(0, 1.62, 1.72);
    hub.add(hazardStripe);
    const serviceDoor = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.5, 0.05), mullionMat);
    serviceDoor.position.set(1.0, 0.75, 1.73);
    hub.add(serviceDoor);
    const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.05), batteryMat);
    doorHandle.position.set(1.26, 0.82, 1.76);
    hub.add(doorHandle);
    const roofVent = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.9), darkSteelMat);
    roofVent.position.set(0.1, 2.48, -0.5);
    roofVent.castShadow = true;
    hub.add(roofVent);
    addContactShadow(5.0, 1.0, 4.6, 5.2);

    // Hybrid Inverter Wall Unit (Front face of Hub)
    const inverterBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.32), inverterMat);
    inverterBox.position.set(-0.6, 1.2, 1.75);
    inverterBox.castShadow = true;
    hub.add(inverterBox);
    interactiveMeshes.push({ mesh: inverterBox, id: 'inverter' });

    const inverterBadge = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.04), orangeAccentMat);
    inverterBadge.position.set(-0.6, 1.55, 1.92);
    hub.add(inverterBadge);

    // Modular Battery Storage Stack (Right side of Hub)
    const batteryGroup = new THREE.Group();
    batteryGroup.position.set(0.65, 0, 1.75);
    for (let i = 0; i < 3; i++) {
      const unit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.44, 0.36), batteryMat);
      unit.position.set(0, 0.35 + i * 0.48, 0);
      unit.castShadow = true;
      batteryGroup.add(unit);
      interactiveMeshes.push({ mesh: unit, id: 'battery' });

      const led = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.03), yellowPulseMat);
      led.position.set(0, 0.35 + i * 0.48, 0.19);
      batteryGroup.add(led);
    }
    hub.add(batteryGroup);

    // Interconnected Energy Bus Lines (linking Tower -> Hub -> Pavilion)
    const busPoints = [
      new THREE.Vector3(0.2, 5.2, -1.2),
      new THREE.Vector3(0.2, 2.5, -0.2),
      new THREE.Vector3(3.2, 1.4, 1.8),
      new THREE.Vector3(1.2, 0.15, 2.2),
      new THREE.Vector3(-2.4, 0.15, 2.2),
    ];
    const busCurve = new THREE.CatmullRomCurve3(busPoints, false, 'catmullrom', 0.15);
    const busMesh = new THREE.Mesh(
      new THREE.TubeGeometry(busCurve, 48, 0.045, 8, false),
      new THREE.MeshStandardMaterial({
        color: '#f3c969',
        emissive: '#f3c969',
        emissiveIntensity: 0.75,
        roughness: 0.25,
      }),
    );
    complex.add(busMesh);

    // Traveling energy pulses along the interconnected urban microgrid
    const pulseSpheres: { mesh: THREE.Mesh; offset: number }[] = [];
    for (let i = 0; i < 5; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), orangeAccentMat);
      complex.add(p);
      pulseSpheres.push({ mesh: p, offset: i / 5 });
    }

    // Raycasting for direct 3D component inspection
    const raycaster = new THREE.Raycaster();
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      requestRenderRef.current?.();
    };
    const onClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const clickNdc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(clickNdc, camera);
      const targets = interactiveMeshes.map((item) => item.mesh);
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        const found = interactiveMeshes.find((item) => item.mesh === hitObj);
        if (found) onSelectRef.current(found.id);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 1280;
      const h = container.clientHeight || 720;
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

      const preset = CAMERA_PRESETS[activeHotspotRef.current];
      const scrollOffset = scrollProgressRef.current * 1.4;
      _targetPos.set(
        preset.pos[0] + _mouseNdc.x * 0.45 - scrollOffset * 0.6,
        preset.pos[1] - _mouseNdc.y * 0.25 + scrollOffset * 0.35,
        preset.pos[2] - scrollOffset * 0.8,
      );
      _targetLook.set(preset.target[0], preset.target[1], preset.target[2]);

      const lerpAlpha = isSoftwareGl ? 0.22 : 0.08;
      camera.position.lerp(_targetPos, lerpAlpha);
      _currentLook.lerp(_targetLook, lerpAlpha);
      camera.lookAt(_currentLook);

      // Animate microgrid pulses
      for (const p of pulseSpheres) {
        const t = (elapsed * 0.22 + p.offset) % 1;
        busCurve.getPointAt(t, p.mesh.position);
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

    requestRenderRef.current = () => {
      if (!disposed && isVisible && !frameId && !timerId) {
        frameId = requestAnimationFrame(tick);
      }
    };

    renderer.render(scene, camera);
    setSceneState('ready');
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
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  if (sceneState === 'fallback') {
    return (
      <div className="absolute inset-0">
        <img
          src={COMPANY_CONFIG.media.heroVilla}
          alt="CITY SOLAR architectural rooftop solar installation"
          className="h-full w-full object-cover opacity-55"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 cursor-pointer"
      aria-label="Interactive 3D urban solar microgrid"
    />
  );
}
