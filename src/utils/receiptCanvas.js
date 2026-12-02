function clampText(text, maxChars) {
  const str = String(text || '').trim();
  if (str.length <= maxChars) return str;
  return `${str.slice(0, maxChars - 1).trimEnd()}…`;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 6) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let currentY = y;
  let linesDrawn = 0;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      if (linesDrawn + 1 >= maxLines) {
        ctx.fillText(clampText(`${line} ${words.slice(i).join(' ')}`, line.length + 1), x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line, x, currentY);
      linesDrawn += 1;
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }

  if (line && linesDrawn < maxLines) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

const VERDICT_COLORS = {
  'MASTERSTROKE 🎯': { border: '#10B981', bg: 'rgba(16, 185, 129, 0.16)', text: '#34D399' },
  'BOLD GAMBLE ⚡': { border: '#F59E0B', bg: 'rgba(245, 158, 11, 0.16)', text: '#FBBF24' },
  'HIGH RISK ⚠️': { border: '#FB923C', bg: 'rgba(251, 146, 60, 0.16)', text: '#FDBA74' },
  'TRAP WALKED INTO ❌': { border: '#EF4444', bg: 'rgba(239, 68, 68, 0.16)', text: '#F87171' },
};

export function generateReceiptPngDataUrl(receipt) {
  const width = 1080;
  const height = 1120;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Background stadium gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#0B0F17');
  bgGrad.addColorStop(0.55, '#111827');
  bgGrad.addColorStop(1, '#090D14');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle floodlight glow top-right
  const glow = ctx.createRadialGradient(880, 110, 20, 880, 110, 420);
  glow.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
  glow.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Outer card frame
  drawRoundedRect(ctx, 44, 44, width - 88, height - 88, 28);
  ctx.fillStyle = '#131A26';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#243147';
  ctx.stroke();

  // Header brand + match context
  ctx.fillStyle = '#10B981';
  ctx.font = '700 22px Inter, system-ui, sans-serif';
  ctx.fillText('DUGOUTCALL • TACTICAL RECEIPT', 88, 108);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 22px JetBrains Mono, monospace';
  ctx.fillText(receipt.matchSnapshot || 'IND vs AUS • LIVE DEATH OVERS', 88, 146);

  // Captain IQ Pill top-right
  const iqText = `CAPTAIN IQ ${receipt.captainIQ >= 0 ? receipt.captainIQ : 100}`;
  drawRoundedRect(ctx, width - 300, 84, 212, 52, 26);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
  ctx.fill();
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#34D399';
  ctx.font = '700 20px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(iqText, width - 194, 117);
  ctx.textAlign = 'left';

  // Divider
  ctx.strokeStyle = '#233044';
  ctx.beginPath();
  ctx.moveTo(88, 180);
  ctx.lineTo(width - 88, 180);
  ctx.stroke();

  // User Call Box
  drawRoundedRect(ctx, 88, 212, width - 176, 146, 18);
  ctx.fillStyle = '#0D131E';
  ctx.fill();
  ctx.strokeStyle = '#243147';
  ctx.stroke();

  ctx.fillStyle = '#64748B';
  ctx.font = '700 18px Inter, system-ui, sans-serif';
  ctx.fillText('YOUR DUGOUT CALL', 116, 250);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 26px Inter, system-ui, sans-serif';
  wrapText(ctx, `"${clampText(receipt.userCall, 88)}"`, 116, 294, width - 232, 34, 2);

  // Verdict Stamp
  const palette = VERDICT_COLORS[receipt.callRating] || VERDICT_COLORS['BOLD GAMBLE ⚡'];
  drawRoundedRect(ctx, 88, 390, 390, 56, 14);
  ctx.fillStyle = palette.bg;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = palette.text;
  ctx.font = '800 24px JetBrains Mono, monospace';
  ctx.fillText(receipt.callRating || 'BOLD GAMBLE ⚡', 112, 426);

  // Delta badge next to verdict
  const deltaPrefix = receipt.captainIQDelta >= 0 ? '+' : '';
  ctx.fillStyle = receipt.captainIQDelta >= 0 ? '#34D399' : '#F87171';
  ctx.font = '700 22px JetBrains Mono, monospace';
  ctx.fillText(`${deltaPrefix}${receipt.captainIQDelta} IQ`, 504, 426);

  // Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 38px Space Grotesk, Inter, sans-serif';
  let y = wrapText(ctx, receipt.headline || 'TACTICAL CO-PILOT VERDICT', 88, 504, width - 176, 46, 2);

  // Stat Receipt body
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 25px Inter, system-ui, sans-serif';
  y = wrapText(ctx, receipt.tacticalBreakdown || '', 88, y + 14, width - 176, 36, 4);

  // Upside & Danger boxes
  const boxTop = Math.min(Math.max(y + 20, 705), 765);
  const halfW = (width - 176 - 24) / 2;

  drawRoundedRect(ctx, 88, boxTop, halfW, 170, 16);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
  ctx.stroke();

  ctx.fillStyle = '#34D399';
  ctx.font = '700 18px Inter, system-ui, sans-serif';
  ctx.fillText('UPSIDE', 112, boxTop + 38);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '500 21px Inter, system-ui, sans-serif';
  wrapText(ctx, receipt.upside || receipt.riskReward?.upside || '', 112, boxTop + 74, halfW - 48, 28);

  drawRoundedRect(ctx, 88 + halfW + 24, boxTop, halfW, 170, 16);
  ctx.fillStyle = 'rgba(239, 68, 68, 0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.35)';
  ctx.stroke();

  ctx.fillStyle = '#F87171';
  ctx.font = '700 18px Inter, system-ui, sans-serif';
  ctx.fillText('DANGER', 112 + halfW + 24, boxTop + 38);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '500 21px Inter, system-ui, sans-serif';
  wrapText(ctx, receipt.danger || receipt.riskReward?.danger || '', 112 + halfW + 24, boxTop + 74, halfW - 48, 28);

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = '600 20px JetBrains Mono, monospace';
  ctx.fillText(`PROJECTED OVER: ${receipt.projectedRunsThisOver || '7–10 runs'}`, 88, height - 106);

  ctx.fillStyle = '#94A3B8';
  ctx.textAlign = 'right';
  ctx.fillText('dugoutcall.ai', width - 88, height - 106);

  return canvas.toDataURL('image/png');
}
