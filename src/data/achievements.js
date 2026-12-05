// 42 Real Working Achievements with SP & Soul Orb Rewards
export const ACHIEVEMENTS = [
  { id: 'firstRun',      name: '사신 대행의 첫걸음',    desc: '전투 1회 완료',                    sp: 60,  orbs: 1, check: (a) => a.stats.totalRuns >= 1 },
  { id: 'firstClear',    name: '카라쿠라의 수호자',     desc: '스토리 모드 최초 클리어',          sp: 120, orbs: 2, check: (a) => a.stats.totalClears >= 1 },
  { id: 'clears5',       name: '호정 13대의 기둥',      desc: '전투 5회 클리어',                  sp: 200, orbs: 2, check: (a) => a.stats.totalClears >= 5 },
  { id: 'clears15',      name: '전설의 대장',           desc: '전투 15회 클리어',                 sp: 350, orbs: 4, check: (a) => a.stats.totalClears >= 15 },
  { id: 'firstBankai',   name: '卍解 · 첫 만해 해방',   desc: '고유 필살기(R) 최초 발동',         sp: 100, orbs: 1, check: (a) => a.stats.totalBankaiUses >= 1 },
  { id: 'bankai10',      name: '만해 숙련자',           desc: '고유 필살기 10회 발동',            sp: 180, orbs: 2, check: (a) => a.stats.totalBankaiUses >= 10 },
  { id: 'bankai50',      name: '영압의 지배자',         desc: '고유 필살기 50회 발동',            sp: 320, orbs: 3, check: (a) => a.stats.totalBankaiUses >= 50 },
  { id: 'firstBoss',     name: '대호로 토벌',           desc: '보스 최초 처치',                   sp: 100, orbs: 1, check: (a) => a.stats.totalBossKills >= 1 },
  { id: 'boss10',        name: '에스파다 사냥꾼',       desc: '보스 누적 10회 처치',              sp: 220, orbs: 2, check: (a) => a.stats.totalBossKills >= 10 },
  { id: 'boss30',        name: '십인의 정점',           desc: '보스 누적 30회 처치',              sp: 400, orbs: 4, check: (a) => a.stats.totalBossKills >= 30 },
  { id: 'noHitBoss',     name: '완벽한 회피',           desc: '보스 전투 중 무피격 처치',         sp: 250, orbs: 3, check: (a) => a.stats.noHitBossKills >= 1 },
  { id: 'kills100',      name: '호로 정화 시작',        desc: '누적 100 호로 처치',               sp: 60,  orbs: 1, check: (a) => a.stats.totalKills >= 100 },
  { id: 'kills500',      name: '백귀야행 돌파',         desc: '누적 500 호로 처치',               sp: 120, orbs: 1, check: (a) => a.stats.totalKills >= 500 },
  { id: 'kills2000',     name: '사신의 낫',             desc: '누적 2,000 호로 처치',             sp: 220, orbs: 2, check: (a) => a.stats.totalKills >= 2000 },
  { id: 'kills10000',    name: '만 호로 섬멸',          desc: '누적 10,000 호로 처치',            sp: 500, orbs: 5, check: (a) => a.stats.totalKills >= 10000 },
  { id: 'survive5m',     name: '5분의 사투',            desc: '단일 전투 5분 이상 생존',          sp: 120, orbs: 1, check: (a) => a.stats.bestTime >= 300 },
  { id: 'survive10m',    name: '무한의 문턱',           desc: '단일 전투 10분 이상 생존',         sp: 260, orbs: 3, check: (a) => a.stats.bestTime >= 600 },
  { id: 'survive20m',    name: '영원한 사신',           desc: '단일 전투 20분 이상 생존',         sp: 450, orbs: 5, check: (a) => a.stats.bestTime >= 1200 },
  { id: 'survive30m',    name: '시공을 넘은 생존자',    desc: '단일 전투 30분 이상 생존',         sp: 700, orbs: 8, check: (a) => a.stats.bestTime >= 1800 },
  { id: 'dmg100k',       name: '영압 폭발',             desc: '단일 전투 누적 피해 10만 달성',    sp: 120, orbs: 1, check: (a) => a.stats.bestDmg >= 100000 },
  { id: 'dmg500k',       name: '대장급 화력',           desc: '단일 전투 누적 피해 50만 달성',    sp: 280, orbs: 3, check: (a) => a.stats.bestDmg >= 500000 },
  { id: 'dmg2m',         name: '영왕급 일격',           desc: '단일 전투 누적 피해 200만 달성',   sp: 600, orbs: 6, check: (a) => a.stats.bestDmg >= 2000000 },
  { id: 'evo1',          name: '초월 진화 개화',        desc: '무기 초월 진화 1종 달성',          sp: 100, orbs: 1, check: (a) => a.codex.evos.length >= 1 },
  { id: 'evo6',          name: '참백도 마스터',         desc: '서로 다른 초월 진화 6종 발견',     sp: 220, orbs: 2, check: (a) => a.codex.evos.length >= 6 },
  { id: 'evo15',         name: '만해 수집가',           desc: '서로 다른 초월 진화 15종 발견',    sp: 400, orbs: 4, check: (a) => a.codex.evos.length >= 15 },
  { id: 'weapons12',     name: '병기고 개방',           desc: '서로 다른 전용 무기 12종 발견',    sp: 180, orbs: 2, check: (a) => a.codex.weapons.length >= 12 },
  { id: 'weapons30',     name: '무기의 백과사전',       desc: '서로 다른 전용 무기 30종 발견',    sp: 360, orbs: 4, check: (a) => a.codex.weapons.length >= 30 },
  { id: 'passives10',    name: '귀도·영압 통달',        desc: '패시브 10종 이상 발견',            sp: 150, orbs: 2, check: (a) => a.codex.passives.length >= 10 },
  { id: 'heroes6',       name: '새로운 동료',           desc: '플레이어블 캐릭터 6명 해금',       sp: 200, orbs: 2, check: (a) => a.unlockedHeroes.length >= 6 },
  { id: 'heroes10',      name: '호정 대집결',           desc: '플레이어블 캐릭터 10명 해금',      sp: 360, orbs: 4, check: (a) => a.unlockedHeroes.length >= 10 },
  { id: 'heroes14',      name: '올스타 집결',           desc: '모든 캐릭터 14명 해금',            sp: 800, orbs: 10, check: (a) => a.unlockedHeroes.length >= 14 },
  { id: 'star1',         name: '첫 한계돌파',           desc: '임의 캐릭터 ★1 돌파 달성',         sp: 100, orbs: 1, check: (a) => Object.values(a.stars).some(v => v >= 1) },
  { id: 'star3',         name: '대장급 돌파',           desc: '임의 캐릭터 ★3 돌파 달성',         sp: 240, orbs: 2, check: (a) => Object.values(a.stars).some(v => v >= 3) },
  { id: 'star5',         name: '초월 사신 등극',        desc: '임의 캐릭터 ★5 최대 돌파 달성',    sp: 500, orbs: 5, check: (a) => Object.values(a.stars).some(v => v >= 5) },
  { id: 'awaken1',       name: '시해 공명',             desc: '붕옥 각성 1단계 해금',             sp: 100, orbs: 1, check: (a) => !!a.awakenings.quickStart },
  { id: 'awaken4',       name: '붕옥의 주인',           desc: '붕옥 각성 4단계 전부 해금',        sp: 500, orbs: 6, check: (a) => !!a.awakenings.hogyokuRevive },
  { id: 'diffTrans',     name: '초월자의 문',           desc: '극한 난이도 클리어 (초월자 해금)', sp: 300, orbs: 3, check: (a) => a.unlockedDiffs.includes('trans1') },
  { id: 'diffSK',        name: '영왕궁의 시련',         desc: '초월자 V 클리어 (영왕의 시련 해금)', sp: 500, orbs: 5, check: (a) => a.unlockedDiffs.includes('sk1') },
  { id: 'diffAbyss',     name: '심연을 들여다본 자',    desc: '무한 심연 해금',                   sp: 800, orbs: 8, check: (a) => a.unlockedDiffs.includes('abyss') },
  { id: 'mastery5',      name: '숙련된 검객',           desc: '임의 캐릭터 숙련도 Lv.5 달성',     sp: 180, orbs: 2, check: (a) => Object.values(a.mastery).some(m => m.lv >= 5) },
  { id: 'mastery10',     name: '검의 경지',             desc: '임의 캐릭터 숙련도 Lv.10 달성',    sp: 400, orbs: 4, check: (a) => Object.values(a.mastery).some(m => m.lv >= 10) },
  { id: 'bossCodex8',    name: '전장의 기록자',         desc: '보스 도감 8종 이상 처치 기록',     sp: 320, orbs: 4, check: (a) => a.codex.bosses.length >= 8 },
];

export function evaluateAchievements(account) {
  const newlyUnlocked = [];
  for (const ach of ACHIEVEMENTS) {
    if (account.achievements[ach.id]) continue;
    try {
      if (ach.check(account)) {
        account.achievements[ach.id] = Date.now();
        account.sp += ach.sp;
        account.orbs += ach.orbs;
        newlyUnlocked.push(ach);
      }
    } catch (_) {}
  }
  return newlyUnlocked;
}
