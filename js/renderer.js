(function (root) {
  'use strict';

  const Geometry = root.PortalTab.Geometry;

  function getActiveTheme() {
    const t = document.documentElement && document.documentElement.dataset
      ? document.documentElement.dataset.theme
      : 'purple';
    return t === 'burgundy' || t === 'light' || t === 'purple' ? t : 'purple';
  }

  const DARK_PALETTES = {
    purple: {
      baseStops: ['#08070d', '#0d0818', '#06050a'],
      aurora: [
        ['rgba(139, 92, 246, 0.24)', 'rgba(139, 92, 246, 0)'],
        ['rgba(168, 85, 247, 0.18)', 'rgba(168, 85, 247, 0)'],
        ['rgba(255, 255, 255, 0.08)', 'rgba(255, 255, 255, 0)'],
        ['rgba(124, 58, 237, 0.15)', 'rgba(8, 7, 13, 0)'],
      ],
      shaftMid: 'rgba(196, 181, 253, ',
      shaftAlphaScale: 0.22,
      prismFill0: 'rgba(255, 255, 255, 0.1)',
      prismFill1: [
        'rgba(168, 85, 247, 0.11)',
        'rgba(124, 58, 237, 0.12)',
        'rgba(233, 213, 255, 0.09)',
        'rgba(139, 92, 246, 0.1)',
      ],
      prismStroke: [
        'rgba(255, 255, 255, 0.26)',
        'rgba(192, 132, 252, 0.34)',
        'rgba(255, 255, 255, 0.22)',
        'rgba(167, 139, 250, 0.3)',
      ],
      prismInner: 'rgba(255, 255, 255, 0.2)',
      ringStroke0: 'rgba(192, 132, 252, 0.24)',
      ringStroke1: 'rgba(255, 255, 255, 0.18)',
      ringInner: 'rgba(255, 255, 255, 0.14)',
      gridLine: 'rgba(255, 255, 255, 0.055)',
      gridDot: 'rgba(216, 180, 254, 0.24)',
      radarMajor: 'rgba(192, 132, 252, 0.28)',
      radarMinor: 'rgba(255, 255, 255, 0.13)',
      radarTick: 'rgba(233, 213, 255, 0.34)',
      boxLine: 'rgba(255, 255, 255, 0.1)',
      cornerBracket: 'rgba(233, 213, 255, 0.56)',
      edgeGlows: {
        left: 'rgba(168, 85, 247, ',
        right: 'rgba(192, 132, 252, ',
        top: 'rgba(255, 255, 255, ',
        bottom: 'rgba(139, 92, 246, ',
      },
      edgeGlowFade: 'rgba(8, 7, 13, 0)',
      wallOuter: 'rgba(255, 255, 255, 0.2)',
      wallInner: 'rgba(192, 132, 252, 0.42)',
      curtainStops: ['rgba(168, 85, 247, ', 'rgba(192, 132, 252, ', 'rgba(255, 255, 255, ', 'rgba(8, 7, 13, 0)'],
      waveStroke: 'rgba(255, 255, 255, 0.94)',
      waveShadow: 'rgba(192, 132, 252, 0.85)',
      coreStops: ['#7e22ce', '#c084fc', '#ffffff'],
      chevronStroke: 'rgba(255, 255, 255, ',
      moteColors: ['rgba(255, 255, 255, ', 'rgba(192, 132, 252, ', 'rgba(147, 51, 234, '],
      pillBg: 'rgba(14, 10, 24, 0.88)',
      pillBorder: 'rgba(255, 255, 255, 0.55)',
      pillText: '#ffffff',
      rippleInnerHighlight: 'rgba(255, 255, 255, ',
      trailStops: [
        [124, 58, 237],
        [192, 132, 252],
        [255, 255, 255],
      ],
      trailFilament: 'rgba(255, 255, 255, ',
      shadow0: 'rgba(0, 0, 0, 0.55)',
      shadow1: 'rgba(147, 51, 234, 0.22)',
      halo: ['rgba(192, 132, 252, ', 'rgba(124, 58, 237, ', 'rgba(255, 255, 255, 0.08)', 'rgba(8, 7, 13, 0)'],
      gyroRear0: 'rgba(255, 255, 255, 0.36)',
      gyroRear1: 'rgba(192, 132, 252, 0.42)',
      sphereStops: ['#ffffff', '#f3e8ff', '#a855f7', '#581c87', '#1e1036', '#090611'],
      rimCaustic: ['rgba(255, 255, 255, 0.45)', 'rgba(192, 132, 252, 0)', 'rgba(168, 85, 247, 0.62)'],
      swirl0: 'rgba(255, 255, 255, 0.58)',
      swirl1: 'rgba(216, 180, 254, 0.52)',
      crescent: 'rgba(255, 255, 255, 0.3)',
      specTint: 'rgba(255, 255, 255, 0.98)',
      shellOutline0: 'rgba(255, 255, 255, 0.9)',
      shellOutline1: 'rgba(192, 132, 252, 0.58)',
      gyroFrontStops: ['rgba(255, 255, 255, 0.9)', 'rgba(192, 132, 252, 0.95)', 'rgba(124, 58, 237, 0.85)'],
      gyroNodeFill: '#ffffff',
      gyroNodeStroke: '#a855f7',
      gyroFrontInner: 'rgba(233, 213, 255, 0.72)',
      slingshotAnchor: 'rgba(255, 255, 255, 0.45)',
      slingshotGauge: ['#7e22ce', '#c084fc', '#ffffff'],
      slingshotTether: 'rgba(216, 180, 254, 0.78)',
      slingshotDotStroke: '#c084fc',
      slingshotTraj: ['#9333ea', '#c084fc', '#ffffff'],
      slingshotArrow: '#f3e8ff',
      slingshotPillBg: 'rgba(16, 12, 28, 0.92)',
      slingshotPillBorder: 'rgba(255, 255, 255, 0.52)',
      slingshotPillText: '#ffffff',
      waitingRing0: 'rgba(192, 132, 252, ',
      waitingRing1: 'rgba(255, 255, 255, 0.34)',
      waitingTitle: '#ffffff',
      waitingSub: 'rgba(233, 213, 255, 0.8)',
    },
    burgundy: {
      baseStops: ['#0a0507', '#16070d', '#070305'],
      aurora: [
        ['rgba(159, 18, 57, 0.28)', 'rgba(159, 18, 57, 0)'],
        ['rgba(190, 18, 60, 0.2)', 'rgba(190, 18, 60, 0)'],
        ['rgba(253, 164, 175, 0.1)', 'rgba(253, 164, 175, 0)'],
        ['rgba(136, 19, 55, 0.16)', 'rgba(10, 5, 7, 0)'],
      ],
      shaftMid: 'rgba(254, 205, 211, ',
      shaftAlphaScale: 0.18,
      prismFill0: 'rgba(255, 228, 230, 0.09)',
      prismFill1: [
        'rgba(190, 18, 60, 0.14)',
        'rgba(136, 19, 55, 0.16)',
        'rgba(244, 63, 94, 0.11)',
        'rgba(159, 18, 57, 0.13)',
      ],
      prismStroke: [
        'rgba(253, 164, 175, 0.28)',
        'rgba(225, 29, 72, 0.32)',
        'rgba(255, 228, 230, 0.22)',
        'rgba(244, 114, 148, 0.28)',
      ],
      prismInner: 'rgba(255, 228, 230, 0.18)',
      ringStroke0: 'rgba(244, 63, 94, 0.24)',
      ringStroke1: 'rgba(253, 164, 175, 0.2)',
      ringInner: 'rgba(255, 228, 230, 0.13)',
      gridLine: 'rgba(244, 114, 148, 0.075)',
      gridDot: 'rgba(253, 164, 175, 0.24)',
      radarMajor: 'rgba(225, 29, 72, 0.3)',
      radarMinor: 'rgba(253, 164, 175, 0.14)',
      radarTick: 'rgba(254, 205, 211, 0.34)',
      boxLine: 'rgba(253, 164, 175, 0.11)',
      cornerBracket: 'rgba(254, 205, 211, 0.54)',
      edgeGlows: {
        left: 'rgba(190, 18, 60, ',
        right: 'rgba(225, 29, 72, ',
        top: 'rgba(253, 164, 175, ',
        bottom: 'rgba(159, 18, 57, ',
      },
      edgeGlowFade: 'rgba(10, 5, 7, 0)',
      wallOuter: 'rgba(244, 114, 148, 0.24)',
      wallInner: 'rgba(254, 205, 211, 0.34)',
      curtainStops: ['rgba(159, 18, 57, ', 'rgba(225, 29, 72, ', 'rgba(253, 164, 175, ', 'rgba(10, 5, 7, 0)'],
      waveStroke: 'rgba(254, 205, 211, 0.94)',
      waveShadow: 'rgba(225, 29, 72, 0.85)',
      coreStops: ['#881337', '#e11d48', '#fecdd3'],
      chevronStroke: 'rgba(255, 228, 230, ',
      moteColors: ['rgba(255, 228, 230, ', 'rgba(251, 113, 133, ', 'rgba(190, 18, 60, '],
      pillBg: 'rgba(22, 7, 12, 0.9)',
      pillBorder: 'rgba(253, 164, 175, 0.55)',
      pillText: '#fff1f2',
      rippleInnerHighlight: 'rgba(255, 228, 230, ',
      trailStops: [
        [136, 19, 55],
        [225, 29, 72],
        [254, 205, 211],
      ],
      trailFilament: 'rgba(255, 241, 242, ',
      shadow0: 'rgba(0, 0, 0, 0.6)',
      shadow1: 'rgba(190, 18, 60, 0.24)',
      halo: ['rgba(225, 29, 72, ', 'rgba(159, 18, 57, ', 'rgba(254, 205, 211, 0.09)', 'rgba(10, 5, 7, 0)'],
      gyroRear0: 'rgba(254, 205, 211, 0.36)',
      gyroRear1: 'rgba(244, 114, 148, 0.42)',
      sphereStops: ['#fff7ed', '#fecdd3', '#be123c', '#881337', '#380716', '#100308'],
      rimCaustic: ['rgba(254, 215, 170, 0.42)', 'rgba(244, 63, 94, 0)', 'rgba(251, 113, 133, 0.55)'],
      swirl0: 'rgba(255, 228, 230, 0.52)',
      swirl1: 'rgba(253, 186, 116, 0.44)',
      crescent: 'rgba(254, 205, 211, 0.28)',
      specTint: 'rgba(255, 247, 237, 0.96)',
      shellOutline0: 'rgba(254, 205, 211, 0.86)',
      shellOutline1: 'rgba(225, 29, 72, 0.6)',
      gyroFrontStops: ['rgba(254, 215, 170, 0.88)', 'rgba(251, 113, 133, 0.95)', 'rgba(159, 18, 57, 0.88)'],
      gyroNodeFill: '#fff7ed',
      gyroNodeStroke: '#e11d48',
      gyroFrontInner: 'rgba(254, 205, 211, 0.7)',
      slingshotAnchor: 'rgba(253, 164, 175, 0.45)',
      slingshotGauge: ['#881337', '#e11d48', '#fecdd3'],
      slingshotTether: 'rgba(253, 164, 175, 0.78)',
      slingshotDotStroke: '#fb7185',
      slingshotTraj: ['#9f1239', '#e11d48', '#fecdd3'],
      slingshotArrow: '#ffe4e6',
      slingshotPillBg: 'rgba(26, 9, 15, 0.92)',
      slingshotPillBorder: 'rgba(253, 164, 175, 0.52)',
      slingshotPillText: '#fff1f2',
      waitingRing0: 'rgba(225, 29, 72, ',
      waitingRing1: 'rgba(253, 164, 175, 0.34)',
      waitingTitle: '#fff1f2',
      waitingSub: 'rgba(254, 205, 211, 0.8)',
    },
  };

  function createRenderer(canvas) {
    const ctx = canvas.getContext('2d', { alpha: true });
    let width = 0;
    let height = 0;
    let dpr = 1;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width || root.innerWidth));
      height = Math.max(1, Math.round(rect.height || root.innerHeight));
      dpr = Math.min(Math.max(root.devicePixelRatio || 1, 1), 2.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width, height, dpr };
    }

    function drawPolygon(cx, cy, radius, sides, rotation) {
      ctx.beginPath();
      for (let i = 0; i < sides; i += 1) {
        const a = rotation + (i / sides) * Math.PI * 2;
        const px = cx + Math.cos(a) * radius;
        const py = cy + Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }

    function drawChamberBackdrop(links, timeSec, reducedMotion, theme) {
      ctx.clearRect(0, 0, width, height);

      const minDim = Math.min(width, height);
      const t = reducedMotion ? 0 : timeSec;
      const pal = DARK_PALETTES[theme];

      // 1. Base chamber gradient
      const base = ctx.createLinearGradient(0, 0, width, height);
      if (pal) {
        base.addColorStop(0, pal.baseStops[0]);
        base.addColorStop(0.5, pal.baseStops[1]);
        base.addColorStop(1, pal.baseStops[2]);
      } else {
        base.addColorStop(0, '#e8f3ff');
        base.addColorStop(0.5, '#f5f8ff');
        base.addColorStop(1, '#e9fbf5');
      }
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, width, height);

      // Soft aurora pools drifting gently in the chamber
      const auroraPools = [
        {
          cx: width * (0.18 + Math.sin(t * 0.22) * 0.04),
          cy: height * (0.2 + Math.cos(t * 0.18) * 0.03),
          r: Math.max(width, height) * 0.48,
          c0: pal ? pal.aurora[0][0] : 'rgba(125, 211, 252, 0.34)',
          c1: pal ? pal.aurora[0][1] : 'rgba(125, 211, 252, 0)',
        },
        {
          cx: width * (0.82 + Math.cos(t * 0.19) * 0.04),
          cy: height * (0.78 + Math.sin(t * 0.24) * 0.03),
          r: Math.max(width, height) * 0.46,
          c0: pal ? pal.aurora[1][0] : 'rgba(110, 231, 183, 0.3)',
          c1: pal ? pal.aurora[1][1] : 'rgba(110, 231, 183, 0)',
        },
        {
          cx: width * (0.76 + Math.sin(t * 0.16) * 0.03),
          cy: height * (0.18 + Math.cos(t * 0.21) * 0.03),
          r: Math.max(width, height) * 0.38,
          c0: pal ? pal.aurora[2][0] : 'rgba(196, 181, 253, 0.28)',
          c1: pal ? pal.aurora[2][1] : 'rgba(196, 181, 253, 0)',
        },
        {
          cx: width * 0.5,
          cy: height * 0.48,
          r: minDim * 0.62,
          c0: pal ? pal.aurora[3][0] : 'rgba(255, 255, 255, 0.65)',
          c1: pal ? pal.aurora[3][1] : 'rgba(255, 255, 255, 0)',
        },
      ];

      for (const pool of auroraPools) {
        const g = ctx.createRadialGradient(pool.cx, pool.cy, 8, pool.cx, pool.cy, pool.r);
        g.addColorStop(0, pool.c0);
        g.addColorStop(1, pool.c1);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Crisp luminous light shafts sweeping diagonally
      ctx.save();
      const shaftScale = pal ? pal.shaftAlphaScale : 1;
      const shaftConfigs = [
        { x: width * 0.14, w: width * 0.14, a: 0.28 * shaftScale, drift: Math.sin(t * 0.25) * 14 },
        { x: width * 0.48, w: width * 0.18, a: 0.22 * shaftScale, drift: Math.cos(t * 0.18) * 18 },
        { x: width * 0.78, w: width * 0.11, a: 0.18 * shaftScale, drift: Math.sin(t * 0.21 + 1.4) * 12 },
      ];
      for (const s of shaftConfigs) {
        const sx = s.x + s.drift;
        const grad = ctx.createLinearGradient(sx, 0, sx + width * 0.22, height);
        grad.addColorStop(0, 'rgba(255, 255, 255, ' + s.a.toFixed(3) + ')');
        grad.addColorStop(0.55, (pal ? pal.shaftMid : 'rgba(224, 242, 254, ') + (s.a * 0.42).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx + s.w, 0);
        ctx.lineTo(sx + s.w + height * 0.34, height);
        ctx.lineTo(sx + height * 0.28, height);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. Softly drifting layered translucent geometric refraction prisms & glass rings
      ctx.save();
      const prisms = [
        {
          bx: 0.22, by: 0.34, r: minDim * 0.15, sides: 6,
          rot: t * 0.08 + 0.3, dx: Math.sin(t * 0.32) * 12, dy: Math.cos(t * 0.26) * 8,
          fill0: pal ? pal.prismFill0 : 'rgba(255, 255, 255, 0.38)',
          fill1: pal ? pal.prismFill1[0] : 'rgba(56, 189, 248, 0.08)',
          stroke: pal ? pal.prismStroke[0] : 'rgba(14, 165, 233, 0.18)',
        },
        {
          bx: 0.78, by: 0.36, r: minDim * 0.12, sides: 3,
          rot: -t * 0.11 + 0.8, dx: Math.cos(t * 0.27) * 10, dy: Math.sin(t * 0.3) * 10,
          fill0: pal ? pal.prismFill0 : 'rgba(255, 255, 255, 0.36)',
          fill1: pal ? pal.prismFill1[1] : 'rgba(139, 92, 246, 0.09)',
          stroke: pal ? pal.prismStroke[1] : 'rgba(124, 58, 237, 0.17)',
        },
        {
          bx: 0.7, by: 0.72, r: minDim * 0.14, sides: 4,
          rot: t * 0.06 + 0.65, dx: Math.sin(t * 0.22 + 2) * 10, dy: Math.cos(t * 0.29 + 1) * 9,
          fill0: pal ? pal.prismFill0 : 'rgba(255, 255, 255, 0.34)',
          fill1: pal ? pal.prismFill1[2] : 'rgba(16, 185, 129, 0.09)',
          stroke: pal ? pal.prismStroke[2] : 'rgba(16, 185, 129, 0.18)',
        },
        {
          bx: 0.28, by: 0.72, r: minDim * 0.09, sides: 6,
          rot: -t * 0.09 + 1.1, dx: Math.cos(t * 0.34 + 0.5) * 9, dy: Math.sin(t * 0.23) * 7,
          fill0: pal ? pal.prismFill0 : 'rgba(255, 255, 255, 0.4)',
          fill1: pal ? pal.prismFill1[3] : 'rgba(99, 102, 241, 0.08)',
          stroke: pal ? pal.prismStroke[3] : 'rgba(79, 70, 229, 0.15)',
        },
      ];

      for (const p of prisms) {
        const px = width * p.bx + p.dx;
        const py = height * p.by + p.dy;
        const pg = ctx.createLinearGradient(px - p.r, py - p.r, px + p.r, py + p.r);
        pg.addColorStop(0, p.fill0);
        pg.addColorStop(1, p.fill1);
        drawPolygon(px, py, p.r, p.sides, p.rot);
        ctx.fillStyle = pg;
        ctx.fill();
        ctx.strokeStyle = p.stroke;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        // Inner refractive facet echo
        drawPolygon(px, py, p.r * 0.64, p.sides, p.rot + Math.PI / p.sides);
        ctx.strokeStyle = pal ? pal.prismInner : 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Drifting translucent glass rings
      const rings = [
        {
          cx: width * 0.16 + Math.cos(t * 0.2) * 8,
          cy: height * 0.62 + Math.sin(t * 0.22) * 6,
          r: minDim * 0.16,
          stroke: pal ? pal.ringStroke0 : 'rgba(14, 165, 233, 0.12)',
        },
        {
          cx: width * 0.85 + Math.sin(t * 0.18) * 10,
          cy: height * 0.22 + Math.cos(t * 0.2) * 6,
          r: minDim * 0.13,
          stroke: pal ? pal.ringStroke1 : 'rgba(124, 58, 237, 0.11)',
        },
      ];
      for (const ring of rings) {
        ctx.strokeStyle = ring.stroke;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ring.cx, ring.cy, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = pal ? pal.ringInner : 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(ring.cx, ring.cy, ring.r - 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Crisp architectural drafting gridlines
      ctx.save();
      const step = 48;
      const offsetX = (width % step) / 2;
      const offsetY = (height % step) / 2;

      ctx.strokeStyle = pal ? pal.gridLine : 'rgba(100, 116, 139, 0.085)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = offsetX; x < width; x += step) {
        const px = Math.round(x) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
      }
      for (let y = offsetY; y < height; y += step) {
        const py = Math.round(y) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
      }
      ctx.stroke();

      // Tiny intersection crosshair dots on major grid
      ctx.fillStyle = pal ? pal.gridDot : 'rgba(71, 85, 105, 0.14)';
      const major = step * 2;
      for (let x = offsetX; x < width; x += major) {
        for (let y = offsetY; y < height; y += major) {
          ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
        }
      }

      // 5. Subtle concentric radar rings around the chamber center
      const cx = width * 0.5;
      const cy = height * 0.5;
      const radarRadii = [minDim * 0.14, minDim * 0.27, minDim * 0.4];
      radarRadii.forEach((rad, idx) => {
        if (rad < 28) return;
        ctx.strokeStyle = idx === 1
          ? (pal ? pal.radarMajor : 'rgba(14, 165, 233, 0.13)')
          : (pal ? pal.radarMinor : 'rgba(100, 116, 139, 0.1)');
        ctx.lineWidth = 1.1;
        if (idx === 1) ctx.setLineDash([5, 7]);
        else ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Subtle radial drafting spokes on dark themes for cosmic-grid depth
      if (pal) {
        ctx.strokeStyle = pal.gridLine;
        ctx.lineWidth = 1;
        const spokeOuter = Math.max(width, height) * 0.72;
        for (let i = 0; i < 12; i += 1) {
          const a = (i / 12) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * radarRadii[0], cy + Math.sin(a) * radarRadii[0]);
          ctx.lineTo(cx + Math.cos(a) * spokeOuter, cy + Math.sin(a) * spokeOuter);
          ctx.stroke();
        }
      }

      // Subtle compass tick marks on outer radar ring
      const outerR = radarRadii[2];
      if (outerR > 60) {
        ctx.strokeStyle = pal ? pal.radarTick : 'rgba(59, 130, 246, 0.18)';
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 24; i += 1) {
          const a = (i / 24) * Math.PI * 2 + t * 0.025;
          const len = i % 6 === 0 ? 10 : 5;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * (outerR - len), cy + Math.sin(a) * (outerR - len));
          ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
          ctx.stroke();
        }
      }

      // Subtle perspective chamber box frame
      const insetX = Math.min(68, width * 0.1);
      const insetY = Math.min(54, height * 0.1);
      const bx0 = insetX;
      const by0 = insetY;
      const bx1 = width - insetX;
      const by1 = height - insetY;

      if (bx1 > bx0 + 40 && by1 > by0 + 40) {
        ctx.strokeStyle = pal ? pal.boxLine : 'rgba(71, 85, 105, 0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.rect(bx0, by0, bx1 - bx0, by1 - by0);
        ctx.moveTo(0, 0); ctx.lineTo(bx0, by0);
        ctx.moveTo(width, 0); ctx.lineTo(bx1, by0);
        ctx.moveTo(0, height); ctx.lineTo(bx0, by1);
        ctx.moveTo(width, height); ctx.lineTo(bx1, by1);
        ctx.stroke();
      }

      // Crisp corner precision brackets
      ctx.strokeStyle = pal ? pal.cornerBracket : 'rgba(14, 116, 144, 0.28)';
      ctx.lineWidth = 1.75;
      const tick = 15;
      ctx.beginPath();
      ctx.moveTo(5, tick); ctx.lineTo(5, 5); ctx.lineTo(tick, 5);
      ctx.moveTo(width - tick, 5); ctx.lineTo(width - 5, 5); ctx.lineTo(width - 5, tick);
      ctx.moveTo(5, height - tick); ctx.lineTo(5, height - 5); ctx.lineTo(tick, height - 5);
      ctx.moveTo(width - tick, height - 5); ctx.lineTo(width - 5, height - 5); ctx.lineTo(width - 5, height - tick);
      ctx.stroke();
      ctx.restore();

      // 6. Vibrant ambient portal light bounce on the chamber floor
      const pulse = reducedMotion ? 1 : 0.88 + 0.12 * Math.sin(timeSec * 2.2);
      const edgeGlows = [
        { edge: 'left', color: (pal ? pal.edgeGlows.left : 'rgba(6, 182, 212, ') + ((pal ? 0.28 : 0.2) * pulse).toFixed(3) + ')', x: 0, isVert: true },
        { edge: 'right', color: (pal ? pal.edgeGlows.right : 'rgba(16, 185, 129, ') + ((pal ? 0.28 : 0.2) * pulse).toFixed(3) + ')', x: width, isVert: true },
        { edge: 'top', color: (pal ? pal.edgeGlows.top : 'rgba(124, 58, 237, ') + ((pal ? 0.2 : 0.18) * pulse).toFixed(3) + ')', y: 0, isVert: false },
        { edge: 'bottom', color: (pal ? pal.edgeGlows.bottom : 'rgba(6, 182, 212, ') + ((pal ? 0.26 : 0.19) * pulse).toFixed(3) + ')', y: height, isVert: false },
      ];

      for (const info of edgeGlows) {
        const link = links && links[info.edge];
        if (!link) continue;
        const mid = (link.localStart + link.localEnd) / 2;
        const span = Math.max(120, link.localEnd - link.localStart);
        const radius = Math.min(Math.max(width, height) * 0.45, span * 0.72);
        const gx = info.isVert ? info.x : mid;
        const gy = info.isVert ? mid : info.y;
        const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, radius);
        g.addColorStop(0, info.color);
        g.addColorStop(1, pal ? pal.edgeGlowFade : 'rgba(245, 248, 255, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }
    }

    function drawClosedWalls(links, theme) {
      ctx.save();
      const pal = DARK_PALETTES[theme];
      const walls = [
        { edge: 'left', x0: 1.5, y0: 0, x1: 1.5, y1: height },
        { edge: 'right', x0: width - 1.5, y0: 0, x1: width - 1.5, y1: height },
        { edge: 'top', x0: 0, y0: 1.5, x1: width, y1: 1.5 },
        { edge: 'bottom', x0: 0, y0: height - 1.5, x1: width, y1: height - 1.5 },
      ];

      for (const wall of walls) {
        const link = links && links[wall.edge];
        const isVert = wall.edge === 'left' || wall.edge === 'right';
        const totalSpan = isVert ? height : width;

        const segments = [];
        if (!link) {
          segments.push([0, totalSpan]);
        } else {
          if (link.localStart > 1) segments.push([0, link.localStart]);
          if (link.localEnd < totalSpan - 1) segments.push([link.localEnd, totalSpan]);
        }

        for (const [s, e] of segments) {
          // Outer border
          ctx.strokeStyle = pal ? pal.wallOuter : 'rgba(100, 116, 139, 0.34)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          if (isVert) {
            ctx.moveTo(wall.x0, s);
            ctx.lineTo(wall.x0, e);
          } else {
            ctx.moveTo(s, wall.y0);
            ctx.lineTo(e, wall.y0);
          }
          ctx.stroke();

          // Crisp inner specular bevel
          ctx.strokeStyle = pal ? pal.wallInner : 'rgba(255, 255, 255, 0.78)';
          ctx.lineWidth = 1;
          const offset = wall.edge === 'left' || wall.edge === 'top' ? 2 : -2;
          ctx.beginPath();
          if (isVert) {
            ctx.moveTo(wall.x0 + offset, s);
            ctx.lineTo(wall.x0 + offset, e);
          } else {
            ctx.moveTo(s, wall.y0 + offset);
            ctx.lineTo(e, wall.y0 + offset);
          }
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    function drawPortalCurtains(links, timeSec, reducedMotion, theme) {
      if (!links) return;
      const pal = DARK_PALETTES[theme];
      const pulse = reducedMotion ? 1 : 0.88 + 0.12 * Math.sin(timeSec * 3.4);
      const shimmerShift = reducedMotion ? 0.5 : (0.5 + 0.42 * Math.sin(timeSec * 2.1));

      for (const edge of Geometry.EDGES) {
        const link = links[edge];
        if (!link) continue;

        const isVert = edge === 'left' || edge === 'right';
        const start = Geometry.clamp(link.localStart, 0, isVert ? height : width);
        const end = Geometry.clamp(link.localEnd, 0, isVert ? height : width);
        const span = end - start;
        if (span < 4) continue;

        const depth = Math.round(52 * (0.9 + 0.1 * pulse));
        ctx.save();

        // Bold multi-stop plasma glass curtain
        let curtainGrad;
        if (edge === 'right') curtainGrad = ctx.createLinearGradient(width, 0, width - depth, 0);
        else if (edge === 'left') curtainGrad = ctx.createLinearGradient(0, 0, depth, 0);
        else if (edge === 'bottom') curtainGrad = ctx.createLinearGradient(0, height, 0, height - depth);
        else curtainGrad = ctx.createLinearGradient(0, 0, 0, depth);

        if (pal) {
          curtainGrad.addColorStop(0, pal.curtainStops[0] + (0.68 * pulse).toFixed(3) + ')');
          curtainGrad.addColorStop(0.28, pal.curtainStops[1] + (0.38 * pulse).toFixed(3) + ')');
          curtainGrad.addColorStop(0.62, pal.curtainStops[2] + (0.14 * pulse).toFixed(3) + ')');
          curtainGrad.addColorStop(1, pal.curtainStops[3]);
        } else if (isVert) {
          curtainGrad.addColorStop(0, 'rgba(16, 185, 129, ' + (0.62 * pulse).toFixed(3) + ')');
          curtainGrad.addColorStop(0.28, 'rgba(6, 182, 212, ' + (0.34 * pulse).toFixed(3) + ')');
          curtainGrad.addColorStop(0.62, 'rgba(124, 58, 237, ' + (0.14 * pulse).toFixed(3) + ')');
          curtainGrad.addColorStop(1, 'rgba(245, 248, 255, 0)');
        } else {
          curtainGrad.addColorStop(0, 'rgba(124, 58, 237, ' + (0.58 * pulse).toFixed(3) + ')');
          curtainGrad.addColorStop(0.3, 'rgba(6, 182, 212, ' + (0.34 * pulse).toFixed(3) + ')');
          curtainGrad.addColorStop(0.64, 'rgba(16, 185, 129, ' + (0.14 * pulse).toFixed(3) + ')');
          curtainGrad.addColorStop(1, 'rgba(245, 248, 255, 0)');
        }

        ctx.fillStyle = curtainGrad;
        if (edge === 'right') ctx.fillRect(width - depth, start, depth, span);
        else if (edge === 'left') ctx.fillRect(0, start, depth, span);
        else if (edge === 'bottom') ctx.fillRect(start, height - depth, span, depth);
        else ctx.fillRect(start, 0, span, depth);

        // Animated undulating glass membrane wave
        ctx.beginPath();
        const segments = Math.max(14, Math.floor(span / 15));
        for (let i = 0; i <= segments; i += 1) {
          const t = i / segments;
          const pos = start + t * span;
          const envelope = Math.sin(t * Math.PI);
          const wave = reducedMotion
            ? 0
            : (Math.sin(t * 11 - timeSec * 5.4) * 3.8 + Math.cos(t * 18 + timeSec * 3.6) * 1.9) * envelope;

          if (edge === 'right') {
            const x = width - 4 - Math.abs(wave);
            if (i === 0) ctx.moveTo(x, pos); else ctx.lineTo(x, pos);
          } else if (edge === 'left') {
            const x = 4 + Math.abs(wave);
            if (i === 0) ctx.moveTo(x, pos); else ctx.lineTo(x, pos);
          } else if (edge === 'bottom') {
            const y = height - 4 - Math.abs(wave);
            if (i === 0) ctx.moveTo(pos, y); else ctx.lineTo(pos, y);
          } else {
            const y = 4 + Math.abs(wave);
            if (i === 0) ctx.moveTo(pos, y); else ctx.lineTo(pos, y);
          }
        }
        ctx.strokeStyle = pal
          ? pal.waveStroke
          : (isVert ? 'rgba(6, 182, 212, 0.92)' : 'rgba(124, 58, 237, 0.9)');
        ctx.lineWidth = 2.6;
        ctx.shadowColor = pal
          ? pal.waveShadow
          : (isVert ? 'rgba(6, 182, 212, 0.7)' : 'rgba(124, 58, 237, 0.7)');
        ctx.shadowBlur = 12;
        ctx.stroke();

        // Crisp multi-stop seam core strip
        let coreGrad;
        if (isVert) {
          coreGrad = ctx.createLinearGradient(0, start, 0, end);
          coreGrad.addColorStop(0, pal ? pal.coreStops[0] : '#7c3aed');
          coreGrad.addColorStop(shimmerShift, pal ? pal.coreStops[1] : '#06b6d4');
          coreGrad.addColorStop(1, pal ? pal.coreStops[2] : '#10b981');
        } else {
          coreGrad = ctx.createLinearGradient(start, 0, end, 0);
          coreGrad.addColorStop(0, pal ? pal.coreStops[2] : '#10b981');
          coreGrad.addColorStop(shimmerShift, pal ? pal.coreStops[1] : '#06b6d4');
          coreGrad.addColorStop(1, pal ? pal.coreStops[0] : '#7c3aed');
        }
        ctx.strokeStyle = coreGrad;
        ctx.lineWidth = 5;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        if (edge === 'right') { ctx.moveTo(width - 1.5, start); ctx.lineTo(width - 1.5, end); }
        else if (edge === 'left') { ctx.moveTo(1.5, start); ctx.lineTo(1.5, end); }
        else if (edge === 'bottom') { ctx.moveTo(start, height - 1.5); ctx.lineTo(end, height - 1.5); }
        else { ctx.moveTo(start, 1.5); ctx.lineTo(end, 1.5); }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Animated chevron energy pulses drifting toward the neighbor window
        const chevronCount = Math.min(8, Math.max(3, Math.floor(span / 95)));
        for (let i = 0; i < chevronCount; i += 1) {
          const frac = (i + 0.5) / chevronCount;
          const pos = start + frac * span;
          const driftPhase = reducedMotion ? 0.5 : ((timeSec * 0.85 + i * 0.27) % 1);
          const dist = 28 - driftPhase * 22;
          const alpha = Math.sin(driftPhase * Math.PI) * (pal ? 0.86 : 0.78);

          ctx.save();
          ctx.strokeStyle = pal
            ? pal.chevronStroke + alpha.toFixed(3) + ')'
            : (isVert
              ? 'rgba(15, 118, 110, ' + alpha.toFixed(3) + ')'
              : 'rgba(91, 33, 182, ' + alpha.toFixed(3) + ')');
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          const sz = 5.5;
          ctx.beginPath();
          if (edge === 'right') {
            const cx = width - dist;
            ctx.moveTo(cx - sz, pos - sz);
            ctx.lineTo(cx, pos);
            ctx.lineTo(cx - sz, pos + sz);
          } else if (edge === 'left') {
            const cx = dist;
            ctx.moveTo(cx + sz, pos - sz);
            ctx.lineTo(cx, pos);
            ctx.lineTo(cx + sz, pos + sz);
          } else if (edge === 'bottom') {
            const cy = height - dist;
            ctx.moveTo(pos - sz, cy - sz);
            ctx.lineTo(pos, cy);
            ctx.lineTo(pos + sz, cy - sz);
          } else {
            const cy = dist;
            ctx.moveTo(pos - sz, cy + sz);
            ctx.lineTo(pos, cy);
            ctx.lineTo(pos + sz, cy + sz);
          }
          ctx.stroke();
          ctx.restore();
        }

        // Flowing luminous prism motes along the portal seam
        if (!reducedMotion) {
          const moteCount = Math.min(12, Math.max(4, Math.floor(span / 70)));
          for (let i = 0; i < moteCount; i += 1) {
            const phase = (timeSec * 0.4 + i / moteCount) % 1;
            const drift = Math.sin(timeSec * 4.2 + i * 2.1) * 8 + 15;
            const pos = start + phase * span;
            let mx = 0;
            let my = 0;
            if (edge === 'right') { mx = width - drift; my = pos; }
            else if (edge === 'left') { mx = drift; my = pos; }
            else if (edge === 'bottom') { mx = pos; my = height - drift; }
            else { mx = pos; my = drift; }
            const alpha = Math.sin(phase * Math.PI) * 0.85;
            if (pal) {
              ctx.fillStyle = pal.moteColors[i % 3] + alpha.toFixed(3) + ')';
            } else {
              ctx.fillStyle = i % 3 === 0
                ? 'rgba(124, 58, 237, ' + alpha.toFixed(3) + ')'
                : i % 3 === 1
                  ? 'rgba(6, 182, 212, ' + alpha.toFixed(3) + ')'
                  : 'rgba(16, 185, 129, ' + alpha.toFixed(3) + ')';
            }
            ctx.beginPath();
            ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Crisp pill portal label anchored along the open span
        if (span > 120) {
          const mid = (start + end) / 2;
          const tag = Geometry.shortId(link.peerId).slice(0, 4);
          let label = '';
          let lx = 0;
          let ly = 0;
          if (edge === 'right') { label = 'PORTAL → ' + tag; lx = width - 26; ly = mid; }
          else if (edge === 'left') { label = tag + ' ← PORTAL'; lx = 26; ly = mid; }
          else if (edge === 'bottom') { label = 'PORTAL ↓ ' + tag; lx = mid; ly = height - 26; }
          else { label = 'PORTAL ↑ ' + tag; lx = mid; ly = 26; }

          ctx.save();
          ctx.translate(lx, ly);
          if (edge === 'right') ctx.rotate(-Math.PI / 2);
          else if (edge === 'left') ctx.rotate(Math.PI / 2);

          ctx.font = '700 10px ui-monospace, Cascadia Mono, SFMono-Regular, Consolas, monospace';
          const tw = ctx.measureText(label).width;
          const pw = tw + 14;
          const ph = 18;
          ctx.fillStyle = pal ? pal.pillBg : 'rgba(255, 255, 255, 0.86)';
          ctx.strokeStyle = pal
            ? pal.pillBorder
            : (isVert ? 'rgba(6, 182, 212, 0.55)' : 'rgba(124, 58, 237, 0.55)');
          ctx.lineWidth = 1;
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 9);
          } else {
            ctx.rect(-pw / 2, -ph / 2, pw, ph);
          }
          ctx.fill();
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = pal ? pal.pillText : (isVert ? '#0e7490' : '#5b21b6');
          ctx.fillText(label, 0, 0.5);
          ctx.restore();
        }

        ctx.restore();
      }
    }

    function drawRipples(ripples, theme) {
      if (!ripples || ripples.length === 0) return;
      const pal = DARK_PALETTES[theme];
      ctx.save();
      for (const r of ripples) {
        const progress = 1 - r.life / r.maxLife;
        const ease = 1 - Math.pow(1 - progress, 2.5);
        const alpha = Math.max(0, (1 - progress) * r.alpha);
        const radius = r.startRadius + (r.endRadius - r.startRadius) * ease;

        // Primary crisp refraction ring
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = pal
          ? pal.waveShadow.replace(/[\d.]+\)$/, alpha.toFixed(3) + ')')
          : r.color.replace('ALPHA', alpha.toFixed(3));
        ctx.lineWidth = Math.max(0.9, (1 - progress) * r.lineWidth);
        ctx.stroke();

        // Concentric inner prismatic echo ring
        if (progress < 0.78) {
          ctx.beginPath();
          ctx.arc(r.x, r.y, radius * 0.68, 0, Math.PI * 2);
          ctx.strokeStyle = pal
            ? pal.rippleInnerHighlight + (alpha * 0.75).toFixed(3) + ')'
            : r.secondaryColor.replace('ALPHA', (alpha * 0.75).toFixed(3));
          ctx.lineWidth = Math.max(0.6, (1 - progress) * (r.kind === 'portal' ? 2.4 : 1.5));
          ctx.stroke();
        }

        // Delicate white highlight ring on portal bursts
        if (r.kind === 'portal' && progress < 0.55) {
          ctx.beginPath();
          ctx.arc(r.x, r.y, radius * 0.44, 0, Math.PI * 2);
          ctx.strokeStyle = (pal ? pal.rippleInnerHighlight : 'rgba(255, 255, 255, ') + (alpha * 0.9).toFixed(3) + ')';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    function drawTrail(trail, radius, theme) {
      if (!trail || trail.length < 2) return;
      const pal = DARK_PALETTES[theme];
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Velocity ribbon trail
      for (let i = 1; i < trail.length; i += 1) {
        const prev = trail[i - 1];
        const curr = trail[i];
        const t = i / (trail.length - 1);
        const ageFactor = Math.max(0, Math.min(1, curr.life / curr.maxLife));
        const alpha = t * ageFactor * (pal ? 0.76 : 0.68);
        if (alpha <= 0.01) continue;

        const w = Math.max(2, radius * 1.48 * t * ageFactor);

        let r;
        let g;
        let b;
        if (pal) {
          const [s0, s1, s2] = pal.trailStops;
          if (t < 0.5) {
            const u = t / 0.5;
            r = Math.round(s0[0] + (s1[0] - s0[0]) * u);
            g = Math.round(s0[1] + (s1[1] - s0[1]) * u);
            b = Math.round(s0[2] + (s1[2] - s0[2]) * u);
          } else {
            const u = (t - 0.5) / 0.5;
            r = Math.round(s1[0] + (s2[0] - s1[0]) * u);
            g = Math.round(s1[1] + (s2[1] - s1[1]) * u);
            b = Math.round(s1[2] + (s2[2] - s1[2]) * u);
          }
        } else if (t < 0.35) {
          const u = t / 0.35;
          r = Math.round(139 + (56 - 139) * u);
          g = Math.round(92 + (189 - 92) * u);
          b = Math.round(246 + (248 - 246) * u);
        } else if (t < 0.72) {
          const u = (t - 0.35) / 0.37;
          r = Math.round(56 + (16 - 56) * u);
          g = Math.round(189 + (185 - 189) * u);
          b = Math.round(248 + (129 - 248) * u);
        } else {
          const u = (t - 0.72) / 0.28;
          r = Math.round(16 + (6 - 16) * u);
          g = Math.round(185 + (182 - 185) * u);
          b = Math.round(129 + (212 - 129) * u);
        }

        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.strokeStyle = 'rgba(' + r + ', ' + g + ', ' + b + ', ' + (alpha * 0.56).toFixed(3) + ')';
        ctx.lineWidth = w;
        ctx.stroke();

        // Crisp luminous inner filament
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.strokeStyle = (pal ? pal.trailFilament : 'rgba(255, 255, 255, ') + (alpha * 0.82).toFixed(3) + ')';
        ctx.lineWidth = Math.max(1, w * 0.32);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawSphere(ball, timeSec, reducedMotion, theme) {
      if (!ball) return;
      const pal = DARK_PALETTES[theme];
      const { x, y, radius } = ball;
      const speed = Math.hypot(ball.vx, ball.vy);
      const energy = Math.min(1, speed / 950);
      const orbitAngle = reducedMotion ? 0.55 : timeSec * (1.25 + energy * 1.9);

      // 1. Soft grounded translucent shadow offset below the crystal orb
      ctx.save();
      const shadowOffsetX = 4;
      const shadowOffsetY = radius * 0.78 + 8;
      const shadowRx = radius * 1.08;
      const shadowRy = radius * 0.42;
      const shadowGrad = ctx.createRadialGradient(
        x + shadowOffsetX, y + shadowOffsetY, 2,
        x + shadowOffsetX, y + shadowOffsetY, shadowRx
      );
      shadowGrad.addColorStop(0, pal ? pal.shadow0 : 'rgba(15, 23, 42, 0.22)');
      shadowGrad.addColorStop(0.5, pal ? pal.shadow1 : 'rgba(14, 165, 233, 0.14)');
      shadowGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(x + shadowOffsetX, y + shadowOffsetY, shadowRx, shadowRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(x, y);

      // Velocity-aligned squash-and-stretch on impact or high speed
      const squash = ball.squash || 0;
      if (squash > 0.005) {
        const angle = ball.squashAngle || 0;
        ctx.rotate(angle);
        ctx.scale(1 - squash * 0.24, 1 + squash * 0.24);
        ctx.rotate(-angle);
      }

      // 2. Soft iridescent aura around orb
      const haloRadius = radius * (2.25 + energy * 0.7);
      const halo = ctx.createRadialGradient(0, 0, radius * 0.5, 0, 0, haloRadius);
      if (pal) {
        halo.addColorStop(0, pal.halo[0] + (0.34 + energy * 0.2).toFixed(3) + ')');
        halo.addColorStop(0.45, pal.halo[1] + (0.16 + energy * 0.1).toFixed(3) + ')');
        halo.addColorStop(0.75, pal.halo[2]);
        halo.addColorStop(1, pal.halo[3]);
      } else {
        halo.addColorStop(0, 'rgba(6, 182, 212, ' + (0.28 + energy * 0.18).toFixed(3) + ')');
        halo.addColorStop(0.45, 'rgba(124, 58, 237, ' + (0.12 + energy * 0.08).toFixed(3) + ')');
        halo.addColorStop(0.75, 'rgba(16, 185, 129, 0.07)');
        halo.addColorStop(1, 'rgba(245, 248, 255, 0)');
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
      ctx.fill();

      // 3. Rear half of rotating double gyroscopic orbital arcs
      ctx.save();
      ctx.strokeStyle = pal ? pal.gyroRear0 : 'rgba(79, 70, 229, 0.34)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.48, radius * 0.56, orbitAngle * 0.55, Math.PI, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = pal ? pal.gyroRear1 : 'rgba(5, 150, 105, 0.32)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.32, radius * 0.44, -orbitAngle * 0.72 + 0.9, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 4. Multi-stop 3D sphere body
      const sphereGrad = ctx.createRadialGradient(
        -radius * 0.34,
        -radius * 0.36,
        radius * 0.06,
        radius * 0.08,
        radius * 0.08,
        radius * 1.06
      );
      if (pal) {
        sphereGrad.addColorStop(0, pal.sphereStops[0]);
        sphereGrad.addColorStop(0.16, pal.sphereStops[1]);
        sphereGrad.addColorStop(0.42, pal.sphereStops[2]);
        sphereGrad.addColorStop(0.7, pal.sphereStops[3]);
        sphereGrad.addColorStop(0.92, pal.sphereStops[4]);
        sphereGrad.addColorStop(1, pal.sphereStops[5]);
      } else {
        sphereGrad.addColorStop(0, '#ffffff');
        sphereGrad.addColorStop(0.16, '#cffafe');
        sphereGrad.addColorStop(0.42, '#06b6d4');
        sphereGrad.addColorStop(0.7, '#4f46e5');
        sphereGrad.addColorStop(0.92, '#312e81');
        sphereGrad.addColorStop(1, '#1e1b4b');
      }

      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();

      // Iridescent caustic bounce on lower-right limb
      const rimCaustic = ctx.createRadialGradient(
        radius * 0.48, radius * 0.48, radius * 0.06,
        0, 0, radius
      );
      if (pal) {
        rimCaustic.addColorStop(0, pal.rimCaustic[0]);
        rimCaustic.addColorStop(0.48, pal.rimCaustic[1]);
        rimCaustic.addColorStop(1, pal.rimCaustic[2]);
      } else {
        rimCaustic.addColorStop(0, 'rgba(52, 211, 153, 0.78)');
        rimCaustic.addColorStop(0.48, 'rgba(52, 211, 153, 0)');
        rimCaustic.addColorStop(1, 'rgba(167, 139, 250, 0.48)');
      }
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fillStyle = rimCaustic;
      ctx.fill();

      // Inner crystal caustic swirl clipped inside orb
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, radius - 1.2, 0, Math.PI * 2);
      ctx.clip();

      ctx.rotate(orbitAngle * 0.38);
      ctx.strokeStyle = pal ? pal.swirl0 : 'rgba(255, 255, 255, 0.48)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 0.94, radius * 0.34, 0.42, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = pal ? pal.swirl1 : 'rgba(167, 243, 208, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 0.76, radius * 0.28, -0.78, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle glossy bottom-right crescent reflection
      ctx.fillStyle = pal ? pal.crescent : 'rgba(224, 242, 254, 0.32)';
      ctx.beginPath();
      ctx.ellipse(radius * 0.22, radius * 0.56, radius * 0.42, radius * 0.14, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 5. Crisp double specular window reflections
      ctx.save();
      ctx.translate(-radius * 0.32, -radius * 0.34);
      ctx.rotate(-0.62);
      ctx.fillStyle = pal ? pal.specTint : 'rgba(255, 255, 255, 0.95)';
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 0.3, radius * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Secondary crisp pinpoint glint
      ctx.fillStyle = pal ? pal.specTint : 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.arc(-radius * 0.12, -radius * 0.54, Math.max(1.8, radius * 0.085), 0, Math.PI * 2);
      ctx.fill();

      // Sharp glass shell outline
      ctx.strokeStyle = pal ? pal.shellOutline0 : 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, radius - 0.6, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = pal ? pal.shellOutline1 : 'rgba(14, 116, 144, 0.38)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(0, 0, radius + 0.4, 0, Math.PI * 2);
      ctx.stroke();

      // 6. Front half of rotating double gyroscopic orbital arcs + glowing nodes
      ctx.save();
      const gradArc1 = ctx.createLinearGradient(-radius * 1.4, 0, radius * 1.4, 0);
      if (pal) {
        gradArc1.addColorStop(0, pal.gyroFrontStops[0]);
        gradArc1.addColorStop(0.5, pal.gyroFrontStops[1]);
        gradArc1.addColorStop(1, pal.gyroFrontStops[2]);
      } else {
        gradArc1.addColorStop(0, 'rgba(6, 182, 212, 0.78)');
        gradArc1.addColorStop(0.5, 'rgba(79, 70, 229, 0.88)');
        gradArc1.addColorStop(1, 'rgba(16, 185, 129, 0.78)');
      }
      ctx.strokeStyle = gradArc1;
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.48, radius * 0.56, orbitAngle * 0.55, 0, Math.PI);
      ctx.stroke();

      // Node bead on outer gyro arc
      const n1Angle = orbitAngle * 1.6;
      ctx.save();
      ctx.rotate(orbitAngle * 0.55);
      const nx1 = Math.cos(n1Angle) * radius * 1.48;
      const ny1 = Math.sin(n1Angle) * radius * 0.56;
      ctx.fillStyle = pal ? pal.gyroNodeFill : '#ffffff';
      ctx.strokeStyle = pal ? pal.gyroNodeStroke : '#0891b2';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(nx1, ny1, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = pal ? pal.gyroFrontInner : 'rgba(124, 58, 237, 0.62)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.32, radius * 0.44, -orbitAngle * 0.72 + 0.9, 0, Math.PI);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    function drawSlingshot(drag, theme) {
      if (!drag || !drag.active) return;
      const pal = DARK_PALETTES[theme];

      const { originX, originY, pullX, pullY, launchVx, launchVy, speed, radius } = drag;
      const angle = Math.atan2(launchVy, launchVx);
      const maxSpeed = 1400;
      const powerRatio = Math.min(1, speed / maxSpeed);

      ctx.save();

      // Soft anchor halo ring
      ctx.strokeStyle = pal ? pal.slingshotAnchor : 'rgba(79, 70, 229, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(originX, originY, radius + 10, 0, Math.PI * 2);
      ctx.stroke();

      // Speed power gauge ring around the orb
      const gaugeGrad = ctx.createLinearGradient(
        originX - radius - 16, originY,
        originX + radius + 16, originY
      );
      if (pal) {
        gaugeGrad.addColorStop(0, pal.slingshotGauge[0]);
        gaugeGrad.addColorStop(0.5, pal.slingshotGauge[1]);
        gaugeGrad.addColorStop(1, pal.slingshotGauge[2]);
      } else {
        gaugeGrad.addColorStop(0, '#0891b2');
        gaugeGrad.addColorStop(0.5, '#4f46e5');
        gaugeGrad.addColorStop(1, powerRatio > 0.72 ? '#059669' : '#7c3aed');
      }
      ctx.strokeStyle = gaugeGrad;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(originX, originY, radius + 16, angle - Math.PI * powerRatio, angle + Math.PI * powerRatio);
      ctx.stroke();

      // Pull-back elastic tether
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = pal ? pal.slingshotTether : 'rgba(124, 58, 237, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(pullX, pullY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Pull handle crystal dot
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = pal ? pal.slingshotDotStroke : '#7c3aed';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(pullX, pullY, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Dashed trajectory preview with arrowhead
      if (speed > 20) {
        const arrowLen = Math.min(250, 50 + powerRatio * 200);
        const sx = originX + Math.cos(angle) * (radius + 6);
        const sy = originY + Math.sin(angle) * (radius + 6);
        const ex = originX + Math.cos(angle) * arrowLen;
        const ey = originY + Math.sin(angle) * arrowLen;

        const trajGrad = ctx.createLinearGradient(sx, sy, ex, ey);
        if (pal) {
          trajGrad.addColorStop(0, pal.slingshotTraj[0]);
          trajGrad.addColorStop(0.6, pal.slingshotTraj[1]);
          trajGrad.addColorStop(1, pal.slingshotTraj[2]);
        } else {
          trajGrad.addColorStop(0, '#2563eb');
          trajGrad.addColorStop(0.6, '#4f46e5');
          trajGrad.addColorStop(1, '#7c3aed');
        }

        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = trajGrad;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.setLineDash([]);

        // Crisp arrowhead
        const head = 13;
        ctx.fillStyle = pal ? pal.slingshotArrow : '#6d28d9';
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex - head * Math.cos(angle - 0.44), ey - head * Math.sin(angle - 0.44));
        ctx.lineTo(ex - head * Math.cos(angle + 0.44), ey - head * Math.sin(angle + 0.44));
        ctx.closePath();
        ctx.fill();
      }

      // Crisp speed pill
      const readout = Math.round(speed) + ' px/s';
      const labelX = originX;
      const labelY = Math.max(28, originY - radius - 32);
      ctx.font = '700 11px ui-monospace, Cascadia Mono, SFMono-Regular, Consolas, monospace';
      const textW = ctx.measureText(readout).width;
      const pillW = textW + 18;
      const pillH = 24;

      ctx.shadowColor = pal ? 'rgba(0, 0, 0, 0.48)' : 'rgba(15, 23, 42, 0.14)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = pal ? pal.slingshotPillBg : 'rgba(255, 255, 255, 0.92)';
      ctx.strokeStyle = pal ? pal.slingshotPillBorder : 'rgba(79, 70, 229, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(labelX - pillW / 2, labelY - pillH / 2, pillW, pillH, 12);
      } else {
        ctx.rect(labelX - pillW / 2, labelY - pillH / 2, pillW, pillH);
      }
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.stroke();

      ctx.fillStyle = pal ? pal.slingshotPillText : '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(readout, labelX, labelY + 0.5);

      ctx.restore();
    }

    function drawWaitingState(peerCount, lastHandoffInfo, timeSec, reducedMotion, theme) {
      const pal = DARK_PALETTES[theme];
      const cx = width / 2;
      const cy = height / 2;
      const pulse = reducedMotion ? 0.5 : (0.5 + 0.5 * Math.sin(timeSec * 2.3));

      ctx.save();
      ctx.strokeStyle = (pal ? pal.waitingRing0 : 'rgba(14, 165, 233, ') + (0.24 + pulse * 0.24).toFixed(3) + ')';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, 46 + pulse * 14, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = pal ? pal.waitingRing1 : 'rgba(124, 58, 237, 0.34)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, 68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '700 11px ui-monospace, Cascadia Mono, SFMono-Regular, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = pal ? pal.waitingTitle : '#0f172a';

      if (lastHandoffInfo && lastHandoffInfo.toPeerId) {
        const dirArrow =
          lastHandoffInfo.edge === 'right' ? '→ ' :
          lastHandoffInfo.edge === 'left' ? '← ' :
          lastHandoffInfo.edge === 'top' ? '↑ ' : '↓ ';
        ctx.fillText('SPHERE IN ' + dirArrow + Geometry.shortId(lastHandoffInfo.toPeerId).slice(0, 4), cx, cy - 5);
      } else if (peerCount > 0) {
        ctx.fillText('READY TO RECEIVE', cx, cy - 5);
      } else {
        ctx.fillText('CLICK RESET OR DRAG', cx, cy - 5);
      }

      ctx.font = '500 11px ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillStyle = pal ? pal.waitingSub : '#475569';
      ctx.fillText('Drag anywhere to launch a sphere here', cx, cy + 16);

      ctx.restore();
    }

    function render(state) {
      const theme = getActiveTheme();
      drawChamberBackdrop(state.links, state.timeSec, state.reducedMotion, theme);
      drawClosedWalls(state.links, theme);
      drawPortalCurtains(state.links, state.timeSec, state.reducedMotion, theme);
      drawRipples(state.ripples, theme);

      if (state.ball) {
        drawTrail(state.trail, state.ball.radius, theme);
        drawSphere(state.ball, state.timeSec, state.reducedMotion, theme);
      } else {
        drawWaitingState(state.peerCount, state.lastSentInfo, state.timeSec, state.reducedMotion, theme);
      }

      if (state.drag && state.drag.active) {
        drawSlingshot(state.drag, theme);
      }
    }

    return {
      resize,
      render,
      getSize: () => ({ width, height, dpr }),
    };
  }

  root.PortalTab = root.PortalTab || {};
  root.PortalTab.Renderer = { createRenderer };
})(window);
