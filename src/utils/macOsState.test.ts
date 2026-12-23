import test from 'node:test';
import assert from 'node:assert/strict';
import {
  closeMacApp,
  createInitialMacWindows,
  detectDeviceKind,
  filterSpotlightApps,
  getActiveAppId,
  MAC_APPS,
  minimizeAllMacApps,
  minimizeMacApp,
  moveMacWindow,
  openMacApp,
  restoreAllMacApps,
  runTerminalCommand,
  tileMacWindow,
  toggleMaximizeMacApp,
} from './macOsState';

test('initial desktop exposes 11 OS apps including Finance and Resume and opens Audit by default', () => {
  const initial = createInitialMacWindows();
  assert.equal(MAC_APPS.length, 11);
  assert.equal(initial.audit.open, true);
  assert.equal(getActiveAppId(initial), 'audit');
  assert.ok(MAC_APPS.some((a) => a.id === 'finance'));
  assert.ok(MAC_APPS.some((a) => a.id === 'resume'));
});

test('opening, minimizing, maximizing, and closing apps manage z-order cleanly', () => {
  let state = createInitialMacWindows();
  state = openMacApp(state, 'safari');
  assert.equal(getActiveAppId(state), 'safari');
  assert.equal(state.safari.open, true);

  state = minimizeMacApp(state, 'safari');
  assert.equal(state.safari.minimized, true);
  assert.equal(getActiveAppId(state), 'audit');

  state = toggleMaximizeMacApp(state, 'settings');
  assert.equal(state.settings.maximized, true);
  assert.equal(state.settings.minimized, false);
  assert.equal(getActiveAppId(state), 'settings');

  state = closeMacApp(state, 'settings');
  assert.equal(state.settings.open, false);
  assert.equal(getActiveAppId(state), 'audit');
});

test('moveMacWindow clamps positions cleanly inside desktop bounds', () => {
  const initial = createInitialMacWindows();
  const clampedLow = moveMacWindow(initial, 'audit', -20, -10);
  assert.equal(clampedLow.audit.x, 0);
  assert.equal(clampedLow.audit.y, 0);

  const clampedHigh = moveMacWindow(initial, 'audit', 90, 90);
  assert.equal(clampedHigh.audit.x, 34);
  assert.equal(clampedHigh.audit.y, 26);
});

test('filterSpotlightApps matches all 11 apps accurately', () => {
  assert.equal(filterSpotlightApps('terminal')[0].id, 'terminal');
  assert.equal(filterSpotlightApps('finance')[0].id, 'finance');
  assert.equal(filterSpotlightApps('resume')[0].id, 'resume');
  assert.ok(filterSpotlightApps('email').some((a) => a.id === 'mail'));
  assert.ok(filterSpotlightApps('wallpaper').some((a) => a.id === 'settings'));
  assert.ok(filterSpotlightApps('festival').some((a) => a.id === 'calendar'));
  assert.equal(filterSpotlightApps('zzznope').length, 0);
});

test('runTerminalCommand opens finance and resume in-screen and handles core commands', () => {
  assert.ok(runTerminalCommand('whoami').lines.some((l) => l.includes('Omkar Dutta')));
  assert.ok(runTerminalCommand('neofetch').lines.some((l) => l.includes('11 Interactive')));
  assert.equal(runTerminalCommand('finance').openApp, 'finance');
  assert.equal(runTerminalCommand('resume').openApp, 'resume');
  assert.equal(runTerminalCommand('open safari').openApp, 'safari');
  assert.equal(runTerminalCommand('open settings').openApp, 'settings');
  assert.equal(runTerminalCommand('clear').clear, true);
  assert.ok(runTerminalCommand('foo123').lines[0].includes('Command not found'));
});

test('detectDeviceKind separates mobile iPhone, tablet iPad, and desktop Mac cleanly', () => {
  assert.equal(detectDeviceKind(390, 'Mozilla/5.0 iPhone'), 'iphone');
  assert.equal(detectDeviceKind(768, 'Mozilla/5.0 iPad'), 'ipad');
  assert.equal(detectDeviceKind(1024, 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', 5), 'ipad');
  assert.equal(detectDeviceKind(1180, 'Mozilla/5.0 (Linux; Android 13; SM-X900)'), 'ipad');
  assert.equal(detectDeviceKind(1440, 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', 0), 'mac');
  assert.equal(detectDeviceKind(1280, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 0), 'mac');
});

test('tileMacWindow, minimizeAllMacApps, and restoreAllMacApps manage window layout properly', () => {
  let state = createInitialMacWindows();
  state = openMacApp(state, 'finance');
  state = tileMacWindow(state, 'audit', 'left');
  state = tileMacWindow(state, 'finance', 'right');
  assert.equal(state.audit.x, 0.5);
  assert.equal(state.audit.widthPct, 49);
  assert.equal(state.finance.x, 50.5);
  assert.equal(state.finance.heightPct, 97);

  state = toggleMaximizeMacApp(state, 'finance');
  assert.equal(state.finance.maximized, true);
  state = toggleMaximizeMacApp(state, 'finance');
  assert.equal(state.finance.maximized, false);

  state = minimizeAllMacApps(state);
  assert.equal(state.audit.minimized, true);
  assert.equal(state.finance.minimized, true);
  assert.equal(getActiveAppId(state), null);

  state = restoreAllMacApps(state);
  assert.equal(state.audit.minimized, false);
  assert.equal(state.finance.minimized, false);
  assert.equal(getActiveAppId(state), 'finance');
});
