(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.PortalTab = root.PortalTab || {};
  root.PortalTab.Geometry = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const EDGE_GAP_TOLERANCE = 180;
  const MIN_OVERLAP_PX = 24;
  const PEER_TIMEOUT_MS = 1500;
  const RECEIVED_TOKEN_TTL_MS = 3000;
  const HANDOFF_COOLDOWN_MS = 260;

  const OPPOSITE_EDGE = Object.freeze({
    left: 'right',
    right: 'left',
    top: 'bottom',
    bottom: 'top',
  });

  const EDGES = Object.freeze(['left', 'right', 'top', 'bottom']);

  function generateId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    const bytes = new Uint8Array(16);
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i += 1) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'));
    return [
      hex.slice(0, 4).join(''),
      hex.slice(4, 6).join(''),
      hex.slice(6, 8).join(''),
      hex.slice(8, 10).join(''),
      hex.slice(10, 16).join(''),
    ].join('-');
  }

  function shortId(id) {
    if (!id) return '--------';
    return String(id).replace(/-/g, '').slice(0, 8).toUpperCase();
  }

  function clamp(value, min, max) {
    if (max < min) {
      return (min + max) / 2;
    }
    return Math.min(Math.max(value, min), max);
  }

  function getWindowBounds(id, winOverride) {
    const w = winOverride || (typeof window !== 'undefined' ? window : null);
    if (!w) {
      return { id, x: 0, y: 0, width: 0, height: 0, timestamp: Date.now() };
    }
    const innerWidth = Math.max(0, Number(w.innerWidth) || 0);
    const innerHeight = Math.max(0, Number(w.innerHeight) || 0);
    const outerWidth = Number.isFinite(w.outerWidth) && w.outerWidth > 0 ? w.outerWidth : innerWidth;
    const outerHeight = Number.isFinite(w.outerHeight) && w.outerHeight > 0 ? w.outerHeight : innerHeight;
    const screenX = Number.isFinite(w.screenX) ? w.screenX : (Number(w.screenLeft) || 0);
    const screenY = Number.isFinite(w.screenY) ? w.screenY : (Number(w.screenTop) || 0);

    const chromeOffsetY = Math.max(0, outerHeight - innerHeight);
    const chromeOffsetX = Math.max(0, (outerWidth - innerWidth) / 2);

    return {
      id,
      x: Math.round(screenX + chromeOffsetX),
      y: Math.round(screenY + chromeOffsetY),
      width: innerWidth,
      height: innerHeight,
      timestamp: Date.now(),
    };
  }

  function boundsEqual(a, b) {
    if (!a || !b) return false;
    return (
      a.x === b.x &&
      a.y === b.y &&
      a.width === b.width &&
      a.height === b.height
    );
  }

  function normalizePeerList(peers) {
    if (!peers) return [];
    const iterable = peers instanceof Map ? Array.from(peers.values()) : peers;
    const result = [];
    for (const item of iterable) {
      if (!item) continue;
      const bounds = item.bounds ? item.bounds : item;
      const id = item.id || bounds.id;
      if (
        id &&
        Number.isFinite(bounds.x) &&
        Number.isFinite(bounds.y) &&
        Number.isFinite(bounds.width) &&
        bounds.width > 0 &&
        Number.isFinite(bounds.height) &&
        bounds.height > 0
      ) {
        result.push({
          id,
          x: bounds.x,
          y: bounds.y,
          width: bounds.width,
          height: bounds.height,
          timestamp: bounds.timestamp || Date.now(),
        });
      }
    }
    return result;
  }

  function computeOverlap(aStart, aEnd, bStart, bEnd) {
    const start = Math.max(aStart, bStart);
    const end = Math.min(aEnd, bEnd);
    return {
      start,
      end,
      length: Math.max(0, end - start),
    };
  }

  function pickBetterLink(current, candidate) {
    if (!current) return candidate;
    if (candidate.absGap < current.absGap - 0.5) return candidate;
    if (Math.abs(candidate.absGap - current.absGap) <= 0.5 && candidate.overlapLength > current.overlapLength) {
      return candidate;
    }
    return current;
  }

  /**
   * Detect active portal links across all four edges (LEFT, RIGHT, TOP, BOTTOM).
   * Supports 2, 3, or more peer windows by selecting the closest overlapping neighbor per edge.
   */
  function detectPortalLinks(selfBounds, peers, options) {
    const links = { left: null, right: null, top: null, bottom: null };
    if (!selfBounds || !selfBounds.width || !selfBounds.height) return links;

    const tolerance = options && Number.isFinite(options.tolerance) ? options.tolerance : EDGE_GAP_TOLERANCE;
    const minOverlapPref = options && Number.isFinite(options.minOverlap) ? options.minOverlap : MIN_OVERLAP_PX;

    const selfLeft = selfBounds.x;
    const selfRight = selfBounds.x + selfBounds.width;
    const selfTop = selfBounds.y;
    const selfBottom = selfBounds.y + selfBounds.height;
    const selfCenterX = selfLeft + selfBounds.width / 2;
    const selfCenterY = selfTop + selfBounds.height / 2;

    const list = normalizePeerList(peers);

    for (const peer of list) {
      if (peer.id === selfBounds.id) continue;

      const peerLeft = peer.x;
      const peerRight = peer.x + peer.width;
      const peerTop = peer.y;
      const peerBottom = peer.y + peer.height;
      const peerCenterX = peerLeft + peer.width / 2;
      const peerCenterY = peerTop + peer.height / 2;

      const vOverlap = computeOverlap(selfTop, selfBottom, peerTop, peerBottom);
      const minVOverlap = Math.min(minOverlapPref, Math.min(selfBounds.height, peer.height) * 0.25);

      if (vOverlap.length >= minVOverlap) {
        // RIGHT edge of self -> LEFT edge of peer
        const rightGap = peerLeft - selfRight;
        if (Math.abs(rightGap) <= tolerance && peerCenterX > selfCenterX) {
          const candidate = {
            edge: 'right',
            peerId: peer.id,
            peerBounds: peer,
            gap: rightGap,
            absGap: Math.abs(rightGap),
            overlapStart: vOverlap.start,
            overlapEnd: vOverlap.end,
            overlapLength: vOverlap.length,
            localStart: vOverlap.start - selfTop,
            localEnd: vOverlap.end - selfTop,
          };
          links.right = pickBetterLink(links.right, candidate);
        }

        // LEFT edge of self -> RIGHT edge of peer
        const leftGap = selfLeft - peerRight;
        if (Math.abs(leftGap) <= tolerance && peerCenterX < selfCenterX) {
          const candidate = {
            edge: 'left',
            peerId: peer.id,
            peerBounds: peer,
            gap: leftGap,
            absGap: Math.abs(leftGap),
            overlapStart: vOverlap.start,
            overlapEnd: vOverlap.end,
            overlapLength: vOverlap.length,
            localStart: vOverlap.start - selfTop,
            localEnd: vOverlap.end - selfTop,
          };
          links.left = pickBetterLink(links.left, candidate);
        }
      }

      const hOverlap = computeOverlap(selfLeft, selfRight, peerLeft, peerRight);
      const minHOverlap = Math.min(minOverlapPref, Math.min(selfBounds.width, peer.width) * 0.25);

      if (hOverlap.length >= minHOverlap) {
        // BOTTOM edge of self -> TOP edge of peer
        const bottomGap = peerTop - selfBottom;
        if (Math.abs(bottomGap) <= tolerance && peerCenterY > selfCenterY) {
          const candidate = {
            edge: 'bottom',
            peerId: peer.id,
            peerBounds: peer,
            gap: bottomGap,
            absGap: Math.abs(bottomGap),
            overlapStart: hOverlap.start,
            overlapEnd: hOverlap.end,
            overlapLength: hOverlap.length,
            localStart: hOverlap.start - selfLeft,
            localEnd: hOverlap.end - selfLeft,
          };
          links.bottom = pickBetterLink(links.bottom, candidate);
        }

        // TOP edge of self -> BOTTOM edge of peer
        const topGap = selfTop - peerBottom;
        if (Math.abs(topGap) <= tolerance && peerCenterY < selfCenterY) {
          const candidate = {
            edge: 'top',
            peerId: peer.id,
            peerBounds: peer,
            gap: topGap,
            absGap: Math.abs(topGap),
            overlapStart: hOverlap.start,
            overlapEnd: hOverlap.end,
            overlapLength: hOverlap.length,
            localStart: hOverlap.start - selfLeft,
            localEnd: hOverlap.end - selfLeft,
          };
          links.top = pickBetterLink(links.top, candidate);
        }
      }
    }

    return links;
  }

  function getActiveEdges(links) {
    if (!links) return [];
    return EDGES.filter((edge) => Boolean(links[edge]));
  }

  function isPointInPortalSpan(ball, link, edge) {
    if (!ball || !link) return false;
    const margin = (ball.radius || 0) * 0.5;
    const coord = edge === 'left' || edge === 'right' ? ball.y : ball.x;
    return coord >= link.localStart - margin && coord <= link.localEnd + margin;
  }

  /**
   * Builds the exact BroadcastChannel handoff payload sent on border crossover.
   * Preserves exact velocity vector (vx, vy), radius, and color.
   */
  function computeHandoffPayload(params) {
    const { ball, fromBounds, toLink, edge, token, now } = params;
    const peer = toLink.peerBounds;
    let globalX = fromBounds.x + ball.x;
    let globalY = fromBounds.y + ball.y;

    if (edge === 'right') {
      globalX = peer.x;
      globalY = fromBounds.y + ball.y;
    } else if (edge === 'left') {
      globalX = peer.x + peer.width;
      globalY = fromBounds.y + ball.y;
    } else if (edge === 'bottom') {
      globalX = fromBounds.x + ball.x;
      globalY = peer.y;
    } else if (edge === 'top') {
      globalX = fromBounds.x + ball.x;
      globalY = peer.y + peer.height;
    }

    return {
      type: 'handoff',
      token,
      fromId: fromBounds.id,
      toId: toLink.peerId,
      edge,
      globalX,
      globalY,
      vx: ball.vx,
      vy: ball.vy,
      radius: ball.radius,
      color: ball.color,
      sentAt: Number.isFinite(now) ? now : Date.now(),
    };
  }

  /**
   * Maps incoming desktop-space coordinates into receiver local viewport coordinates.
   * Horizontal transfer: localY = clamp(globalY - toBounds.y, r, toBounds.height - r).
   * Vertical transfer:   localX = clamp(globalX - toBounds.x, r, toBounds.width - r).
   */
  function mapHandoffToLocal(payload, toBounds) {
    const r = Number.isFinite(payload.radius) ? payload.radius : 22;
    const entryOffset = 1;
    let x = toBounds.width / 2;
    let y = toBounds.height / 2;
    const entryEdge = OPPOSITE_EDGE[payload.edge] || 'left';

    if (payload.edge === 'right') {
      x = r + entryOffset;
      y = clamp(payload.globalY - toBounds.y, r, toBounds.height - r);
    } else if (payload.edge === 'left') {
      x = toBounds.width - r - entryOffset;
      y = clamp(payload.globalY - toBounds.y, r, toBounds.height - r);
    } else if (payload.edge === 'bottom') {
      x = clamp(payload.globalX - toBounds.x, r, toBounds.width - r);
      y = r + entryOffset;
    } else if (payload.edge === 'top') {
      x = clamp(payload.globalX - toBounds.x, r, toBounds.width - r);
      y = toBounds.height - r - entryOffset;
    }

    return {
      x,
      y,
      vx: payload.vx,
      vy: payload.vy,
      radius: r,
      color: payload.color || '#22d3ee',
      originToken: payload.token,
      fromId: payload.fromId,
      entryEdge,
      sentAt: payload.sentAt,
    };
  }

  /**
   * Duplicate-handoff guard tracking sent and recently received UUID tokens (purged after TTL).
   */
  function createHandoffGuard(options) {
    const ttlMs = options && Number.isFinite(options.ttlMs) ? options.ttlMs : RECEIVED_TOKEN_TTL_MS;
    const recentReceivedTokens = new Map();
    const handedOffTokens = new Map();

    function prune(now) {
      const ts = Number.isFinite(now) ? now : Date.now();
      for (const [token, seenAt] of recentReceivedTokens.entries()) {
        if (ts - seenAt > ttlMs) {
          recentReceivedTokens.delete(token);
        }
      }
      for (const [token, sentAt] of handedOffTokens.entries()) {
        if (ts - sentAt > ttlMs) {
          handedOffTokens.delete(token);
        }
      }
    }

    function markSent(token, now) {
      const ts = Number.isFinite(now) ? now : Date.now();
      prune(ts);
      if (!token) return false;
      if (handedOffTokens.has(token)) {
        return false;
      }
      handedOffTokens.set(token, ts);
      return true;
    }

    function acceptHandoff(payload, selfId, now) {
      const ts = Number.isFinite(now) ? now : Date.now();
      prune(ts);

      if (!payload || payload.type !== 'handoff' || typeof payload.token !== 'string' || !payload.token) {
        return { accepted: false, reason: 'invalid-payload' };
      }
      if (payload.toId && selfId && payload.toId !== selfId) {
        return { accepted: false, reason: 'wrong-target' };
      }
      if (recentReceivedTokens.has(payload.token)) {
        return { accepted: false, reason: 'duplicate-token' };
      }

      recentReceivedTokens.set(payload.token, ts);
      return { accepted: true, reason: 'ok' };
    }

    function clear() {
      recentReceivedTokens.clear();
      handedOffTokens.clear();
    }

    return {
      recentReceivedTokens,
      handedOffTokens,
      prune,
      markSent,
      acceptHandoff,
      clear,
    };
  }

  /**
   * Prunes peers that have not sent a heartbeat within timeoutMs (default 1500ms <= 2000ms).
   */
  function pruneStalePeers(peersMap, now, timeoutMs) {
    const limit = Number.isFinite(timeoutMs) ? timeoutMs : PEER_TIMEOUT_MS;
    const ts = Number.isFinite(now) ? now : Date.now();
    const removed = [];
    if (!(peersMap instanceof Map)) return removed;

    for (const [peerId, peer] of peersMap.entries()) {
      const lastSeen = peer && Number.isFinite(peer.lastSeen) ? peer.lastSeen : 0;
      if (ts - lastSeen > limit) {
        peersMap.delete(peerId);
        removed.push(peerId);
      }
    }
    return removed;
  }

  return {
    EDGE_GAP_TOLERANCE,
    MIN_OVERLAP_PX,
    PEER_TIMEOUT_MS,
    RECEIVED_TOKEN_TTL_MS,
    HANDOFF_COOLDOWN_MS,
    OPPOSITE_EDGE,
    EDGES,
    generateId,
    shortId,
    clamp,
    getWindowBounds,
    boundsEqual,
    computeOverlap,
    detectPortalLinks,
    getActiveEdges,
    isPointInPortalSpan,
    computeHandoffPayload,
    mapHandoffToLocal,
    createHandoffGuard,
    pruneStalePeers,
  };
});
