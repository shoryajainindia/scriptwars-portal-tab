(function (root) {
  'use strict';

  const Geometry = root.PortalTab.Geometry;
  const Network = root.PortalTab.Network;
  const Renderer = root.PortalTab.Renderer;

  const BALL_RADIUS = 22;
  const BALL_COLOR = '#22d3ee';
  const MAX_SPEED = 1400;
  const GRAVITY_PX = 980;
  const RESTITUTION_ZERO_G = 1.0;
  const RESTITUTION_EARTH_G = 0.86;
  const MAX_DT = 0.05;
  const SLINGSHOT_SCALE = 5.4;
  const STARTUP_GRACE_MS = 180;
  const ACK_RECOVERY_MS = 950;
  const TRAIL_MAX_POINTS = 34;

  const selfId = Geometry.generateId();
  const guard = Geometry.createHandoffGuard({ ttlMs: Geometry.RECEIVED_TOKEN_TTL_MS });

  const reducedMotionQuery = root.matchMedia
    ? root.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  const els = {
    canvas: document.getElementById('chamber-canvas'),
    statusDot: document.getElementById('status-dot'),
    peerBadge: document.getElementById('peer-badge'),
    windowId: document.getElementById('window-id'),
    boundsReadout: document.getElementById('bounds-readout'),
    speedReadout: document.getElementById('speed-readout'),
    latencyReadout: document.getElementById('latency-readout'),
    soloTip: document.getElementById('solo-tip'),
    toast: document.getElementById('toast'),
    unsupportedBanner: document.getElementById('unsupported-banner'),
    btnReset: document.getElementById('btn-reset'),
    btnRandom: document.getElementById('btn-random'),
    btnOpenPeer: document.getElementById('btn-open-peer'),
    btnGravity: document.getElementById('btn-gravity'),
    chips: {
      left: document.getElementById('chip-left'),
      right: document.getElementById('chip-right'),
      top: document.getElementById('chip-top'),
      bottom: document.getElementById('chip-bottom'),
    },
  };

  const renderer = Renderer.createRenderer(els.canvas);
  let bounds = Geometry.getWindowBounds(selfId, root);
  let links = { left: null, right: null, top: null, bottom: null };
  let gravityEnabled = false;
  let ball = null;
  let handedOffToken = null;
  let handoffCooldownUntil = 0;
  let lastEntryEdge = null;
  let pendingAck = null;
  let lastSentInfo = null;
  let lastLatencyMs = null;
  let peerCount = 0;
  let trail = [];
  let ripples = [];
  let toastTimer = null;
  let startupTimer = null;
  let rafId = null;
  let lastFrameMs = 0;
  let lastHudSyncMs = 0;
  let timeSec = 0;
  let isDestroyed = false;

  const drag = {
    active: false,
    pointerId: null,
    originX: 0,
    originY: 0,
    pullX: 0,
    pullY: 0,
    launchVx: 0,
    launchVy: 0,
    speed: 0,
    radius: BALL_RADIUS,
    grabbedBall: false,
    moved: false,
  };

  const urlParams = new URLSearchParams(root.location.search || '');
  const openedAsPeer = urlParams.get('peer') === '1';

  els.windowId.textContent = Geometry.shortId(selfId);
  els.windowId.title = selfId;

  function showToast(message, durationMs) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    if (toastTimer) root.clearTimeout(toastTimer);
    toastTimer = root.setTimeout(() => {
      els.toast.hidden = true;
      toastTimer = null;
    }, durationMs || 2400);
  }

  function refreshBoundsAndLinks(peersMap) {
    bounds = Geometry.getWindowBounds(selfId, root);
    const activePeers = peersMap || (network ? network.peers : null);
    peerCount = activePeers ? activePeers.size : 0;
    links = Geometry.detectPortalLinks(bounds, activePeers, {
      tolerance: Geometry.EDGE_GAP_TOLERANCE,
    });
    updateHud(true);
  }

  function spawnRipple(x, y, kind, edge) {
    if (kind === 'portal') {
      const isVert = edge === 'left' || edge === 'right';
      ripples.push({
        x,
        y,
        startRadius: 10,
        endRadius: 96,
        lineWidth: 4.2,
        alpha: 0.9,
        life: 0.56,
        maxLife: 0.56,
        kind: 'portal',
        color: isVert ? 'rgba(6, 182, 212, ALPHA)' : 'rgba(124, 58, 237, ALPHA)',
        secondaryColor: isVert ? 'rgba(16, 185, 129, ALPHA)' : 'rgba(6, 182, 212, ALPHA)',
      });
    } else {
      ripples.push({
        x,
        y,
        startRadius: 8,
        endRadius: 58,
        lineWidth: 2.8,
        alpha: 0.72,
        life: 0.4,
        maxLife: 0.4,
        kind: 'wall',
        color: 'rgba(14, 165, 233, ALPHA)',
        secondaryColor: 'rgba(79, 70, 229, ALPHA)',
      });
    }
  }

  function clampVelocity(vx, vy) {
    const speed = Math.hypot(vx, vy);
    if (speed > MAX_SPEED) {
      const scale = MAX_SPEED / speed;
      return { vx: vx * scale, vy: vy * scale };
    }
    return { vx, vy };
  }

  function createBall(x, y, vx, vy, radius, color) {
    const r = Number.isFinite(radius) ? radius : BALL_RADIUS;
    const clampedV = clampVelocity(vx, vy);
    return {
      x: Geometry.clamp(x, r, Math.max(r, bounds.width - r)),
      y: Geometry.clamp(y, r, Math.max(r, bounds.height - r)),
      vx: clampedV.vx,
      vy: clampedV.vy,
      radius: r,
      color: color || BALL_COLOR,
      token: Geometry.generateId(),
      isOwner: true,
      squash: 0,
      squashAngle: 0,
    };
  }

  function spawnLocalBall(opts) {
    const o = opts || {};
    const vx = Number.isFinite(o.vx) ? o.vx : 320;
    const vy = Number.isFinite(o.vy) ? o.vy : -150;
    const x = Number.isFinite(o.x) ? o.x : bounds.width * 0.5;
    const y = Number.isFinite(o.y) ? o.y : bounds.height * 0.5;
    ball = createBall(x, y, vx, vy, BALL_RADIUS, BALL_COLOR);
    trail = [];
    handedOffToken = null;
    pendingAck = null;
    lastSentInfo = null;
    lastEntryEdge = null;
    handoffCooldownUntil = 0;
    spawnRipple(ball.x, ball.y, 'portal', 'left');
    if (o.claim !== false && network) {
      network.sendClaimBall(ball.token);
    }
    updateHud(true);
  }

  function launchRandom() {
    const angle = Math.random() * Math.PI * 2;
    const speed = 560 + Math.random() * 440;
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    if (!ball) {
      spawnLocalBall({ vx, vy });
      return;
    }
    ball.vx = vx;
    ball.vy = vy;
    ball.squash = 0.65;
    ball.squashAngle = angle;
    spawnRipple(ball.x, ball.y, 'wall', null);
    updateHud(true);
  }

  function recoverPendingBall(reason) {
    if (!pendingAck) return;
    const snap = pendingAck.ballSnapshot;
    pendingAck = null;
    if (ball) return;

    const r = snap.radius || BALL_RADIUS;
    let vx = snap.vx;
    let vy = snap.vy;
    let x = snap.x;
    let y = snap.y;

    if (snap.edge === 'right') { x = bounds.width - r - 2; vx = -Math.abs(vx || 320); }
    else if (snap.edge === 'left') { x = r + 2; vx = Math.abs(vx || 320); }
    else if (snap.edge === 'bottom') { y = bounds.height - r - 2; vy = -Math.abs(vy || 320); }
    else if (snap.edge === 'top') { y = r + 2; vy = Math.abs(vy || 320); }

    ball = createBall(x, y, vx, vy, r, snap.color);
    trail = [];
    lastSentInfo = null;
    spawnRipple(ball.x, ball.y, 'wall', null);
    showToast(reason || 'Peer closed mid-handoff — sphere recovered', 2600);
    updateHud(true);
  }

  function handleIncomingHandoff(payload, now) {
    const decision = guard.acceptHandoff(payload, selfId, now);
    if (!decision.accepted) {
      return;
    }

    bounds = Geometry.getWindowBounds(selfId, root);
    const local = Geometry.mapHandoffToLocal(payload, bounds);

    // Assign a fresh outgoing token for the next leg while recentReceivedTokens blocks replays of payload.token.
    ball = createBall(local.x, local.y, local.vx, local.vy, local.radius, local.color);
    trail = [{ x: ball.x, y: ball.y, life: 0.25, maxLife: 0.25 }];
    handedOffToken = null;
    pendingAck = null;
    lastSentInfo = null;
    lastEntryEdge = local.entryEdge;
    handoffCooldownUntil = now + Geometry.HANDOFF_COOLDOWN_MS;
    lastLatencyMs = Math.max(0, Math.round(now - (payload.sentAt || now)));

    spawnRipple(ball.x, ball.y, 'portal', local.entryEdge);

    if (network) {
      network.sendHandoffAck(payload.token, payload.fromId, payload.sentAt);
    }
    updateHud(true);
  }

  function handleHandoffAck(ack, now) {
    if (!pendingAck || ack.token !== pendingAck.token) return;
    const rtt = Math.max(0, now - pendingAck.sentAt);
    lastLatencyMs = Math.max(0, Math.round(rtt / 2));
    pendingAck = null;
    updateHud(true);
  }

  function handleClaimBall(msg) {
    if (!msg || msg.ownerId === selfId) return;
    if (ball) {
      ball.isOwner = false;
      ball = null;
      trail = [];
    }
    pendingAck = null;
    lastSentInfo = { toPeerId: msg.ownerId, edge: 'right' };
    updateHud(true);
  }

  function handlePeerDropped(peerId) {
    if (pendingAck && pendingAck.toId === peerId) {
      recoverPendingBall('Peer closed mid-handoff — sphere recovered');
    }
    if (lastSentInfo && lastSentInfo.toPeerId === peerId) {
      lastSentInfo = null;
    }
  }

  const network = Network.createNetwork({
    id: selfId,
    getBounds: () => Geometry.getWindowBounds(selfId, root),
    getHasBall: () => Boolean(ball && ball.isOwner),
    onPeersChange: (peersMap) => {
      refreshBoundsAndLinks(peersMap);
    },
    onBoundsChange: (_newBounds, peersMap) => {
      refreshBoundsAndLinks(peersMap);
    },
    onHandoff: handleIncomingHandoff,
    onHandoffAck: handleHandoffAck,
    onClaimBall: handleClaimBall,
    onPeerDropped: handlePeerDropped,
  });

  if (!network.supported && els.unsupportedBanner) {
    els.unsupportedBanner.hidden = false;
  }

  function performHandoff(edge, link, now) {
    if (!ball || !ball.isOwner || !link) return false;
    const token = ball.token;
    if (!guard.markSent(token, now)) {
      return false;
    }

    const payload = Geometry.computeHandoffPayload({
      ball,
      fromBounds: bounds,
      toLink: link,
      edge,
      token,
      now,
    });

    // Save brief recovery snapshot before releasing ownership in case peer vanishes before ack.
    const exitX = edge === 'right' ? bounds.width : edge === 'left' ? 0 : ball.x;
    const exitY = edge === 'bottom' ? bounds.height : edge === 'top' ? 0 : ball.y;
    pendingAck = {
      token,
      toId: link.peerId,
      sentAt: now,
      ballSnapshot: {
        x: ball.x,
        y: ball.y,
        vx: ball.vx,
        vy: ball.vy,
        radius: ball.radius,
        color: ball.color,
        edge,
      },
    };
    lastSentInfo = { toPeerId: link.peerId, edge };

    // Synchronously release ownership and remove the ball in the EXACT same frame as posting.
    ball.isOwner = false;
    handedOffToken = token;
    ball = null;
    trail = [];
    handoffCooldownUntil = now + Geometry.HANDOFF_COOLDOWN_MS;

    spawnRipple(exitX, exitY, 'portal', edge);
    const posted = network.sendHandoff(payload);
    if (!posted) {
      recoverPendingBall('Channel unavailable — sphere stayed in chamber');
      return false;
    }

    updateHud(true);
    return true;
  }

  function stepPhysics(dt, now) {
    // Update particles & ripples
    for (let i = ripples.length - 1; i >= 0; i -= 1) {
      ripples[i].life -= dt;
      if (ripples[i].life <= 0) ripples.splice(i, 1);
    }

    for (let i = trail.length - 1; i >= 0; i -= 1) {
      trail[i].life -= dt;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }

    if (pendingAck && now - pendingAck.sentAt > ACK_RECOVERY_MS) {
      recoverPendingBall('No handoff ack — sphere recovered');
    }

    if (!ball || !ball.isOwner) return;

    // Hold the grabbed sphere steady at the slingshot anchor while aiming
    if (drag.active && drag.grabbedBall) {
      ball.x = drag.originX;
      ball.y = drag.originY;
      ball.vx = 0;
      ball.vy = 0;
      return;
    }

    if (gravityEnabled) {
      ball.vy += GRAVITY_PX * dt;
    }

    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    if (ball.squash > 0) {
      ball.squash = Math.max(0, ball.squash - dt * 5.2);
    }

    const r = ball.radius;
    const w = bounds.width;
    const h = bounds.height;
    const allowHandoffEdge = (edge) => !drag.active && (edge !== lastEntryEdge || now >= handoffCooldownUntil);
    const restitution = gravityEnabled ? RESTITUTION_EARTH_G : RESTITUTION_ZERO_G;

    // 1. Check RIGHT boundary
    if (ball.x + r >= w && ball.vx > 0) {
      if (allowHandoffEdge('right') && links.right && Geometry.isPointInPortalSpan(ball, links.right, 'right')) {
        if (performHandoff('right', links.right, now)) return;
      }
      ball.x = w - r;
      ball.vx = -Math.abs(ball.vx) * restitution;
      ball.squash = Math.min(0.9, Math.abs(ball.vx) / 900);
      ball.squashAngle = 0;
      spawnRipple(w - 1, ball.y, 'wall', null);
    }

    // 2. Check LEFT boundary
    if (ball && ball.x - r <= 0 && ball.vx < 0) {
      if (allowHandoffEdge('left') && links.left && Geometry.isPointInPortalSpan(ball, links.left, 'left')) {
        if (performHandoff('left', links.left, now)) return;
      }
      ball.x = r;
      ball.vx = Math.abs(ball.vx) * restitution;
      ball.squash = Math.min(0.9, Math.abs(ball.vx) / 900);
      ball.squashAngle = 0;
      spawnRipple(1, ball.y, 'wall', null);
    }

    // 3. Check BOTTOM boundary
    if (ball && ball.y + r >= h && ball.vy > 0) {
      if (allowHandoffEdge('bottom') && links.bottom && Geometry.isPointInPortalSpan(ball, links.bottom, 'bottom')) {
        if (performHandoff('bottom', links.bottom, now)) return;
      }
      ball.y = h - r;
      ball.vy = -Math.abs(ball.vy) * restitution;
      if (gravityEnabled && Math.abs(ball.vy) < 42) {
        ball.vy = 0;
      }
      ball.squash = Math.min(0.9, Math.abs(ball.vy) / 900);
      ball.squashAngle = Math.PI / 2;
      spawnRipple(ball.x, h - 1, 'wall', null);
    }

    // 4. Check TOP boundary
    if (ball && ball.y - r <= 0 && ball.vy < 0) {
      if (allowHandoffEdge('top') && links.top && Geometry.isPointInPortalSpan(ball, links.top, 'top')) {
        if (performHandoff('top', links.top, now)) return;
      }
      ball.y = r;
      ball.vy = Math.abs(ball.vy) * restitution;
      ball.squash = Math.min(0.9, Math.abs(ball.vy) / 900);
      ball.squashAngle = Math.PI / 2;
      spawnRipple(ball.x, 1, 'wall', null);
    }

    if (ball) {
      // Keep tiny numerical drift strictly inside viewport
      ball.x = Geometry.clamp(ball.x, r, Math.max(r, w - r));
      ball.y = Geometry.clamp(ball.y, r, Math.max(r, h - r));

      const speed = Math.hypot(ball.vx, ball.vy);
      if (speed > 18) {
        const last = trail[trail.length - 1];
        if (!last || Math.hypot(ball.x - last.x, ball.y - last.y) >= 4) {
          trail.push({ x: ball.x, y: ball.y, life: 0.34, maxLife: 0.34 });
          if (trail.length > TRAIL_MAX_POINTS) {
            trail.shift();
          }
        }
      }
    }
  }

  function updateHud(force) {
    const now = performance.now();
    if (!force && now - lastHudSyncMs < 90) return;
    lastHudSyncMs = now;

    const linked = peerCount > 0;
    els.statusDot.classList.toggle('is-linked', linked);
    els.statusDot.classList.toggle('is-solo', !linked);
    els.peerBadge.classList.toggle('is-linked', linked);
    els.peerBadge.classList.toggle('is-solo', !linked);
    els.peerBadge.textContent = linked ? 'LINKED: ' + peerCount : 'SOLO';

    if (els.soloTip) {
      els.soloTip.hidden = linked;
    }

    els.boundsReadout.textContent =
      Math.round(bounds.x) + ', ' + Math.round(bounds.y) + ' · ' + Math.round(bounds.width) + '×' + Math.round(bounds.height);

    const speed = ball ? Math.round(Math.hypot(ball.vx, ball.vy)) : 0;
    els.speedReadout.textContent = speed + ' px/s';
    els.latencyReadout.textContent = lastLatencyMs !== null ? lastLatencyMs + ' ms' : '—';

    for (const edge of Geometry.EDGES) {
      const chip = els.chips[edge];
      if (!chip) continue;
      chip.classList.toggle('is-active', Boolean(links[edge]));
    }
  }

  function frame(nowPerf) {
    if (isDestroyed) return;
    if (!lastFrameMs) lastFrameMs = nowPerf;
    const dt = Math.min(MAX_DT, Math.max(0, (nowPerf - lastFrameMs) / 1000));
    lastFrameMs = nowPerf;
    timeSec += dt;

    stepPhysics(dt, Date.now());

    renderer.render({
      links,
      ball,
      trail,
      ripples,
      drag,
      peerCount,
      lastSentInfo,
      timeSec,
      reducedMotion: Boolean(reducedMotionQuery.matches),
    });

    updateHud(false);
    rafId = root.requestAnimationFrame(frame);
  }

  // Pointer Slingshot Controls (drag anywhere from the ball or anywhere on the canvas!)
  function getCanvasCoords(ev) {
    const rect = els.canvas.getBoundingClientRect();
    return {
      x: ev.clientX - rect.left,
      y: ev.clientY - rect.top,
    };
  }

  function onPointerDown(ev) {
    if (ev.button !== 0) return;
    const pt = getCanvasCoords(ev);
    drag.active = true;
    drag.pointerId = ev.pointerId;
    drag.moved = false;

    // Anchor at the ball if grabbing near it; otherwise anchor cleanly at pointer position.
    if (ball && Math.hypot(pt.x - ball.x, pt.y - ball.y) <= ball.radius * 2.8) {
      drag.originX = ball.x;
      drag.originY = ball.y;
      drag.radius = ball.radius;
      drag.grabbedBall = true;
    } else {
      drag.originX = Geometry.clamp(pt.x, BALL_RADIUS, Math.max(BALL_RADIUS, bounds.width - BALL_RADIUS));
      drag.originY = Geometry.clamp(pt.y, BALL_RADIUS, Math.max(BALL_RADIUS, bounds.height - BALL_RADIUS));
      drag.radius = BALL_RADIUS;
      drag.grabbedBall = false;
    }

    drag.pullX = pt.x;
    drag.pullY = pt.y;
    drag.launchVx = 0;
    drag.launchVy = 0;
    drag.speed = 0;

    els.canvas.classList.add('is-dragging');
    try {
      els.canvas.setPointerCapture(ev.pointerId);
    } catch (_err) {
      // Ignore if pointer capture unsupported.
    }
  }

  function onPointerMove(ev) {
    if (!drag.active || ev.pointerId !== drag.pointerId) return;
    const pt = getCanvasCoords(ev);
    drag.pullX = pt.x;
    drag.pullY = pt.y;
    const dx = drag.originX - pt.x;
    const dy = drag.originY - pt.y;
    if (Math.hypot(dx, dy) > 6) {
      drag.moved = true;
    }
    const clamped = clampVelocity(dx * SLINGSHOT_SCALE, dy * SLINGSHOT_SCALE);
    drag.launchVx = clamped.vx;
    drag.launchVy = clamped.vy;
    drag.speed = Math.hypot(clamped.vx, clamped.vy);
  }

  function onPointerUp(ev) {
    if (!drag.active || ev.pointerId !== drag.pointerId) return;
    drag.active = false;
    els.canvas.classList.remove('is-dragging');
    try {
      els.canvas.releasePointerCapture(ev.pointerId);
    } catch (_err) {
      // Ignore.
    }

    const wasGrabbingExisting = drag.grabbedBall && Boolean(ball);
    drag.grabbedBall = false;
    if (drag.moved && drag.speed >= 40) {
      spawnLocalBall({
        x: drag.originX,
        y: drag.originY,
        vx: drag.launchVx,
        vy: drag.launchVy,
        claim: !wasGrabbingExisting,
      });
      ball.squash = 0.55;
      ball.squashAngle = Math.atan2(drag.launchVy, drag.launchVx);
    } else if (!ball) {
      spawnLocalBall({
        x: drag.originX,
        y: drag.originY,
        vx: 300,
        vy: -140,
      });
    }
    drag.speed = 0;
    drag.pointerId = null;
  }

  function openSecondWindow() {
    const availW = root.screen && root.screen.availWidth ? root.screen.availWidth : 1280;
    const availH = root.screen && root.screen.availHeight ? root.screen.availHeight : 800;
    const availLeft = root.screen && Number.isFinite(root.screen.availLeft) ? root.screen.availLeft : 0;
    const availTop = root.screen && Number.isFinite(root.screen.availTop) ? root.screen.availTop : 0;

    const w = Math.min(Math.max(460, Math.round(root.outerWidth || 640)), Math.floor(availW * 0.5));
    const h = Math.min(Math.max(440, Math.round(root.outerHeight || 600)), availH - 20);

    const selfLeft = Number.isFinite(root.screenX) ? root.screenX : availLeft;
    const selfTop = Number.isFinite(root.screenY) ? root.screenY : availTop;

    let left = selfLeft + (root.outerWidth || w) + 6;
    if (left + w > availLeft + availW) {
      left = Math.max(availLeft, selfLeft - w - 6);
    }
    const top = Geometry.clamp(selfTop, availTop, Math.max(availTop, availTop + availH - h));

    const urlObj = new URL(root.location.href);
    urlObj.searchParams.set('peer', '1');
    const features = [
      'popup=yes',
      'width=' + w,
      'height=' + h,
      'left=' + Math.round(left),
      'top=' + Math.round(top),
    ].join(',');

    const child = root.open(urlObj.toString(), 'portaltab-peer-' + Date.now(), features);
    if (!child) {
      showToast('Popup blocked — allow popups or open index.html in a 2nd window side-by-side.', 4000);
    } else {
      showToast('Opened 2nd window — place edges close together to ignite portals!', 2800);
    }
  }

  function toggleGravity() {
    gravityEnabled = !gravityEnabled;
    els.btnGravity.setAttribute('aria-pressed', String(gravityEnabled));
    els.btnGravity.textContent = gravityEnabled ? 'Earth-G' : 'Zero-G';
    showToast(gravityEnabled ? 'Gravity: Earth-G (980 px/s²)' : 'Gravity: Zero-G', 1800);
  }

  function onKeyDown(ev) {
    if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA')) return;
    if (ev.code === 'Space') {
      ev.preventDefault();
      launchRandom();
    } else if (ev.key === 'r' || ev.key === 'R') {
      spawnLocalBall({ vx: 360, vy: -160 });
    } else if (ev.key === 'g' || ev.key === 'G') {
      toggleGravity();
    }
  }

  function handleResize() {
    renderer.resize();
    refreshBoundsAndLinks(network.peers);
  }

  function cleanup() {
    if (isDestroyed) return;
    isDestroyed = true;
    if (startupTimer) root.clearTimeout(startupTimer);
    if (toastTimer) root.clearTimeout(toastTimer);
    if (rafId !== null) root.cancelAnimationFrame(rafId);
    root.removeEventListener('resize', handleResize);
    root.removeEventListener('keydown', onKeyDown);
    els.canvas.removeEventListener('pointerdown', onPointerDown);
    els.canvas.removeEventListener('pointermove', onPointerMove);
    els.canvas.removeEventListener('pointerup', onPointerUp);
    els.canvas.removeEventListener('pointercancel', onPointerUp);
    network.destroy();
  }

  // Wire up controls & events
  els.btnReset.addEventListener('click', () => spawnLocalBall({ vx: 360, vy: -160 }));
  els.btnRandom.addEventListener('click', launchRandom);
  els.btnOpenPeer.addEventListener('click', openSecondWindow);
  els.btnGravity.addEventListener('click', toggleGravity);

  els.canvas.addEventListener('pointerdown', onPointerDown);
  els.canvas.addEventListener('pointermove', onPointerMove);
  els.canvas.addEventListener('pointerup', onPointerUp);
  els.canvas.addEventListener('pointercancel', onPointerUp);
  root.addEventListener('resize', handleResize);
  root.addEventListener('keydown', onKeyDown);
  root.addEventListener('beforeunload', cleanup);

  // Initial sizing & smart startup ball spawn (avoid spawning twin balls when opening a 2nd window!)
  renderer.resize();
  refreshBoundsAndLinks(network.peers);

  if (!openedAsPeer) {
    startupTimer = root.setTimeout(() => {
      startupTimer = null;
      if (isDestroyed || ball) return;
      let peerAlreadyOwnsBall = false;
      for (const peer of network.peers.values()) {
        if (peer.hasBall) {
          peerAlreadyOwnsBall = true;
          break;
        }
      }
      if (!peerAlreadyOwnsBall) {
        spawnLocalBall({ vx: 310, vy: -145, claim: false });
      }
    }, STARTUP_GRACE_MS);
  }

  rafId = root.requestAnimationFrame(frame);

  root.PortalTab.App = {
    getState: () => ({
      id: selfId,
      bounds,
      links,
      peerCount,
      ball,
      handedOffToken,
      recentReceivedCount: guard.recentReceivedTokens.size,
      gravityEnabled,
    }),
    spawnLocalBall,
    launchRandom,
    openSecondWindow,
    toggleGravity,
    cleanup,
  };
})(window);
