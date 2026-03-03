'use client';

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

interface GLBViewerInnerProps {
  url: string;
  containerRef: RefObject<HTMLDivElement | null>;
  autoRotate: boolean;
  background: string;
}

export function GLBViewerInner({ url, containerRef, autoRotate, background }: GLBViewerInnerProps) {
  const sceneRef = useRef<{ renderer: unknown; scene: unknown; camera: unknown; controls: unknown; animate: () => void } | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    let cancelled = false;

    (async () => {
      const THREE = await import('three');
      const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
      camera.position.set(2, 2, 2);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: background === 'transparent' });
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      if (background === 'dark') {
        renderer.setClearColor(0x0a0a0f);
      } else if (background === 'light') {
        renderer.setClearColor(0xf0f0f0);
      } else {
        renderer.setClearColor(0x000000, 0);
      }
      container.appendChild(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.target.set(0, 0, 0);

      const ambient = new THREE.AmbientLight(0xffffff, 0.6);
      scene.add(ambient);
      const dir = new THREE.DirectionalLight(0xffffff, 0.8);
      dir.position.set(5, 5, 5);
      scene.add(dir);
      const fill = new THREE.DirectionalLight(0x8899ff, 0.3);
      fill.position.set(-5, 2, -5);
      scene.add(fill);

      const loader = new GLTFLoader();
      try {
        const gltf = await loader.loadAsync(url);
        if (cancelled) return;
        scene.add(gltf.scene);
        const box = new THREE.Box3().setFromObject(gltf.scene);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        controls.target.copy(center);
        const maxDim = Math.max(size.x, size.y, size.z);
        camera.position.set(center.x + maxDim, center.y + maxDim, center.z + maxDim);
      } catch {
        if (!cancelled) {
          const geo = new THREE.BoxGeometry(1, 1, 1);
          const mat = new THREE.MeshStandardMaterial({ color: 0x6366f1 });
          const mesh = new THREE.Mesh(geo, mat);
          scene.add(mesh);
        }
      }

      const animate = () => {
        if (cancelled) return;
        requestAnimationFrame(animate);
        if (autoRotate && controls) {
          const target = (controls as { target: THREE.Vector3 }).target;
          const pos = camera.position.clone().sub(target);
          pos.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.003);
          camera.position.copy(target).add(pos);
          camera.lookAt(target);
        }
        (controls as { update: () => void }).update();
        renderer.render(scene, camera);
      };
      animate();
      sceneRef.current = { renderer, scene, camera, controls, animate };

      const onResize = () => {
        if (!container.parentElement) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      return () => {
        cancelled = true;
        window.removeEventListener('resize', onResize);
        renderer.dispose();
        if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
      };
    })();

    return () => {
      cancelled = true;
    };
  }, [url, autoRotate, background, containerRef]);

  return null;
}
