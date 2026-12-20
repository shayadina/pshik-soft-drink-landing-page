import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildCanGroup, createCanLabelTexture } from '../utils/can3d';

export default function SodaCan3D({ flavour }) {
  const mountRef = useRef(null);
  const canMatRef = useRef(null);
  const flavourRef = useRef(flavour);
  flavourRef.current = flavour;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = container.clientWidth || 300;
    const height = container.clientHeight || 360;

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, 0.12, 6.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xfff7e6, 1.4);
    rimLight.position.set(-5, 3, -3);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.8);
    fillLight.position.set(0, -4, 4);
    scene.add(fillLight);

    const { canGroup, bodyMat, dispose } = buildCanGroup(flavourRef.current);
    canMatRef.current = bodyMat;
    scene.add(canGroup);

    canGroup.rotation.z = -0.05;
    canGroup.rotation.x = 0.08;
    let targetRotY = -Math.PI * 0.45;
    let currentRotY = targetRotY;
    let isDragging = false;
    let prevX = 0;
    let velocity = 0;

    const onPointerDown = (e) => {
      isDragging = true;
      prevX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      velocity = 0;
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? prevX;
      const delta = clientX - prevX;
      prevX = clientX;
      velocity = delta * 0.012;
      targetRotY += velocity;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.style.touchAction = 'pan-y';
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 300;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let animId;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        targetRotY += velocity;
        velocity *= 0.94;
        canGroup.position.y = Math.sin(t * 1.6) * 0.04;
      }

      currentRotY += (targetRotY - currentRotY) * 0.14;
      canGroup.rotation.y = currentRotY;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    if (canMatRef.current) {
      const nextTex = createCanLabelTexture(flavour);
      const oldTex = canMatRef.current.map;
      canMatRef.current.map = nextTex;
      canMatRef.current.needsUpdate = true;
      if (oldTex) oldTex.dispose();
    }
  }, [flavour]);

  return (
    <div
      ref={mountRef}
      className="can-3d-canvas"
      role="img"
      aria-label={`Interactive 3D can of Pshik ${flavour.name}. Drag to rotate.`}
    />
  );
}
