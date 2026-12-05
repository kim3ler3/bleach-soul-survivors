export const BOSS_CC_MUL = 0.25;

// 6 Distinct Battle Regions (each with unique terrain, props, hazards, & boss rosters)
export const STAGES = [
  {
    id: 'karakura',
    name: '카라쿠라 마을',
    sub: '야간 순찰 · 기본',
    bg: '#0b0f18',
    accent: '#38bdf8',
    hpMul: 1.0,
    spdMul: 1.0,
    spawnMul: 1.0,
    spMul: 1.0,
    hazard: null,
    bossPool: ['grandfisher', 'grimmjow', 'ulquiorra'],
  },
  {
    id: 'hueco',
    name: '웨코문드',
    sub: '하얀 사막 · 모래폭풍',
    bg: '#131520',
    accent: '#e2e8f0',
    hpMul: 1.22,
    spdMul: 1.07,
    spawnMul: 1.15,
    spMul: 1.35,
    hazard: 'sandstorm',
    bossPool: ['yammy', 'nnoitra', 'grimmjow'],
  },
  {
    id: 'seireitei',
    name: '소울 소사이어티',
    sub: '정령정 결전 · 영압 결계',
    bg: '#150e17',
    accent: '#f472b6',
    hpMul: 1.42,
    spdMul: 1.12,
    spawnMul: 1.25,
    spMul: 1.65,
    hazard: 'sakuraGust',
    bossPool: ['tosen', 'gin', 'aizenBoss'],
  },
  {
    id: 'lasNoches',
    name: '라스 노체스',
    sub: '에스파다 천개궁 · 세로 포격',
    bg: '#0e1318',
    accent: '#10b981',
    hpMul: 1.68,
    spdMul: 1.16,
    spawnMul: 1.32,
    spMul: 2.0,
    hazard: 'ceroZone',
    bossPool: ['szayel', 'zommari', 'harribel', 'barragan', 'starrk', 'ulquiorra'],
  },
  {
    id: 'muken',
    name: '무간 (無間)',
    sub: '지하 최심부 · 중력 억압',
    bg: '#09070f',
    accent: '#a855f7',
    hpMul: 1.95,
    spdMul: 1.2,
    spawnMul: 1.38,
    spMul: 2.4,
    hazard: 'gravityPulse',
    bossPool: ['barragan', 'gin', 'aizenBoss'],
  },
  {
    id: 'soulPalace',
    name: '영왕궁 결전 지역',
    sub: '최종 성전 · 성문자 낙뢰',
    bg: '#141219',
    accent: '#fbbf24',
    hpMul: 2.3,
    spdMul: 1.24,
    spawnMul: 1.45,
    spMul: 3.0,
    hazard: 'holyBeam',
    bossPool: ['bazzB', 'asNodt', 'askin', 'haschwalth', 'yhwach'],
  },
];

// 18 Distinct Bosses (including 2-phase finals with telegraphed patterns!)
export const BOSSES = {
  grandfisher: { id: 'grandfisher', name: '그랜드 피셔 (대호로)', hp: 1650, speed: 118, radius: 36, dmg: 22, color: '#dc2626', patterns: ['charge', 'cone', 'ring'], phases: 1 },
  yammy:       { id: 'yammy',       name: '야미 리야르고 (제0 에스파다)', hp: 2600, speed: 96,  radius: 46, dmg: 30, color: '#ea580c', patterns: ['charge', 'slam', 'cero'], phases: 1 },
  szayel:      { id: 'szayel',      name: '자엘아폴로 그란츠 (제8 에스파다)', hp: 2800, speed: 122, radius: 32, dmg: 24, color: '#ec4899', patterns: ['ring', 'poisonNova', 'cone'], phases: 1 },
  zommari:     { id: 'zommari',     name: '조마리 루루 (제7 에스파다)', hp: 3100, speed: 162, radius: 32, dmg: 26, color: '#a855f7', patterns: ['blink', 'cone', 'ring'], phases: 1 },
  grimmjow:    { id: 'grimmjow',    name: '그림죠 재거잭 (제6 에스파다)', hp: 4400, speed: 146, radius: 34, dmg: 30, color: '#3b82f6', patterns: ['charge', 'cero', 'clawBarrage'], phases: 1 },
  nnoitra:     { id: 'nnoitra',     name: '노이트라 질가 (제5 에스파다)', hp: 5200, speed: 126, radius: 38, dmg: 34, color: '#facc15', patterns: ['charge', 'slam', 'cone'], phases: 1 },
  ulquiorra:   { id: 'ulquiorra',   name: '우르키오라 시퍼 (제4 에스파다)', hp: 8200, speed: 138, radius: 38, dmg: 36, color: '#10b981', patterns: ['oscuras', 'lance', 'charge'], phases: 2 },
  harribel:    { id: 'harribel',    name: '티아 할리벨 (제3 에스파다)', hp: 7600, speed: 136, radius: 36, dmg: 34, color: '#06b6d4', patterns: ['cone', 'ring', 'cero'], phases: 1 },
  barragan:    { id: 'barragan',    name: '바라간 루이젠번 (제2 에스파다)', hp: 9200, speed: 108, radius: 42, dmg: 40, color: '#9333ea', patterns: ['respira', 'ring', 'slam'], phases: 2 },
  starrk:      { id: 'starrk',      name: '코요테 스타크 (제1 에스파다)', hp: 9600, speed: 150, radius: 36, dmg: 36, color: '#38bdf8', patterns: ['ceroMetralleta', 'blink', 'cone'], phases: 2 },
  tosen:       { id: 'tosen',       name: '토센 카나메 (시련)', hp: 4800, speed: 140, radius: 34, dmg: 28, color: '#6366f1', patterns: ['ring', 'blink', 'charge'], phases: 1 },
  gin:         { id: 'gin',         name: '이치마루 긴 (시련)', hp: 6800, speed: 152, radius: 34, dmg: 34, color: '#94a3b8', patterns: ['pierceRay', 'blink', 'cone'], phases: 2 },
  aizenBoss:   { id: 'aizenBoss',   name: '아이젠 소스케 (붕옥 각성)', hp: 11500, speed: 142, radius: 40, dmg: 42, color: '#c084fc', patterns: ['kurohitsugi', 'blink', 'oscuras'], phases: 2 },
  bazzB:       { id: 'bazzB',       name: '버즈비 (슈테른릿터 H)', hp: 7200, speed: 144, radius: 36, dmg: 36, color: '#f97316', patterns: ['pierceRay', 'cone', 'charge'], phases: 1 },
  asNodt:      { id: 'asNodt',      name: '에스 노트 (슈테른릿터 F)', hp: 7800, speed: 128, radius: 38, dmg: 36, color: '#64748b', patterns: ['ring', 'poisonNova', 'cone'], phases: 1 },
  askin:       { id: 'askin',       name: '아스킨 나크 르 바르 (슈테른릿터 D)', hp: 8800, speed: 146, radius: 36, dmg: 38, color: '#22c55e', patterns: ['poisonNova', 'blink', 'ring'], phases: 2 },
  haschwalth:  { id: 'haschwalth',  name: '유그램 하쉬발트 (슈테른릿터 B)', hp: 10800, speed: 148, radius: 38, dmg: 42, color: '#fbbf24', patterns: ['pierceRay', 'slam', 'charge'], phases: 2 },
  yhwach:      { id: 'yhwach',      name: '유하바하 (전능 · 최종 보스)', hp: 14500, speed: 144, radius: 44, dmg: 48, color: '#f43f5e', patterns: ['holyRain', 'oscuras', 'kurohitsugi'], phases: 2 },
};

// Difficulty Ladder: Standard 3 + Transcendent I~V + Soul King I~V + Infinite Abyss
export const DIFFICULTIES = [
  { id: 'normal',   name: '일반 사신',     hpMul: 1.05, dmgMul: 1.05, spdMul: 1.00, spMul: 1.0,  eliteRate: 1.0, req: null },
  { id: 'captain',  name: '대장급',        hpMul: 1.60, dmgMul: 1.40, spdMul: 1.08, spMul: 1.5,  eliteRate: 1.25, req: null },
  { id: 'extreme',  name: '호정13대 극한', hpMul: 2.20, dmgMul: 1.80, spdMul: 1.14, spMul: 2.2,  eliteRate: 1.5, req: null },
  { id: 'trans1',   name: '초월자 I',      hpMul: 2.85, dmgMul: 2.15, spdMul: 1.18, spMul: 2.8,  eliteRate: 1.75, req: 'extreme' },
  { id: 'trans3',   name: '초월자 III',    hpMul: 3.60, dmgMul: 2.55, spdMul: 1.22, spMul: 3.5,  eliteRate: 2.0, req: 'trans1' },
  { id: 'trans5',   name: '초월자 V',      hpMul: 4.50, dmgMul: 2.95, spdMul: 1.25, spMul: 4.3,  eliteRate: 2.25, req: 'trans3' },
  { id: 'sk1',      name: '영왕의 시련 I', hpMul: 5.80, dmgMul: 3.40, spdMul: 1.28, spMul: 5.5,  eliteRate: 2.6, req: 'trans5' },
  { id: 'sk5',      name: '영왕의 시련 V', hpMul: 7.80, dmgMul: 4.00, spdMul: 1.32, spMul: 7.5,  eliteRate: 3.0, req: 'sk1' },
  { id: 'abyss',    name: '∞ 무한 심연',   hpMul: 10.0, dmgMul: 4.60, spdMul: 1.35, spMul: 10.0, eliteRate: 3.5, req: 'sk5' },
];

export const GAME_MODES = [
  { id: 'story',     name: '스토리 5분',   desc: '5분 생존 + 최종 보스 처치 시 클리어' },
  { id: 'endless',   name: '∞ 무한 전장',  desc: '끝없는 웨이브와 차원 전환 생존 도전' },
  { id: 'bossRush',  name: '보스 러시',    desc: '25초마다 에스파다/보스 연속 토벌' },
  { id: 'dailySeed', name: '일일 시드',    desc: '오늘 날짜 고정 시드 도전 (로컬 기록)' },
  { id: 'noUpgrade', name: '무강화 시련',  desc: '계정 영구 강화 0 적용 순수 실력전' },
  { id: 'abyss',     name: '∞ 무한 심연',  desc: '1층~무한 계층 돌파 (5층 특수보스·10층 위험규칙·25층 수호자)' },
];

// 15 Account Permanent Enhancements (including mandatory Attack Speed!)
export const PERM_DEFS = [
  { id: 'atk',     name: '영압 출력',   desc: '공격력 +5% / Lv',           baseCost: 25, max: 30 },
  { id: 'atkSpd',  name: '참격 가속',   desc: '공격속도 +3% / Lv',         baseCost: 30, max: 20 },
  { id: 'hp',      name: '사신 체력',   desc: '최대 HP +14 / Lv',          baseCost: 20, max: 30 },
  { id: 'def',     name: '영자 방벽',   desc: '피해 감소 +2% / Lv',        baseCost: 25, max: 20 },
  { id: 'crit',    name: '참격 예리도', desc: '치명타 확률 +2% / Lv',      baseCost: 35, max: 15 },
  { id: 'critDmg', name: '치명 일격',   desc: '치명타 피해 +10% / Lv',     baseCost: 35, max: 15 },
  { id: 'spd',     name: '순보 각력',   desc: '이동속도 +2.5% / Lv',       baseCost: 30, max: 15 },
  { id: 'area',    name: '영압 확산',   desc: '공격 범위 +3% / Lv',        baseCost: 35, max: 15 },
  { id: 'proj',    name: '영자 분열',   desc: '투사체 +1 (Lv.5 / Lv.10)',  baseCost: 80, max: 10 },
  { id: 'magnet',  name: '영자 흡인',   desc: '흡수 범위 +10% / Lv',       baseCost: 25, max: 15 },
  { id: 'ultDur',  name: '만해 지속',   desc: '필살기 지속 +0.5초 / Lv',   baseCost: 40, max: 12 },
  { id: 'ultChg',  name: '영력 회수',   desc: '필살기 충전 +5% / Lv',      baseCost: 40, max: 15 },
  { id: 'dashCd',  name: '순보 연마',   desc: '순보 쿨다운 -3% / Lv',      baseCost: 35, max: 12 },
  { id: 'status',  name: '상태이상 강화', desc: '화상·빙결·혼란 +6% / Lv', baseCost: 35, max: 15 },
  { id: 'greed',   name: '영혼 수확',   desc: 'SP·경험치 +8% / Lv',        baseCost: 35, max: 15 },
];

// Infinite diminishing-returns Transcendence upgrades unlocked after maxing core stats
export const TRANSCEND_PERM_DEFS = [
  { id: 'atk',      name: '영왕급 공격력 돌파', desc: '공격력 점근 증가 (무한 누적)', sp: 300, orbs: 2 },
  { id: 'hp',       name: '영왕급 체력 돌파',   desc: '최대 HP +25 (무한 누적)',      sp: 250, orbs: 2 },
  { id: 'atkSpd',   name: '영왕급 공속 돌파',   desc: '공격속도 점근 증가 (무한)',    sp: 350, orbs: 3 },
  { id: 'ultPower', name: '영왕급 필살기 돌파', desc: '필살기 위력 +6% (무한 누적)',  sp: 350, orbs: 3 },
];

export const LIMIT_BREAK_TIERS = [
  { star: 1, sp: 100, orbs: 1, title: '★1 대원 돌파',     desc: '공격력 +12%, 최대 체력 +20' },
  { star: 2, sp: 220, orbs: 2, title: '★2 부대장 돌파',   desc: '출격 시 기본 무기 Lv.2 시작' },
  { star: 3, sp: 380, orbs: 3, title: '★3 대장 돌파',     desc: '순보 쿨다운 -25% & 무적 연장' },
  { star: 4, sp: 600, orbs: 5, title: '★4 총대장급 돌파', desc: '필살기(R) 지속 +4초 & 충전 +35%' },
  { star: 5, sp: 950, orbs: 8, title: '★5 초월 사신',     desc: '공격력 +35%, 기본 무기 Lv.3 시작' },
];

export const AWAKENING_DEFS = [
  { id: 'quickStart',    req: null,          name: '1단계 · 시해 각성',       desc: '출격 시 즉시 강화 1회 & 리롤 +1회',             sp: 120, orbs: 1 },
  { id: 'bankaiSync',    req: 'quickStart',  name: '2단계 · 만해 공명',       desc: '무기 진화 시 시너지 피해 +50% 적용',             sp: 240, orbs: 2 },
  { id: 'trueBankai',    req: 'bankaiSync',  name: '3단계 · 진·만해 한계돌파', desc: '무기 진화 후 Lv.6→Lv.10 초월 강화 해금',       sp: 400, orbs: 4 },
  { id: 'hogyokuRevive', req: 'trueBankai',  name: '4단계 · 붕옥 부활',       desc: '전투 중 사망 시 1회 영압 폭발 + HP 60% 부활',   sp: 650, orbs: 6 },
];
