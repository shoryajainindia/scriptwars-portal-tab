(function (root) {
  'use strict';

  const Geometry = root.PortalTab.Geometry;
  const CHANNEL_NAME = 'portaltab-sync';
  const HEARTBEAT_INTERVAL_MS = 350;
  const BOUNDS_POLL_INTERVAL_MS = 120;
  const PRUNE_INTERVAL_MS = 200;

  function createNetwork(options) {
    const id = options.id;
    const getBounds = options.getBounds;
    const getHasBall = options.getHasBall || (() => false);
    const callbacks = {
      onPeersChange: options.onPeersChange || (() => {}),
      onHandoff: options.onHandoff || (() => {}),
      onHandoffAck: options.onHandoffAck || (() => {}),
      onClaimBall: options.onClaimBall || (() => {}),
      onPeerDropped: options.onPeerDropped || (() => {}),
      onBoundsChange: options.onBoundsChange || (() => {}),
    };

    const peers = new Map();
    const supported = typeof BroadcastChannel === 'function';
    const channel = supported ? new BroadcastChannel(CHANNEL_NAME) : null;

    let lastBounds = getBounds();
    let destroyed = false;

    function post(message) {
      if (!channel || destroyed) return false;
      try {
        channel.postMessage(message);
        return true;
      } catch (_err) {
        return false;
      }
    }

    function sendPresence(type) {
      const bounds = getBounds();
      lastBounds = bounds;
      post({
        type,
        id,
        bounds,
        hasBall: Boolean(getHasBall()),
        sentAt: Date.now(),
      });
    }

    function upsertPeer(peerId, bounds, hasBall, now) {
      if (!peerId || peerId === id || !bounds) return;
      const existing = peers.get(peerId);
      const changed = !existing || !Geometry.boundsEqual(existing.bounds, bounds) || existing.hasBall !== Boolean(hasBall);
      peers.set(peerId, {
        id: peerId,
        bounds: {
          id: peerId,
          x: bounds.x,
          y: bounds.y,
          width: bounds.width,
          height: bounds.height,
          timestamp: bounds.timestamp || now,
        },
        hasBall: Boolean(hasBall),
        lastSeen: now,
      });
      if (changed) {
        callbacks.onPeersChange(peers, getBounds());
      }
    }

    function removePeer(peerId) {
      if (!peers.has(peerId)) return;
      peers.delete(peerId);
      callbacks.onPeerDropped(peerId);
      callbacks.onPeersChange(peers, getBounds());
    }

    function handleMessage(event) {
      if (destroyed) return;
      const msg = event && event.data;
      if (!msg || typeof msg !== 'object') return;
      const now = Date.now();

      switch (msg.type) {
        case 'hello':
          if (msg.id && msg.id !== id) {
            const wasNew = !peers.has(msg.id);
            upsertPeer(msg.id, msg.bounds, msg.hasBall, now);
            if (wasNew) {
              // Reply quickly so the newly opened peer discovers us immediately.
              sendPresence('heartbeat');
            }
          }
          break;

        case 'heartbeat':
          if (msg.id && msg.id !== id) {
            upsertPeer(msg.id, msg.bounds, msg.hasBall, now);
          }
          break;

        case 'bye':
          if (msg.id && msg.id !== id) {
            removePeer(msg.id);
          }
          break;

        case 'handoff':
          callbacks.onHandoff(msg, now);
          break;

        case 'handoff-ack':
          if (msg.toId === id) {
            callbacks.onHandoffAck(msg, now);
          }
          break;

        case 'claim-ball':
          if (msg.ownerId && msg.ownerId !== id) {
            callbacks.onClaimBall(msg, now);
          }
          break;

        default:
          break;
      }
    }

    function handleBoundsPoll() {
      if (destroyed) return;
      const current = getBounds();
      if (!Geometry.boundsEqual(current, lastBounds)) {
        lastBounds = current;
        callbacks.onBoundsChange(current, peers);
        sendPresence('heartbeat');
      }
    }

    function handlePrune() {
      if (destroyed) return;
      const removed = Geometry.pruneStalePeers(peers, Date.now(), Geometry.PEER_TIMEOUT_MS);
      if (removed.length > 0) {
        for (const peerId of removed) {
          callbacks.onPeerDropped(peerId);
        }
        callbacks.onPeersChange(peers, getBounds());
      }
    }

    function handleResize() {
      if (destroyed) return;
      handleBoundsPoll();
    }

    function handleVisibilityOrFocus() {
      if (destroyed) return;
      sendPresence('heartbeat');
    }

    if (channel) {
      channel.addEventListener('message', handleMessage);
    }

    const heartbeatTimer = root.setInterval(() => sendPresence('heartbeat'), HEARTBEAT_INTERVAL_MS);
    const boundsTimer = root.setInterval(handleBoundsPoll, BOUNDS_POLL_INTERVAL_MS);
    const pruneTimer = root.setInterval(handlePrune, PRUNE_INTERVAL_MS);

    root.addEventListener('resize', handleResize);
    root.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    // Announce immediately on startup.
    sendPresence('hello');

    function sendHandoff(payload) {
      return post(payload);
    }

    function sendHandoffAck(token, toId, sentAt) {
      return post({
        type: 'handoff-ack',
        token,
        fromId: id,
        toId,
        sentAt,
        receivedAt: Date.now(),
      });
    }

    function sendClaimBall(token) {
      return post({
        type: 'claim-ball',
        ownerId: id,
        token,
        sentAt: Date.now(),
      });
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      post({ type: 'bye', id, sentAt: Date.now() });
      root.clearInterval(heartbeatTimer);
      root.clearInterval(boundsTimer);
      root.clearInterval(pruneTimer);
      root.removeEventListener('resize', handleResize);
      root.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      if (channel) {
        channel.removeEventListener('message', handleMessage);
        channel.close();
      }
      peers.clear();
    }

    return {
      supported,
      peers,
      sendHandoff,
      sendHandoffAck,
      sendClaimBall,
      sendPresence,
      destroy,
    };
  }

  root.PortalTab = root.PortalTab || {};
  root.PortalTab.Network = {
    CHANNEL_NAME,
    HEARTBEAT_INTERVAL_MS,
    BOUNDS_POLL_INTERVAL_MS,
    PRUNE_INTERVAL_MS,
    createNetwork,
  };
})(window);
