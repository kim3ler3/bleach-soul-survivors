// BLEACH: SOUL SURVIVORS v2.7.0 — 8-Step Interactive Beginner Tutorial (PROJECT 3)
// Shows ONE concise non-blocking instruction at a time, auto-advances on real gameplay events,
// supports Skip & Replay, and never nags veteran/legacy players.

export const TUTORIAL_STEPS = [
  {
    id: 'move',
    title: 'STEP 1 · 이동하기',
    pc: 'WASD 또는 방향키로 캐릭터를 이동해 보세요.',
    mobile: '화면 좌측 가상 조이스틱을 드래그해 이동해 보세요.',
  },
  {
    id: 'autoAttack',
    title: 'STEP 2 · 자동 공격',
    pc: '이 게임은 서바이버 방식입니다. 적 근처로 이동하면 기본 공격이 자동으로 발동됩니다. 첫 적을 처치하세요!',
    mobile: '적 근처로 이동하면 자동 공격이 발동됩니다. 첫 적을 처치하세요!',
  },
  {
    id: 'soulGem',
    title: 'STEP 3 · 영혼석 수집',
    pc: '적이 떨어뜨린 푸른 영혼석을 주워 경험치를 모으세요. 자석 패시브를 올리면 더 멀리서 흡수합니다.',
    mobile: '떨어진 푸른 영혼석으로 다가가 경험치를 획득하세요.',
  },
  {
    id: 'levelUp',
    title: 'STEP 4 · 레벨업과 무기 진화',
    pc: '레벨업 시 무기 강화·신규 무기·패시브를 선택합니다. 무기를 Lv.5까지 올리고 시너지 패시브를 갖추면 만해 진화가 열립니다.',
    mobile: '원하는 무기나 패시브 카드를 터치해 강화하세요.',
  },
  {
    id: 'shunpo',
    title: 'STEP 5 · 순보 (회피)',
    pc: 'SPACE 키를 눌러 순보를 사용해 보세요. 짧은 무적 상태로 적 포위망이나 공격을 빠져나갑니다.',
    mobile: '우하단 [순보] 버튼을 눌러 무적 회피를 사용해 보세요.',
  },
  {
    id: 'bossTelegraph',
    title: 'STEP 6 · 보스 공격 전조 회피',
    pc: '보스가 공격하기 전 바닥에 붉은 위험 영역이 표시됩니다. 전조가 차오르기 전에 안전 구역으로 이동하세요!',
    mobile: '바닥의 붉은 위험 구역 밖으로 빠르게 이동하세요!',
  },
  {
    id: 'bankai',
    title: 'STEP 7 · 만해 각성',
    pc: '만해 게이지가 100%가 되면 R 키로 캐릭터 고유 만해를 발동할 수 있습니다!',
    mobile: '게이지가 100%가 되면 우하단 [만해] 버튼을 눌러 발동하세요!',
    optional: true,
  },
  {
    id: 'result',
    title: 'STEP 8 · 성장과 다음 전장',
    pc: '획득한 영압(SP)은 로비의 영구 강화에, 혼옥은 신규 캐릭터 해금과 돌파에 사용합니다.',
    mobile: 'SP로 영구 강화를, 혼옥으로 새 캐릭터를 해금해 보세요.',
  },
];

export class TutorialManager {
  constructor(account, ui = {}) {
    this.account = account;
    this.ui = ui;
    this.active = false;
    this.forceReplay = false;
    this.stepIndex = 0;
    this.moveDist = 0;
  }

  isEnabled() {
    if (!this.account) return false;
    if (this.forceReplay) return true;
    return !this.account.tutorialCompleted && !this.account.legacyAccess;
  }

  startIfNeeded() {
    if (!this.isEnabled()) {
      this.active = false;
      this.ui.hideTutorial?.();
      return false;
    }
    this.active = true;
    // Resume from first incomplete step
    const steps = this.account.tutorialSteps || {};
    const firstIncomplete = TUTORIAL_STEPS.findIndex(s => !steps[s.id]);
    this.stepIndex = firstIncomplete >= 0 ? firstIncomplete : 0;
    this.moveDist = 0;
    this._emitCurrent();
    return true;
  }

  replay() {
    if (!this.account) return;
    // v2.7.1: Never mutate account.legacyAccess during tutorial replay!
    this.forceReplay = true;
    this.account.tutorialCompleted = false;
    this.account.tutorialSteps = {};
    this.stepIndex = 0;
    this.moveDist = 0;
    this.active = true;
    this._emitCurrent();
  }

  skip() {
    this.active = false;
    this.forceReplay = false;
    if (this.account) {
      this.account.tutorialCompleted = true;
      for (const s of TUTORIAL_STEPS) {
        this.account.tutorialSteps[s.id] = true;
      }
    }
    this.ui.hideTutorial?.();
    this.ui.onSave?.();
  }

  getCurrentStep() {
    if (!this.active) return null;
    return TUTORIAL_STEPS[this.stepIndex] || null;
  }

  _emitCurrent() {
    const step = this.getCurrentStep();
    if (!step) {
      this.active = false;
      this.ui.hideTutorial?.();
      return;
    }
    this.ui.showTutorialStep?.(step, this.stepIndex + 1, TUTORIAL_STEPS.length);
  }

  _completeStep(stepId) {
    if (!this.active || !this.account) return false;
    const cur = this.getCurrentStep();
    if (!cur || cur.id !== stepId) return false;

    this.account.tutorialSteps = this.account.tutorialSteps || {};
    this.account.tutorialSteps[stepId] = true;
    this.stepIndex++;
    if (this.stepIndex >= TUTORIAL_STEPS.length) {
      this.account.tutorialCompleted = true;
      this.active = false;
      this.forceReplay = false;
      this.ui.hideTutorial?.();
    } else {
      this._emitCurrent();
    }
    this.ui.onSave?.();
    return true;
  }

  // Real gameplay event hooks
  onPlayerMove(dist) {
    if (!this.active) return;
    if (this.getCurrentStep()?.id === 'move') {
      this.moveDist += dist;
      if (this.moveDist >= 36) this._completeStep('move');
    }
  }

  onAutoAttackKill() {
    if (!this.active) return;
    if (this.getCurrentStep()?.id === 'autoAttack') this._completeStep('autoAttack');
  }

  onGemCollected() {
    if (!this.active) return;
    if (this.getCurrentStep()?.id === 'soulGem') this._completeStep('soulGem');
  }

  onLevelUpPicked() {
    if (!this.active) return;
    if (this.getCurrentStep()?.id === 'levelUp') this._completeStep('levelUp');
  }

  onShunpoUsed() {
    if (!this.active) return;
    if (this.getCurrentStep()?.id === 'shunpo') this._completeStep('shunpo');
  }

  onBossTelegraphSeen() {
    if (!this.active) return;
    if (this.getCurrentStep()?.id === 'bossTelegraph') this._completeStep('bossTelegraph');
  }

  onBankaiUsed() {
    if (!this.active) return;
    if (this.getCurrentStep()?.id === 'bankai') this._completeStep('bankai');
  }

  onBattleEnd() {
    if (!this.active) return;
    // Do not force Bankai if it wasn't charged in first run; jump straight to Result explanation!
    if (this.getCurrentStep()?.id === 'bankai') {
      this.account.tutorialSteps.bankai = true;
      this.stepIndex = TUTORIAL_STEPS.findIndex(s => s.id === 'result');
      this._emitCurrent();
      return;
    }
    if (this.getCurrentStep()?.id === 'result') {
      this._completeStep('result');
    }
  }
}
