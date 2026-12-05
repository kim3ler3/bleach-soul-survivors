// BLEACH: SOUL SURVIVORS v2.7.0 — Real Stage Hazard System (PROJECT 10)
// Wires all 5 declared STAGES[].hazard IDs (sandstorm, sakuraGust, ceroZone, gravityPulse, holyBeam)
// with mandatory on-screen visual telegraphs before effects land. Karakura has ZERO forced damage.

export const HAZARD_META = {
  sandstorm: {
    name: '하얀 사막 모래폭풍',
    tip: '바람 방향 화살표가 표시되면 모래폭풍이 밀어냅니다. 순보로 위치를 유지하세요!',
    color: '#e2e8f0',
    interval: 14,
  },
  sakuraGust: {
    name: '정령정 벚꽃 돌풍',
    tip: '분홍빛 돌풍이 전장을 가로지릅니다. 바람 방향을 타면 이동이 빨라집니다!',
    color: '#f472b6',
    interval: 13,
  },
  ceroZone: {
    name: '라스 노체스 세로 포격',
    tip: '바닥에 붉은 세로 포격 구역이 표시됩니다. 차오르기 전에 밖으로 피하세요!',
    color: '#10b981',
    interval: 10,
  },
  gravityPulse: {
    name: '무간 중력 파동',
    tip: '보라색 중력 결계가 펼쳐지면 내부 이동속도가 크게 느려집니다. 구역을 벗어나세요!',
    color: '#a855f7',
    interval: 12,
  },
  holyBeam: {
    name: '영왕궁 성문자 광선',
    tip: '황금빛 성문자 경로가 예고된 뒤 강력한 광선이 떨어집니다. 선 밖으로 회피하세요!',
    color: '#fbbf24',
    interval: 9.5,
  },
};

export class StageHazardManager {
  constructor() {
    this.hazardId = null;
    this.timer = 6.0;
    this.activeEvents = []; // { kind, phase:'telegraph'|'active', timer, maxTimer, x, y, ang, r, len, w, windX, windY, hitDone }
    this.tipShown = false;
  }

  reset(hazardId) {
    this.hazardId = hazardId && HAZARD_META[hazardId] ? hazardId : null;
    this.timer = this.hazardId ? 5.5 : 99999;
    this.activeEvents = [];
    this.tipShown = false;
  }

  update(dt, game) {
    if (!this.hazardId || !game?.player) return;

    if (!this.tipShown && game.elapsed >= 1.5) {
      this.tipShown = true;
      const meta = HAZARD_META[this.hazardId];
      game.ui?.showHazardTip?.(meta.name, meta.tip);
    }

    this.timer -= dt;
    if (this.timer <= 0) {
      const meta = HAZARD_META[this.hazardId];
      this.timer = meta.interval + game.rand() * 3.0;
      this._spawnHazard(game);
    }

    const p = game.player;
    for (let i = this.activeEvents.length - 1; i >= 0; i--) {
      const ev = this.activeEvents[i];
      ev.timer -= dt;

      if (ev.phase === 'telegraph') {
        if (ev.timer <= 0) {
          ev.phase = 'active';
          ev.timer = ev.activeDur;
          ev.maxTimer = ev.activeDur;
          if (ev.kind === 'ceroZone' || ev.kind === 'holyBeam') {
            game.sfx?.playSfx?.(ev.kind === 'ceroZone' ? 'cero_fire' : 'lightning_arc', { vol: 0.72 });
          }
        }
        continue;
      }

      // Active phase effects (all dodgeable & visually clear on screen!)
      if (ev.kind === 'sandstorm') {
        const push = 95;
        p.x += ev.windX * push * dt;
        p.y += ev.windY * push * dt;
      } else if (ev.kind === 'sakuraGust') {
        // v2.7.1: Real tailwind boost when moving with the sakura gust!
        const vx = p.vx || 0;
        const vy = p.vy || 0;
        const align = vx * ev.windX + vy * ev.windY;
        const push = 52;
        p.x += ev.windX * push * dt;
        p.y += ev.windY * push * dt;
        if (align > 10) {
          p.x += vx * 0.30 * dt;
          p.y += vy * 0.30 * dt;
          p.tailwindBoostActive = true;
        } else {
          p.tailwindBoostActive = false;
        }
      } else if (ev.kind === 'gravityPulse') {
        const d = Math.hypot(p.x - ev.x, p.y - ev.y);
        if (d <= ev.r) {
          // Gentle slow pull toward center without unavoidable instant damage
          p.x -= p.vx * 0.42 * dt;
          p.y -= p.vy * 0.42 * dt;
        }
      } else if (ev.kind === 'ceroZone' && !ev.hitDone) {
        ev.hitDone = true;
        game.fx?.push?.({ type: 'explosion', x: ev.x, y: ev.y, r: ev.r, color: '#10b981', life: 0.42, maxLife: 0.42 });
        if (Math.hypot(p.x - ev.x, p.y - ev.y) <= ev.r) {
          game.hurtPlayer(Math.round(18 * (game.diff?.dmgMul || 1)));
        }
      } else if (ev.kind === 'holyBeam' && !ev.hitDone) {
        ev.hitDone = true;
        game.fx?.push?.({ type: 'beam', x: ev.x, y: ev.y, angle: ev.ang, length: ev.len, width: ev.w, color: '#fbbf24', life: 0.35, maxLife: 0.35 });
        const cos = Math.cos(ev.ang), sin = Math.sin(ev.ang);
        const rx = p.x - ev.x, ry = p.y - ev.y;
        const along = rx * cos + ry * sin;
        if (along >= 0 && along <= ev.len && Math.abs(-rx * sin + ry * cos) <= ev.w * 0.55) {
          game.hurtPlayer(Math.round(22 * (game.diff?.dmgMul || 1)));
        }
      }

      if (ev.timer <= 0) this.activeEvents.splice(i, 1);
    }
  }

  _spawnHazard(game) {
    const p = game.player;
    const h = this.hazardId;
    if (h === 'sandstorm' || h === 'sakuraGust') {
      const ang = game.rand() * Math.PI * 2;
      this.activeEvents.push({
        kind: h, phase: 'telegraph', timer: 1.2, maxTimer: 1.2, activeDur: 3.4,
        windX: Math.cos(ang), windY: Math.sin(ang), ang,
      });
    } else if (h === 'ceroZone') {
      for (let k = 0; k < 2; k++) {
        const a = game.rand() * Math.PI * 2;
        const d = k === 0 ? 40 : (110 + game.rand() * 120);
        this.activeEvents.push({
          kind: 'ceroZone', phase: 'telegraph', timer: 1.25, maxTimer: 1.25, activeDur: 0.35,
          x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: 92, hitDone: false,
        });
      }
    } else if (h === 'gravityPulse') {
      this.activeEvents.push({
        kind: 'gravityPulse', phase: 'telegraph', timer: 1.1, maxTimer: 1.1, activeDur: 4.0,
        x: p.x + (game.rand() - 0.5) * 90, y: p.y + (game.rand() - 0.5) * 90, r: 165,
      });
    } else if (h === 'holyBeam') {
      const ang = game.rand() * Math.PI * 2;
      const sx = p.x - Math.cos(ang) * 260;
      const sy = p.y - Math.sin(ang) * 260;
      this.activeEvents.push({
        kind: 'holyBeam', phase: 'telegraph', timer: 1.25, maxTimer: 1.25, activeDur: 0.35,
        x: sx, y: sy, ang, len: 560, w: 46, hitDone: false,
      });
    }
  }

  drawWorld(ctx, game) {
    if (!this.activeEvents.length) return;
    const p = game.player;
    ctx.save();
    for (const ev of this.activeEvents) {
      const prog = Math.max(0, Math.min(1, 1 - ev.timer / Math.max(0.01, ev.maxTimer)));
      if (ev.kind === 'ceroZone') {
        if (ev.phase === 'telegraph') {
          ctx.fillStyle = `rgba(16, 185, 129, ${0.12 + prog * 0.24})`;
          ctx.beginPath(); ctx.arc(ev.x, ev.y, ev.r * prog, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(ev.x, ev.y, ev.r, 0, Math.PI * 2); ctx.stroke();
        }
      } else if (ev.kind === 'gravityPulse') {
        ctx.fillStyle = ev.phase === 'telegraph' ? `rgba(168, 85, 247, ${0.10 + prog * 0.14})` : 'rgba(139, 92, 246, 0.24)';
        ctx.beginPath(); ctx.arc(ev.x, ev.y, ev.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.arc(ev.x, ev.y, ev.r, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      } else if (ev.kind === 'holyBeam' && ev.phase === 'telegraph') {
        ctx.save();
        ctx.translate(ev.x, ev.y);
        ctx.rotate(ev.ang);
        ctx.fillStyle = `rgba(251, 191, 36, ${0.12 + prog * 0.24})`;
        ctx.fillRect(0, -ev.w / 2, ev.len, ev.w);
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
        ctx.strokeRect(0, -ev.w / 2, ev.len * prog, ev.w);
        ctx.restore();
      } else if (ev.kind === 'sandstorm' || ev.kind === 'sakuraGust') {
        // Directional wind streak indicator around player
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(ev.ang);
        ctx.strokeStyle = ev.kind === 'sandstorm' ? 'rgba(226,232,240,0.45)' : 'rgba(244,114,182,0.55)';
        ctx.lineWidth = ev.phase === 'active' ? 3 : 1.5;
        for (let k = -2; k <= 2; k++) {
          const yOff = k * 52;
          const xOff = ((game.elapsed * 320 + k * 70) % 340) - 170;
          ctx.beginPath(); ctx.moveTo(xOff, yOff); ctx.lineTo(xOff + 68, yOff); ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }
}
