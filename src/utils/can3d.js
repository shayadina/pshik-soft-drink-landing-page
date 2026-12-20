import * as THREE from 'three';

function drawFlavourIcon(ctx, icon, cx, cy, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (icon === 'tarragon') {
    ctx.beginPath();
    ctx.moveTo(cx, cy + 28);
    ctx.lineTo(cx, cy - 26);
    ctx.stroke();
    const leaves = [
      [-14, -14, -4, -4],
      [14, -14, 4, -4],
      [-16, 4, -3, 12],
      [16, 4, 3, 12],
    ];
    leaves.forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(cx + x1, cy + y1);
      ctx.lineTo(cx + x2, cy + y2);
      ctx.stroke();
    });
  } else if (icon === 'pear') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 28);
    ctx.quadraticCurveTo(cx + 4, cy - 36, cx + 10, cy - 32);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 20);
    ctx.bezierCurveTo(cx + 12, cy - 18, cx + 18, cy + 2, cx + 16, cy + 16);
    ctx.bezierCurveTo(cx + 14, cy + 28, cx - 14, cy + 28, cx - 16, cy + 16);
    ctx.bezierCurveTo(cx - 18, cy + 2, cx - 12, cy - 18, cx, cy - 20);
    ctx.fill();
  } else if (icon === 'cherry') {
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 8);
    ctx.quadraticCurveTo(cx - 2, cy - 18, cx + 4, cy - 26);
    ctx.quadraticCurveTo(cx + 8, cy - 14, cx + 12, cy + 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 11, cy + 14, 10, 0, Math.PI * 2);
    ctx.arc(cx + 12, cy + 16, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + 2);
    ctx.lineTo(cx + 14, cy + 2);
    ctx.lineTo(cx, cy + 30);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 13, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy - 18, 8, Math.PI, 0);
    ctx.fill();
  }
  ctx.restore();
}

export function createCanLabelTexture(flavour) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, flavour.canColor);
  grad.addColorStop(0.22, flavour.canAccent);
  grad.addColorStop(0.5, flavour.canColor);
  grad.addColorStop(0.78, flavour.canAccent);
  grad.addColorStop(1, flavour.canColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let x = 0; x < 1024; x += 6) {
    ctx.fillRect(x, 0, 2, 1024);
  }

  const frontX = 256;
  ctx.fillStyle = flavour.labelTextColor;
  ctx.textAlign = 'center';
  ctx.font = '600 18px Inter, sans-serif';
  ctx.fillText('ГАЗИРОВАННЫЙ НАПИТОК', frontX, 225);

  drawFlavourIcon(ctx, flavour.icon, frontX, 325, flavour.labelTextColor);

  ctx.font = '900 108px "Archivo Black", Impact, sans-serif';
  ctx.fillText('ПШИК', frontX, 495);

  const pillW = 240;
  const pillH = 62;
  const pillX = frontX - pillW / 2;
  const pillY = 540;
  ctx.fillStyle = flavour.badgeBg;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 31);
  ctx.fill();

  ctx.fillStyle = flavour.badgeText;
  ctx.font = '700 32px Inter, sans-serif';
  ctx.fillText(flavour.cyrillic, frontX, pillY + 42);

  ctx.fillStyle = flavour.labelTextColor;
  ctx.globalAlpha = 0.85;
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText('355 мл', frontX, 820);
  ctx.globalAlpha = 1;

  const backX = 768;
  ctx.fillStyle = flavour.labelTextColor;
  ctx.textAlign = 'center';
  ctx.font = '600 20px Inter, sans-serif';
  const lines = [
    'Хранить при 0...+25 °C',
    'Демо-этикетка. Пшик',
    '355 мл · Натуральный экстракт',
    'Разлито в Минске',
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, backX, 290 + i * 32);
  });

  const bcW = 230;
  const bcH = 155;
  const bcX = backX - bcW / 2;
  const bcY = 470;
  ctx.fillStyle = '#F7F5EE';
  ctx.beginPath();
  ctx.roundRect(bcX, bcY, bcW, bcH, 8);
  ctx.fill();

  ctx.fillStyle = '#181818';
  let bx = bcX + 20;
  const pattern = [4, 2, 6, 3, 2, 5, 2, 4, 7, 2, 3, 5, 2, 6, 3, 2, 4, 2, 5, 3, 4, 2, 6];
  pattern.forEach((w, idx) => {
    if (idx % 2 === 0) {
      ctx.fillRect(bx, bcY + 18, w * 1.4, bcH - 48);
    }
    bx += w * 2.1;
  });
  ctx.font = '600 18px monospace';
  ctx.fillText('4 810477 000462', backX, bcY + bcH - 12);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function buildCanGroup(flavour) {
  const canGroup = new THREE.Group();

  const aluMat = new THREE.MeshStandardMaterial({
    color: 0xd8dce0,
    metalness: 0.88,
    roughness: 0.22,
  });

  const bodyGeo = new THREE.CylinderGeometry(0.92, 0.92, 2.42, 64, 1, true);
  const bodyMat = new THREE.MeshStandardMaterial({
    map: createCanLabelTexture(flavour),
    metalness: 0.42,
    roughness: 0.26,
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  canGroup.add(bodyMesh);

  const topShoulderGeo = new THREE.CylinderGeometry(0.8, 0.92, 0.2, 64, 1, false);
  const topShoulder = new THREE.Mesh(topShoulderGeo, aluMat);
  topShoulder.position.y = 1.31;
  canGroup.add(topShoulder);

  const topLipGeo = new THREE.TorusGeometry(0.8, 0.032, 16, 64);
  const topLip = new THREE.Mesh(topLipGeo, aluMat);
  topLip.rotation.x = Math.PI / 2;
  topLip.position.y = 1.41;
  canGroup.add(topLip);

  const lidGeo = new THREE.CylinderGeometry(0.77, 0.77, 0.04, 48);
  const lid = new THREE.Mesh(lidGeo, aluMat);
  lid.position.y = 1.38;
  canGroup.add(lid);

  const tabGeo = new THREE.BoxGeometry(0.24, 0.025, 0.44);
  const tab = new THREE.Mesh(tabGeo, aluMat);
  tab.position.set(0, 1.41, 0.08);
  canGroup.add(tab);

  const bottomGeo = new THREE.CylinderGeometry(0.92, 0.78, 0.16, 64);
  const bottom = new THREE.Mesh(bottomGeo, aluMat);
  bottom.position.y = -1.29;
  canGroup.add(bottom);

  return {
    canGroup,
    bodyMat,
    dispose: () => {
      bodyGeo.dispose();
      topShoulderGeo.dispose();
      topLipGeo.dispose();
      lidGeo.dispose();
      tabGeo.dispose();
      bottomGeo.dispose();
      bodyMat.map?.dispose();
      bodyMat.dispose();
      aluMat.dispose();
    },
  };
}

export function renderAllCanSnapshots(flavours) {
  const width = 480;
  const height = 560;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
  camera.position.set(0, 0.12, 6.4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const ambient = new THREE.AmbientLight(0xffffff, 1.4);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xfff7e6, 1.3);
  rimLight.position.set(-5, 3, -3);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xffffff, 0.8);
  fillLight.position.set(0, -4, 4);
  scene.add(fillLight);

  const snapshots = {};
  flavours.forEach((flavour) => {
    const { canGroup, dispose } = buildCanGroup(flavour);
    canGroup.rotation.z = -0.06;
    canGroup.rotation.x = 0.08;
    canGroup.rotation.y = -Math.PI * 0.44;
    scene.add(canGroup);
    renderer.render(scene, camera);
    snapshots[flavour.id] = renderer.domElement.toDataURL('image/png');
    scene.remove(canGroup);
    dispose();
  });

  renderer.dispose();
  return snapshots;
}
