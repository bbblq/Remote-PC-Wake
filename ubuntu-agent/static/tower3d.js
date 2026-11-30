import * as THREE from "three";
import { OrbitControls } from "/static/vendor/OrbitControls.js";
import { RoomEnvironment } from "/static/vendor/RoomEnvironment.js";

function createTextCanvasTexture(width, height, drawFn) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeGrilleTexture(cols, rows, bgHex, slotHex) {
  return createTextCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);
    const padX = 28;
    const padY = 24;
    const cellW = (w - padX * 2) / cols;
    const cellH = (h - padY * 2) / rows;
    ctx.fillStyle = slotHex;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = padX + c * cellW + cellW * 0.16;
        const y = padY + r * cellH + cellH * 0.22;
        const rw = cellW * 0.68;
        const rh = cellH * 0.56;
        const rad = rh * 0.5;
        ctx.beginPath();
        ctx.roundRect(x, y, rw, rh, rad);
        ctx.fill();
      }
    }
  });
}

function makeHoneycombTexture() {
  return createTextCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#e6ecf3";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#293548";
    const stepX = 28;
    const stepY = 24;
    for (let y = 18; y < h - 12; y += stepY) {
      const offset = Math.round(y / stepY) % 2 === 0 ? 0 : stepX * 0.5;
      for (let x = 18 + offset; x < w - 12; x += stepX) {
        ctx.beginPath();
        ctx.arc(x, y, 7.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

function makeSideHoneycombMeshTexture() {
  return createTextCanvasTexture(512, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#e4eaf1";
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000000";
    const r = 12.5;
    const stepX = 34;
    const stepY = 29;
    let row = 0;
    for (let y = 40; y <= h - 40; y += stepY) {
      const offset = (row % 2) * (stepX * 0.5);
      for (let x = 34 + offset; x <= w - 34; x += stepX) {
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const angle = (Math.PI / 3) * k + Math.PI / 6;
          const hx = x + r * Math.cos(angle);
          const hy = y + r * Math.sin(angle);
          if (k === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.fill();
      }
      row++;
    }
    ctx.restore();
  });
}

function makeWhitePcbTexture() {
  return createTextCanvasTexture(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#eef2f6";
    ctx.fillRect(0, 0, w, h);

    // Subtle matte white zones and diagonal TX tech lines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
    ctx.lineWidth = 3;
    for (let y = 80; y < h - 80; y += 36) {
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(280, y);
      ctx.lineTo(340, y + 32);
      ctx.lineTo(w - 60, y + 32);
      ctx.stroke();
    }

    // Diagonal mint-teal accent stripes
    ctx.strokeStyle = "rgba(61, 155, 143, 0.35)";
    ctx.lineWidth = 8;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(80 + i * 32, h - 60);
      ctx.lineTo(220 + i * 32, h - 220);
      ctx.stroke();
    }

    // Fine vertical bus traces near memory/CPU
    ctx.strokeStyle = "rgba(100, 116, 139, 0.22)";
    ctx.lineWidth = 2;
    for (let x = 360; x < 680; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 260);
      ctx.lineTo(x, 660);
      ctx.stroke();
    }

    // Silkscreen text markings
    ctx.fillStyle = "#64748b";
    ctx.font = "700 22px monospace";
    ctx.fillText("TX B850M WIFI", 90, 940);
    ctx.font = "600 16px monospace";
    ctx.fillText("DDR5 · PCIe 5.0", 660, 560);
    ctx.fillText("M.2_1 GEN5", 340, 740);
  });
}

function makeTxVrmTexture() {
  return createTextCanvasTexture(512, 160, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#eef2f6");
    grad.addColorStop(0.55, "#dde4ec");
    grad.addColorStop(1, "#e8edf3");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal machined lines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
    ctx.lineWidth = 4;
    for (let i = -80; i < w; i += 44) {
      ctx.beginPath();
      ctx.moveTo(i, h);
      ctx.lineTo(i + 65, 0);
      ctx.stroke();
    }

    // Mint-cyan TX emblem
    ctx.strokeStyle = "#3d9b8f";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(72, 80, 30, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#338c80";
    ctx.font = "900 28px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TX", 72, 82);

    ctx.textAlign = "left";
    ctx.font = "800 38px Arial, sans-serif";
    ctx.fillStyle = "#4d9188";
    ctx.fillText("TX GAMING", 122, 82);
  });
}

function makeGigabyteLogoTexture() {
  return createTextCanvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = "#0e131d";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.fillStyle = "#e0f2fe";
    ctx.font = "900 46px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GIGABYTE", w / 2, h / 2 - 8);

    const bar = ctx.createLinearGradient(56, 0, w - 56, 0);
    bar.addColorStop(0, "#38bdf8");
    bar.addColorStop(0.5, "#a5f3fc");
    bar.addColorStop(1, "#2dd4bf");
    ctx.fillStyle = bar;
    ctx.fillRect(56, h - 24, w - 112, 7);
  });
}

function makeGpuBadgeTexture() {
  return createTextCanvasTexture(512, 128, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#1c222e");
    grad.addColorStop(0.5, "#151a24");
    grad.addColorStop(1, "#1e2533");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    // GAMING OC diagonal silver accent stripes
    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(22, h - 10);
    ctx.lineTo(58, 10);
    ctx.moveTo(w - 58, h - 10);
    ctx.lineTo(w - 22, 10);
    ctx.stroke();

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "800 40px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GEFORCE RTX", w / 2, h / 2 + 2);
  });
}

function makeRadFinCoreTexture() {
  return createTextCanvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = "#18202c";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    for (let x = 16; x < w; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  });
}

function makeBrandLogoTexture() {
  return createTextCanvasTexture(320, 110, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(112, 16, 16, 40);
    ctx.fillRect(102, 24, 34, 10);
    ctx.fillRect(146, 16, 16, 40);
    ctx.fillRect(136, 24, 34, 10);
    ctx.fillStyle = "#475569";
    ctx.font = "700 24px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("thermaltake", w / 2, 88);
  });
}

function makeCloudCharmTexture() {
  return createTextCanvasTexture(512, 360, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    function traceCloud(scale) {
      ctx.save();
      ctx.translate(w / 2, h / 2 + 12);
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.arc(-132, 30, 74, Math.PI * 0.52, Math.PI * 1.48);
      ctx.arc(-62, -40, 78, Math.PI * 0.98, Math.PI * 1.78);
      ctx.arc(46, -62, 88, Math.PI * 1.08, Math.PI * 1.94);
      ctx.arc(138, 18, 76, Math.PI * 1.48, Math.PI * 0.48);
      ctx.arc(62, 62, 74, Math.PI * 0.06, Math.PI * 0.92);
      ctx.arc(-48, 64, 72, Math.PI * 0.08, Math.PI * 0.96);
      ctx.closePath();
      ctx.restore();
    }

    // Outer golden acrylic rim
    traceCloud(1.0);
    ctx.fillStyle = "#d99b0a";
    ctx.fill();

    // Inner bright yellow acrylic body
    traceCloud(0.95);
    const grad = ctx.createLinearGradient(0, 40, 0, h - 30);
    grad.addColorStop(0, "#fad13c");
    grad.addColorStop(1, "#eab308");
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle top glossy highlight
    ctx.save();
    traceCloud(0.92);
    ctx.clip();
    ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
    ctx.beginPath();
    ctx.ellipse(w / 2, 72, 165, 42, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Bold rounded white Chinese text
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 58px 'Microsoft YaHei', 'PingFang SC', sans-serif";
    ctx.strokeStyle = "rgba(217, 155, 10, 0.45)";
    ctx.lineWidth = 4;
    ctx.strokeText("笑口常开", w / 2, h / 2 - 22);
    ctx.strokeText("马上有钱", w / 2, h / 2 + 44);
    ctx.fillStyle = "#ffffff";
    ctx.fillText("笑口常开", w / 2, h / 2 - 22);
    ctx.fillText("马上有钱", w / 2, h / 2 + 44);
  });
}

function makeHorseCharmTexture() {
  return createTextCanvasTexture(512, 420, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    function tracePonyOutline() {
      ctx.beginPath();
      ctx.moveTo(144, 62);
      ctx.quadraticCurveTo(168, 34, 198, 52);
      ctx.quadraticCurveTo(256, 86, 276, 156);
      ctx.lineTo(352, 156);
      ctx.quadraticCurveTo(382, 156, 406, 134);
      ctx.quadraticCurveTo(448, 106, 468, 138);
      ctx.quadraticCurveTo(474, 174, 428, 212);
      ctx.lineTo(384, 240);
      ctx.lineTo(418, 340);
      ctx.quadraticCurveTo(426, 368, 396, 372);
      ctx.lineTo(356, 372);
      ctx.quadraticCurveTo(342, 372, 332, 348);
      ctx.lineTo(298, 276);
      ctx.quadraticCurveTo(246, 268, 196, 278);
      ctx.lineTo(156, 352);
      ctx.quadraticCurveTo(146, 372, 126, 372);
      ctx.lineTo(90, 372);
      ctx.quadraticCurveTo(64, 370, 74, 340);
      ctx.lineTo(118, 214);
      ctx.quadraticCurveTo(90, 216, 68, 192);
      ctx.quadraticCurveTo(54, 166, 80, 140);
      ctx.lineTo(132, 92);
      ctx.closePath();
    }

    // Thick bright blue outer acrylic border
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    tracePonyOutline();
    ctx.lineWidth = 34;
    ctx.strokeStyle = "#3b82f6";
    ctx.stroke();

    // Cute white standing pony body
    tracePonyOutline();
    const bodyGrad = ctx.createLinearGradient(0, 60, 0, 370);
    bodyGrad.addColorStop(0, "#ffffff");
    bodyGrad.addColorStop(1, "#e2e8f0");
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Clip interior decorations to pony silhouette
    ctx.save();
    tracePonyOutline();
    ctx.clip();

    // Reddish-brown mane along neck & bushy tail on right
    ctx.fillStyle = "#8b4a4b";
    ctx.beginPath();
    ctx.moveTo(166, 44);
    ctx.quadraticCurveTo(246, 78, 270, 164);
    ctx.lineTo(236, 164);
    ctx.quadraticCurveTo(212, 102, 152, 68);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(368, 156);
    ctx.quadraticCurveTo(436, 118, 470, 146);
    ctx.quadraticCurveTo(462, 196, 386, 232);
    ctx.closePath();
    ctx.fill();

    // Red saddle blanket
    ctx.fillStyle = "#d94b43";
    ctx.beginPath();
    ctx.roundRect(246, 152, 92, 96, 18);
    ctx.fill();

    // Cream 4-petal lucky quatrefoil emblem on saddle
    ctx.fillStyle = "#fef3c7";
    const cx = 292;
    const cy = 204;
    for (const [dx, dy] of [
      [0, -13],
      [13, 0],
      [0, 13],
      [-13, 0],
    ]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#d94b43";
    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Golden yuanbao ingot resting on top of the saddle
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.ellipse(292, 146, 34, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.ellipse(292, 142, 31, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.ellipse(292, 134, 15, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft top glossy acrylic sheen
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    ctx.beginPath();
    ctx.ellipse(240, 105, 135, 32, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function createOctagonPrism(width, depth, chamfer, height, material) {
  const hw = width / 2;
  const hd = depth / 2;
  const c = chamfer;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + c, -hd);
  shape.lineTo(hw - c, -hd);
  shape.lineTo(hw, -hd + c);
  shape.lineTo(hw, hd - c);
  shape.lineTo(hw - c, hd);
  shape.lineTo(-hw + c, hd);
  shape.lineTo(-hw, hd - c);
  shape.lineTo(-hw, -hd + c);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

const sharedScrewGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.014, 10);
const sharedScrewMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.85 });
const sharedPadGeo = new THREE.BoxGeometry(0.075, 0.075, 0.018);
const sharedPadMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78 });

function createFanAssembly(radius, glowMats, options = {}) {
  const isDarkGpu = Boolean(options.dark);
  const hasHalo = Boolean(options.halo);
  const group = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({
    color: isDarkGpu ? 0x1e2430 : 0xeaf0f6,
    roughness: isDarkGpu ? 0.45 : 0.34,
    metalness: isDarkGpu ? 0.3 : 0.06,
    side: THREE.DoubleSide,
  });
  const frame = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 0.14, 32, 1, true),
    frameMat
  );
  frame.rotation.x = Math.PI / 2;
  group.add(frame);

  if (!isDarkGpu) {
    const outer = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 2.08, radius * 2.08, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xe4ebf2, roughness: 0.38, metalness: 0.06 })
    );
    outer.position.z = -0.02;
    group.add(outer);

    // 4 Corner anti-vibration pads & mounting screws
    const offset = radius * 0.88;
    for (const [sx, sy] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]) {
      const pad = new THREE.Mesh(sharedPadGeo, sharedPadMat);
      pad.position.set(sx * offset, sy * offset, 0.036);
      group.add(pad);

      const screw = new THREE.Mesh(sharedScrewGeo, sharedScrewMat);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(sx * offset, sy * offset, 0.048);
      group.add(screw);
    }
  }

  const tunnel = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.9, radius * 0.9, 0.11, 28),
    new THREE.MeshStandardMaterial({ color: 0x182232, roughness: 0.65 })
  );
  tunnel.rotation.x = Math.PI / 2;
  tunnel.position.z = -0.015;
  group.add(tunnel);

  if (!isDarkGpu || hasHalo) {
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: hasHalo ? 0x38bdf8 : 0x7dd3fc,
      emissiveIntensity: 0,
      roughness: 0.25,
    });
    glowMats.push(ringMat);
    const ringRadius = hasHalo ? radius * 0.93 : radius * 0.87;
    const ringTube = hasHalo ? 0.015 : 0.022;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(ringRadius, ringTube, 12, 36), ringMat);
    ring.position.z = 0.055;
    group.add(ring);
  }

  const rotor = new THREE.Group();
  rotor.position.z = 0.02;
  const hubMat = new THREE.MeshStandardMaterial({
    color: isDarkGpu ? 0x262e3d : 0xf1f5f9,
    emissive: isDarkGpu ? 0x000000 : 0xbae6fd,
    emissiveIntensity: 0,
    roughness: 0.3,
    metalness: isDarkGpu ? 0.5 : 0.08,
  });
  if (!isDarkGpu) glowMats.push(hubMat);
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.26, radius * 0.26, 0.07, 20),
    hubMat
  );
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  const bladeMat = new THREE.MeshStandardMaterial({
    color: isDarkGpu ? 0x1b212c : 0xf1f5f9,
    emissive: isDarkGpu ? 0x000000 : 0xbae6fd,
    emissiveIntensity: 0,
    roughness: isDarkGpu ? 0.42 : 0.3,
    metalness: isDarkGpu ? 0.35 : 0.05,
  });
  if (!isDarkGpu) glowMats.push(bladeMat);

  const bladeCount = 7;
  const bladeGeo = new THREE.BoxGeometry(radius * 0.56, radius * 0.18, 0.018);
  for (let i = 0; i < bladeCount; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.z = (i / bladeCount) * Math.PI * 2;
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.x = radius * 0.5;
    blade.rotation.x = 0.42;
    blade.rotation.z = 0.14;
    pivot.add(blade);
    rotor.add(pivot);
  }
  group.add(rotor);

  return { group, rotor };
}

function makeSleepZTexture(label, fontSize) {
  return createTextCanvasTexture(64, 64, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#bae6fd";
    ctx.font = `800 ${fontSize}px Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, w / 2, h / 2);
  });
}

function makeFurTextures(baseHex, lightHex, darkHex) {
  const cMap = document.createElement("canvas");
  cMap.width = 256;
  cMap.height = 256;
  const ctx = cMap.getContext("2d");

  const cBump = document.createElement("canvas");
  cBump.width = 256;
  cBump.height = 256;
  const bctx = cBump.getContext("2d");

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, 256, 256);

  // Deterministic pseudo-random plush strand generator
  let seed = 1337;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }

  for (let i = 0; i < 1800; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 5 + rand() * 8;
    const ang = -Math.PI / 2 + (rand() - 0.5) * 0.7;
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    const isLight = rand() > 0.45;

    ctx.strokeStyle = isLight ? lightHex : darkHex;
    ctx.globalAlpha = 0.25 + rand() * 0.35;
    ctx.lineWidth = 1.0 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    bctx.strokeStyle = isLight ? "#e5e5e5" : "#262626";
    bctx.globalAlpha = 0.35 + rand() * 0.4;
    bctx.lineWidth = 1.1 + rand() * 1.3;
    bctx.beginPath();
    bctx.moveTo(x, y);
    bctx.lineTo(x2, y2);
    bctx.stroke();
  }
  ctx.globalAlpha = 1;
  bctx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  return { map, bumpMap };
}

function makeFurShellAlphaTexture(density, seedOffset) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, 256, 256);

  let seed = 4242 + seedOffset;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }

  for (let i = 0; i < density; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1.3 + rand() * 2.1;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.75, r * 1.35, (rand() - 0.5) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 3.5);
  return tex;
}

function createPandaPlushie() {
  const plushie = new THREE.Group();

  const brownTex = makeFurTextures("#6b3b20", "#8b5231", "#462412");
  const orangeTex = makeFurTextures("#d95620", "#f27b42", "#9f360d");
  const creamTex = makeFurTextures("#faf3e8", "#ffffff", "#dfd1be");

  const brownFur = new THREE.MeshPhysicalMaterial({
    map: brownTex.map,
    bumpMap: brownTex.bumpMap,
    bumpScale: 0.022,
    roughness: 0.94,
    metalness: 0.0,
    sheen: 1.0,
    sheenRoughness: 0.78,
    sheenColor: new THREE.Color(0xb07550),
  });
  const orangeHood = new THREE.MeshPhysicalMaterial({
    map: orangeTex.map,
    bumpMap: orangeTex.bumpMap,
    bumpScale: 0.024,
    roughness: 0.92,
    metalness: 0.0,
    sheen: 1.0,
    sheenRoughness: 0.75,
    sheenColor: new THREE.Color(0xffa970),
  });
  const creamFur = new THREE.MeshPhysicalMaterial({
    map: creamTex.map,
    bumpMap: creamTex.bumpMap,
    bumpScale: 0.018,
    roughness: 0.90,
    metalness: 0.0,
    sheen: 1.0,
    sheenRoughness: 0.78,
    sheenColor: new THREE.Color(0xffffff),
  });

  const shellAlphas = [
    makeFurShellAlphaTexture(3200, 11),
    makeFurShellAlphaTexture(2000, 29),
  ];

  function makeShellMats(baseHex, sheenHex) {
    return shellAlphas.map(
      (alphaMap) =>
        new THREE.MeshPhysicalMaterial({
          color: baseHex,
          alphaMap,
          alphaTest: 0.42,
          roughness: 0.96,
          metalness: 0.0,
          sheen: 1.0,
          sheenRoughness: 0.78,
          sheenColor: new THREE.Color(sheenHex),
        })
    );
  }

  const brownShells = makeShellMats(0x754225, 0xb87b56);
  const orangeShells = makeShellMats(0xe05e27, 0xffae78);

  function addFurMesh(parent, geo, mat, shellMats, scaleArr, posArr, rotArr, castShadow) {
    const base = new THREE.Mesh(geo, mat);
    base.scale.set(scaleArr[0], scaleArr[1], scaleArr[2]);
    if (posArr) base.position.set(posArr[0], posArr[1], posArr[2]);
    if (rotArr) base.rotation.set(rotArr[0], rotArr[1], rotArr[2]);
    if (castShadow) base.castShadow = true;
    parent.add(base);

    const factors = [1.018, 1.036];
    for (let i = 0; i < shellMats.length; i++) {
      const s = new THREE.Mesh(geo, shellMats[i]);
      const f = factors[i];
      s.scale.set(scaleArr[0] * f, scaleArr[1] * f, scaleArr[2] * f);
      if (posArr) s.position.set(posArr[0], posArr[1], posArr[2]);
      if (rotArr) s.rotation.set(rotArr[0], rotArr[1], rotArr[2]);
      parent.add(s);
    }
    return base;
  }

  const darkPatch = new THREE.MeshStandardMaterial({ color: 0x1a1715, roughness: 0.78 });
  const eyeGloss = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.12, metalness: 0.2 });
  const catchlight = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const sleepLidMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xfca5a5, roughness: 0.9 });

  // Torso group (so breathing scales torso + fur shells uniformly)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.30, 0);
  plushie.add(torsoGroup);
  addFurMesh(torsoGroup, new THREE.SphereGeometry(0.32, 24, 20), brownFur, brownShells, [1.06, 0.96, 0.92], [0, 0, 0], null, true);

  const legGeo = new THREE.SphereGeometry(0.14, 16, 14);
  const armGeo = new THREE.SphereGeometry(0.115, 16, 14);
  for (const sx of [-1, 1]) {
    addFurMesh(plushie, legGeo, brownFur, brownShells, [0.95, 0.85, 1.35], [sx * 0.21, 0.12, 0.22], [0, sx * -0.25, 0], true);
    addFurMesh(plushie, armGeo, brownFur, brownShells, [0.9, 1.25, 0.9], [sx * 0.32, 0.36, 0.08], [0, 0, sx * 0.42], true);
  }

  // Head group pivoting at the neck (y = 0.56) for cozy sleeping tilt vs upright awake pose
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.56, 0);
  plushie.add(headGroup);

  addFurMesh(headGroup, new THREE.SphereGeometry(0.37, 26, 22), orangeHood, orangeShells, [1.08, 0.98, 0.88], [0, 0.20, -0.09], null, true);

  const earGeo = new THREE.SphereGeometry(0.11, 16, 12);
  for (const sx of [-1, 1]) {
    const earGroup = new THREE.Group();
    earGroup.position.set(sx * 0.28, 0.49, 0.0);
    earGroup.rotation.z = sx * -0.45;
    addFurMesh(earGroup, earGeo, orangeHood, orangeShells, [1.1, 0.9, 0.55], [0, 0, 0], null, false);
    const earIn = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), creamFur);
    earIn.scale.set(1.05, 0.85, 0.4);
    earIn.position.set(0, -0.01, 0.035);
    earGroup.add(earIn);
    headGroup.add(earGroup);
  }

  const miniMuzzle = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), creamFur);
  miniMuzzle.scale.set(1.3, 0.85, 0.6);
  miniMuzzle.position.set(0, 0.46, 0.20);
  headGroup.add(miniMuzzle);
  const miniNose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), darkPatch);
  miniNose.position.set(0, 0.47, 0.245);
  headGroup.add(miniNose);
  for (const sx of [-1, 1]) {
    const miniEye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), darkPatch);
    miniEye.position.set(sx * 0.06, 0.51, 0.21);
    headGroup.add(miniEye);
  }

  // Clean velvety plush face (no expanded shells over facial features)
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 20), creamFur);
  face.scale.set(1.12, 0.94, 0.82);
  face.position.set(0, 0.16, 0.16);
  headGroup.add(face);

  const openEyesGroup = new THREE.Group();
  const sleepEyesGroup = new THREE.Group();
  sleepEyesGroup.visible = false;
  headGroup.add(openEyesGroup);
  headGroup.add(sleepEyesGroup);

  const sleepArcGeo = new THREE.TorusGeometry(0.034, 0.0085, 10, 18, Math.PI);

  for (const sx of [-1, 1]) {
    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 14), darkPatch);
    patch.scale.set(0.95, 1.18, 0.42);
    patch.position.set(sx * 0.115, 0.18, 0.365);
    patch.rotation.z = sx * -0.25;
    headGroup.add(patch);

    // Open eyes (awake)
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), eyeGloss);
    eye.position.set(sx * 0.11, 0.19, 0.395);
    openEyesGroup.add(eye);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), catchlight);
    glint.position.set(sx * 0.118, 0.20, 0.422);
    openEyesGroup.add(glint);

    // Closed peaceful sleeping arcs (off / blink)
    const sleepArc = new THREE.Mesh(sleepArcGeo, sleepLidMat);
    sleepArc.position.set(sx * 0.115, 0.195, 0.398);
    sleepArc.rotation.z = Math.PI + sx * -0.18;
    sleepArc.rotation.x = -0.12;
    sleepEyesGroup.add(sleepArc);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), blushMat);
    cheek.scale.set(1.2, 0.7, 0.3);
    cheek.position.set(sx * 0.17, 0.10, 0.352);
    headGroup.add(cheek);
  }

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), darkPatch);
  nose.scale.set(1.3, 0.85, 0.7);
  nose.position.set(0, 0.115, 0.396);
  headGroup.add(nose);

  // Tiny drifting "z Z" sprites above head when sleeping (OFF state)
  const zSpecs = [
    { label: "z", size: 32, scale: 0.13, phase: 0.0, xOff: 0.22 },
    { label: "Z", size: 38, scale: 0.16, phase: 0.33, xOff: 0.30 },
    { label: "z", size: 30, scale: 0.12, phase: 0.66, xOff: 0.26 },
  ];
  const zSprites = zSpecs.map((spec) => {
    const mat = new THREE.SpriteMaterial({
      map: makeSleepZTexture(spec.label, spec.size),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(spec.scale, spec.scale, 1);
    plushie.add(sp);
    return { sprite: sp, mat, phase: spec.phase, xOff: spec.xOff };
  });

  function update(state, t, dt) {
    const isSleeping = state !== "online" && state !== "waking";
    const targetRx = isSleeping ? 0.22 : 0.0;
    const targetRz = isSleeping ? 0.11 : 0.0;
    const lerpRate = Math.min(1, dt * 5.0);

    headGroup.rotation.x += (targetRx - headGroup.rotation.x) * lerpRate;
    headGroup.rotation.z += (targetRz - headGroup.rotation.z) * lerpRate;

    if (isSleeping) {
      openEyesGroup.visible = false;
      sleepEyesGroup.visible = true;
      torsoGroup.scale.y = 1.0 + Math.sin(t * 1.6) * 0.035;
      for (const z of zSprites) {
        const p = (t * 0.35 + z.phase) % 1;
        z.sprite.visible = true;
        z.sprite.position.set(z.xOff + Math.sin(p * Math.PI * 2) * 0.04, 1.15 + p * 0.42, 0.20);
        z.mat.opacity = Math.sin(p * Math.PI) * 0.72;
      }
    } else {
      torsoGroup.scale.y = 1.0;
      for (const z of zSprites) {
        z.sprite.visible = false;
        z.mat.opacity = 0;
      }
      if (state === "online") {
        const blinkCycle = t % 4.5;
        const blinking = blinkCycle > 4.36;
        openEyesGroup.visible = !blinking;
        sleepEyesGroup.visible = blinking;
      } else {
        openEyesGroup.visible = true;
        sleepEyesGroup.visible = false;
      }
    }
  }

  return { group: plushie, update };
}

export function initTower3D({ container, onPowerClick, onCameraChange }) {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.60;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.04;

  function getDefaultCamPos() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const asp = w / h;
    const scale = asp < 0.78 ? 0.78 / asp : 1.0;
    return new THREE.Vector3(0.45 * scale, 2.85, 10.4 * scale);
  }

  const aspect = width / height;
  const camera = new THREE.PerspectiveCamera(34, aspect, 0.1, 100);
  const defaultTarget = new THREE.Vector3(0, 2.62, 0);
  const initialCamPos = getDefaultCamPos();
  camera.position.copy(initialCamPos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(defaultTarget);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_ROTATE,
  };
  controls.minDistance = 4.2;
  controls.maxDistance = Math.max(14.5, initialCamPos.length() * 1.45);
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = Math.PI * 0.54;
  controls.update();

  // Tuned Studio Lights (dark moody OFF state, clean balanced ON state)
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.045);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 0.16);
  keyLight.position.set(4.5, 8.2, 6.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -3.5;
  keyLight.shadow.camera.right = 3.5;
  keyLight.shadow.camera.top = 7;
  keyLight.shadow.camera.bottom = -1;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.08);
  rimLight.position.set(-5.0, 5.0, -5.0);
  scene.add(rimLight);

  // Matte dark studio desk disc
  const desk = new THREE.Mesh(
    new THREE.CircleGeometry(6.8, 64),
    new THREE.MeshStandardMaterial({ color: 0x0b121c, roughness: 0.82, metalness: 0.12 })
  );
  desk.rotation.x = -Math.PI / 2;
  desk.receiveShadow = true;
  scene.add(desk);

  const floorGlowMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const floorGlow = new THREE.Mesh(new THREE.RingGeometry(1.4, 2.8, 48), floorGlowMat);
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.y = 0.005;
  scene.add(floorGlow);

  // ==================== TOWER 300 CHASSIS ====================
  const tower = new THREE.Group();
  scene.add(tower);

  const whiteMetalMat = new THREE.MeshStandardMaterial({
    color: 0xe8edf3,
    roughness: 0.40,
    metalness: 0.08,
  });
  const whiteTrimMat = new THREE.MeshStandardMaterial({
    color: 0xdbe3ec,
    roughness: 0.42,
    metalness: 0.1,
  });
  const innerWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.46,
    metalness: 0.06,
  });
  const brushedSilverMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.25,
    metalness: 0.78,
  });
  const rubberBlackMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.85,
    metalness: 0.05,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.13,
    roughness: 0.05,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.92,
    depthWrite: false,
  });

  const glowMats = [];
  const fanRotors = [];

  // 4 Angled White Feet
  const footGeo = new THREE.BoxGeometry(0.46, 0.22, 0.42);
  for (const [fx, fz] of [
    [-1.12, 0.78],
    [1.12, 0.78],
    [-1.12, -0.78],
    [1.12, -0.78],
  ]) {
    const foot = new THREE.Mesh(footGeo, whiteTrimMat);
    foot.position.set(fx, 0.11, fz);
    foot.castShadow = true;
    foot.receiveShadow = true;
    tower.add(foot);
  }

  // Bottom Octagonal Base
  const baseBlock = createOctagonPrism(3.15, 2.45, 0.54, 0.82, whiteMetalMat);
  baseBlock.position.y = 0.22;
  tower.add(baseBlock);

  // Base perforated ventilation grilles
  const frontGrilleTex = makeGrilleTexture(14, 4, "#e8edf3", "#2b3648");
  const sideGrilleTex = makeGrilleTexture(5, 4, "#e8edf3", "#2b3648");
  const frontGrille = new THREE.Mesh(
    new THREE.PlaneGeometry(1.78, 0.46),
    new THREE.MeshStandardMaterial({ map: frontGrilleTex, roughness: 0.48 })
  );
  frontGrille.position.set(0, 0.62, 1.255);
  tower.add(frontGrille);

  for (const sx of [-1, 1]) {
    const chamferGrille = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.44),
      new THREE.MeshStandardMaterial({ map: sideGrilleTex, roughness: 0.48 })
    );
    chamferGrille.position.set(sx * 1.32, 0.62, 0.98);
    chamferGrille.rotation.y = sx * (Math.PI / 4);
    tower.add(chamferGrille);
  }

  // Front slanted white lip + thermaltake badge
  const lip = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.26, 0.34), whiteMetalMat);
  lip.position.set(0, 1.15, 1.04);
  lip.rotation.x = -0.35;
  tower.add(lip);

  const logoMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.23),
    new THREE.MeshStandardMaterial({ map: makeBrandLogoTexture(), transparent: true, roughness: 0.4 })
  );
  logoMesh.position.set(0, 1.16, 1.215);
  logoMesh.rotation.x = -0.35;
  tower.add(logoMesh);

  // Glossy 3D Acrylic Yellow Cloud ("笑口常开 / 马上有钱") & Blue-Bordered White Pony Charms
  function createAcrylicCharm(width, height, texture) {
    const grp = new THREE.Group();
    const mat = new THREE.MeshPhysicalMaterial({
      map: texture,
      alphaTest: 0.4,
      roughness: 0.16,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      side: THREE.DoubleSide,
    });
    const geo = new THREE.PlaneGeometry(width, height);
    for (const dz of [-0.012, 0, 0.012]) {
      const slice = new THREE.Mesh(geo, mat);
      slice.position.z = dz;
      grp.add(slice);
    }
    return grp;
  }

  const cloudCharm = createAcrylicCharm(0.60, 0.42, makeCloudCharmTexture());
  cloudCharm.position.set(-0.36, 1.15, 1.235);
  cloudCharm.rotation.x = -0.35;
  cloudCharm.rotation.z = 0.03;
  tower.add(cloudCharm);

  const horseCharm = createAcrylicCharm(0.66, 0.54, makeHorseCharmTexture());
  horseCharm.position.set(0.26, 1.21, 1.215);
  horseCharm.rotation.x = -0.35;
  horseCharm.rotation.z = -0.02;
  tower.add(horseCharm);

  // Interior White Honeycomb Floor Deck (trimmed to sit cleanly inside rear 45-deg chamfers)
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(2.42, 0.08, 1.74),
    new THREE.MeshStandardMaterial({ map: makeHoneycombTexture(), roughness: 0.52 })
  );
  deck.position.set(0, 1.36, -0.04);
  deck.receiveShadow = true;
  tower.add(deck);

  // Rear Motherboard Tray + Rubber Cable Routing Grommets + Top Cable Compartment
  const rearPanel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.65, 0.08), innerWhiteMat);
  rearPanel.position.set(0, 2.88, -1.2);
  rearPanel.receiveShadow = true;
  tower.add(rearPanel);

  const innerTray = new THREE.Mesh(new THREE.BoxGeometry(1.94, 3.36, 0.06), whiteTrimMat);
  innerTray.position.set(0, 2.88, -0.78);
  innerTray.receiveShadow = true;
  tower.add(innerTray);

  // Matte-black cable grommets on tray
  const grommetGeo = new THREE.BoxGeometry(0.12, 0.34, 0.04);
  for (const [gx, gy] of [
    [0.84, 3.42],
    [0.84, 2.75],
    [-0.58, 1.72],
    [0.42, 1.72],
  ]) {
    const g = new THREE.Mesh(grommetGeo, rubberBlackMat);
    g.position.set(gx, gy, -0.74);
    tower.add(g);
  }

  // Top rear cable-management plugs (Ethernet / DisplayPort / USB stubs above mobo)
  for (const [px, pw, col] of [
    [-0.36, 0.08, 0x94a3b8],
    [0.02, 0.10, 0x1e293b],
    [0.24, 0.11, 0x1e293b],
  ]) {
    const plug = new THREE.Mesh(
      new THREE.BoxGeometry(pw, 0.22, 0.12),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })
    );
    plug.position.set(px, 4.38, -0.62);
    tower.add(plug);
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(px, 4.48, -0.62),
          new THREE.Vector3(px + 0.04, 4.58, -0.82),
          new THREE.Vector3(px + 0.08, 4.42, -1.06),
        ]),
        10,
        0.022,
        8,
        false
      ),
      rubberBlackMat
    );
    tower.add(wire);
  }

  // Hidden top inner LED diffuser strip tucked under the top bezel
  const ledStripMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xbae6fd,
    emissiveIntensity: 0,
    roughness: 0.25,
  });
  glowMats.push(ledStripMat);
  const topLedStrip = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.022, 0.022), ledStripMat);
  topLedStrip.position.set(0, 4.67, 1.02);
  tower.add(topLedStrip);

  // See-through perforated white honeycomb side mesh panels for 360 rotation
  const sideHoneycombTex = makeSideHoneycombMeshTexture();
  const sideMeshMat = new THREE.MeshStandardMaterial({
    map: sideHoneycombTex,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    roughness: 0.42,
    metalness: 0.1,
  });
  const sideTopBottomGeo = new THREE.BoxGeometry(0.06, 0.10, 1.36);
  const sideFrontRearGeo = new THREE.BoxGeometry(0.06, 3.66, 0.09);

  for (const sx of [-1, 1]) {
    // 4 slim white perimeter frame bars forming a hollow window
    const topBar = new THREE.Mesh(sideTopBottomGeo, whiteMetalMat);
    topBar.position.set(sx * 1.54, 4.66, 0.005);
    tower.add(topBar);

    const botBar = new THREE.Mesh(sideTopBottomGeo, whiteMetalMat);
    botBar.position.set(sx * 1.54, 1.10, 0.005);
    tower.add(botBar);

    const frontBar = new THREE.Mesh(sideFrontRearGeo, whiteMetalMat);
    frontBar.position.set(sx * 1.54, 2.88, 0.64);
    tower.add(frontBar);

    const rearBar = new THREE.Mesh(sideFrontRearGeo, whiteMetalMat);
    rearBar.position.set(sx * 1.54, 2.88, -0.63);
    tower.add(rearBar);

    // Double-sided see-through hexagonal honeycomb mesh plane
    const sideMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 3.48), sideMeshMat);
    sideMesh.position.set(sx * 1.55, 2.88, 0.005);
    sideMesh.rotation.y = sx * (Math.PI / 2);
    tower.add(sideMesh);

    const rearChamfer = new THREE.Mesh(new THREE.BoxGeometry(0.76, 3.62, 0.08), whiteTrimMat);
    rearChamfer.position.set(sx * 1.3, 2.88, -0.94);
    rearChamfer.rotation.y = sx * -(Math.PI / 4);
    tower.add(rearChamfer);
  }

  // Outer Side White Pillars (pillarless front panoramic 3-pane glass)
  const pillarGeo = new THREE.BoxGeometry(0.075, 3.66, 0.075);
  for (const [px, pz, ry] of [
    [-1.53, 0.68, 0],
    [1.53, 0.68, 0],
  ]) {
    const p = new THREE.Mesh(pillarGeo, whiteMetalMat);
    p.position.set(px, 2.88, pz);
    p.rotation.y = ry;
    p.castShadow = true;
    tower.add(p);
  }

  // ==================== DETAILED ASUS TX GAMING MOTHERBOARD ====================
  const moboGroup = new THREE.Group();
  moboGroup.position.set(0.04, 2.96, -0.68);

  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(1.50, 2.58, 0.05),
    new THREE.MeshStandardMaterial({ map: makeWhitePcbTexture(), roughness: 0.48 })
  );
  pcb.receiveShadow = true;
  moboGroup.add(pcb);

  // 9 Perimeter Motherboard Standoff Screws
  for (const sx of [-0.67, 0, 0.67]) {
    for (const sy of [-1.18, 0, 1.18]) {
      const mScrew = new THREE.Mesh(sharedScrewGeo, sharedScrewMat);
      mScrew.rotation.x = Math.PI / 2;
      mScrew.position.set(sx, sy, 0.032);
      moboGroup.add(mScrew);
    }
  }

  // Multi-tiered Top TX GAMING VRM Heatsink + Milled Grooves
  const txVrm = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.44, 0.16),
    new THREE.MeshStandardMaterial({ map: makeTxVrmTexture(), roughness: 0.30, metalness: 0.16 })
  );
  txVrm.position.set(0, 0.94, 0.09);
  txVrm.castShadow = true;
  moboGroup.add(txVrm);

  const vrmFinRidge = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.06, 0.18), brushedSilverMat);
  vrmFinRidge.position.set(0, 1.18, 0.09);
  moboGroup.add(vrmFinRidge);

  // Sculpted Right VRM Heatsink
  const rightVrm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.14), whiteTrimMat);
  rightVrm.position.set(-0.56, 0.18, 0.07);
  moboGroup.add(rightVrm);

  // VRM Power Delivery Chokes & Solid Capacitors (top + left of socket)
  const chokeGeo = new THREE.BoxGeometry(0.052, 0.052, 0.045);
  const chokeMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.45 });
  const capGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.045, 12);
  const capMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.75 });
  for (let i = 0; i < 6; i++) {
    const cx = -0.34 + i * 0.095;
    const choke = new THREE.Mesh(chokeGeo, chokeMat);
    choke.position.set(cx, 0.62, 0.045);
    moboGroup.add(choke);
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.rotation.x = Math.PI / 2;
    cap.position.set(cx, 0.54, 0.045);
    moboGroup.add(cap);
  }
  for (let i = 0; i < 4; i++) {
    const cy = 0.02 + i * 0.11;
    const choke = new THREE.Mesh(chokeGeo, chokeMat);
    choke.position.set(-0.42, cy, 0.045);
    moboGroup.add(choke);
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.rotation.x = Math.PI / 2;
    cap.position.set(-0.34, cy, 0.045);
    moboGroup.add(cap);
  }

  // 4x DDR5 DIMM Slots + 2x Populated White ARGB RAM Sticks
  const emptySlotGeo = new THREE.BoxGeometry(0.024, 0.98, 0.045);
  const slotMat = new THREE.MeshStandardMaterial({ color: 0xdbe3ec, roughness: 0.5 });
  const latchGeo = new THREE.BoxGeometry(0.048, 0.036, 0.06);
  for (let s = 0; s < 4; s++) {
    const sx = 0.24 + s * 0.09;
    const slot = new THREE.Mesh(emptySlotGeo, slotMat);
    slot.position.set(sx, 0.18, 0.042);
    moboGroup.add(slot);

    for (const ly of [-0.33, 0.69]) {
      const latch = new THREE.Mesh(latchGeo, whiteTrimMat);
      latch.position.set(sx, ly, 0.05);
      moboGroup.add(latch);
    }

    if (s === 1 || s === 3) {
      const ramBody = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.96, 0.17), whiteMetalMat);
      ramBody.position.set(sx, 0.18, 0.105);
      ramBody.castShadow = true;
      moboGroup.add(ramBody);

      const ramTrim = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.28, 0.174), brushedSilverMat);
      ramTrim.position.set(sx, 0.18, 0.105);
      moboGroup.add(ramTrim);

      const ramRgbMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x7dd3fc,
        emissiveIntensity: 0,
        roughness: 0.2,
      });
      glowMats.push(ramRgbMat);
      const ramRgb = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.92, 0.036), ramRgbMat);
      ramRgb.position.set(sx, 0.18, 0.195);
      moboGroup.add(ramRgb);
    }
  }

  // 24-Pin ATX Connector + White Braided Cable Bundle with Combs
  const atxHeader = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.08), whiteTrimMat);
  atxHeader.position.set(0.66, 0.12, 0.06);
  moboGroup.add(atxHeader);

  const whiteCableMat = new THREE.MeshStandardMaterial({ color: 0xe6ecf3, roughness: 0.55 });
  for (let i = -2; i <= 2; i++) {
    const cable = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.68, 0.12 + i * 0.055, 0.08),
          new THREE.Vector3(0.84, 0.12 + i * 0.045, 0.14),
          new THREE.Vector3(0.88, -0.05 + i * 0.03, -0.04),
        ]),
        14,
        0.015,
        8,
        false
      ),
      whiteCableMat
    );
    moboGroup.add(cable);
  }
  const cableComb = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.24, 0.05), whiteMetalMat);
  cableComb.position.set(0.81, 0.12, 0.13);
  moboGroup.add(cableComb);

  // EPS 8-Pin CPU Power Cables at top-left
  for (const ex of [-0.52, -0.46]) {
    const epsCable = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(ex, 1.24, 0.04),
          new THREE.Vector3(ex, 1.38, 0.02),
          new THREE.Vector3(ex, 1.36, -0.10),
        ]),
        10,
        0.018,
        8,
        false
      ),
      whiteCableMat
    );
    moboGroup.add(epsCable);
  }

  // Armored Steel PCIe x16 Slot + Vertical Dark Riser Ribbon to GPU
  const pcieSlot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.055, 0.08), brushedSilverMat);
  pcieSlot.position.set(-0.22, -0.34, 0.055);
  moboGroup.add(pcieSlot);

  const riserRibbon = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.22, -0.34, 0.09),
        new THREE.Vector3(-0.56, -0.38, 0.18),
        new THREE.Vector3(-0.96, -0.48, 0.36),
      ]),
      14,
      0.028,
      6,
      false
    ),
    rubberBlackMat
  );
  riserRibbon.scale.y = 2.6;
  moboGroup.add(riserRibbon);

  // Multi-layer M.2 Thermal Armor + Mint Accent + CMOS Coin Battery
  const m2Armor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.56, 0.07), whiteMetalMat);
  m2Armor.position.set(-0.02, -0.72, 0.05);
  moboGroup.add(m2Armor);

  const m2Groove = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.03, 0.015),
    new THREE.MeshStandardMaterial({ color: 0x3d9b8f, roughness: 0.35 })
  );
  m2Groove.position.set(-0.02, -0.58, 0.088);
  moboGroup.add(m2Groove);

  const cmosBattery = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.022, 20), brushedSilverMat);
  cmosBattery.rotation.x = Math.PI / 2;
  cmosBattery.position.set(0.56, -0.68, 0.04);
  moboGroup.add(cmosBattery);

  // Bottom black pin headers
  for (const bx of [-0.46, -0.18, 0.14, 0.42]) {
    const hdr = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.05), rubberBlackMat);
    hdr.position.set(bx, -1.16, 0.045);
    moboGroup.add(hdr);
  }
  tower.add(moboGroup);

  // ==================== GIGABYTE GEFORCE RTX 4070 Ti GAMING OC (LEFT VERTICAL) ====================
  const gpuGroup = new THREE.Group();
  gpuGroup.position.set(-1.02, 2.86, -0.05);

  const gpuDarkMetal = new THREE.MeshStandardMaterial({ color: 0x1b212d, roughness: 0.40, metalness: 0.55 });
  const gpuTrimMat = new THREE.MeshStandardMaterial({ color: 0x333c4c, roughness: 0.34, metalness: 0.68 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xb87333, roughness: 0.24, metalness: 0.88 });

  // Main shroud core
  const gpuShroud = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.48, 0.88), gpuDarkMetal);
  gpuShroud.castShadow = true;
  gpuGroup.add(gpuShroud);

  // Layered beveled GAMING OC armor plates & silver side trim rails
  const armorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.34, 0.80), gpuTrimMat);
  armorPlate.position.set(-0.215, 0, 0);
  gpuGroup.add(armorPlate);

  for (const rz of [-0.41, 0.41]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.36, 0.045), brushedSilverMat);
    rail.position.set(-0.195, 0, rz);
    gpuGroup.add(rail);
  }

  // 3x GIGABYTE WINDFORCE RGB Halo Fans (visible through left glass & when rotating left)
  for (const gy of [-0.74, 0, 0.74]) {
    const gFan = createFanAssembly(0.28, glowMats, { dark: true, halo: true });
    gFan.group.rotation.y = -Math.PI / 2;
    gFan.group.position.set(-0.22, gy, 0);
    gpuGroup.add(gFan.group);
    fanRotors.push(gFan.rotor);
  }

  // Dense 26-fin Aluminum Heatsink Stack + 4 Gleaming Copper Heatpipes along inner spine
  const gpuFinGeo = new THREE.BoxGeometry(0.12, 0.022, 0.74);
  const gpuFinMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.34, metalness: 0.76 });
  for (let i = 0; i < 26; i++) {
    const fy = -1.14 + i * 0.091;
    const fin = new THREE.Mesh(gpuFinGeo, gpuFinMat);
    fin.position.set(0.22, fy, 0.01);
    gpuGroup.add(fin);
  }
  const pipeGeo = new THREE.CylinderGeometry(0.022, 0.022, 2.26, 12);
  for (const pz of [-0.18, -0.06, 0.06, 0.18]) {
    const pipe = new THREE.Mesh(pipeGeo, copperMat);
    pipe.position.set(0.23, 0, pz);
    gpuGroup.add(pipe);
  }

  // Top Steel I/O Bracket + DP/HDMI port details
  const ioBracket = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.90), brushedSilverMat);
  ioBracket.position.set(0, 1.26, 0);
  gpuGroup.add(ioBracket);
  for (const pz of [-0.24, -0.08, 0.08, 0.24]) {
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.10), rubberBlackMat);
    port.position.set(-0.04, 1.285, pz);
    gpuGroup.add(port);
  }

  // Rear Backplate with Screen Cooling lower vent cutout
  const backplateTop = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.48, 0.84), gpuTrimMat);
  backplateTop.position.set(0.22, 0.44, 0);
  gpuGroup.add(backplateTop);
  const backplateVent = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.76),
    new THREE.MeshStandardMaterial({ map: makeRadFinCoreTexture(), roughness: 0.5, metalness: 0.45 })
  );
  backplateVent.rotation.y = Math.PI / 2;
  backplateVent.position.set(0.238, -0.74, 0);
  gpuGroup.add(backplateVent);

  // Upper Front Illuminated GIGABYTE RGB Logo Plate (completely unobstructed!)
  const gigaTex = makeGigabyteLogoTexture();
  const gigaLogoMat = new THREE.MeshStandardMaterial({
    map: gigaTex,
    emissiveMap: gigaTex,
    emissive: 0x38bdf8,
    emissiveIntensity: 0,
    roughness: 0.25,
  });
  glowMats.push(gigaLogoMat);
  const gigaLogo = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.23), gigaLogoMat);
  gigaLogo.rotation.z = -Math.PI / 2;
  gigaLogo.position.set(-0.03, 0.58, 0.446);
  gpuGroup.add(gigaLogo);

  // Lower Front GEFORCE RTX Plate (completely unobstructed!)
  const rtxTex = makeGpuBadgeTexture();
  const gpuBadgeMat = new THREE.MeshStandardMaterial({
    map: rtxTex,
    emissiveMap: rtxTex,
    emissive: 0xffffff,
    emissiveIntensity: 0,
    roughness: 0.28,
  });
  glowMats.push(gpuBadgeMat);
  const gpuBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.24), gpuBadgeMat);
  gpuBadge.rotation.z = -Math.PI / 2;
  gpuBadge.position.set(-0.04, -0.48, 0.446);
  gpuGroup.add(gpuBadge);

  // Sleek RGB Accent Edge Strip along outer front spine
  const gpuLedStripMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x38bdf8,
    emissiveIntensity: 0,
    roughness: 0.2,
  });
  glowMats.push(gpuLedStripMat);
  const gpuLedStrip = new THREE.Mesh(new THREE.BoxGeometry(0.026, 2.05, 0.026), gpuLedStripMat);
  gpuLedStrip.position.set(-0.19, 0.02, 0.442);
  gpuGroup.add(gpuLedStrip);

  // Clean 12VHPWR Connector tucked in inner-right notch (zero logo occlusion!)
  const pwrPlug = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.10), rubberBlackMat);
  pwrPlug.position.set(0.16, -0.04, 0.34);
  gpuGroup.add(pwrPlug);

  for (const cz of [0.31, 0.36]) {
    const gpuCable = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.20, -0.06, cz),
          new THREE.Vector3(0.32, -0.46, cz - 0.04),
          new THREE.Vector3(0.28, -1.04, cz - 0.18),
          new THREE.Vector3(0.22, -1.48, -0.04),
        ]),
        16,
        0.022,
        8,
        false
      ),
      rubberBlackMat
    );
    gpuGroup.add(gpuCable);
  }
  tower.add(gpuGroup);

  // ==================== CENTER CIRCULAR AIO PUMP HEAD + LIVE LCD ====================
  const aioGroup = new THREE.Group();
  aioGroup.position.set(0.04, 3.06, -0.44);

  const aioBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.24, 32),
    new THREE.MeshStandardMaterial({ color: 0xdbe3ec, roughness: 0.24, metalness: 0.78 })
  );
  aioBody.rotation.x = Math.PI / 2;
  aioBody.castShadow = true;
  aioGroup.add(aioBody);

  // 4x Silver Mounting Thumbscrews around pump bracket
  for (const [bx, by] of [
    [-0.30, 0.30],
    [0.30, 0.30],
    [-0.30, -0.30],
    [0.30, -0.30],
  ]) {
    const bScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.06, 12), brushedSilverMat);
    bScrew.rotation.x = Math.PI / 2;
    bScrew.position.set(bx, by, -0.10);
    aioGroup.add(bScrew);
  }

  const aioRingMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x38bdf8,
    emissiveIntensity: 0,
    roughness: 0.2,
  });
  glowMats.push(aioRingMat);
  const aioRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 12, 36), aioRingMat);
  aioRing.position.z = 0.125;
  aioGroup.add(aioRing);

  const lcdCanvas = document.createElement("canvas");
  lcdCanvas.width = 256;
  lcdCanvas.height = 256;
  const lcdCtx = lcdCanvas.getContext("2d");
  const lcdTex = new THREE.CanvasTexture(lcdCanvas);
  lcdTex.colorSpace = THREE.SRGBColorSpace;
  const lcdMesh = new THREE.Mesh(new THREE.CircleGeometry(0.255, 32), new THREE.MeshBasicMaterial({ map: lcdTex }));
  lcdMesh.position.z = 0.126;
  aioGroup.add(lcdMesh);
  tower.add(aioGroup);

  function drawAioLcd(mode, progress) {
    const c = lcdCtx;
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = "#060911";
    c.fillRect(0, 0, 256, 256);

    if (mode === "off") {
      const g = c.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, "rgba(255,255,255,0.07)");
      g.addColorStop(0.5, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
    } else if (mode === "waking") {
      c.strokeStyle = "rgba(245, 158, 11, 0.28)";
      c.lineWidth = 10;
      c.beginPath();
      c.arc(128, 128, 102, 0, Math.PI * 2);
      c.stroke();

      c.strokeStyle = "#fbbf24";
      c.lineWidth = 10;
      c.lineCap = "round";
      c.beginPath();
      c.arc(128, 128, 102, progress, progress + Math.PI * 1.15);
      c.stroke();

      c.fillStyle = "#fde68a";
      c.font = "800 40px monospace";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("BOOT", 128, 130);
    } else if (mode === "online") {
      const rg = c.createRadialGradient(128, 128, 20, 128, 128, 120);
      rg.addColorStop(0, "#0c2538");
      rg.addColorStop(1, "#050b14");
      c.fillStyle = rg;
      c.fillRect(0, 0, 256, 256);

      c.strokeStyle = "#38bdf8";
      c.lineWidth = 9;
      c.beginPath();
      c.arc(128, 128, 104, 0, Math.PI * 2);
      c.stroke();

      c.fillStyle = "#ffffff";
      c.font = "800 66px Arial, sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("38°", 132, 122);

      c.fillStyle = "#7dd3fc";
      c.font = "700 20px monospace";
      c.fillText("CPU COOL", 128, 178);
    }
    lcdTex.needsUpdate = true;
  }
  drawAioLcd("off", 0);

  // ==================== RIGHT 240mm WHITE RADIATOR + 2x LOWER FANS + PERFORATED BACK ====================
  const radGroup = new THREE.Group();
  radGroup.position.set(1.12, 2.58, -0.02);
  radGroup.rotation.y = -Math.PI / 2 + 0.24;

  // Hollow white radiator frame (top manifold end-tank, bottom tank, left/right rails)
  const radTopTank = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.40, 0.26), whiteMetalMat);
  radTopTank.position.set(0, 0.96, -0.13);
  radTopTank.castShadow = true;
  radGroup.add(radTopTank);

  const radBotTank = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.26), whiteMetalMat);
  radBotTank.position.set(0, -1.08, -0.13);
  radBotTank.castShadow = true;
  radGroup.add(radBotTank);

  const radRailGeo = new THREE.BoxGeometry(0.07, 1.88, 0.26);
  for (const rx of [-0.425, 0.425]) {
    const rail = new THREE.Mesh(radRailGeo, whiteMetalMat);
    rail.position.set(rx, -0.06, -0.13);
    rail.castShadow = true;
    radGroup.add(rail);
  }

  // See-through perforated honeycomb radiator backing (matches side panel transparency)
  const radBackMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.84), sideMeshMat);
  radBackMesh.position.set(0, -0.06, -0.24);
  radGroup.add(radBackMesh);

  // Subtle internal radiator coolant channels visible through the honeycomb holes
  const channelGeo = new THREE.BoxGeometry(0.024, 1.76, 0.04);
  const channelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.55 });
  for (const cx of [-0.24, 0, 0.24]) {
    const ch = new THREE.Mesh(channelGeo, channelMat);
    ch.position.set(cx, -0.06, -0.14);
    radGroup.add(ch);
  }

  // G1/4 Brushed Silver Compression Fittings on top manifold tank (above the 2 fans)
  for (const fx of [-0.15, 0.15]) {
    const fitting = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.12, 16), brushedSilverMat);
    fitting.rotation.x = Math.PI / 2;
    fitting.position.set(fx, 0.96, 0.05);
    radGroup.add(fitting);
  }

  // Only 2 lower white fans on the 240mm radiator
  for (const fy of [-0.62, 0.26]) {
    const f = createFanAssembly(0.42, glowMats);
    f.group.position.set(0, fy, 0.05);
    radGroup.add(f.group);
    fanRotors.push(f.rotor);
  }
  tower.add(radGroup);

  // 2x Top White Exhaust Fans
  for (const fx of [-0.46, 0.46]) {
    const tf = createFanAssembly(0.41, glowMats);
    tf.group.rotation.x = Math.PI / 2;
    tf.group.position.set(fx, 4.58, -0.12);
    tower.add(tf.group);
    fanRotors.push(tf.rotor);
  }

  // Twin Curved White Braided Coolant Tubes -> Top Manifold G1/4 Fittings (clear of fans)
  radGroup.updateMatrixWorld(true);
  const radFit1 = new THREE.Vector3(-0.15, 0.96, 0.07).applyMatrix4(radGroup.matrixWorld);
  const radFit2 = new THREE.Vector3(0.15, 0.96, 0.07).applyMatrix4(radGroup.matrixWorld);

  const tubeMat = new THREE.MeshStandardMaterial({ color: 0xecf1f7, roughness: 0.48, metalness: 0.04 });
  for (const [py, pz] of [
    [3.16, -0.34],
    [2.98, -0.32],
  ]) {
    const elbow = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.09, 14), brushedSilverMat);
    elbow.rotation.z = Math.PI / 2;
    elbow.position.set(0.28, py, pz);
    tower.add(elbow);
  }
  const tubeCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.28, 3.16, -0.34),
    new THREE.Vector3(0.54, 3.66, -0.12),
    new THREE.Vector3(0.84, 3.74, 0.06),
    radFit1,
  ]);
  const tubeCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.28, 2.98, -0.32),
    new THREE.Vector3(0.58, 3.48, -0.08),
    new THREE.Vector3(0.88, 3.62, -0.02),
    radFit2,
  ]);
  for (const curve of [tubeCurve1, tubeCurve2]) {
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.048, 12, false), tubeMat);
    tube.castShadow = true;
    tower.add(tube);
  }
  // White tube alignment comb on the mid-arc
  const tubeComb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.14), whiteMetalMat);
  tubeComb.position.set(0.60, 3.55, -0.09);
  tubeComb.rotation.z = -0.35;
  tower.add(tubeComb);

  // Cute 3D Panda in Red-Panda Hoodie Plushie sitting on the honeycomb deck
  const plushie = createPandaPlushie();
  plushie.group.position.set(0.02, 1.40, 0.24);
  tower.add(plushie.group);

  // Interior Chamber PointLights (controlled by power state)
  const chamberLightMain = new THREE.PointLight(0xdbeafe, 0, 5.5, 1.6);
  chamberLightMain.position.set(0.05, 3.6, 0.35);
  tower.add(chamberLightMain);

  const chamberLightSide = new THREE.PointLight(0x7dd3fc, 0, 4.5, 1.8);
  chamberLightSide.position.set(0.75, 2.6, 0.2);
  tower.add(chamberLightSide);

  const gpuGlowLight = new THREE.PointLight(0x38bdf8, 0, 2.6, 1.8);
  gpuGlowLight.position.set(-1.26, 3.1, 0.38);
  tower.add(gpuGlowLight);

  // ==================== 3-PANE PILLARLESS TEMPERED GLASS ====================
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.06, 3.58), glassMat);
  frontGlass.position.set(0, 2.88, 1.19);
  tower.add(frontGlass);

  const glassSeamMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    depthWrite: false,
  });
  const seamGeo = new THREE.BoxGeometry(0.012, 3.58, 0.012);

  for (const sx of [-1, 1]) {
    const bevelGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.73, 3.58), glassMat);
    bevelGlass.position.set(sx * 1.285, 2.88, 0.935);
    bevelGlass.rotation.y = sx * (Math.PI / 4);
    tower.add(bevelGlass);

    const seam = new THREE.Mesh(seamGeo, glassSeamMat);
    seam.position.set(sx * 1.03, 2.88, 1.19);
    tower.add(seam);
  }

  // ==================== TOP OCTAGONAL HOOD & INTERACTIVE FRONT I/O ====================
  const hood = createOctagonPrism(3.15, 2.45, 0.54, 0.42, whiteMetalMat);
  hood.position.y = 4.70;
  tower.add(hood);

  const hoodCap = createOctagonPrism(2.85, 2.15, 0.48, 0.12, whiteTrimMat);
  hoodCap.position.y = 5.12;
  tower.add(hoodCap);

  const ioGroup = new THREE.Group();
  ioGroup.position.set(0, 4.92, 1.255);
  tower.add(ioGroup);

  const pwrLedMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    emissive: 0x38bdf8,
    emissiveIntensity: 0,
    roughness: 0.2,
  });
  const pwrLed = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), pwrLedMat);
  pwrLed.position.set(-0.56, 0.03, 0);
  ioGroup.add(pwrLed);

  const hddLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3 })
  );
  hddLed.position.set(-0.56, -0.04, 0);
  ioGroup.add(hddLed);

  const powerBtnGroup = new THREE.Group();
  powerBtnGroup.position.set(-0.40, 0, 0.01);
  ioGroup.add(powerBtnGroup);

  const pwrRingMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.4,
    roughness: 0.25,
  });
  const pwrRing = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.014, 12, 28), pwrRingMat);
  powerBtnGroup.add(pwrRing);

  const pwrCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.074, 0.074, 0.024, 28),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.1 })
  );
  pwrCap.rotation.x = Math.PI / 2;
  powerBtnGroup.add(pwrCap);

  const pwrHitbox = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  powerBtnGroup.add(pwrHitbox);

  const resetBtn = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.08, 0.02), whiteTrimMat);
  resetBtn.position.set(-0.24, 0, 0.005);
  ioGroup.add(resetBtn);

  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
  const usbBlue = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 });
  for (const ay of [-0.04, 0.04]) {
    const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12), darkMetal);
    jack.rotation.x = Math.PI / 2;
    jack.position.set(-0.08, ay, 0.005);
    ioGroup.add(jack);
  }
  for (const ux of [0.10, 0.26]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.14, 0.02), darkMetal);
    frame.position.set(ux, 0, 0.004);
    ioGroup.add(frame);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.11, 0.026), usbBlue);
    tongue.position.set(ux - 0.008, 0, 0.006);
    ioGroup.add(tongue);
  }
  const usbc = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.09, 0.02), darkMetal);
  usbc.position.set(0.42, 0, 0.005);
  ioGroup.add(usbc);

  // ==================== STATE & INTERACTION ====================
  let currentState = "off";
  let targetLight = 0;
  let currentLight = 0;
  let targetFanSpeed = 0;
  let currentFanSpeed = 0;
  let hoverPower = false;
  let lastLcdRedraw = 0;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const activePointers = new Set();
  let wasMultiTouch = false;
  let downX = 0;
  let downY = 0;
  let tapRecords = [];
  let resettingView = false;
  const resetCamTarget = new THREE.Vector3();

  function updatePointer(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  renderer.domElement.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const isHit = raycaster.intersectObject(pwrHitbox, false).length > 0;
    if (isHit !== hoverPower) {
      hoverPower = isHit;
      renderer.domElement.style.cursor = isHit ? "pointer" : "grab";
    }
  });

  renderer.domElement.addEventListener("pointerdown", (e) => {
    activePointers.add(e.pointerId);
    if (activePointers.size > 1) {
      wasMultiTouch = true;
      tapRecords = [];
    } else if (e.isPrimary) {
      wasMultiTouch = false;
      downX = e.clientX;
      downY = e.clientY;
    }
    if (!hoverPower) renderer.domElement.style.cursor = "grabbing";
  });

  const _btnWorldPos = new THREE.Vector3();
  function getPowerButtonScreenPos() {
    powerBtnGroup.updateWorldMatrix(true, false);
    powerBtnGroup.getWorldPosition(_btnWorldPos);
    _btnWorldPos.project(camera);
    const rect = renderer.domElement.getBoundingClientRect();
    return {
      x: rect.left + (_btnWorldPos.x * 0.5 + 0.5) * rect.width,
      y: rect.top + (-_btnWorldPos.y * 0.5 + 0.5) * rect.height,
    };
  }

  controls.addEventListener("start", () => {
    resettingView = false;
  });

  controls.addEventListener("change", () => {
    if (onCameraChange) onCameraChange(getPowerButtonScreenPos());
  });

  function clearPointer(pointerId) {
    activePointers.delete(pointerId);
    if (activePointers.size === 0) {
      wasMultiTouch = false;
    }
  }

  renderer.domElement.addEventListener("pointercancel", (e) => {
    clearPointer(e.pointerId);
  });

  renderer.domElement.addEventListener("pointerup", (e) => {
    const multiTouchGesture = wasMultiTouch || activePointers.size > 1;
    clearPointer(e.pointerId);
    if (multiTouchGesture || !e.isPrimary) return;

    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    renderer.domElement.style.cursor = hoverPower ? "pointer" : "grab";
    if (moved < 12) {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.intersectObject(pwrHitbox, false).length > 0) {
        tapRecords = [];
        onPowerClick(getPowerButtonScreenPos());
        return;
      }

      const now = performance.now();
      tapRecords = tapRecords.filter(
        (tap) => now - tap.t < 700 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 60
      );
      tapRecords.push({ t: now, x: e.clientX, y: e.clientY });
      if (tapRecords.length >= 3) {
        tapRecords = [];
        resetView();
      }
    }
  });

  function setState(nextState) {
    if (currentState === nextState) return;
    currentState = nextState;
    if (nextState === "online") {
      targetLight = 1.0;
      targetFanSpeed = 7.5;
      drawAioLcd("online", 0);
    } else if (nextState === "waking") {
      targetLight = 0.65;
      targetFanSpeed = 10.0;
      drawAioLcd("waking", 0);
    } else {
      targetLight = 0.0;
      targetFanSpeed = 0.0;
      currentFanSpeed = 0.0;
      drawAioLcd("off", 0);
    }
  }

  function resetView() {
    resetCamTarget.copy(getDefaultCamPos());
    resettingView = true;
  }

  function handleResize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    controls.maxDistance = Math.max(14.5, getDefaultCamPos().length() * 1.45);
    if (onCameraChange) onCameraChange(getPowerButtonScreenPos());
  }
  const ro = new ResizeObserver(handleResize);
  ro.observe(container);

  const clock = new THREE.Clock();
  let animId = 0;

  function animate() {
    animId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    currentLight += (targetLight - currentLight) * Math.min(1, dt * 4.5);
    if (currentState === "online" || currentState === "waking") {
      currentFanSpeed += (targetFanSpeed - currentFanSpeed) * Math.min(1, dt * 3.2);
    } else {
      currentFanSpeed = 0.0;
    }

    const pulse = currentState === "waking" ? 0.75 + 0.25 * Math.sin(t * 5.0) : 1.0;
    const activeGlow = currentLight * pulse;

    hemiLight.intensity = 0.045 + activeGlow * 0.155;
    keyLight.intensity = 0.16 + activeGlow * 0.46;
    rimLight.intensity = 0.08 + activeGlow * 0.16;
    chamberLightMain.intensity = activeGlow * 1.15;
    chamberLightSide.intensity = activeGlow * 0.75;
    gpuGlowLight.intensity = activeGlow * 0.55;
    floorGlowMat.opacity = activeGlow * 0.10;
    scene.environmentIntensity = 0.04 + activeGlow * 0.19;

    for (const m of glowMats) {
      m.emissiveIntensity = activeGlow * 0.58;
    }

    if (currentState === "online") {
      pwrLedMat.emissive.setHex(0x38bdf8);
      pwrLedMat.emissiveIntensity = 1.1;
      pwrRingMat.emissive.setHex(0x10b981);
      pwrRingMat.emissiveIntensity = hoverPower ? 1.1 : 0.48;
    } else if (currentState === "waking") {
      pwrLedMat.emissive.setHex(0xf59e0b);
      pwrLedMat.emissiveIntensity = 0.65 + 0.65 * Math.sin(t * 7);
      pwrRingMat.emissive.setHex(0xf59e0b);
      pwrRingMat.emissiveIntensity = 0.85;
    } else {
      pwrLedMat.emissiveIntensity = 0;
      pwrRingMat.emissive.setHex(0x38bdf8);
      pwrRingMat.emissiveIntensity = hoverPower ? 1.0 : 0.16 + 0.16 * Math.sin(t * 2.4);
    }

    const targetScale = hoverPower ? 1.1 : 1.0;
    powerBtnGroup.scale.lerp(new THREE.Vector3(targetScale, targetScale, 1), 0.2);

    if ((currentState === "online" || currentState === "waking") && currentFanSpeed > 0.01) {
      for (const rotor of fanRotors) {
        rotor.rotation.z -= currentFanSpeed * dt;
      }
    }

    plushie.update(currentState, t, dt);

    if (currentState === "waking" && t - lastLcdRedraw > 0.05) {
      lastLcdRedraw = t;
      drawAioLcd("waking", t * 4.2);
    }

    if (resettingView) {
      const ease = Math.min(1, dt * 10);
      camera.position.lerp(resetCamTarget, ease);
      controls.target.lerp(defaultTarget, ease);
      if (
        camera.position.distanceTo(resetCamTarget) < 0.015 &&
        controls.target.distanceTo(defaultTarget) < 0.015
      ) {
        camera.position.copy(resetCamTarget);
        controls.target.copy(defaultTarget);
        resettingView = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();

  return {
    setState,
    resetView,
    getPowerButtonScreenPos,
    dispose() {
      cancelAnimationFrame(animId);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
    },
  };
}
