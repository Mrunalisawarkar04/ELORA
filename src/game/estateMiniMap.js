/**
 * estateMiniMap.js
 * Renders a crisp, always-visible corner radar map of the extended ÉLORIA château,
 * showing all rooms, East Conservatory, Secret Garden, Reflecting Pool, Gazebo, Lake Pier,
 * active challenge beacons, and the Prince/Princess's live position & facing arrow.
 */

const WORLD_BOUNDS = {
  minX: -62,
  maxX: 34,
  minZ: -86,
  maxZ: 38
};

export function createEstateMiniMap(canvas) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) {
    return { update() {} };
  }

  function toMap(wx, wz, size) {
    const pad = 7;
    const spanX = WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX;
    const spanZ = WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ;
    const scale = (size - pad * 2) / Math.max(spanX, spanZ);
    const offsetX = (size - spanX * scale) * 0.5;
    const offsetY = (size - spanZ * scale) * 0.5;
    return [
      offsetX + (wx - WORLD_BOUNDS.minX) * scale,
      offsetY + (wz - WORLD_BOUNDS.minZ) * scale,
      scale
    ];
  }

  function drawBox(wx1, wz1, wx2, wz2, size, fill, stroke) {
    const [x1, y1] = toMap(wx1, wz1, size);
    const [x2, y2] = toMap(wx2, wz2, size);
    ctx.fillStyle = fill;
    ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
    }
  }

  function update({ playerPos, playerYaw, challenges, completedChallenges, nextChallengeId, elapsed }) {
    const rect = canvas.getBoundingClientRect();
    const cssSize = Math.max(96, Math.round(rect.width || 132));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== cssSize * dpr || canvas.height !== cssSize * dpr) {
      canvas.width = cssSize * dpr;
      canvas.height = cssSize * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = '#09101c';
    ctx.fillRect(0, 0, cssSize, cssSize);

    // Alpine Lake (west)
    drawBox(-62, -86, -45, 38, cssSize, 'rgba(42, 95, 120, 0.42)');

    // Main Chateau Plateau
    drawBox(-44, -84, 34, 36, cssSize, 'rgba(30, 48, 38, 0.48)');

    // Moat & Drawbridge
    drawBox(-12, 14, 12, 23, cssSize, 'rgba(44, 100, 122, 0.58)');
    drawBox(-4, 23, 4, 36, cssSize, 'rgba(196, 184, 161, 0.35)');
    drawBox(-1.8, 13.8, 1.8, 23.2, cssSize, 'rgba(180, 154, 105, 0.6)');

    // Inner Courtyard & Fountain
    drawBox(-14.2, -12.4, 11.2, 7.6, cssSize, 'rgba(212, 202, 181, 0.25)', 'rgba(212, 202, 181, 0.45)');
    const [fx, fy, scale] = toMap(-1.5, -2.2, cssSize);
    ctx.fillStyle = 'rgba(116, 188, 210, 0.72)';
    ctx.beginPath();
    ctx.arc(fx, fy, Math.max(2.2, 2.8 * scale), 0, Math.PI * 2);
    ctx.fill();

    // Grand Hall + Secret Key Chamber
    drawBox(-23.5, -34.6, 20.5, -12.6, cssSize, 'rgba(180, 154, 105, 0.22)', 'rgba(212, 202, 181, 0.6)');
    drawBox(5, -38.6, 15, -34.6, cssSize, 'rgba(180, 154, 105, 0.3)', 'rgba(212, 202, 181, 0.5)');

    // Forgotten Library (-29.5 .. -19.5, -13.5 .. -1.5)
    drawBox(-29.5, -13.5, -19.5, -1.5, cssSize, 'rgba(155, 115, 70, 0.32)', 'rgba(212, 202, 181, 0.5)');

    // Secret Garden (-43.6 .. -30.0, -14.0 .. +1.0)
    drawBox(-43.6, -14.0, -30.0, 1.0, cssSize, 'rgba(63, 107, 69, 0.5)', 'rgba(155, 196, 150, 0.55)');

    // East Royal Conservatory (19 .. 31, -8.5 .. 3.5)
    drawBox(11, -4, 19.5, -1, cssSize, 'rgba(196, 184, 161, 0.32)');
    drawBox(19, -8.5, 31, 3.5, cssSize, 'rgba(92, 148, 122, 0.38)', 'rgba(212, 202, 181, 0.55)');

    // Balcony, Garden Path & Cliff Pier
    drawBox(-38.8, 1.1, -19.2, 3.1, cssSize, 'rgba(196, 184, 161, 0.3)');
    drawBox(-44, 2.6, -22.5, 5.2, cssSize, 'rgba(196, 184, 161, 0.25)');
    drawBox(-60.4, -1.4, -51.6, 3.0, cssSize, 'rgba(212, 202, 181, 0.55)');

    // Rear Reflecting Pool & Moonlight Gazebo
    drawBox(-18, -75, 15, -50, cssSize, 'rgba(54, 118, 140, 0.55)', 'rgba(212, 202, 181, 0.35)');
    drawBox(-5, -85, 2, -78, cssSize, 'rgba(180, 154, 105, 0.42)', 'rgba(212, 202, 181, 0.55)');

    // Challenge Beacons
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4.5);
    for (const ch of challenges) {
      const done = completedChallenges.has(ch.id);
      const isNext = ch.id === nextChallengeId;
      const [cx, cy] = toMap(ch.pos[0], ch.pos[2], cssSize);

      if (!done) {
        if (isNext) {
          ctx.strokeStyle = `rgba(245, 212, 128, ${0.45 + pulse * 0.45})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, 4.2 + pulse * 2.2, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = isNext ? '#ffe18c' : '#6ee7b7';
        ctx.beginPath();
        ctx.arc(cx, cy, isNext ? 2.8 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Player Position & Facing Arrow
    const [px, py] = toMap(playerPos.x, playerPos.z, cssSize);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-playerYaw);

    ctx.fillStyle = 'rgba(244, 241, 233, 0.22)';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = '#b49a69';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, 5.5);
    ctx.lineTo(-4, -4);
    ctx.lineTo(0, -2);
    ctx.lineTo(4, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  return { update };
}
