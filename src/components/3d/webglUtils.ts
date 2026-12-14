import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let cachedSoftwareGl: boolean | null = null;

export function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return true;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export function checkWebGLSupport(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export type QualityTier = 'high' | 'medium' | 'low';

/**
 * Coarse device performance profile. GPU identification is never the sole
 * indicator: it combines software-GL detection, CPU core count, memory hint
 * and viewport class into a conservative rendering budget.
 */
export function detectQualityTier(): QualityTier {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') return 'medium';
  if (detectSoftwareGl()) return 'low';
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency || 4;
  const memoryGb = nav.deviceMemory || 8;
  const minScreenSide = Math.min(window.screen?.width || 1280, window.screen?.height || 800);
  if (cores <= 2 || memoryGb <= 2 || minScreenSide < 500) return 'low';
  if (cores <= 4 || memoryGb <= 4) return 'medium';
  return 'high';
}

const TIER_PIXEL_RATIO_CAP: Record<QualityTier, number> = { high: 2, medium: 1.5, low: 1 };

export function setupStudioRenderer(
  container: HTMLElement,
  isSoftwareGl: boolean,
  options?: { alpha?: boolean; exposure?: number },
): {
  renderer: THREE.WebGLRenderer;
  envMap: THREE.Texture;
} {
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: options?.alpha ?? false,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = options?.exposure ?? 1.08;
  const tier = detectQualityTier();
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, TIER_PIXEL_RATIO_CAP[tier]),
  );
  renderer.shadowMap.enabled = !isSoftwareGl && tier !== 'low';
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setSize(container.clientWidth || 800, container.clientHeight || 500);
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  return { renderer, envMap };
}

/**
 * Software-WebGL-safe frame pacing helper using WebGL2 fenceSync + 80ms breath.
 */
export function scheduleAfterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  setTimer: (id: number) => void,
) {
  const gl = renderer.getContext();
  if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        setTimer(window.setTimeout(poll, 5));
      } else {
        if (sync) gl.deleteSync(sync);
        setTimer(window.setTimeout(cb, 80));
      }
    };
    setTimer(window.setTimeout(poll, 5));
  } else {
    setTimer(window.setTimeout(cb, 90));
  }
}

export interface ProceduralTextureSet {
  solarCellMap: THREE.CanvasTexture;
  solarCellBump: THREE.CanvasTexture;
  concreteMap: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  standingSeamMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createArchitecturalTextures(
  renderer: THREE.WebGLRenderer,
): ProceduralTextureSet {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // 1. All-black N-type monocrystalline silicon cell texture
  const solarCanvas = document.createElement('canvas');
  solarCanvas.width = 512;
  solarCanvas.height = 512;
  const sCtx = solarCanvas.getContext('2d')!;
  sCtx.fillStyle = '#0d1318';
  sCtx.fillRect(0, 0, 512, 512);

  const cols = 6;
  const rows = 10;
  const pad = 4;
  const cellW = (512 - pad * (cols + 1)) / cols;
  const cellH = (512 - pad * (rows + 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = pad + c * (cellW + pad);
      const y = pad + r * (cellH + pad);
      const grad = sCtx.createLinearGradient(x, y, x + cellW, y + cellH);
      grad.addColorStop(0, '#121a22');
      grad.addColorStop(0.5, '#18222d');
      grad.addColorStop(1, '#10161d');
      sCtx.fillStyle = grad;
      sCtx.fillRect(x, y, cellW, cellH);

      // Subtle micro-busbars
      sCtx.strokeStyle = 'rgba(180, 198, 214, 0.14)';
      sCtx.lineWidth = 1;
      for (let b = 1; b <= 3; b++) {
        const bx = x + (cellW * b) / 4;
        sCtx.beginPath();
        sCtx.moveTo(bx, y);
        sCtx.lineTo(bx, y + cellH);
        sCtx.stroke();
      }
    }
  }
  // Center half-cut divider line
  sCtx.fillStyle = '#090d10';
  sCtx.fillRect(0, 254, 512, 4);

  const solarCellMap = new THREE.CanvasTexture(solarCanvas);
  solarCellMap.colorSpace = THREE.SRGBColorSpace;
  solarCellMap.anisotropy = maxAniso;

  // Solar cell bump map
  const solarBumpCanvas = document.createElement('canvas');
  solarBumpCanvas.width = 256;
  solarBumpCanvas.height = 256;
  const sbCtx = solarBumpCanvas.getContext('2d')!;
  sbCtx.fillStyle = '#202020';
  sbCtx.fillRect(0, 0, 256, 256);
  sbCtx.fillStyle = '#d0d0d0';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      sbCtx.fillRect(
        2 + c * ((256 - 2 * (cols + 1)) / cols + 2),
        2 + r * ((256 - 2 * (rows + 1)) / rows + 2),
        (256 - 2 * (cols + 1)) / cols,
        (256 - 2 * (rows + 1)) / rows,
      );
    }
  }
  const solarCellBump = new THREE.CanvasTexture(solarBumpCanvas);

  // 2. Warm board-formed architectural concrete
  const concCanvas = document.createElement('canvas');
  concCanvas.width = 512;
  concCanvas.height = 512;
  const cCtx = concCanvas.getContext('2d')!;
  cCtx.fillStyle = '#dcd7cc';
  cCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16; i++) {
    const y = i * 32;
    const tone = 212 + ((i * 7) % 12) - 6;
    cCtx.fillStyle = `rgb(${tone}, ${tone - 4}, ${tone - 12})`;
    cCtx.fillRect(0, y, 512, 31);
    cCtx.fillStyle = 'rgba(70, 68, 62, 0.14)';
    cCtx.fillRect(0, y + 31, 512, 1);
  }
  for (let n = 0; n < 3200; n++) {
    const nx = (n * 97) % 512;
    const ny = (n * 53) % 512;
    cCtx.fillStyle = n % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(40,42,38,0.05)';
    cCtx.fillRect(nx, ny, 2, 2);
  }
  const concreteMap = new THREE.CanvasTexture(concCanvas);
  concreteMap.colorSpace = THREE.SRGBColorSpace;
  concreteMap.wrapS = THREE.RepeatWrapping;
  concreteMap.wrapT = THREE.RepeatWrapping;
  concreteMap.repeat.set(2, 1);
  concreteMap.anisotropy = maxAniso;

  const concreteBump = new THREE.CanvasTexture(concCanvas);
  concreteBump.wrapS = THREE.RepeatWrapping;
  concreteBump.wrapT = THREE.RepeatWrapping;
  concreteBump.repeat.set(2, 1);

  // 3. Dark architectural standing-seam roof
  const seamCanvas = document.createElement('canvas');
  seamCanvas.width = 256;
  seamCanvas.height = 256;
  const rCtx = seamCanvas.getContext('2d')!;
  rCtx.fillStyle = '#1f2422';
  rCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) {
    rCtx.fillStyle = '#2d3330';
    rCtx.fillRect(x, 0, 3, 256);
    rCtx.fillStyle = '#141816';
    rCtx.fillRect(x + 3, 0, 2, 256);
  }
  const standingSeamMap = new THREE.CanvasTexture(seamCanvas);
  standingSeamMap.colorSpace = THREE.SRGBColorSpace;
  standingSeamMap.wrapS = THREE.RepeatWrapping;
  standingSeamMap.wrapT = THREE.RepeatWrapping;
  standingSeamMap.repeat.set(4, 2);
  standingSeamMap.anisotropy = maxAniso;

  // 4. Radial soft contact shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const shCtx = shadowCanvas.getContext('2d')!;
  const rad = shCtx.createRadialGradient(128, 128, 18, 128, 128, 124);
  rad.addColorStop(0, 'rgba(16, 20, 18, 0.42)');
  rad.addColorStop(0.6, 'rgba(16, 20, 18, 0.16)');
  rad.addColorStop(1, 'rgba(16, 20, 18, 0)');
  shCtx.fillStyle = rad;
  shCtx.fillRect(0, 0, 256, 256);
  const contactShadowMap = new THREE.CanvasTexture(shadowCanvas);

  return {
    solarCellMap,
    solarCellBump,
    concreteMap,
    concreteBump,
    standingSeamMap,
    contactShadowMap,
    dispose: () => {
      solarCellMap.dispose();
      solarCellBump.dispose();
      concreteMap.dispose();
      concreteBump.dispose();
      standingSeamMap.dispose();
      contactShadowMap.dispose();
    },
  };
}

export function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => m?.dispose());
    }
  });
}
