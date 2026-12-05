export const MAX_PASSIVES = 5;

// v2.7.2 Streamlined Core Passives (12 -> 8): merged overlapping stats cleanly while preserving all 84 evolutions
export const PASSIVES = {
  reiatsu: {
    id: 'reiatsu',
    name: '영압 증폭',
    icon: '🔥',
    maxLv: 5,
    desc: '모든 무기 공격력 +14%, 상태이상 지속·피해 +16% (레벨당)',
    statLine: (lv) => `공격력 +${lv * 14}% · 상태이상 +${lv * 16}%`,
  },
  haste: {
    id: 'haste',
    name: '영자 가속',
    icon: '⚡',
    maxLv: 5,
    desc: '공격속도 +10% (쿨다운 단축, 레벨당)',
    statLine: (lv) => `공격속도 +${lv * 10}%`,
  },
  area: {
    id: 'area',
    name: '범위 확장',
    icon: '💠',
    maxLv: 5,
    desc: '모든 스킬 범위 및 폭발 반경 +15% (레벨당)',
    statLine: (lv) => `범위 +${lv * 15}%`,
  },
  shunpoMastery: {
    id: 'shunpoMastery',
    name: '순보 단련',
    icon: '💨',
    maxLv: 5,
    desc: '이동속도 +9%, 순보 쿨다운 -10% (레벨당)',
    statLine: (lv) => `이속 +${lv * 9}% · 순보쿨 -${lv * 10}%`,
  },
  resonance: {
    id: 'resonance',
    name: '참백도 공명',
    icon: '🛡️',
    maxLv: 5,
    desc: '최대 체력 +24, 재생 +0.9/s, 피해감소 +6% 및 영압 보호막 (레벨당)',
    statLine: (lv) => `HP +${lv * 24} · 피감 +${lv * 6}% · 보호막 ${lv * 12}`,
  },
  soulHarvest: {
    id: 'soulHarvest',
    name: '영혼 흡수',
    icon: '🌀',
    maxLv: 5,
    desc: '경험치 +15%, 자석 범위 +25%, 필살기(R) 충전 +16% (레벨당)',
    statLine: (lv) => `XP +${lv * 15}% · 자석 +${lv * 25}% · 만해충전 +${lv * 16}%`,
  },
  critFocus: {
    id: 'critFocus',
    name: '영압 집중',
    icon: '🎯',
    maxLv: 5,
    desc: '치명타 확률 +7%, 치명타 피해 +20% (레벨당)',
    statLine: (lv) => `치확 +${lv * 7}% · 치피 +${lv * 20}%`,
  },
  multiReishi: {
    id: 'multiReishi',
    name: '다중 영자',
    icon: '✨',
    maxLv: 3,
    desc: '투사체 및 연쇄/칼날 개수 +1 (레벨당)',
    statLine: (lv) => `투사체 +${lv}`,
  },
};
