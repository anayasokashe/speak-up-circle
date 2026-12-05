const SYNC_CHANNEL_NAME = 'speak_up_circle_realtime_sync_v2';

let broadcastChannel: BroadcastChannel | null = null;
try {
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    broadcastChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
  }
} catch {
  broadcastChannel = null;
}

export function emitSyncEvent(eventType = 'data_updated'): void {
  if (broadcastChannel) {
    try {
      broadcastChannel.postMessage({ type: eventType, timestamp: Date.now() });
    } catch {
      // Ignore BroadcastChannel errors in restricted contexts
    }
  }
}

export function subscribeToSyncEvents(onSync: () => void): () => void {
  const handleBroadcast = () => {
    onSync();
  };

  if (broadcastChannel) {
    broadcastChannel.addEventListener('message', handleBroadcast);
  }

  return () => {
    if (broadcastChannel) {
      broadcastChannel.removeEventListener('message', handleBroadcast);
    }
  };
}
