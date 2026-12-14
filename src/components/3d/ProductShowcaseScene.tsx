import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  checkWebGLSupport,
  createArchitecturalTextures,
  detectSoftwareGl,
  disposeObject3D,
  scheduleAfterDraw,
  setupStudioRenderer,
} from './webglUtils';
import type { ProductCategory } from '../../data/products';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface ProductShowcaseSceneProps {
  category: ProductCategory;
  theme: 'dark' | 'light';
}

/**
 * Hardware models built with Sculta (wrong-nebula/sculta) from the source files
 * in `3d-source/*.sculta`. The procedural model shows first and these replace it
 * once loaded, so a missing file never leaves an empty viewer.
 */
const SCULTA_MODELS: Partial<Record<string, { url: string; y: number; scale: number; tiltX?: number }>> = {
  panels: { url: '/models/panel.glb', y: 0.03, scale: 0.92, tiltX: -0.1 },
  inverters: { url: '/models/inverter.glb', y: -0.95, scale: 1 },
  batteries: { url: '/models/battery.glb', y: -0.98, scale: 1 },
};

export function ProductShowcaseScene({ category, theme }: ProductShowcaseSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (reducedMotion || !checkWebGLSupport()) {
      setFallback(true);
      return;
    }
    setFallback(false);

    const isSoftwareGl = detectSoftwareGl();
    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let renderer: THREE.WebGLRenderer;
    let envMap: THREE.Texture;

    try {
      const setup = setupStudioRenderer(container, isSoftwareGl, { exposure: 1.08 });
      renderer = setup.renderer;
      envMap = setup.envMap;
    } catch {
      setFallback(true);
      return;
    }

    const textures = createArchitecturalTextures(renderer);
    const scene = new THREE.Scene();
    const bgHex = theme === 'dark' ? '#14263A' : '#F5F3ED';
    scene.background = new THREE.Color(bgHex);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(
      34,
      (container.clientWidth || 560) / (container.clientHeight || 420),
      0.1,
      50,
    );
    camera.position.set(4.1, 2.5, 5.5);
    camera.lookAt(0, 0.05, 0);

    scene.add(new THREE.HemisphereLight('#f5f7f9', '#3a403c', 0.55));
    const keyLight = new THREE.DirectionalLight('#fff1d6', 1.25);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight('#b4c7d6', 0.75);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    // Contact shadow grounding plane
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 3.8),
      new THREE.MeshBasicMaterial({
        map: textures.contactShadowMap,
        transparent: true,
        depthWrite: false,
        opacity: theme === 'dark' ? 0.55 : 0.38,
      }),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, category === 'panels' ? -0.02 : -1.08, 0);
    scene.add(contactShadow);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);
    // Procedural model is shown instantly and stays as the fallback if the
    // Sculta-modeled GLB cannot be loaded.
    const procedural = new THREE.Group();
    modelGroup.add(procedural);

    const darkFrameMat = new THREE.MeshStandardMaterial({
      color: '#191e1c',
      roughness: 0.3,
      metalness: 0.78,
    });
    const satinAlloyMat = new THREE.MeshStandardMaterial({
      color: '#e2e0da',
      roughness: 0.24,
      metalness: 0.52,
    });
    const matteGraphiteMat = new THREE.MeshStandardMaterial({
      color: '#252b28',
      roughness: 0.55,
      metalness: 0.32,
    });
    const amberMat = new THREE.MeshStandardMaterial({
      color: '#F3C969',
      emissive: '#F3C969',
      emissiveIntensity: 0.9,
      roughness: 0.2,
    });

    if (category === 'panels') {
      // Composite multi-part monocrystalline solar module
      const panelPivot = new THREE.Group();
      panelPivot.rotation.set(0.52, 0.28, 0);
      panelPivot.scale.setScalar(0.86);
      procedural.add(panelPivot);

      const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.06, 3.1), darkFrameMat);
      panelPivot.add(frameOuter);

      const cellSurface = new THREE.Mesh(
        new THREE.PlaneGeometry(2.18, 2.98),
        new THREE.MeshBasicMaterial({
          color: '#ffffff',
          map: textures.solarCellMap,
          toneMapped: false,
        }),
      );
      cellSurface.rotation.x = -Math.PI / 2;
      cellSurface.position.y = 0.045;
      panelPivot.add(cellSurface);

      // Rear structural cross-bars & junction box
      for (const rz of [-0.9, 0.9]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 0.09), satinAlloyMat);
        rail.position.set(0, -0.065, rz);
        panelPivot.add(rail);
      }
      const junctionBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.28), matteGraphiteMat);
      junctionBox.position.set(0, -0.075, -0.35);
      panelPivot.add(junctionBox);
    } else if (category === 'inverters') {
      // Precision architectural wall-mount hybrid inverter
      const invGroup = new THREE.Group();
      invGroup.position.y = 0.15;
      procedural.add(invGroup);

      const mainBody = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.05, 0.42), satinAlloyMat);
      invGroup.add(mainBody);

      const frontBezel = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.92, 0.05), darkFrameMat);
      frontBezel.position.set(0, 0, 0.21);
      invGroup.add(frontBezel);

      const displayGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.36, 0.03),
        new THREE.MeshPhysicalMaterial({
          color: '#111615',
          roughness: 0.1,
          metalness: 0.2,
          clearcoat: 1.0,
        }),
      );
      displayGlass.position.set(0, 0.42, 0.24);
      invGroup.add(displayGlass);

      const statusLine = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.02), amberMat);
      statusLine.position.set(0, 0.42, 0.26);
      invGroup.add(statusLine);

      // Heat sink cooling fins along side flanks
      for (let i = 0; i < 8; i++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.03, 0.28), matteGraphiteMat);
        fin.position.set(0, -0.7 + i * 0.2, -0.08);
        invGroup.add(fin);
      }
      // Bottom DC/AC rotary isolator & conduit glands
      const isolator = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 16), darkFrameMat);
      isolator.rotation.x = Math.PI / 2;
      isolator.position.set(-0.36, -0.58, 0.24);
      invGroup.add(isolator);
    } else if (category === 'batteries') {
      // Modular LFP Energy Storage Stack (3 precision modules + controller head)
      const stack = new THREE.Group();
      stack.position.y = -0.98;
      procedural.add(stack);

      const baseFoot = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.14, 0.66), darkFrameMat);
      baseFoot.position.y = 0.07;
      stack.add(baseFoot);

      for (let m = 0; m < 3; m++) {
        const mod = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.56, 0.56), matteGraphiteMat);
        mod.position.y = 0.44 + m * 0.6;
        stack.add(mod);

        const trimBand = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.03, 0.58), satinAlloyMat);
        trimBand.position.y = 0.72 + m * 0.6;
        stack.add(trimBand);
      }

      // Top BMS controller head with subtle amber charge bar
      const head = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.26, 0.56), darkFrameMat);
      head.position.y = 2.1;
      stack.add(head);

      const chargeBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.035, 0.02), amberMat);
      chargeBar.position.set(0, 2.1, 0.285);
      stack.add(chargeBar);
    } else {
      // Energy Monitoring Gateway & CT Metering Hub
      const hub = new THREE.Group();
      hub.position.y = 0.1;
      procedural.add(hub);

      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.12, 0.22), darkFrameMat);
      hub.add(chassis);

      const facePlate = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.98, 0.03), matteGraphiteMat);
      facePlate.position.z = 0.12;
      hub.add(facePlate);

      // Subtle architectural meter bars representing generation / load / reserve
      const barHeights = [0.46, 0.64, 0.52, 0.34];
      barHeights.forEach((h, idx) => {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, h, 0.03),
          idx === 1 ? amberMat : satinAlloyMat,
        );
        bar.position.set(-0.42 + idx * 0.28, -0.22 + h / 2, 0.145);
        hub.add(bar);
      });
    }

    // Load the Sculta-built hardware model for this category.
    const modelSpec = SCULTA_MODELS[category];
    if (modelSpec) {
      new GLTFLoader().load(
        modelSpec.url,
        (gltf) => {
          if (disposed) {
            disposeObject3D(gltf.scene);
            return;
          }
          const root = gltf.scene;
          root.position.y = modelSpec.y;
          root.scale.setScalar(modelSpec.scale);
          if (modelSpec.tiltX) root.rotation.x = modelSpec.tiltX;
          procedural.visible = false;
          modelGroup.add(root);
          requestRender();
        },
        undefined,
        () => {
          // Keep the procedural model on screen if the GLB is unavailable.
        },
      );
    }

    // Gentle interactive horizontal drag-to-rotate (on-demand rendering)
    let isDragging = false;
    let prevX = 0;
    let targetRotY = -0.35;
    let currentRotY = -0.35;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      targetRotY += dx * 0.008;
      requestRender();
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.style.cursor = 'grab';

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    function draw() {
      if (disposed) return;
      renderDirty = false;
      currentRotY += (targetRotY - currentRotY) * (isSoftwareGl ? 1 : 0.2);
      modelGroup.rotation.y = currentRotY;
      renderer.render(scene, camera);

      const stillMoving = !isSoftwareGl && Math.abs(targetRotY - currentRotY) > 0.002;
      const done = () => {
        renderBusy = false;
        if (!disposed && (renderDirty || stillMoving)) {
          requestRender();
        }
      };

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, done, (id) => {
          timerId = id;
        });
      } else {
        done();
      }
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(draw);
    }

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      disposeObject3D(scene);
      textures.dispose();
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [category, theme, reducedMotion]);

  if (fallback) {
    return (
      <div
        className={`flex h-full min-h-[360px] w-full items-center justify-center p-10 ${
          theme === 'dark' ? 'bg-[#0D1B2A] text-[#F5F3ED]' : 'bg-[#F5F3ED] text-[#14263A]'
        }`}
      >
        <div className="text-center">
          <div className="mx-auto mb-4 h-36 w-28 border border-current/25 bg-current/5 p-3">
            <div className="grid h-full grid-cols-3 gap-1">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="bg-current/15" />
              ))}
            </div>
          </div>
          <p className="font-mono-tech text-xs uppercase tracking-widest opacity-70">
            Architectural Equipment Elevation
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative h-full min-h-[380px] w-full overflow-hidden"
      data-testid={`product-3d-${category}`}
    >
      <div ref={mountRef} className="h-full w-full" aria-hidden="true" />
      <span
        className={`pointer-events-none absolute bottom-4 left-5 font-mono-tech text-[11px] tracking-wide ${
          theme === 'dark' ? 'text-[#D7DFE5]' : 'text-[#536373]'
        }`}
      >
        Drag horizontally to inspect 3D hardware
      </span>
    </div>
  );
}
