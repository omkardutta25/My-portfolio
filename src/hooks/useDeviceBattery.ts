import { useEffect, useState } from 'react';

export interface DeviceBatteryState {
  supported: boolean;
  levelPct: number | null;
  charging: boolean | null;
}

interface BatteryManagerLike extends EventTarget {
  level: number;
  charging: boolean;
}

type NavigatorWithBattery = Navigator & {
  getBattery?: () => Promise<BatteryManagerLike>;
};

const UNSUPPORTED_BATTERY: DeviceBatteryState = {
  supported: false,
  levelPct: null,
  charging: null,
};

export function useDeviceBattery(): DeviceBatteryState {
  const [battery, setBattery] = useState<DeviceBatteryState>(UNSUPPORTED_BATTERY);

  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    const nav = navigator as NavigatorWithBattery;
    if (typeof nav.getBattery !== 'function') return;

    let active = true;
    let manager: BatteryManagerLike | null = null;

    const syncFromManager = (bm: BatteryManagerLike) => {
      if (!active) return;
      const pct = Number.isFinite(bm.level)
        ? Math.max(0, Math.min(100, Math.round(bm.level * 100)))
        : null;
      setBattery({
        supported: pct !== null,
        levelPct: pct,
        charging: typeof bm.charging === 'boolean' ? bm.charging : null,
      });
    };

    const onUpdate = () => {
      if (manager) syncFromManager(manager);
    };

    try {
      const promise = nav.getBattery();
      if (!promise || typeof promise.then !== 'function') return;
      promise
        .then((bm) => {
          if (!active || !bm) return;
          manager = bm;
          syncFromManager(bm);
          if (typeof bm.addEventListener === 'function') {
            bm.addEventListener('levelchange', onUpdate);
            bm.addEventListener('chargingchange', onUpdate);
          }
        })
        .catch(() => {
          if (active) setBattery(UNSUPPORTED_BATTERY);
        });
    } catch {
      if (active) setBattery(UNSUPPORTED_BATTERY);
    }

    return () => {
      active = false;
      if (manager && typeof manager.removeEventListener === 'function') {
        try {
          manager.removeEventListener('levelchange', onUpdate);
          manager.removeEventListener('chargingchange', onUpdate);
        } catch {
          // ignore
        }
      }
    };
  }, []);

  return battery;
}
