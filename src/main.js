
const STAGE_MISSIONS = {
  karakura:   '기본 이동, 자동 공격, 영혼석 수집, 레벨업, 순보, 보스 전조 회피를 익히는 입문 작전.',
  hueco:      '엘리트 적, 모래폭풍, 상태이상 및 생존 전략을 익히는 하얀 사막 작전.',
  seireitei:  '벚꽃 돌풍과 다수의 보스 공격 패턴에 대응하는 정령정 결전.',
  lasNoches:  '세로 포격 위험 구역과 투사체 회피를 돌파하는 천개궁 작전.',
  muken:      '중력 파동과 고밀도 적의 생존 압박을 버티는 지하 무간 작전.',
  soulPalace: '성문자 광선 전조와 최종 보스의 결전을 돌파하는 최종 성전.',
};
const MODE_UNLOCK_HINT = {
  endless: '카라쿠라 마을 스토리 클리어 시 해금',
  bossRush: '웨코문드 스토리 클리어 시 해금',
  dailySeed: '소울 소사이어티 스토리 클리어 시 해금',
  noUpgrade: '라스 노체스 스토리 클리어 시 해금',
  abyss: '영왕궁 스토리 클리어 시 해금',
};

// BLEACH: SOUL SURVIVORS v2.0 COMPLETE — Main UI Controller
import { HEROES } from './data/heroes.js';
import { getUltimateModule, getAllUltimateSpecs } from './ultimates/registry.js';
import { WEAPONS } from './data/weapons.js';
import { PASSIVES } from './data/passives.js';
import { STAGES, BOSSES, DIFFICULTIES, GAME_MODES, PERM_DEFS, TRANSCEND_PERM_DEFS, LIMIT_BREAK_TIERS, AWAKENING_DEFS } from './data/stages.js';
import { ACHIEVEMENTS } from './data/achievements.js';
import { loadAccount, saveAccount, STAGE_ORDER, getStageUnlockDescription, getModeUnlockDescription, getDiffUnlockDescription, createDefaultAccount, exportAccountJson, importAccountJson } from './save/storage.js';
import { getActiveSession, listRegisteredUsers, saveUserAccountData, loadUserAccountData, registerUser, loginUser, logoutUser } from './save/auth.js';
import { SoundEngine } from './audio.js';
import { Game } from './game.js';

let activeSession = getActiveSession();
let account = activeSession ? loadUserAccountData(activeSession.username) : loadAccount();
const sfx = new SoundEngine(account.settings);

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

// DOM References
const lobbyScreen = document.getElementById('lobbyScreen');
const hudEl = document.getElementById('hud');
const xpBarFill = document.getElementById('xpBarFill');
const hudPortrait = document.getElementById('hudPortrait');
const hudHeroName = document.getElementById('hudHeroName');
const hudLv = document.getElementById('hudLv');
const hudHpFill = document.getElementById('hudHpFill');
const hudHpText = document.getElementById('hudHpText');
const hudTimer = document.getElementById('hudTimer');
const hudWave = document.getElementById('hudWave');
const hudKills = document.getElementById('hudKills');
const hudDps = document.getElementById('hudDps');
const hudRunSp = document.getElementById('hudRunSp');
const hudSlots = document.getElementById('hudSlots');
const bossBarWrap = document.getElementById('bossBarWrap');
const bossNameLabel = document.getElementById('bossNameLabel');
const bossHpLabel = document.getElementById('bossHpLabel');
const bossBarFill = document.getElementById('bossBarFill');
const queuedLevelBtn = document.getElementById('queuedLevelBtn');
const queuedLvCount = document.getElementById('queuedLvCount');
const bankaiCutin = document.getElementById('bankaiCutin');
const cutinPortrait = document.getElementById('cutinPortrait');
const cutinKicker = document.getElementById('cutinKicker');
const cutinTitle = document.getElementById('cutinTitle');
const minimapCanvas = document.getElementById('minimapCanvas');
const minimapCtx = minimapCanvas.getContext('2d');
const minimapStageTag = document.getElementById('minimapStageTag');
const bankaiBtn = document.getElementById('bankaiBtn');
const bankaiBtnText = document.getElementById('bankaiBtnText');
const dashBtn = document.getElementById('dashBtn');
const dashCdText = document.getElementById('dashCdText');
const btnZoomOut = document.getElementById('btnZoomOut');
const btnZoomIn = document.getElementById('btnZoomIn');
const hudZoomLabel = document.getElementById('hudZoomLabel');
const btnSpeedHud = document.getElementById('btnSpeedHud');
const btnAudioHud = document.getElementById('btnAudioHud');

const lobbySpVal = document.getElementById('lobbySpVal');
const lobbyOrbVal = document.getElementById('lobbyOrbVal');
const unlockedHeroCount = document.getElementById('unlockedHeroCount');
const factionFilters = document.getElementById('factionFilters');
const heroGrid = document.getElementById('heroGrid');
const heroDetailPanel = document.getElementById('heroDetailPanel');
const bestRecordLabel = document.getElementById('bestRecordLabel');
const modeRow = document.getElementById('modeRow');
const stageGrid = document.getElementById('stageGrid');
const diffRow = document.getElementById('diffRow');
const growthContent = document.getElementById('growthContent');
const launchSummary = document.getElementById('launchSummary');
const tabEnhance = document.getElementById('tabEnhance');
const tabTranscend = document.getElementById('tabTranscend');
const tabBreak = document.getElementById('tabBreak');
const tabAwaken = document.getElementById('tabAwaken');

const levelUpModal = document.getElementById('levelUpModal');
const levelUpTitle = document.getElementById('levelUpTitle');
const levelUpSub = document.getElementById('levelUpSub');
const choiceGrid = document.getElementById('choiceGrid');
const btnReroll = document.getElementById('btnReroll');
const rerollCount = document.getElementById('rerollCount');
const btnSkipUpgrade = document.getElementById('btnSkipUpgrade');
const pauseModal = document.getElementById('pauseModal');
const pauseStats = document.getElementById('pauseStats');
const resultModal = document.getElementById('resultModal');
const resultTitle = document.getElementById('resultTitle');
const resultSub = document.getElementById('resultSub');
const resultGrid = document.getElementById('resultGrid');
const resultAchBanner = document.getElementById('resultAchBanner');
const dmgList = document.getElementById('dmgList');
const btnContinueEndless = document.getElementById('btnContinueEndless');

const codexModal = document.getElementById('codexModal');
const codexSummary = document.getElementById('codexSummary');
const codexContent = document.getElementById('codexContent');
const codexTabWeapons = document.getElementById('codexTabWeapons');
const codexTabPassives = document.getElementById('codexTabPassives');
const codexTabBosses = document.getElementById('codexTabBosses');
const codexTabUltimates = document.getElementById('codexTabUltimates');
const trainingBar = document.getElementById('trainingBar');
const trStatsText = document.getElementById('trStatsText');
const achModal = document.getElementById('achModal');
const achProgress = document.getElementById('achProgress');
const achList = document.getElementById('achList');
const settingsModal = document.getElementById('settingsModal');
const settingsBody = document.getElementById('settingsBody');
const saveTransferBox = document.getElementById('saveTransferBox');
const settingsToast = document.getElementById('settingsToast');

let activeFaction = '전체';
let activeGrowthTab = 'enhance';
let activeCodexTab = 'weapons';
let resetConfirmStep = 0;
let advancedDockExpanded = false;
let showAllHeroesBeginner = false;

function persist() {
  const res = saveAccount(account);
  if (!res.ok && settingsToast) settingsToast.textContent = '⚠ 저장 실패 — 설정에서 JSON 백업을 권장합니다.';
  if (activeSession?.username) {
    const ures = saveUserAccountData(activeSession.username, account);
    if (ures.ok) updateAuthButtonUi(ures.lastSavedAt);
  }
}

function renderLobby() {
  // v2.7 Guided Progression Banner & Featured Current Mission Card
  const unlockedStages = account.unlockedStages || ['karakura'];
  const unlockedModes = account.unlockedModes || ['story'];
  const clearedStages = account.clearedStages || [];
  if (!unlockedStages.includes(account.selectedStage)) account.selectedStage = unlockedStages[0] || 'karakura';
  if (!unlockedModes.includes(account.gameMode)) account.gameMode = 'story';

  const isLegacy = !!account.legacyAccess;
  const isBeginner = clearedStages.length === 0 && !isLegacy;
  const nextLockedIdx = STAGE_ORDER.findIndex(id => !unlockedStages.includes(id));
  const frontierId = isLegacy
    ? (account.selectedStage || 'karakura')
    : (nextLockedIdx > 0 ? STAGE_ORDER[nextLockedIdx - 1] : STAGE_ORDER[STAGE_ORDER.length - 1]);
  const frontierStage = STAGES.find(s => s.id === frontierId) || STAGES[0];
  const nextStage = (!isLegacy && nextLockedIdx >= 0) ? STAGES.find(s => s.id === STAGE_ORDER[nextLockedIdx]) : null;
  const pb = document.getElementById('progressionBanner');
  if (pb) {
    if (isLegacy) {
      pb.innerHTML = `
        <div><strong>기존 세이브 호환 (전체 전장 개방)</strong> · 개방 전장 <strong>${unlockedStages.length}/6</strong> · 신규 스토리 기록 <strong>${clearedStages.length}/6</strong> · 선택 전장: <strong>${frontierStage.name}</strong></div>
        <div><strong>기존 계정 진행도가 보존되었습니다. 원하는 전장과 모드로 바로 출격할 수 있습니다.</strong></div>
      `;
    } else {
      pb.innerHTML = `
        <div><strong>${clearedStages.length === 0 ? '사신 입문 단계' : '호정13대 작전 진행'}</strong> · 작전 진행도 <strong>${clearedStages.length}/6</strong> · 현재 개방: <strong>${frontierStage.name}</strong></div>
        <div>${nextStage ? `다음 전장: <strong>${nextStage.name}</strong> (${frontierStage.name} 스토리 클리어)` : '<strong>모든 스토리 전장 개방 완료! 엔드게임 도전 가능</strong>'}</div>
      `;
    }
  }

  // v2.7.1: Collapse advanced dock by default for brand-new accounts (clearedStages === 0 && !legacyAccess)
  const advRow = document.getElementById('advancedDockToggleRow');
  const cmdDock = document.getElementById('commandDock');
  const btnToggleAdv = document.getElementById('btnToggleAdvancedLobby');
  if (advRow && cmdDock) {
    if (isBeginner) {
      advRow.classList.remove('hidden');
      cmdDock.classList.toggle('collapsed-beginner', !advancedDockExpanded);
      if (btnToggleAdv) {
        btnToggleAdv.textContent = advancedDockExpanded ? '초보자 간편 화면으로 접기 ▴' : '전체 전장 · 모드 · 성장 펼치기 ▾';
        btnToggleAdv.onclick = () => {
          advancedDockExpanded = !advancedDockExpanded;
          renderLobby();
        };
      }
    } else {
      advRow.classList.add('hidden');
      cmdDock.classList.remove('collapsed-beginner');
    }
  }
  const fmc = document.getElementById('featuredMissionCard');
  if (fmc) {
    const isFirst = clearedStages.length === 0 && (account.stats?.totalRuns || 0) === 0;
    fmc.innerHTML = `
      <div class="fm-info">
        <h3>추천 작전: ${frontierStage.name} <span style="font-size:12px;color:#94a3b8;">(${frontierStage.sub})</span></h3>
        <p>${STAGE_MISSIONS[frontierStage.id] || ''}</p>
        <div class="fm-tags">
          <span class="fm-tag">목표: 5분 생존 + 최종 보스 처치</span>
          <span class="fm-tag">추천 캐릭터: 쿠로사키 이치고</span>
          <span class="fm-tag">보상 배율: SP x${frontierStage.spMul}</span>
        </div>
      </div>
      <button id="btnFeaturedLaunch" class="btn btn-primary btn-md">${isFirst ? '첫 번째 임무 시작' : `${frontierStage.name} 출격`}</button>
    `;
    const fl = document.getElementById('btnFeaturedLaunch');
    if (fl) fl.onclick = () => {
      account.selectedStage = frontierStage.id;
      account.gameMode = 'story';
      persist();
      document.getElementById('btnStartGame')?.click();
    };
  }

  lobbySpVal.textContent = account.sp.toLocaleString();
  lobbyOrbVal.textContent = account.orbs.toLocaleString();
  unlockedHeroCount.textContent = `${account.unlockedHeroes.length}/${HEROES.length}`;
  bestRecordLabel.textContent = `최고: ${fmtTime(account.stats.bestTime)} · 처치 ${account.stats.bestKills}`;
  btnAudioHud.textContent = sfx.enabled ? '🔊' : '🔇';

  // Faction filters
  const factions = ['전체', '호정 13대', '사신 대행', '아란칼', '현세 · 전략', '퀸시'];
  factionFilters.innerHTML = '';
  factions.forEach((f) => {
    const b = document.createElement('button');
    b.className = 'f-pill' + (activeFaction === f ? ' active' : '');
    b.textContent = f;
    b.addEventListener('click', () => { activeFaction = f; renderLobby(); });
    factionFilters.appendChild(b);
  });

  // Hero Roster Grid (v2.7.2 PROJECT 1: New accounts see 4 starter heroes first + '전체 캐릭터 보기' toggle)
  heroGrid.innerHTML = '';
  const baseRoster = (isBeginner && !showAllHeroesBeginner)
    ? HEROES.filter(h => account.unlockedHeroes.includes(h.id))
    : HEROES;
  const visibleHeroes = activeFaction === '전체' ? baseRoster : baseRoster.filter(h => h.faction === activeFaction);
  visibleHeroes.forEach((h) => {
    const unlocked = account.unlockedHeroes.includes(h.id);
    const stars = account.stars[h.id] || 0;
    const tile = document.createElement('div');
    tile.className = 'hero-tile' + (account.selectedHero === h.id ? ' selected' : '') + (!unlocked ? ' locked' : '');
    tile.style.setProperty('--hero-color', h.color);
    tile.innerHTML = `
      <img src="${h.portrait}" alt="${h.name}" />
      ${unlocked ? `<div class="hero-tile-stars">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</div>` : '<div class="hero-tile-lock">🔒</div>'}
      <div class="hero-tile-foot">
        <div class="hero-tile-name">${h.shortName}</div>
        <div class="hero-tile-sub">${h.style}</div>
      </div>
    `;
    tile.addEventListener('click', () => {
      account.selectedHero = h.id;
      persist();
      renderLobby();
    });
    heroGrid.appendChild(tile);
  });
  if (isBeginner) {
    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'btnToggleAllHeroes';
    toggleBtn.className = 'btn btn-sm hero-roster-toggle';
    toggleBtn.textContent = showAllHeroesBeginner ? '기본 해금 캐릭터만 보기 (4명) ▴' : `전체 캐릭터 보기 (${HEROES.length}명) ▾`;
    toggleBtn.addEventListener('click', () => {
      showAllHeroesBeginner = !showAllHeroesBeginner;
      renderLobby();
    });
    heroGrid.appendChild(toggleBtn);
  }

  // Hero Detail Panel
  const selHero = HEROES.find(h => h.id === account.selectedHero) || HEROES[0];
  const isUnlocked = account.unlockedHeroes.includes(selHero.id);
  const stars = account.stars[selHero.id] || 0;
  const mast = account.mastery[selHero.id] || { lv: 1, runs: 0, clears: 0 };
  // EXACT stat parity with game.js!
  const totalHp = Math.round(selHero.hp + (account.perm.hp || 0) * 14 + (account.transcendPerm?.hp || 0) * 25 + (stars >= 1 ? 20 : 0));
  const starAtk = (stars >= 1 ? 0.12 : 0) + (stars >= 5 ? 0.35 : 0);
  const tAtk = (account.transcendPerm?.atk || 0) > 0 ? Math.log2(1 + account.transcendPerm.atk) * 0.18 : 0;
  const totalAtkPct = Math.round(selHero.dmgMul * (1 + (account.perm.atk || 0) * 0.05 + starAtk + tAtk) * 100);
  const totalSpd = Math.round(selHero.speed * (1 + (account.perm.spd || 0) * 0.025));
  const heroWeapons = Object.values(WEAPONS).filter(w => w.owner === selHero.id);

  heroDetailPanel.style.setProperty('--hero-color', selHero.color);
  heroDetailPanel.innerHTML = `
    <div class="detail-head">
      <img class="detail-img" src="${selHero.portrait}" alt="${selHero.name}" />
      <div>
        <div class="detail-name">${selHero.name} <span style="font-size:11px;color:#fbbf24;">★${stars}</span></div>
        <div class="detail-role">${selHero.role} · 숙련 Lv.${mast.lv}</div>
        <div style="font-size:11px;color:#94a3b8;margin-top:3px;">${selHero.desc}</div>
      </div>
    </div>
    <div class="detail-stats">
      <div class="stat-cell"><div class="stat-cell-label">체력</div><div class="stat-cell-val" style="color:#fca5a5;">${totalHp}</div></div>
      <div class="stat-cell"><div class="stat-cell-label">공격배율</div><div class="stat-cell-val" style="color:#38bdf8;">${totalAtkPct}%</div></div>
      <div class="stat-cell"><div class="stat-cell-label">이동속도</div><div class="stat-cell-val">${totalSpd}</div></div>
      <div class="stat-cell"><div class="stat-cell-label">클리어</div><div class="stat-cell-val" style="color:#4ade80;">${mast.clears}회</div></div>
    </div>
    <div class="detail-box">
      <strong>고유 패시브 · ${selHero.passiveName}:</strong> ${selHero.passiveDesc}<br>
      <strong style="color:#fca5a5;">${selHero.ultType} (R) · ${selHero.ultName}:</strong> ${selHero.ultDesc}
      <div style="margin-top:6px;">
        <button id="btnToggleUltLore" class="btn" style="padding:3px 8px;font-size:10px;">📖 해방 상세 정보</button>
        <div id="ultLoreDrawer" class="hidden" style="margin-top:6px;padding:6px 8px;background:rgba(15,23,42,0.75);border-radius:6px;font-size:10px;line-height:1.45;color:#cbd5e1;">
          ${(() => {
            const spec = getUltimateModule(selHero.id)?.meta;
            if (!spec) return '';
            const dur = (10.5 + (stars >= 4 ? 4 : 0) + (account.perm.ultDur || 0) * 0.5).toFixed(1);
            return `<div><b>해방 이름:</b> ${spec.name} (${spec.ultType})</div>`
              + `<div><b>공격 특화:</b> ${spec.specialty} · <b>유지시간:</b> ${dur}s</div>`
              + `<div><b>원작 능력:</b> ${spec.originLore}</div>`
              + `<div><b>게임 효과:</b> ${spec.gameEffect}</div>`
              + `<div><b>주요 기술:</b> ${(spec.keySkills || []).join(' / ')}</div>`
              + `<div><b>피니셔:</b> ${spec.finisherName}</div>`;
          })()}
        </div>
      </div>
    </div>
    <div class="detail-weapons">
      ${heroWeapons.map(w => `<span class="w-pill">${w.icon} ${w.name}</span>`).join('')}
    </div>
    ${!isUnlocked && selHero.unlock ? `<button id="btnUnlockHero" class="btn btn-primary" style="width:100%;">🔓 캐릭터 해금 (${selHero.unlock.text})</button>` : `<div style="font-size:10px;color:#fde68a;">추천 빌드: ${selHero.recommended}</div>`}
  `;
  const loreBtn = heroDetailPanel.querySelector('#btnToggleUltLore');
  if (loreBtn) loreBtn.addEventListener('click', () => { heroDetailPanel.querySelector('#ultLoreDrawer')?.classList.toggle('hidden'); });
  const unlockBtn = heroDetailPanel.querySelector('#btnUnlockHero');
  if (unlockBtn && selHero.unlock) {
    const canBuy = account.sp >= selHero.unlock.sp && account.orbs >= selHero.unlock.orbs;
    unlockBtn.disabled = !canBuy;
    unlockBtn.addEventListener('click', () => {
      if (!canBuy) return;
      account.sp -= selHero.unlock.sp;
      account.orbs -= selHero.unlock.orbs;
      account.unlockedHeroes.push(selHero.id);
      if (!account.codex.heroes.includes(selHero.id)) account.codex.heroes.push(selHero.id);
      if (!account.codex.weapons.includes(selHero.startWeapon)) account.codex.weapons.push(selHero.startWeapon);
      sfx.bankai();
      persist();
      renderLobby();
    });
  }

  const unlockNoticeEl = document.getElementById('lobbyUnlockNotice');
  const showUnlockNotice = (msg) => {
    if (!unlockNoticeEl) return;
    unlockNoticeEl.textContent = msg;
    unlockNoticeEl.classList.remove('hidden');
  };
  // Modes (v2.7.2 PROJECT 2: Single source of truth via storage.js getModeUnlockDescription)
  modeRow.innerHTML = '';
  GAME_MODES.forEach((m) => {
    const unlocked = unlockedModes.includes(m.id);
    const reqText = getModeUnlockDescription(m.id);
    const b = document.createElement('button');
    b.className = 'mode-pill' + (account.gameMode === m.id ? ' selected' : '') + (!unlocked ? ' locked-item' : '');
    b.textContent = unlocked ? m.name : `🔒 ${m.name}`;
    b.title = unlocked ? m.desc : `잠금: ${reqText}`;
    b.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
    b.addEventListener('click', () => {
      if (!unlocked) {
        showUnlockNotice(`🔒 ${m.name} 모드 잠금: ${reqText}`);
        return;
      }
      if (unlockNoticeEl) unlockNoticeEl.classList.add('hidden');
      account.gameMode = m.id;
      persist();
      renderLobby();
    });
    modeRow.appendChild(b);
  });

  // 6 Stages (v2.7.1: Real 🔒 locks + explicit unlock condition notice)
  stageGrid.innerHTML = '';
  STAGES.forEach((st) => {
    const unlocked = unlockedStages.includes(st.id);
    const cleared = clearedStages.includes(st.id);
    const orderIdx = STAGE_ORDER.indexOf(st.id);
    const prevStage = orderIdx > 0 ? STAGES.find(s => s.id === STAGE_ORDER[orderIdx - 1]) : null;
    const reqText = getStageUnlockDescription(st.id);
    const b = document.createElement('button');
    b.className = 'stage-btn' + (account.selectedStage === st.id ? ' selected' : '') + (!unlocked ? ' locked-item' : '');
    b.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
    b.title = unlocked ? `${st.name} · ${st.sub}` : `잠금: ${reqText}`;
    b.innerHTML = unlocked
      ? `<div class="stage-name">${cleared ? '✓ ' : ''}${st.name}</div><div class="stage-meta">SP ×${st.spMul}</div>`
      : `<div class="stage-name">🔒 ${st.name}</div><div class="stage-meta">잠금 · ${prevStage ? prevStage.name + ' 클리어' : '미개방'}</div>`;
    b.addEventListener('click', () => {
      if (!unlocked) {
        showUnlockNotice(`🔒 ${st.name} 전장 잠금: ${reqText}`);
        return;
      }
      if (unlockNoticeEl) unlockNoticeEl.classList.add('hidden');
      account.selectedStage = st.id;
      persist();
      renderLobby();
    });
    stageGrid.appendChild(b);
  });

  // 9 Difficulties (v2.7.1: Explicit unlock condition notice on locked clicks)
  diffRow.innerHTML = '';
  DIFFICULTIES.forEach((d) => {
    const unlocked = account.unlockedDiffs.includes(d.id);
    const reqText = getDiffUnlockDescription(d.id);
    const b = document.createElement('button');
    b.className = 'diff-btn' + (account.selectedDiff === d.id ? ' selected' : '') + (!unlocked ? ' locked-item' : '');
    b.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
    b.title = unlocked ? d.name : `잠금: ${reqText}`;
    b.textContent = unlocked ? d.name : `🔒 ${d.name}`;
    b.addEventListener('click', () => {
      if (!unlocked) {
        showUnlockNotice(`🔒 ${d.name} 난이도 잠금: ${reqText}`);
        return;
      }
      if (unlockNoticeEl) unlockNoticeEl.classList.add('hidden');
      account.selectedDiff = d.id;
      persist();
      renderLobby();
    });
    diffRow.appendChild(b);
  });

  // 4-Tab Growth Hub
  tabEnhance.classList.toggle('active', activeGrowthTab === 'enhance');
  tabTranscend.classList.toggle('active', activeGrowthTab === 'transcend');
  tabBreak.classList.toggle('active', activeGrowthTab === 'break');
  tabAwaken.classList.toggle('active', activeGrowthTab === 'awaken');
  growthContent.innerHTML = '';

  if (activeGrowthTab === 'enhance') {
    PERM_DEFS.forEach((p) => {
      const lv = account.perm[p.id] || 0;
      const cost = p.baseCost + lv * 15;
      const maxed = lv >= p.max;
      const row = document.createElement('div');
      row.className = 'perm-row' + (maxed ? ' done' : '');
      row.innerHTML = `<div class="perm-info"><strong>${p.name} <span style="color:#38bdf8;">Lv.${lv}/${p.max}</span></strong><span>${p.desc}</span></div><button class="perm-buy" ${maxed || account.sp < cost ? 'disabled' : ''}>${maxed ? 'MAX' : `${cost} SP`}</button>`;
      row.querySelector('button').addEventListener('click', () => {
        if (maxed || account.sp < cost) return;
        account.sp -= cost; account.perm[p.id] = lv + 1;
        sfx.gem(); persist(); renderLobby();
      });
      growthContent.appendChild(row);
    });
  } else if (activeGrowthTab === 'transcend') {
    TRANSCEND_PERM_DEFS.forEach((t) => {
      const lv = account.transcendPerm[t.id] || 0;
      const spCost = t.sp + lv * 120;
      const orbCost = t.orbs + Math.floor(lv / 2);
      const canBuy = account.sp >= spCost && account.orbs >= orbCost;
      const row = document.createElement('div');
      row.className = 'perm-row';
      row.innerHTML = `<div class="perm-info"><strong style="color:#fbbf24;">${t.name} +${lv}</strong><span>${t.desc}</span></div><button class="perm-buy" ${!canBuy ? 'disabled' : ''}>${spCost}SP·${orbCost}🔮</button>`;
      row.querySelector('button').addEventListener('click', () => {
        if (!canBuy) return;
        account.sp -= spCost; account.orbs -= orbCost; account.transcendPerm[t.id] = lv + 1;
        sfx.bankai(); persist(); renderLobby();
      });
      growthContent.appendChild(row);
    });
  } else if (activeGrowthTab === 'break') {
    const curStar = account.stars[selHero.id] || 0;
    LIMIT_BREAK_TIERS.forEach((t) => {
      const done = curStar >= t.star;
      const isNext = curStar === t.star - 1;
      const canBuy = isUnlocked && isNext && account.sp >= t.sp && account.orbs >= t.orbs;
      const row = document.createElement('div');
      row.className = 'perm-row' + (done ? ' done' : '');
      row.innerHTML = `<div class="perm-info"><strong style="color:${done ? '#4ade80' : '#fbbf24'}">${t.title} (${selHero.shortName})</strong><span>${t.desc}</span></div><button class="perm-buy" ${!canBuy ? 'disabled' : ''}>${done ? '완료' : `${t.sp}SP·${t.orbs}🔮`}</button>`;
      row.querySelector('button').addEventListener('click', () => {
        if (!canBuy) return;
        account.sp -= t.sp; account.orbs -= t.orbs; account.stars[selHero.id] = t.star;
        sfx.bankai(); persist(); renderLobby();
      });
      growthContent.appendChild(row);
    });
  } else {
    // FIXED (Project 1-4): Enforce sequential prerequisite chain on Awakenings!
    AWAKENING_DEFS.forEach((a) => {
      const done = !!account.awakenings[a.id];
      const prereqMet = !a.req || !!account.awakenings[a.req];
      const canBuy = !done && prereqMet && account.sp >= a.sp && account.orbs >= a.orbs;
      const row = document.createElement('div');
      row.className = 'perm-row' + (done ? ' done' : '');
      row.innerHTML = `<div class="perm-info"><strong style="color:${done ? '#4ade80' : '#e9d5ff'}">${a.name}</strong><span>${a.desc}</span></div><button class="perm-buy" ${!canBuy ? 'disabled' : ''}>${done ? '각성됨' : !prereqMet ? '선행 필요' : `${a.sp}SP·${a.orbs}🔮`}</button>`;
      row.querySelector('button').addEventListener('click', () => {
        if (!canBuy) return;
        account.sp -= a.sp; account.orbs -= a.orbs; account.awakenings[a.id] = true;
        sfx.bankai(); persist(); renderLobby();
      });
      growthContent.appendChild(row);
    });
  }

  // Launch Summary
  const selStage = STAGES.find(st => st.id === account.selectedStage) || STAGES[0];
  const selDiff = DIFFICULTIES.find(df => df.id === account.selectedDiff) || DIFFICULTIES[0];
  const selMode = GAME_MODES.find(m => m.id === account.gameMode) || GAME_MODES[0];
  const startBtn = document.getElementById('btnStartGame');
  startBtn.disabled = !isUnlocked;
  startBtn.textContent = isUnlocked ? '⚔ 전장 출격' : '🔒 캐릭터 해금 필요';
  const abyssRow = account.gameMode === 'abyss'
    ? `<div style="margin-top:5px;display:flex;align-items:center;justify-content:space-between;gap:6px;">
         <span>심연 도전층: <strong style="color:#c084fc;">${account.abyss.selectedFloor}층</strong> (최고 ${account.abyss.highestClearedFloor}층)</span>
         <span>
           <button id="btnAbyssPrev" class="btn btn-xs">−</button>
           <button id="btnAbyssNext" class="btn btn-xs">+</button>
         </span>
       </div>`
    : '';
  launchSummary.innerHTML =
    `사신: <strong style="color:${selHero.color}">${selHero.name}</strong> (★${stars})<br>` +
    `모드: <strong style="color:#fbbf24;">${selMode.name}</strong> · <strong>${selStage.name}</strong><br>` +
    `난이도: <strong>${selDiff.name}</strong> (SP ×${(selStage.spMul * selDiff.spMul).toFixed(2)})` + abyssRow;
  const abPrev = launchSummary.querySelector('#btnAbyssPrev');
  const abNext = launchSummary.querySelector('#btnAbyssNext');
  if (abPrev) abPrev.addEventListener('click', () => { account.abyss.selectedFloor = Math.max(1, account.abyss.selectedFloor - 1); persist(); renderLobby(); });
  if (abNext) abNext.addEventListener('click', () => { account.abyss.selectedFloor = Math.min(account.abyss.maxUnlockedFloor, account.abyss.selectedFloor + 1); persist(); renderLobby(); });
}


const bankaiLabModal = document.getElementById('bankaiLabModal');
const bankaiLabGrid = document.getElementById('bankaiLabGrid');

function launchBankaiTest(heroId) {
  const enemyPreset = document.getElementById('labEnemyPreset')?.value || '60';
  const cinePreset = document.getElementById('labCinePreset')?.value || 'full';
  const qualPreset = document.getElementById('labQualPreset')?.value || 'high';
  account.settings.cinematicMode = cinePreset;
  account.settings.quality = qualPreset;
  game.cinematics?.applySettings(account.settings);
  bankaiLabModal?.classList.add('hidden');
  game.start(null, { heroId, mode: 'training' });
  const count = enemyPreset === '30' ? 30 : enemyPreset === '60' ? 60 : 12;
  for (let i = 0; i < count; i++) game.spawnEnemy(false);
  if (enemyPreset === '60' || enemyPreset === 'boss') game.spawnBoss(false);
  game.ultUnlocked = true;
  game.ultCharge = 100;
  game.triggerBankaiUltimate();
  ui.updateHud(game);
}

function renderBankaiLab() {
  if (!bankaiLabGrid) return;
  const specs = getAllUltimateSpecs();
  const cineSel = document.getElementById('labCinePreset');
  const qualSel = document.getElementById('labQualPreset');
  if (cineSel) cineSel.value = account.settings.cinematicMode || 'full';
  if (qualSel) qualSel.value = account.settings.quality || 'high';

  bankaiLabGrid.innerHTML = HEROES.map((h) => {
    const sp = specs.find(x => x.id === h.id);
    return `
      <div style="background:rgba(15,23,42,0.88);border:1px solid ${h.color}66;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <img src="${h.portrait}" alt="${h.name}" style="width:44px;height:44px;border-radius:8px;object-fit:cover;border:1px solid ${h.color};" />
          <div>
            <div style="font-weight:800;font-size:13px;color:#fff;">${h.name}</div>
            <div style="font-size:11px;color:${h.color};font-weight:700;">${sp?.name || h.ultName}</div>
          </div>
        </div>
        <div style="font-size:10px;color:#94a3b8;line-height:1.35;">${sp?.specialty || h.style}<br><span style="color:#fde68a;">피니셔: ${sp?.finisherName || ''}</span></div>
        <button class="btn btn-cyan lab-launch-btn" data-hero="${h.id}" style="width:100%;padding:5px 8px;font-size:11px;margin-top:auto;">⚡ 만해 즉시 테스트</button>
      </div>
    `;
  }).join('');

  bankaiLabGrid.querySelectorAll('.lab-launch-btn').forEach((btn) => {
    btn.addEventListener('click', () => launchBankaiTest(btn.getAttribute('data-hero')));
  });
}


let authMode = 'login';
const authModal = document.getElementById('authModal');
const btnAuthModal = document.getElementById('btnAuthModal');
const authLoggedInBox = document.getElementById('authLoggedInBox');
const authFormWrap = document.getElementById('authFormWrap');
const authCurrentUserText = document.getElementById('authCurrentUserText');
const authLastSavedText = document.getElementById('authLastSavedText');
const authTabLogin = document.getElementById('authTabLogin');
const authTabRegister = document.getElementById('authTabRegister');
const authInputId = document.getElementById('authInputId');
const authInputPw = document.getElementById('authInputPw');
const authCarryLabel = document.getElementById('authCarryLabel');
const authCarryCheck = document.getElementById('authCarryCheck');
const authMsg = document.getElementById('authMsg');
const btnAuthSubmit = document.getElementById('btnAuthSubmit');
const authSavedList = document.getElementById('authSavedList');

function updateAuthButtonUi(savedTs = null) {
  if (!btnAuthModal) return;
  if (activeSession?.username) {
    btnAuthModal.textContent = `👤 ${activeSession.displayName || activeSession.username} · 자동저장`;
    btnAuthModal.classList.add('btn-cyan');
    if (authLastSavedText && savedTs) {
      const d = new Date(savedTs);
      authLastSavedText.textContent = `최근 자동저장: ${d.toTimeString().slice(0, 8)}`;
    }
  } else {
    btnAuthModal.textContent = '👤 로그인 / 회원가입';
    btnAuthModal.classList.remove('btn-cyan');
  }
}

function renderAuthModal() {
  if (!authModal) return;
  if (authMsg) authMsg.textContent = '';
  const loggedIn = !!activeSession?.username;
  authLoggedInBox?.classList.toggle('hidden', !loggedIn);
  authFormWrap?.classList.toggle('hidden', loggedIn);
  if (loggedIn && authCurrentUserText) {
    authCurrentUserText.textContent = `${activeSession.displayName || activeSession.username} 님 로그인 중 (자동저장 ON)`;
  }
  authTabLogin?.classList.toggle('active', authMode === 'login');
  authTabRegister?.classList.toggle('active', authMode === 'register');
  if (authCarryLabel) authCarryLabel.style.display = authMode === 'register' ? 'flex' : 'none';
  if (btnAuthSubmit) btnAuthSubmit.textContent = authMode === 'login' ? '로그인' : '회원가입 및 자동저장 시작';
  if (authSavedList) {
    const users = listRegisteredUsers();
    authSavedList.textContent = users.length
      ? `이 기기 등록 계정 (${users.length}): ${users.map(u => u.displayName).join(', ')}`
      : '등록된 계정이 없습니다. 회원가입 후 언제든 이어할 수 있습니다.';
  }
  updateAuthButtonUi();
}

function renderCodex() {
  codexTabWeapons.classList.toggle('active', activeCodexTab === 'weapons');
  codexTabPassives.classList.toggle('active', activeCodexTab === 'passives');
  codexTabBosses.classList.toggle('active', activeCodexTab === 'bosses');
  codexTabUltimates?.classList.toggle('active', activeCodexTab === 'ultimates');

  const totalItems = Object.keys(WEAPONS).length + Object.keys(PASSIVES).length + Object.keys(BOSSES).length;
  const foundItems = account.codex.weapons.length + account.codex.passives.length + account.codex.bosses.length;
  codexSummary.textContent = `전체 수집률 ${Math.round((foundItems / totalItems) * 100)}% (${foundItems}/${totalItems}) · 초월 진화 ${account.codex.evos.length}/84`;

  if (activeCodexTab === 'weapons') {
    codexContent.innerHTML = `<table class="codex-table"><thead><tr><th>캐릭터</th><th>전용 무기</th><th>초월 진화</th><th>상태</th></tr></thead><tbody>` +
      Object.values(WEAPONS).map((w) => {
        const h = HEROES.find(x => x.id === w.owner);
        const f = account.codex.weapons.includes(w.id);
        const e = account.codex.evos.includes(w.id);
        return `<tr><td>${h ? h.shortName : ''}</td><td>${w.icon} ${w.name}</td><td style="color:#fca5a5;">${w.evoIcon} ${w.evoName}</td><td>${e ? '卍 각성' : f ? '발견' : '미발견'}</td></tr>`;
      }).join('') + `</tbody></table>`;
  } else if (activeCodexTab === 'passives') {
    codexContent.innerHTML = `<table class="codex-table"><thead><tr><th>패시브</th><th>효과</th><th>상태</th></tr></thead><tbody>` +
      Object.values(PASSIVES).map((p) => `<tr><td>${p.icon} ${p.name}</td><td>${p.desc}</td><td>${account.codex.passives.includes(p.id) ? '발견' : '미발견'}</td></tr>`).join('') + `</tbody></table>`;
  } else if (activeCodexTab === 'ultimates') {
    codexContent.innerHTML = `<table class="codex-table"><thead><tr><th>캐릭터</th><th>해방 이름</th><th>특화</th><th>주요 기술 / 피니셔</th></tr></thead><tbody>` +
      getAllUltimateSpecs().map((u) => {
        const h = HEROES.find(x => x.id === u.id);
        return `<tr><td style="color:${h?.color || '#fff'};font-weight:800;">${h?.shortName || u.id}</td><td><b>${u.name}</b><br><span style="font-size:10px;color:#94a3b8;">${u.ultType}</span></td><td>${u.specialty}</td><td style="font-size:11px;">${(u.keySkills || []).join(', ')}<br><span style="color:#fde68a;">피니셔: ${u.finisherName}</span></td></tr>`;
      }).join('') + `</tbody></table>`;
  } else {
    codexContent.innerHTML = `<table class="codex-table"><thead><tr><th>보스</th><th>페이즈</th><th>상태</th></tr></thead><tbody>` +
      Object.values(BOSSES).map((b) => `<tr><td style="color:${b.color};font-weight:800;">${b.name}</td><td>${b.phases}페이즈</td><td>${account.codex.bosses.includes(b.id) ? '처치 완료' : '미처치'}</td></tr>`).join('') + `</tbody></table>`;
  }
}

function renderAchievements() {
  const doneCount = Object.keys(account.achievements).length;
  achProgress.textContent = `${doneCount}/${ACHIEVEMENTS.length}`;
  achList.innerHTML = ACHIEVEMENTS.map((a) => {
    const done = !!account.achievements[a.id];
    return `<div class="ach-card ${done ? 'done' : ''}"><strong>${done ? '✅' : '⬜'} ${a.name}</strong><div style="color:#94a3b8;">${a.desc}</div><div style="color:#38bdf8;margin-top:3px;">보상: +${a.sp} SP · +${a.orbs}🔮</div></div>`;
  }).join('');
}

function renderSettings() {
  const s = account.settings;
  settingsToast.textContent = '';
  saveTransferBox.classList.add('hidden');
  resetConfirmStep = 0;
  settingsBody.innerHTML = `
    <div class="setting-row">
      <span>강화 선택 방식 (레벨업 피로도 조절)</span>
      <select id="setUpgradeMode" class="btn">
        <option value="instant" ${s.upgradeMode === 'instant' ? 'selected' : ''}>A. 즉시 선택</option>
        <option value="queued" ${s.upgradeMode === 'queued' ? 'selected' : ''}>B. 누적 선택 (E키)</option>
        <option value="auto" ${s.upgradeMode === 'auto' ? 'selected' : ''}>C. 자동 성장</option>
      </select>
    </div>
    <div class="setting-row">
      <span>자동 성장 우선순위 프리셋</span>
      <select id="setAutoPreset" class="btn">
        <option value="recommended" ${s.autoPreset === 'recommended' ? 'selected' : ''}>추천 빌드</option>
        <option value="bankai" ${s.autoPreset === 'bankai' ? 'selected' : ''}>만해 우선 (시그니처·만해충전)</option>
        <option value="attack" ${s.autoPreset === 'attack' ? 'selected' : ''}>공격 우선</option>
        <option value="survival" ${s.autoPreset === 'survival' ? 'selected' : ''}>생존 우선</option>
        <option value="speed" ${s.autoPreset === 'speed' ? 'selected' : ''}>공속 우선</option>
        <option value="area" ${s.autoPreset === 'area' ? 'selected' : ''}>범위 우선</option>
        <option value="ultimate" ${s.autoPreset === 'ultimate' ? 'selected' : ''}>필살기 우선</option>
      </select>
    </div>
    <div class="setting-row"><span>자동 성장 시 만해 진화에서 일시정지</span><input id="setAutoStopEvo" type="checkbox" ${s.autoStopOnEvo !== false ? 'checked' : ''} /></div>
    <div class="setting-row"><span>자동 성장 시 신규 무기에서 일시정지</span><input id="setAutoStopNew" type="checkbox" ${s.autoStopOnNewWeapon !== false ? 'checked' : ''} /></div>
    <div class="setting-row">
      <span>그래픽 품질 (성능 최적화)</span>
      <select id="setQuality" class="btn">
        <option value="auto" ${s.quality === 'auto' ? 'selected' : ''}>자동 (실시간 FPS 연동)</option>
        <option value="low" ${s.quality === 'low' ? 'selected' : ''}>낮음 (800 입자)</option>
        <option value="med" ${(s.quality === 'med' || s.quality === 'medium') ? 'selected' : ''}>보통 (3,000 입자)</option>
        <option value="high" ${s.quality === 'high' ? 'selected' : ''}>높음 (8,000 입자)</option>
        <option value="ultra" ${s.quality === 'ultra' ? 'selected' : ''}>최고 (18,000 입자)</option>
      </select>
    </div>
    <div class="setting-row"><span>전체 볼륨</span><input id="setMasterVol" type="range" min="0" max="1" step="0.05" value="${s.masterVol ?? 0.9}" /></div>
    <div class="setting-row"><span>BGM 볼륨</span><input id="setBgmVol" type="range" min="0" max="1" step="0.05" value="${s.bgmVol}" /></div>
    <div class="setting-row"><span>캐릭터 음성 볼륨</span><input id="setVoiceVol" type="range" min="0" max="1" step="0.05" value="${s.voiceVol ?? 0.95}" /></div>
    <div class="setting-row"><span>보스 음성 볼륨</span><input id="setBossVoiceVol" type="range" min="0" max="1" step="0.05" value="${s.bossVoiceVol ?? 0.9}" /></div>
    <div class="setting-row"><span>명중 이펙트 강도</span><input id="setHitFx" type="range" min="0.2" max="1.5" step="0.1" value="${s.hitEffectIntensity ?? 1.0}" /></div>
    <div class="setting-row"><span>히트스톱(타격 경직) 강도</span><input id="setHitstop" type="range" min="0" max="1.5" step="0.1" value="${s.hitstopIntensity ?? 1.0}" /></div>
    <div class="setting-row"><span>초보자 튜토리얼</span><button id="btnReplayTutorial" class="btn btn-xs">튜토리얼 다시 보기</button></div>
    <div class="setting-row"><span>사운드 즉시 테스트</span><div style="display:flex;gap:6px;"><button id="btnTestSfx" class="btn btn-xs">검격 효과음</button><button id="btnTestVoice" class="btn btn-xs">만해 음성</button></div></div>
    <div class="setting-row"><span>UI 효과음 볼륨</span><input id="setUiVol" type="range" min="0" max="1" step="0.05" value="${s.uiVol ?? 0.8}" /></div>
    <div class="setting-row"><span>기술 음성 빈도</span>
      <select id="setVoiceFreq" class="btn">
        <option value="off" ${s.voiceFreq === 'off' ? 'selected' : ''}>끄기</option>
        <option value="low" ${s.voiceFreq === 'low' ? 'selected' : ''}>낮음</option>
        <option value="normal" ${(s.voiceFreq || 'normal') === 'normal' ? 'selected' : ''}>보통</option>
        <option value="high" ${s.voiceFreq === 'high' ? 'selected' : ''}>높음</option>
      </select>
    </div>
    <div class="setting-row"><span>만해 전용 BGM 전환</span><input id="setBankaiBgm" type="checkbox" ${s.bankaiBgmOn !== false ? 'checked' : ''} /></div>
    <div class="setting-row"><span>전장/보스 BGM 자동 전환</span><input id="setBgmSwitch" type="checkbox" ${s.bgmSwitchOn !== false ? 'checked' : ''} /></div>
    <div class="setting-row"><span>필살기 시네마틱 연출</span>
      <select id="setCinematicMode" class="btn">
        <option value="full" ${(s.cinematicMode || 'full') === 'full' ? 'selected' : ''}>풀 연출 (선언→변환→전투화)</option>
        <option value="short" ${s.cinematicMode === 'short' ? 'selected' : ''}>짧은 연출</option>
        <option value="minimal" ${s.cinematicMode === 'minimal' ? 'selected' : ''}>연출 최소화</option>
      </select>
    </div>
    <div class="setting-row"><span>최초 1회 이후 자동 간략화</span><input id="setCineAutoShort" type="checkbox" ${s.cinematicAutoShort !== false ? 'checked' : ''} /></div>
    <div class="setting-row" style="flex-direction:column;align-items:stretch;gap:6px;margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span>커스텀 사운드팩 (로컬 IndexedDB)</span>
        <select id="setSoundpack" class="btn" style="max-width:200px;">
          ${(sfx.soundpack?.listPacks?.() || [{id:'builtin',name:'기본 스튜디오 사운드팩'}]).map(p => `<option value="${p.id}" ${(s.soundpackId||'builtin')===p.id?'selected':''}>${p.name}</option>`).join('')}
        </select>
      </div>
      <div style="display:flex;gap:6px;align-items:center;">
        <input id="inputSoundpackFiles" type="file" accept=".zip,.ogg,.mp3,.wav,.m4a,.json" multiple style="font-size:11px;flex:1;" />
        <button id="btnImportSoundpack" class="btn" style="padding:4px 10px;font-size:11px;">사운드팩 등록</button>
      </div>
      <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:4px;">
        <select id="spHeroSelect" class="btn" style="font-size:11px;padding:3px 6px;">
          ${HEROES.map(h => `<option value="${h.id}">${h.name}</option>`).join('')}
        </select>
        <select id="spSlotSelect" class="btn" style="font-size:11px;padding:3px 6px;">
          <option value="bankai_1">만해 선언 음성</option>
          <option value="skill_1">기술 1 음성</option>
          <option value="skill_2">기술 2 음성</option>
          <option value="evo_1">진화 기술 음성</option>
          <option value="bgm">전용 만해 BGM</option>
        </select>
        <button id="btnBindHeroAudio" class="btn" style="padding:3px 8px;font-size:11px;">선택 파일 개별 매핑</button>
      </div>
      <div id="soundpackEntries" style="display:flex;flex-direction:column;gap:4px;max-height:95px;overflow-y:auto;margin-top:4px;">
        ${(sfx.soundpack?.listEntries?.() || []).map(e => `<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;background:rgba(0,0,0,0.28);padding:3px 6px;border-radius:5px;"><span>${e.path} (${Math.max(1, Math.round(e.bytes/1024))}KB)</span><span><button class="btn btn-xs" data-sp-preview="${e.path}">미리듣기</button> <button class="btn btn-xs" data-sp-del="${e.path}">삭제</button></span></div>`).join('')}
      </div>
      <div id="soundpackStatus" style="font-size:11px;color:#94a3b8;">개인 보유 OGG/MP3/WAV 또는 ZIP(manifest.json 포함)을 기기에만 로컬 저장합니다.</div>
    </div>
    <div class="setting-row"><span>효과음 볼륨</span><input id="setSfxVol" type="range" min="0" max="1" step="0.05" value="${s.sfxVol}" /></div>
    <div class="setting-row"><span>화면 흔들림 강도</span><input id="setShake" type="range" min="0" max="1.5" step="0.1" value="${s.shakeIntensity}" /></div>
    <div class="setting-row"><span>피해량 텍스트 표시</span><input id="setDmgText" type="checkbox" ${s.showDmgText !== false ? 'checked' : ''} /></div>
    <div class="setting-row"><span>필살기 컷인 표시</span><input id="setCutin" type="checkbox" ${s.showCutin !== false ? 'checked' : ''} /></div>
    <div class="setting-row"><span>화면 번쩍임 감소 (접근성)</span><input id="setReducedFlash" type="checkbox" ${s.reducedFlash ? 'checked' : ''} /></div>
  `;
}

const ui = {
  saveAccount: persist,
  updateZoomLabel: (z) => { hudZoomLabel.textContent = Math.round(z * 100) + '%'; },
  updateSpeedButton: (spd) => {
    btnSpeedHud.textContent = spd + '×';
    btnSpeedHud.classList.toggle('fast', spd > 1);
  },
  onGameStart: (g) => {
    lobbyScreen.classList.add('hidden');
    resultModal.classList.add('hidden');
    pauseModal.classList.add('hidden');
    levelUpModal.classList.add('hidden');
    hudEl.classList.remove('hidden');
    bossBarWrap.classList.add('hidden');
    bankaiCutin.classList.add('hidden');
    hudPortrait.src = g.hero.portrait;
    if (trainingBar) trainingBar.classList.toggle('hidden', !g.isTraining);
    ui.updateSpeedButton(g.speedMul);
    ui.updateZoomLabel(g.zoom);
    ui.updateHud(g);
  },
  onReturnLobby: () => {
    hudEl.classList.add('hidden');
    if (trainingBar) trainingBar.classList.add('hidden');
    pauseModal.classList.add('hidden');
    levelUpModal.classList.add('hidden');
    resultModal.classList.add('hidden');
    lobbyScreen.classList.remove('hidden');
    renderLobby();
  },
  showCutin: (portrait, kicker, title) => {
    cutinPortrait.src = portrait;
    cutinKicker.textContent = kicker;
    cutinTitle.textContent = title;
    bankaiCutin.classList.remove('hidden');
  },
  hideCutin: () => bankaiCutin.classList.add('hidden'),
  showPause: (g) => {
    pauseStats.innerHTML =
      `사신: <strong>${g.hero.name}</strong> · Lv.${g.player.lv}<br>` +
      `생존: <strong>${fmtTime(g.elapsed)}</strong> · 처치: <strong>${g.kills}</strong><br>` +
      `공격배율: <strong>${Math.round(g.getAtkMul() * 100)}%</strong> · 치명타: <strong>${Math.round(g.getCritChance() * 100)}%</strong>`;
    pauseModal.classList.remove('hidden');
  },
  hidePause: () => pauseModal.classList.add('hidden'),
  showLevelUp: (g, choices, customTitle, tokenId = null) => {
    levelUpTitle.textContent = customTitle || `영압 각성 · Lv.${g.player.lv}`;
    levelUpSub.textContent = g.pendingLevelUps.length > 0 ? `대기 중인 강화 선택권 +${g.pendingLevelUps.length}개` : '강화할 전용 무기 또는 패시브를 선택하세요.';
    choiceGrid.innerHTML = '';
    choices.forEach((ch) => {
      const card = document.createElement('div');
      card.className = 'choice-card' + (ch.kind === 'evo' ? ' evo' : '');
      card.innerHTML = `
        <span class="choice-badge">${ch.badge}</span>
        <div class="choice-name">${ch.icon} ${ch.title}</div>
        <div class="choice-desc">${ch.desc}</div>
        <div class="choice-syn">
          <span>${ch.syn || ''}</span>
          ${ch.banishable ? '<button class="banish-btn" title="이번 전투에서 제외">🚫 제외</button>' : ''}
        </div>
      `;
      const banBtn = card.querySelector('.banish-btn');
      if (banBtn) {
        banBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          g.banished.add(ch.id);
          ui.showLevelUp(g, g.buildUpgradeChoices(), levelUpTitle.textContent, tokenId);
        });
      }
      card.addEventListener('click', () => g.resolveLevelUpChoice(ch.apply, tokenId));
      choiceGrid.appendChild(card);
    });
    rerollCount.textContent = String(g.rerollsLeft);
    btnReroll.disabled = g.rerollsLeft <= 0;
    levelUpModal.classList.remove('hidden');
  },
  hideLevelUp: () => levelUpModal.classList.add('hidden'),
  showResult: (g, victory, deltaSp, deltaOrbs, newAchs = []) => {
    resultTitle.textContent = victory ? '🏆 전장 정화 완료 (VICTORY)' : '💀 영압 소진 (DEFEAT)';
    resultTitle.style.color = victory ? '#fbbf24' : '#f87171';
    resultSub.textContent = victory
      ? `${g.stage.name} (${g.diff.name}) 클리어! 무한 전장으로 기록을 이어갈 수 있습니다.`
      : `${g.hero.name}의 전투 기록이 저장되었습니다. 받은 피해 ${g.dmgTaken} · 순보 ${g.dashUses}회 · 필살기 ${g.ultUsesThisRun}회`;

    const totDmg = Object.values(g.dmgByWeapon).reduce((a, b) => a + b, 0);
    resultGrid.innerHTML = `
      <div class="result-stat"><div class="lbl">생존 시간</div><div class="val">${fmtTime(g.elapsed)}</div></div>
      <div class="result-stat"><div class="lbl">처치 / 보스</div><div class="val">${g.kills} / ${g.bossKills}</div></div>
      <div class="result-stat"><div class="lbl">총 피해 / DPS</div><div class="val" style="font-size:13px;">${totDmg.toLocaleString()} (${Math.round(totDmg / Math.max(1, g.elapsed))})</div></div>
      <div class="result-stat"><div class="lbl">신규 획득 보상</div><div class="val" style="color:#38bdf8;font-size:14px;">+${deltaSp}SP · +${deltaOrbs}🔮</div></div>
    `;

    if (newAchs.length > 0) {
      resultAchBanner.classList.remove('hidden');
      resultAchBanner.textContent = `🏆 도전과제 달성: ${newAchs.map(a => a.name).join(', ')}`;
    } else {
      resultAchBanner.classList.add('hidden');
    }

    const entries = Object.entries(g.dmgByWeapon).sort((a, b) => b[1] - a[1]);
    const maxDmg = Math.max(1, entries[0] ? entries[0][1] : 1);
    dmgList.innerHTML = entries.map(([id, val]) => {
      const w = g.weapons.find(x => x.id === id);
      const def = WEAPONS[id];
      const label = def ? (w && w.evo ? `${def.evoIcon} ${def.evoName}` : `${def.icon} ${def.name}`) : id;
      const dps = Math.round(val / Math.max(1, g.elapsed));
      return `<div class="dmg-row"><div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${label}</div><div class="dmg-bar-bg"><div class="dmg-bar-fg" style="width:${Math.round((val / maxDmg) * 100)}%"></div></div><div style="text-align:right;font-weight:700;">${val.toLocaleString()} (${dps}/s)</div></div>`;
    }).join('');

    btnContinueEndless.classList.toggle('hidden', !(victory && !g.endless));
    const ub = document.getElementById('resultUnlockBanner');
    if (ub) {
      const prog = g.lastUnlockedProgression;
      if (prog && (prog.stage || prog.mode || prog.diff)) {
        const ns = prog.stage ? STAGES.find(s => s.id === prog.stage) : null;
        ub.innerHTML = `
          <div>
            <strong>🎉 신규 콘텐츠 해금! ${ns ? `전장 「${ns.name}」 개방` : ''}</strong>
            <span>${ns ? (STAGE_MISSIONS[ns.id] || ns.sub) : '새로운 전투 모드/난이도가 개방되었습니다!'}</span>
          </div>
          ${ns ? `<button id="btnPrepNextStage" class="btn btn-primary btn-sm">다음 전장 준비</button>` : ''}
        `;
        ub.classList.remove('hidden');
        const prepBtn = document.getElementById('btnPrepNextStage');
        if (prepBtn && ns) prepBtn.onclick = () => {
          account.selectedStage = ns.id;
          account.gameMode = 'story';
          persist();
          document.getElementById('btnResultLobby')?.click();
        };
      } else {
        ub.classList.add('hidden');
      }
    }
    resultModal.classList.remove('hidden');
  },
  updateHud: (g) => {
    hudHeroName.textContent = g.hero.shortName;
    hudLv.textContent = 'Lv.' + g.player.lv;
    const hpPct = Math.max(0, Math.min(100, (g.player.hp / g.player.maxHp) * 100));
    hudHpFill.style.width = hpPct + '%';
    hudHpFill.style.background = hpPct > 35 ? 'linear-gradient(90deg,#16a34a,#22c55e)' : 'linear-gradient(90deg,#b91c1c,#ef4444)';
    hudHpText.textContent = `${Math.ceil(g.player.hp)}/${g.player.maxHp}` + (g.player.shield > 0 ? ` (+${Math.ceil(g.player.shield)})` : '');
    hudTimer.textContent = fmtTime(g.elapsed);
    hudWave.textContent = (g.endless ? '∞ W' : 'W') + g.wave;
    hudKills.textContent = String(g.kills);
    const totDmg = Object.values(g.dmgByWeapon).reduce((a, b) => a + b, 0);
    hudDps.textContent = String(Math.round(totDmg / Math.max(1, g.elapsed)));
    hudRunSp.textContent = '+' + g.runSp;
    xpBarFill.style.width = Math.min(100, (g.player.xp / g.player.xpNeed) * 100) + '%';

    // Queued level-up button
    if (g.pendingLevelUps.length > 0 && !g.pauseReasons.has('levelup')) {
      queuedLevelBtn.classList.remove('hidden');
      queuedLvCount.textContent = `+${g.pendingLevelUps.length}`;
    } else {
      queuedLevelBtn.classList.add('hidden');
    }

    if (g.player.dashCd > 0) { dashBtn.classList.add('cooldown'); dashCdText.textContent = g.player.dashCd.toFixed(1) + 's'; }
    else { dashBtn.classList.remove('cooldown'); dashCdText.textContent = 'READY'; }

    if (!g.ultUnlocked) {
      bankaiBtn.className = 'bankai-btn locked';
      const sig = g.weapons.find(w => w.id === g.hero.startWeapon);
      bankaiBtnText.textContent = sig ? `Lv.${sig.lv}/5` : 'Lv.5';
    } else if (g.ultTimer > 0) {
      bankaiBtn.className = 'bankai-btn active';
      bankaiBtnText.textContent = '만해 ' + g.ultTimer.toFixed(1) + 's';
    } else if (g.ultCooldown > 0) {
      bankaiBtn.className = 'bankai-btn locked';
      bankaiBtnText.textContent = '시해 ' + Math.ceil(g.ultCooldown) + 's';
    } else if (g.ultCharge >= 100) {
      bankaiBtn.className = 'bankai-btn';
      bankaiBtnText.textContent = 'R 만해!';
    } else {
      bankaiBtn.className = 'bankai-btn locked';
      bankaiBtnText.textContent = Math.floor(g.ultCharge) + '%';
    if (g.isTraining && trStatsText) {
      const frozenCnt = (g.enemies || []).filter(e => e.frozenTimer > 0).length;
      trStatsText.textContent = `궁극기 피해: ${Math.round(g.ultimates?.totalDmgThisCast || 0)} · 빙결: ${frozenCnt} · 적: ${(g.enemies || []).length}`;
    }
    }

    // Multi-boss HUD: track first live boss + show count if multiple!
    const liveBosses = g.activeBosses.filter(b => !b.dead && b.hp > 0);
    if (liveBosses.length > 0) {
      const b = liveBosses[0];
      bossBarWrap.classList.remove('hidden');
      bossNameLabel.textContent = b.name + (b.phase === 2 ? ' [2페이즈]' : '') + (liveBosses.length > 1 ? ` (+${liveBosses.length - 1})` : '');
      const pct = Math.max(0, Math.round((b.hp / b.maxHp) * 100));
      bossHpLabel.textContent = pct + '%';
      bossBarFill.style.width = pct + '%';
    } else {
      bossBarWrap.classList.add('hidden');
    }

    let html = '';
    for (const w of g.weapons) {
      const def = WEAPONS[w.id];
      if (!def) continue;
      html += `<span class="slot-chip ${w.evo ? 'bankai' : ''}">${w.evo ? def.evoIcon : def.icon} ${w.evo ? (w.evoLv > 1 ? `卍+${w.evoLv}` : '卍') : 'Lv.' + w.lv}</span>`;
    }
    for (const [pid, lv] of Object.entries(g.passives)) {
      if (PASSIVES[pid]) html += `<span class="slot-chip passive">${PASSIVES[pid].icon} ${lv}</span>`;
    }
    if (hudSlots._lastHtml !== html) { hudSlots._lastHtml = html; hudSlots.innerHTML = html; }
  },
  renderMinimap: (g) => {
    const mc = minimapCtx, size = 116, half = size / 2, scale = half / 950;
    mc.fillStyle = '#070a12'; mc.fillRect(0, 0, size, size);
    mc.strokeStyle = 'rgba(56,189,248,0.16)'; mc.lineWidth = 1;
    mc.beginPath(); mc.arc(half, half, half * 0.45, 0, Math.PI * 2); mc.arc(half, half, half * 0.88, 0, Math.PI * 2); mc.stroke();
    for (let i = 0; i < g.enemies.length; i++) {
      const e = g.enemies[i];
      const rx = half + (e.x - g.player.x) * scale, ry = half + (e.y - g.player.y) * scale;
      if (rx < 2 || rx > size - 2 || ry < 2 || ry > size - 2) continue;
      mc.fillStyle = e.boss ? '#ef4444' : e.elite ? '#fbbf24' : 'rgba(248,113,113,0.7)';
      const s = e.boss ? 4 : e.elite ? 3 : 2;
      mc.fillRect(rx - s / 2, ry - s / 2, s, s);
    }
    mc.fillStyle = '#ffffff'; mc.beginPath(); mc.arc(half, half, 3, 0, Math.PI * 2); mc.fill();
    minimapStageTag.textContent = (g.endless ? '∞ ' : '') + g.stage.name;
  },
};

let game = null;

function bootApp() {
  if (window.__BLEACH_BOOTED__) return;
  window.__BLEACH_BOOTED__ = true;
  game = window.game = new Game(document.getElementById('gameCanvas'), sfx, account, ui);
  renderLobby();

  document.getElementById('btnStartGame').addEventListener('click', () => {
    if (!account.unlockedHeroes.includes(account.selectedHero)) return;
    game.start();
  });
  document.getElementById('btnRetry').addEventListener('click', () => game.start());
  document.getElementById('btnResultLobby').addEventListener('click', () => game.stopToLobby());
  document.getElementById('btnQuitToLobby').addEventListener('click', () => game.stopToLobby());
  document.getElementById('btnResume').addEventListener('click', () => game.toggleManualPause());
  document.getElementById('btnPauseHud').addEventListener('click', () => game.toggleManualPause());
  dashBtn.addEventListener('click', () => game.triggerDash());
  bankaiBtn.addEventListener('click', () => game.triggerBankaiUltimate());
  queuedLevelBtn.addEventListener('click', () => game.openNextQueuedLevelUp());

  btnContinueEndless.addEventListener('click', () => {
    resultModal.classList.add('hidden');
    game.enterEndlessFromVictory();
  });
  btnZoomOut.addEventListener('click', () => game.setZoom(game.zoom - 0.15));
  btnZoomIn.addEventListener('click', () => game.setZoom(game.zoom + 0.15));
  btnSpeedHud.addEventListener('click', () => game.cycleSpeed());
  btnAudioHud.addEventListener('click', () => {
    account.settings.soundOn = !account.settings.soundOn;
    sfx.applySettings(account.settings);
    if (sfx.enabled && game.running && !game.isPaused()) sfx.startBgm(() => game.running && !game.isPaused());
    btnAudioHud.textContent = sfx.enabled ? '🔊' : '🔇';
    persist();
  });

  // Growth tabs
  tabEnhance.addEventListener('click', () => { activeGrowthTab = 'enhance'; renderLobby(); });
  tabTranscend.addEventListener('click', () => { activeGrowthTab = 'transcend'; renderLobby(); });
  tabBreak.addEventListener('click', () => { activeGrowthTab = 'break'; renderLobby(); });
  tabAwaken.addEventListener('click', () => { activeGrowthTab = 'awaken'; renderLobby(); });

  // Reroll & Skip
  btnReroll.addEventListener('click', () => {
    if (!game || game.rerollsLeft <= 0) return;
    game.rerollsLeft--; sfx.gem();
    ui.showLevelUp(game, game.buildUpgradeChoices(), `영압 각성 · Lv.${game.player.lv} (리롤)`, game.activeChoiceToken);
  });
  btnSkipUpgrade.addEventListener('click', () => {
    if (!game) return;
    game.resolveLevelUpChoice(() => { game.runSp += 15; }, game.activeChoiceToken);
  });

  // Codex, Achievements, Settings
  document.getElementById('btnCodex').addEventListener('click', () => { renderCodex(); codexModal.classList.remove('hidden'); });
  document.getElementById('btnBankaiLab')?.addEventListener('click', () => { renderBankaiLab(); bankaiLabModal?.classList.remove('hidden'); });
  document.getElementById('btnCloseBankaiLab')?.addEventListener('click', () => { bankaiLabModal?.classList.add('hidden'); });

  btnAuthModal?.addEventListener('click', () => { renderAuthModal(); authModal?.classList.remove('hidden'); });
  document.getElementById('btnCloseAuth')?.addEventListener('click', () => authModal?.classList.add('hidden'));
  authTabLogin?.addEventListener('click', () => { authMode = 'login'; renderAuthModal(); });
  authTabRegister?.addEventListener('click', () => { authMode = 'register'; renderAuthModal(); });
  btnAuthSubmit?.addEventListener('click', () => {
    const idVal = authInputId?.value || '';
    const pwVal = authInputPw?.value || '';
    const res = authMode === 'login'
      ? loginUser(idVal, pwVal)
      : registerUser(idVal, pwVal, authCarryCheck?.checked ? account : null);
    if (!res.ok) {
      if (authMsg) { authMsg.style.color = '#fca5a5'; authMsg.textContent = res.error; }
      return;
    }
    activeSession = { username: res.user.username, displayName: res.user.displayName };
    account = res.account;
    if (game) game.account = account;
    saveAccount(account);
    if (authInputPw) authInputPw.value = '';
    if (authMsg) { authMsg.style.color = '#4ade80'; authMsg.textContent = '완료! 자동저장이 활성화되었습니다.'; }
    renderAuthModal();
    renderLobby();
    setTimeout(() => authModal?.classList.add('hidden'), 450);
  });
  document.getElementById('btnAuthSaveNow')?.addEventListener('click', () => {
    persist();
    renderAuthModal();
  });
  document.getElementById('btnAuthLogout')?.addEventListener('click', () => {
    logoutUser(account);
    activeSession = null;
    account = loadAccount();
    if (game) game.account = account;
    renderAuthModal();
    renderLobby();
  });
  updateAuthButtonUi();
  setInterval(() => { if (activeSession?.username) persist(); }, 15000);
  window.addEventListener('beforeunload', () => { if (activeSession?.username) persist(); });

  document.getElementById('trSwitchHeroBtn')?.addEventListener('click', () => { renderBankaiLab(); bankaiLabModal?.classList.remove('hidden'); });
  document.getElementById('btnCloseCodex').addEventListener('click', () => codexModal.classList.add('hidden'));
  codexTabWeapons.addEventListener('click', () => { activeCodexTab = 'weapons'; renderCodex(); });
  codexTabPassives.addEventListener('click', () => { activeCodexTab = 'passives'; renderCodex(); });
  codexTabBosses.addEventListener('click', () => { activeCodexTab = 'bosses'; renderCodex(); });
  codexTabUltimates?.addEventListener('click', () => { activeCodexTab = 'ultimates'; renderCodex(); });
  document.getElementById('btnTrainingMode')?.addEventListener('click', () => {
    game.start(null, { heroId: account.selectedHero, mode: 'training' });
  });
  document.getElementById('trChargeBtn')?.addEventListener('click', () => {
    game.ultUnlocked = true; game.ultCharge = 100; ui.updateHud(game);
  });
  document.getElementById('trWaveBtn')?.addEventListener('click', () => {
    for (let i = 0; i < 30; i++) game.spawnEnemy(false);
  });
  document.getElementById('trBossBtn')?.addEventListener('click', () => {
    game.spawnBoss(false);
  });
  document.getElementById('trQualBtn')?.addEventListener('click', () => {
    const order = ['low', 'med', 'high', 'ultra'];
    const cur = account.settings.quality || 'high';
    account.settings.quality = order[(order.indexOf(cur) + 1) % order.length];
    persist();
    document.getElementById('trQualBtn').textContent = `🎨 ${account.settings.quality}`;
  });
  document.getElementById('trCineBtn')?.addEventListener('click', () => {
    const order = ['full', 'short', 'minimal'];
    const cur = account.settings.cinematicMode || 'full';
    account.settings.cinematicMode = order[(order.indexOf(cur) + 1) % order.length];
    game.cinematics?.applySettings(account.settings);
    persist();
    document.getElementById('trCineBtn').textContent = `⏩ ${account.settings.cinematicMode}`;
  });

  document.getElementById('btnAchievements').addEventListener('click', () => { renderAchievements(); achModal.classList.remove('hidden'); });
  document.getElementById('btnCloseAch').addEventListener('click', () => achModal.classList.add('hidden'));

  document.getElementById('btnSettings').addEventListener('click', () => { renderSettings(); settingsModal.classList.remove('hidden'); });
  document.getElementById('btnCloseSettings').addEventListener('click', () => {
    account.settings.upgradeMode = document.getElementById('setUpgradeMode').value;
    account.settings.autoPreset = document.getElementById('setAutoPreset').value;
    account.settings.autoStopOnEvo = document.getElementById('setAutoStopEvo').checked;
    account.settings.autoStopOnNewWeapon = document.getElementById('setAutoStopNew').checked;
    account.settings.quality = document.getElementById('setQuality').value;
    account.settings.hitEffectIntensity = parseFloat(document.getElementById('setHitFx')?.value ?? 1.0);
    account.settings.hitstopIntensity = parseFloat(document.getElementById('setHitstop')?.value ?? 1.0);
    account.settings.masterVol = parseFloat(document.getElementById('setMasterVol')?.value ?? 0.9);
    account.settings.bgmVol = parseFloat(document.getElementById('setBgmVol').value);
    account.settings.voiceVol = parseFloat(document.getElementById('setVoiceVol')?.value ?? 0.95);
    account.settings.bossVoiceVol = parseFloat(document.getElementById('setBossVoiceVol')?.value ?? 0.9);
    account.settings.uiVol = parseFloat(document.getElementById('setUiVol')?.value ?? 0.8);
    account.settings.voiceFreq = document.getElementById('setVoiceFreq')?.value || 'normal';
    account.settings.bankaiBgmOn = document.getElementById('setBankaiBgm')?.checked !== false;
    account.settings.bgmSwitchOn = document.getElementById('setBgmSwitch')?.checked !== false;
    account.settings.cinematicMode = document.getElementById('setCinematicMode')?.value || 'full';
    account.settings.cinematicAutoShort = document.getElementById('setCineAutoShort')?.checked !== false;
    account.settings.soundpackId = document.getElementById('setSoundpack')?.value || 'builtin';
    game.cinematics?.applySettings(account.settings);
    account.settings.sfxVol = parseFloat(document.getElementById('setSfxVol').value);
    account.settings.shakeIntensity = parseFloat(document.getElementById('setShake').value);
    account.settings.showDmgText = document.getElementById('setDmgText').checked;
    account.settings.showCutin = document.getElementById('setCutin').checked;
    account.settings.reducedFlash = document.getElementById('setReducedFlash').checked;
    sfx.applySettings(account.settings);
    persist();
    settingsModal.classList.add('hidden');
  });

  document.getElementById('btnExportSave').addEventListener('click', () => {
    saveTransferBox.classList.remove('hidden');
    saveTransferBox.value = exportAccountJson(account);
    saveTransferBox.select();
    try { document.execCommand('copy'); } catch (_) {}
    settingsToast.textContent = '세이브 JSON이 복사되었습니다.';
  });
  document.getElementById('btnImportSave').addEventListener('click', () => {
    if (saveTransferBox.classList.contains('hidden')) {
      saveTransferBox.classList.remove('hidden');
      saveTransferBox.value = '';
      settingsToast.textContent = '세이브 JSON을 붙여넣은 뒤 다시 클릭하세요.';
      return;
    }
    try {
      account = importAccountJson(saveTransferBox.value);
      persist();
      game.account = account;
      renderLobby();
      settingsToast.textContent = '세이브 데이터를 정상적으로 불러왔습니다!';
    } catch (_) {
      settingsToast.textContent = '유효하지 않은 세이브 JSON 형식입니다.';
    }
  });
  document.getElementById('btnHardReset').addEventListener('click', () => {
    if (resetConfirmStep === 0) {
      resetConfirmStep = 1;
      settingsToast.textContent = '정말 초기화하시겠습니까? 한 번 더 클릭하면 모든 데이터가 삭제됩니다.';
      return;
    }
    account = createDefaultAccount();
    persist();
    game.account = account;
    resetConfirmStep = 0;
    renderLobby();
    settingsToast.textContent = '모든 저장 데이터가 초기화되었습니다.';
  });
}
if (typeof document !== 'undefined' && document.readyState === 'loading') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootApp); else bootApp();
  window.addEventListener('load', bootApp);
} else {
  bootApp();
}

// Project 16: Initialize IndexedDB soundpacks & handle local import
sfx.initSoundpacks?.();
document.addEventListener('click', async (ev) => {
  if (ev.target && ev.target.id === 'btnImportSoundpack') {
    const inp = document.getElementById('inputSoundpackFiles');
    const st = document.getElementById('soundpackStatus');
    if (!inp || !inp.files || !inp.files.length) {
      if (st) st.textContent = '먼저 ZIP 또는 오디오 파일(OGG/MP3/WAV)을 선택하세요.';
      return;
    }
    if (st) st.textContent = '사운드팩 검증 및 로컬 저장 중...';
    sfx.init();
    const res = await sfx.soundpack.importFiles(inp.files, sfx.ctx);
    if (res.ok) {
      account.settings.soundpackId = res.id;
      sfx.applySettings(account.settings);
      sfx.invalidateCache?.(true);
      saveAccount(account);
      if (st) st.textContent = `등록 완료: ${res.name} (${res.count}개 파일)`;
      renderSettings();
    } else {
      if (st) st.textContent = '오류: ' + (res.error || '등록 실패');
    }
  }
});

document.addEventListener('click', async (ev) => {
  if (ev.target && ev.target.id === 'btnBindHeroAudio') {
    const inp = document.getElementById('inputSoundpackFiles');
    const st = document.getElementById('soundpackStatus');
    const heroId = document.getElementById('spHeroSelect')?.value || 'ichigo';
    const slot = document.getElementById('spSlotSelect')?.value || 'bankai_1';
    if (!inp || !inp.files || !inp.files.length) {
      if (st) st.textContent = '먼저 위 파일 선택에서 오디오 파일 1개를 선택하세요.';
      return;
    }
    const f = inp.files[0];
    const ext = (f.name.match(/\.[a-z0-9]+$/i) || ['.ogg'])[0];
    const mappedPath = slot === 'bgm' ? `bgm/bankai_${heroId}${ext}` : `voices/${heroId}/${slot}${ext}`;
    sfx.init();
    const res = await sfx.soundpack.upsertSingleFile(f, mappedPath, sfx.ctx, '내 커스텀 사운드팩');
    if (res.ok) {
      account.settings.soundpackId = res.id;
      sfx.applySettings(account.settings);
      sfx.invalidateCache?.(true);
      saveAccount(account);
      if (st) st.textContent = `개별 매핑 완료: ${mappedPath}`;
      renderSettings();
    } else if (st) {
      st.textContent = '오류: ' + (res.error || '매핑 실패');
    }
  }
});

document.addEventListener('click', async (ev) => {
  const prevPath = ev.target?.getAttribute?.('data-sp-preview');
  if (prevPath) {
    sfx.init();
    const pack = sfx.soundpack.packs.get(sfx.soundpack.activePackId);
    const ab = pack?.files?.[prevPath];
    if (ab && sfx.ctx) {
      try {
        const buf = await sfx.ctx.decodeAudioData(ab.slice(0));
        const src = sfx.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(sfx.buses.ui || sfx.ctx.destination);
        src.start(0);
      } catch {}
    }
    return;
  }
  const delPath = ev.target?.getAttribute?.('data-sp-del');
  if (delPath) {
    await sfx.soundpack.removeFile(sfx.soundpack.activePackId, delPath);
    sfx.invalidateCache?.(true);
    renderSettings();
  }
});

document.addEventListener('click', (ev) => {
  if (ev.target?.id === 'btnTestSfx') { sfx.init(); sfx.playSfx('heavy_cleave', { vol: 0.9 }); }
  else if (ev.target?.id === 'btnTestVoice') { sfx.init(); sfx.playVoice(account.selectedHero || 'ichigo', 'bankai_1', { priority: 10 }); }
});

document.addEventListener('click', (ev) => {
  if (ev.target?.id === 'btnSkipTutorial') { game.tutorial?.skip(); persist(); }
  else if (ev.target?.id === 'btnReplayTutorial') {
    game.tutorial?.replay();
    persist();
    const toast = document.getElementById('settingsToast');
    if (toast) toast.textContent = '다음 출격 시 초보자 튜토리얼이 처음부터 재생됩니다!';
  }
});
