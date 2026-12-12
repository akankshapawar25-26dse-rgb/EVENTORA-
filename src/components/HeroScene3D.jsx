import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive Three.js background stage for the Hero section:
 * renders floating particles and luminous orbital torus rings that respond
 * gently to pointer parallax.
 */
export default function HeroScene3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return undefined;
    }

    const scene = new THREE.Scene();
    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 620;
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.z = 9;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);

    const purpleLight = new THREE.PointLight(0x6d5dfb, 4, 25);
    purpleLight.position.set(4, 3, 5);
    scene.add(purpleLight);

    const coralLight = new THREE.PointLight(0xff6b6b, 3, 25);
    coralLight.position.set(-4, -2, 4);
    scene.add(coralLight);

    // Orbital Rings
    const ringGeo1 = new THREE.TorusGeometry(3.2, 0.03, 16, 100);
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: 0x6d5dfb,
      emissive: 0x4338ca,
      emissiveIntensity: 0.65,
      metalness: 0.5,
      roughness: 0.25,
      transparent: true,
      opacity: 0.55
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.position.set(2.4, 0.2, -1.5);
    ring1.rotation.set(1.1, 0.4, 0);
    scene.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(4.4, 0.022, 16, 120);
    const ringMat2 = new THREE.MeshStandardMaterial({
      color: 0xff6b6b,
      emissive: 0xbe123c,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.35
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.position.set(-2.2, -0.8, -2.5);
    ring2.rotation.set(0.8, -0.5, 0.2);
    scene.add(ring2);

    // Floating Geometric Crystal Accents
    const crystalGeo = new THREE.OctahedronGeometry(0.28, 0);
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xa5b4fc,
      metalness: 0.7,
      roughness: 0.2,
      wireframe: true
    });
    const crystals = [];
    const crystalCoords = [
      [-4.8, 2.2, -1.5],
      [4.9, -1.9, -1.2],
      [0.4, 2.6, -2.2],
      [-2.8, -2.1, -1.8]
    ];
    crystalCoords.forEach(([x, y, z], idx) => {
      const mesh = new THREE.Mesh(crystalGeo, crystalMat);
      mesh.position.set(x, y, z);
      mesh.userData = { baseY: y, phase: idx * 1.4 };
      scene.add(mesh);
      crystals.push(mesh);
    });

    // Particle Starfield
    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xc7d2fe,
      size: 0.055,
      transparent: true,
      opacity: 0.7
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pointer parallax
    const pointer = { x: 0, y: 0 };
    const handlePointerMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      ring1.rotation.z = t * 0.16;
      ring2.rotation.z = -t * 0.12;
      particles.rotation.y = t * 0.03;

      crystals.forEach((c) => {
        c.rotation.x = t * 0.4 + c.userData.phase;
        c.rotation.y = t * 0.5;
        c.position.y = c.userData.baseY + Math.sin(t * 1.1 + c.userData.phase) * 0.22;
      });

      camera.position.x += (pointer.x * 0.65 - camera.position.x) * 0.04;
      camera.position.y += (-pointer.y * 0.45 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      crystalGeo.dispose();
      crystalMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="ev-hero-canvas-bg" aria-hidden="true" />;
}
