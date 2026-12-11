type FrameCallback = (timeSeconds: number, dtSeconds: number) => void;

interface Subscriber {
  id: string;
  callback: FrameCallback;
  active: boolean;
}

/**
 * Single unified requestAnimationFrame scheduler shared across all canvas scenes.
 * Scenes paused via IntersectionObserver (active=false) incur zero draw overhead,
 * and the RAF loop stops automatically when no subscribers are active.
 */
class UnifiedRafLoop {
  private subscribers = new Map<string, Subscriber>();
  private rafId: number | null = null;
  private lastTimestamp = 0;

  subscribe(id: string, callback: FrameCallback, initiallyActive = false): () => void {
    this.subscribers.set(id, { id, callback, active: initiallyActive });
    this.syncLoop();
    return () => {
      this.subscribers.delete(id);
      this.syncLoop();
    };
  }

  setActive(id: string, active: boolean): void {
    const sub = this.subscribers.get(id);
    if (!sub || sub.active === active) return;
    sub.active = active;
    this.syncLoop();
  }

  private hasActiveSubscribers(): boolean {
    for (const sub of this.subscribers.values()) {
      if (sub.active) return true;
    }
    return false;
  }

  private syncLoop(): void {
    const shouldRun = this.hasActiveSubscribers();
    if (shouldRun && this.rafId === null) {
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    } else if (!shouldRun && this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
    this.lastTimestamp = now;
    const timeSeconds = now / 1000;

    for (const sub of this.subscribers.values()) {
      if (sub.active) {
        sub.callback(timeSeconds, dt);
      }
    }

    if (this.hasActiveSubscribers()) {
      this.rafId = requestAnimationFrame(this.tick);
    } else {
      this.rafId = null;
    }
  };
}

export const rafLoop = new UnifiedRafLoop();
