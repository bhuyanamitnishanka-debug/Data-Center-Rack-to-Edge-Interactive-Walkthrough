import * as THREE from 'three';
import type { RackEquipmentGroup } from '../data/simulatorModel';

function configureColorTexture(canvas: HTMLCanvasElement, maxAnisotropy: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates crisp vertical U-ruler markings (U1 bottom → U42 top) for the front rack rails.
 */
export function createURulerTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0D1715';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle vertical metal edge
  ctx.fillStyle = '#253833';
  ctx.fillRect(0, 0, 6, canvas.height);
  ctx.fillRect(canvas.width - 6, 0, 6, canvas.height);

  const slotH = canvas.height / 42;
  ctx.font = '600 13px "Source Code Pro", monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  for (let u = 1; u <= 42; u++) {
    const yBottom = canvas.height - (u - 1) * slotH;
    const yMid = yBottom - slotH / 2;

    // Divider line
    ctx.strokeStyle = u % 5 === 0 ? '#E8C477' : '#26443B';
    ctx.lineWidth = u % 5 === 0 ? 1.6 : 0.8;
    ctx.beginPath();
    ctx.moveTo(8, yBottom);
    ctx.lineTo(canvas.width - 8, yBottom);
    ctx.stroke();

    // Cage-nut holes left & right
    ctx.fillStyle = '#040908';
    ctx.fillRect(14, yMid - 3, 6, 6);
    ctx.fillRect(canvas.width - 20, yMid - 3, 6, 6);

    if (u === 1 || u === 42 || u % 2 === 0) {
      ctx.fillStyle = u % 10 === 0 || u === 42 || u === 1 ? '#E8C477' : '#7FA396';
      ctx.fillText(`U${u}`, canvas.width / 2, yMid);
    }
  }

  return configureColorTexture(canvas, maxAnisotropy);
}

/**
 * Generates high-detail front bezel textures for each rack equipment group.
 */
export function createBezelTexture(
  eq: RackEquipmentGroup,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const heightPx = Math.max(96, (eq.uEnd - eq.uStart + 1) * 64);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = Math.min(512, heightPx);
  const ctx = canvas.getContext('2d')!;

  const W = canvas.width;
  const H = canvas.height;

  // Base dark anodized chassis
  ctx.fillStyle = eq.chassisColor;
  ctx.fillRect(0, 0, W, H);

  // Outer recessed trim
  ctx.strokeStyle = '#2B423B';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, W - 8, H - 8);

  if (eq.bezelStyle === 'storage') {
    // 24-bay NVMe grid
    const cols = 12;
    const rows = 2;
    const padX = 28;
    const padY = 20;
    const gap = 5;
    const cellW = (W - padX * 2 - gap * (cols - 1)) / cols;
    const cellH = (H - padY * 2 - gap * (rows - 1)) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = padX + c * (cellW + gap);
        const y = padY + r * (cellH + gap);
        ctx.fillStyle = '#0D1513';
        ctx.fillRect(x, y, cellW, cellH);
        ctx.strokeStyle = '#334F46';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x, y, cellW, cellH);
        // Tiny status tick
        ctx.fillStyle = (c + r) % 5 === 0 ? '#E8C477' : '#A3E635';
        ctx.fillRect(x + 4, y + 6, cellW - 8, 4);
        // Vent slots
        ctx.fillStyle = '#1B2D28';
        for (let s = 0; s < 4; s++) {
          ctx.fillRect(x + 5, y + 18 + s * 10, cellW - 10, 4);
        }
      }
    }
  } else if (eq.bezelStyle === 'cpu' || eq.bezelStyle === 'gpu') {
    const unitCount = eq.bezelStyle === 'gpu' ? 4 : 4;
    const gap = 8;
    const rowH = (H - 20 - gap * (unitCount - 1)) / unitCount;
    for (let i = 0; i < unitCount; i++) {
      const y = 10 + i * (rowH + gap);
      ctx.fillStyle = '#0F1816';
      ctx.fillRect(18, y, W - 36, rowH);
      ctx.strokeStyle = '#2F4D44';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(18, y, W - 36, rowH);

      // Perforated honeycomb air intake grille
      ctx.fillStyle = '#050B09';
      const cols = eq.bezelStyle === 'gpu' ? 18 : 22;
      const gW = (W - 150) / cols;
      for (let c = 0; c < cols; c++) {
        ctx.fillRect(82 + c * gW, y + 12, gW - 5, rowH - 24);
      }

      // Accent strip
      ctx.fillStyle = eq.accentColor;
      ctx.fillRect(28, y + rowH / 2 - 5, 22, 10);

      // Small telemetry bar tick
      ctx.fillStyle = eq.bezelStyle === 'gpu' ? '#14B8A6' : '#E8C477';
      ctx.fillRect(W - 58, y + 14, 24, 5);
      ctx.fillStyle = '#6EE7B7';
      ctx.fillRect(W - 58, y + rowH - 19, 14, 5);
    }
  } else if (eq.bezelStyle === 'cdu') {
    // Coolant Distribution Unit with dual manifold gauges & teal piping graphics
    ctx.fillStyle = '#0C1C1B';
    ctx.fillRect(18, 18, W - 36, H - 36);
    ctx.strokeStyle = '#14B8A6';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, W - 36, H - 36);

    // Supply & Return labels
    ctx.fillStyle = '#14B8A6';
    ctx.font = '700 22px "Source Code Pro", monospace';
    ctx.fillText('CDU · LIQUID LOOP', 40, 56);

    // Dual circular pump dial motifs
    [130, 250].forEach((cx, idx) => {
      ctx.beginPath();
      ctx.arc(cx, H * 0.58, 42, 0, Math.PI * 2);
      ctx.fillStyle = '#071413';
      ctx.fill();
      ctx.strokeStyle = idx === 0 ? '#06B6D4' : '#F59E0B';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = '#ECF3EE';
      ctx.font = '600 13px "Source Code Pro", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(idx === 0 ? 'SUP' : 'RET', cx, H * 0.58 + 5);
      ctx.textAlign = 'left';
    });

    // Vertical sight-glass tube graphic
    ctx.fillStyle = '#14B8A6';
    ctx.fillRect(W - 120, 48, 22, H - 96);
    ctx.fillStyle = '#0B3A35';
    ctx.fillRect(W - 84, 48, 22, H - 96);
  } else if (eq.bezelStyle === 'switch' || eq.bezelStyle === 'edge') {
    // Dense QSFP-DD / optical ports
    const portRows = eq.bezelStyle === 'switch' ? 2 : 1;
    const cols = eq.bezelStyle === 'switch' ? 16 : 10;
    const padX = 28;
    const padY = eq.bezelStyle === 'switch' ? 24 : 20;
    const gap = 6;
    const pW = (W - padX * 2 - gap * (cols - 1)) / cols;
    const pH = (H - padY * 2 - gap * (portRows - 1)) / portRows;
    for (let r = 0; r < portRows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = padX + c * (pW + gap);
        const y = padY + r * (pH + gap);
        ctx.fillStyle = '#04090B';
        ctx.fillRect(x, y, pW, pH);
        ctx.strokeStyle = c % 4 === 0 ? eq.accentColor : '#2C4952';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(x, y, pW, pH);
        if (c % 2 === 0) {
          ctx.fillStyle = eq.bezelStyle === 'switch' ? '#3B82F6' : '#06B6D4';
          ctx.fillRect(x + 3, y + 3, pW - 6, 4);
        }
      }
    }
  } else {
    // UPS, Battery, PDU, BMC clean louvered rack bezel
    ctx.fillStyle = '#0E1715';
    ctx.fillRect(20, 18, W - 40, H - 36);
    for (let y = 32; y < H - 32; y += 16) {
      ctx.fillStyle = '#060B0A';
      ctx.fillRect(36, y, W - 180, 7);
    }
    // Small diagnostic readout screen box
    ctx.fillStyle = '#04120F';
    ctx.fillRect(W - 126, H * 0.25, 92, H * 0.5);
    ctx.strokeStyle = eq.accentColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 126, H * 0.25, 92, H * 0.5);
    ctx.fillStyle = eq.accentColor;
    ctx.font = '700 18px "Source Code Pro", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(eq.shortName.toUpperCase().slice(0, 6), W - 80, H * 0.5 + 6);
    ctx.textAlign = 'left';
  }

  // Label badge bottom-left corner
  ctx.fillStyle = 'rgba(7, 26, 22, 0.88)';
  ctx.fillRect(10, H - 28, Math.min(210, eq.shortName.length * 11 + 66), 20);
  ctx.fillStyle = '#E8C477';
  ctx.font = '600 12px "Source Code Pro", monospace';
  ctx.fillText(`U${eq.uStart}–${eq.uEnd}  ${eq.shortName.toUpperCase()}`, 18, H - 14);

  return configureColorTexture(canvas, maxAnisotropy);
}

/**
 * Generates a subtle radial contact shadow beneath the 42U rack cabinet.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 122);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.34)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a subtle raised-floor data center tile grid texture.
 */
export function createFloorGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#071713';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tile bevel lines
  ctx.strokeStyle = '#14332A';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);

  ctx.strokeStyle = '#0E2620';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 128, 0);
    ctx.lineTo(i * 128, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * 128);
    ctx.lineTo(512, i * 128);
    ctx.stroke();
  }

  // Perforated cold-aisle subtle dot motif
  ctx.fillStyle = '#0C211C';
  for (let x = 24; x < 512; x += 32) {
    for (let y = 24; y < 512; y += 32) {
      ctx.fillRect(x, y, 4, 4);
    }
  }

  const tex = configureColorTexture(canvas, maxAnisotropy);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  return tex;
}
