import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive Three.js 3D Event Pass Viewer.
 * Renders a rotatable 3D metallic/glass digital ticket card with dynamically
 * painted canvas textures for the event title, venue, date, tier, and code.
 */
function buildTicketTexture({
  title = 'Mumbai Tech Summit 2026',
  category = 'TECHNOLOGY',
  venue = 'Jio World Convention Centre, Mumbai',
  dateText = 'Fri, 18 Dec 2026',
  tierName = 'VIP Lounge Pass',
  ticketCode = 'EVT-2026-8841',
  isBack = false
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d');

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 1024, 576);
  if (isBack) {
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1e1b4b');
  } else {
    grad.addColorStop(0, '#111827');
    grad.addColorStop(0.55, '#312e81');
    grad.addColorStop(1, '#6D5DFB');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 576);

  // Decorative glow
  const glow = ctx.createRadialGradient(840, 120, 20, 840, 120, 340);
  glow.addColorStop(0, 'rgba(255, 107, 107, 0.45)');
  glow.addColorStop(1, 'rgba(255, 107, 107, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 576);

  // Subtle border frame
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 976, 528);

  if (!isBack) {
    // Category pill
    ctx.fillStyle = 'rgba(255, 107, 107, 0.9)';
    ctx.beginPath();
    ctx.roundRect(60, 58, 250, 44, 22);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Inter, Arial, sans-serif';
    ctx.fillText(String(category).toUpperCase().slice(0, 18), 86, 87);

    // Brand label
    ctx.fillStyle = '#c7d2fe';
    ctx.font = 'bold 24px Inter, Arial, sans-serif';
    ctx.fillText('EVENTORA PASS', 750, 88);

    // Event Title (wrapped cleanly)
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px "Plus Jakarta Sans", Arial, sans-serif';
    const words = String(title).split(' ');
    let line = '';
    let y = 185;
    words.forEach((word) => {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 880) {
        ctx.fillText(line, 60, y);
        line = word;
        y += 58;
      } else {
        line = test;
      }
    });
    if (line) ctx.fillText(line, 60, y);

    // Venue & Date
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '26px Inter, Arial, sans-serif';
    ctx.fillText(`${venue}`, 60, 330);
    ctx.fillStyle = '#a5b4fc';
    ctx.font = 'bold 26px Inter, Arial, sans-serif';
    ctx.fillText(`${dateText}`, 60, 372);

    // Perforated divider
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(60, 422);
    ctx.lineTo(964, 422);
    ctx.stroke();
    ctx.setLineDash([]);

    // Footer metadata
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 18px Inter, Arial, sans-serif';
    ctx.fillText('PASS TIER', 60, 466);
    ctx.fillText('BOOKING REF', 660, 466);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px Inter, Arial, sans-serif';
    ctx.fillText(String(tierName).slice(0, 26), 60, 508);
    ctx.fillStyle = '#fde68a';
    ctx.fillText(ticketCode, 660, 508);
  } else {
    // Back face with stylized QR verification pattern
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('EVENTORA VERIFIED E-TICKET', 68, 96);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '24px Inter, Arial, sans-serif';
    ctx.fillText('Present this pass at the venue check-in gate.', 68, 144);
    ctx.fillText(`Code: ${ticketCode}`, 68, 190);
    ctx.fillText(`Tier: ${tierName}`, 68, 232);

    // Stylized QR block
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(700, 140, 230, 230);
    ctx.fillStyle = '#111827';
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        if ((r + c) % 2 === 0 || (r < 2 && c < 2) || (r > 4 && c > 4)) {
          ctx.fillRect(720 + c * 28, 160 + r * 28, 22, 22);
        }
      }
    }

    ctx.fillStyle = '#a5b4fc';
    ctx.font = '22px Inter, Arial, sans-serif';
    ctx.fillText('Powered by Eventora 3D Pass Engine', 68, 495);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export default function Ticket3DViewer({
  title,
  category,
  venue,
  dateText,
  tierName,
  ticketCode = 'EVT-2026-8841',
  height = 290
}) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return undefined;
    }

    const scene = new THREE.Scene();
    const width = container.clientWidth || 440;
    const h = container.clientHeight || height;
    const camera = new THREE.PerspectiveCamera(38, width / h, 0.1, 100);
    camera.position.set(0, 0.15, 5.4);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, h);
    container.appendChild(renderer.domElement);

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x6d5dfb, 2.5, 15);
    rimLight.position.set(-3, -2, 3);
    scene.add(rimLight);

    const frontTex = buildTicketTexture({ title, category, venue, dateText, tierName, ticketCode, isBack: false });
    const backTex = buildTicketTexture({ title, category, venue, dateText, tierName, ticketCode, isBack: true });

    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0x6d5dfb,
      metalness: 0.75,
      roughness: 0.25
    });
    const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.3, metalness: 0.15 });
    const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.3, metalness: 0.15 });

    const cardGeo = new THREE.BoxGeometry(3.55, 2.0, 0.08);
    const cardMesh = new THREE.Mesh(cardGeo, [edgeMat, edgeMat, edgeMat, edgeMat, frontMat, backMat]);
    scene.add(cardMesh);

    // Subtle floating glow ring behind card
    const haloGeo = new THREE.TorusGeometry(1.75, 0.015, 12, 80);
    const haloMat = new THREE.MeshBasicMaterial({ color: 0xff6b6b, transparent: true, opacity: 0.45 });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.z = -0.35;
    scene.add(halo);

    // Pointer drag rotation
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = -0.22;
    let targetRotX = 0.08;

    const onPointerDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      targetRotY += dx * 0.01;
      targetRotX = Math.max(-0.55, Math.min(0.55, targetRotX + dy * 0.008));
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 440;
      const ch = container.clientHeight || height;
      camera.aspect = w / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(w, ch);
    };
    window.addEventListener('resize', handleResize);

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        targetRotY += 0.0045;
      }

      cardMesh.rotation.y += (targetRotY - cardMesh.rotation.y) * 0.1;
      cardMesh.rotation.x += (targetRotX - cardMesh.rotation.x) * 0.1;
      cardMesh.position.y = Math.sin(t * 1.6) * 0.06;
      halo.rotation.z = t * 0.25;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      cardGeo.dispose();
      haloGeo.dispose();
      edgeMat.dispose();
      frontMat.dispose();
      backMat.dispose();
      haloMat.dispose();
      frontTex.dispose();
      backTex.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [title, category, venue, dateText, tierName, ticketCode, height]);

  return (
    <div ref={mountRef} className="ev-3d-viewer-box" style={{ height: `${height}px` }}>
      <span className="ev-3d-hint">
        <i className="bi bi-arrows-move me-1" />Drag to rotate 3D Pass
      </span>
    </div>
  );
}
