// Automated 14-Hero Balance Simulation (Project 15)
import { HEROES } from '../data/heroes.js';
import { createDefaultAccount } from '../save/storage.js';
import { Game } from '../game.js';

function makeMockEl(id) {
  return {
    id, textContent: '', innerHTML: '', src: '', disabled: false, className: '',
    style: { setProperty() {} },
    classList: { set: new Set(), add(c){this.set.add(c);}, remove(c){this.set.delete(c);}, contains(c){return this.set.has(c);}, toggle(c,f){if(f)this.set.add(c);else this.set.delete(c);} },
    width: 1280, height: 720,
    getContext() { return new Proxy({}, { get: (t,k) => (k==='createRadialGradient'||k==='createLinearGradient') ? ()=>({addColorStop(){}}) : k==='createPattern' ? ()=>({}) : ()=>{} }); },
    addEventListener() {}, appendChild() {}, querySelector() { return makeMockEl('c'); },
  };
}
globalThis.window = { innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, addEventListener() {} };
globalThis.document = { getElementById: makeMockEl, createElement: () => makeMockEl('dyn'), addEventListener() {}, hidden: false };
globalThis.Image = class { set src(v) {} };
globalThis.performance = { now: () => 0 };
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};

const noopSfx = new Proxy({}, { get: () => () => {} });

function runOne(heroId, diffId) {
  let won = false, ended = false;
  const acc = createDefaultAccount();
  acc.unlockedHeroes.push(heroId);
  acc.selectedHero = heroId;
  acc.selectedDiff = diffId;
  acc.selectedStage = 'karakura';
  acc.settings.upgradeMode = 'instant';

  const ui = {
    saveAccount() {}, onGameStart() {}, onReturnLobby() {},
    showCutin() {}, hideCutin() {}, showPause() {}, hidePause() {},
    hideLevelUp() {}, updateHud() {}, updateSpeedButton() {}, updateZoomLabel() {}, renderMinimap() {},
    showLevelUp(g, choices) {
      const pick = choices.find(c => c.kind === 'evo')
        || choices.find(c => c.kind === 'weaponUp')
        || choices.find(c => c.kind === 'weaponNew')
        || choices[0];
      if (pick) g.resolveLevelUpChoice(pick.apply);
    },
    showResult(g, v) { won = v; ended = true; },
  };

  const g = new Game(makeMockEl('gameCanvas'), noopSfx, acc, ui);
  g.start();
  let steps = 0;
  while (!ended && steps < 7200) {
    steps++;
    let ax = 0, ay = 0, danger = 0;
    const near = g.grid.query(g.player.x, g.player.y, 170);
    for (const e of near) {
      const dx = g.player.x - e.x, dy = g.player.y - e.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 140) {
        const w = (140 - d) / 140;
        ax += (dx / d) * w * 1.8; ay += (dy / d) * w * 1.8;
        if (d < 55) danger++;
      }
    }
    if (danger >= 4 && g.player.dashCd <= 0) g.triggerDash();
    if (g.ultUnlocked && g.ultCharge >= 100 && g.ultTimer <= 0) g.triggerBankaiUltimate();
    if (Math.hypot(ax, ay) < 0.35) {
      const target = g.chests[0] || g.items[0] || g.gems[0];
      if (target) {
        const dx = target.x - g.player.x, dy = target.y - g.player.y;
        const d = Math.hypot(dx, dy) || 1;
        ax += (dx / d) * 0.85; ay += (dy / d) * 0.85;
      } else { ax = Math.cos(g.elapsed * 0.6); ay = Math.sin(g.elapsed * 0.6); }
    }
    const mag = Math.hypot(ax, ay) || 1;
    g.joy.active = true; g.joy.dx = ax / mag; g.joy.dy = ay / mag;
    g.update(0.05);
  }
  const totDmg = Object.values(g.dmgByWeapon).reduce((a, b) => a + b, 0);
  return { won, time: g.elapsed, lv: g.player.lv, popups: g.levelUpOpenCount, kills: g.kills, dps: totDmg / Math.max(1, g.elapsed) };
}

console.log('Hero       | Diff    | Win% | AvgTime | Popups | AvgDPS | Kills');
console.log('-----------+---------+------+---------+--------+--------+------');
for (const diff of ['normal', 'captain']) {
  for (const h of HEROES) {
    let w = 0, t = 0, pop = 0, dps = 0, k = 0;
    const N = 10;
    for (let i = 0; i < N; i++) {
      const r = runOne(h.id, diff);
      if (r.won) w++;
      t += r.time; pop += r.popups; dps += r.dps; k += r.kills;
    }
    console.log(`${h.id.padEnd(10)} | ${diff.padEnd(7)} | ${String(Math.round(w*100/N)).padStart(3)}% | ${String(Math.round(t/N)).padStart(6)}s | ${(pop/N).toFixed(1).padStart(6)} | ${String(Math.round(dps/N)).padStart(6)} | ${String(Math.round(k/N)).padStart(5)}`);
  }
}
process.exit(0);
