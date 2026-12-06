// Registry of all 14 Independent Hero Ultimate Modules (v2.8.0)
import { ichigoUltimate } from './ichigo.js';
import { byakuyaUltimate } from './byakuya.js';
import { toshiroUltimate } from './toshiro.js';
import { yamamotoUltimate } from './yamamoto.js';
import { kenpachiUltimate } from './kenpachi.js';
import { rukiaUltimate } from './rukia.js';
import { shunsuiUltimate } from './shunsui.js';
import { uraharaUltimate } from './urahara.js';
import { aizenUltimate } from './aizen.js';
import { yoruichiUltimate } from './yoruichi.js';
import { ulquiorraUltimate } from './ulquiorra.js';
import { uryuUltimate } from './uryu.js';
import { grimmjowUltimate } from './grimmjow.js';
import { renjiUltimate } from './renji.js';

export const ULTIMATE_REGISTRY = {
  ichigo: ichigoUltimate,
  byakuya: byakuyaUltimate,
  toshiro: toshiroUltimate,
  yamamoto: yamamotoUltimate,
  kenpachi: kenpachiUltimate,
  rukia: rukiaUltimate,
  shunsui: shunsuiUltimate,
  urahara: uraharaUltimate,
  aizen: aizenUltimate,
  yoruichi: yoruichiUltimate,
  ulquiorra: ulquiorraUltimate,
  uryu: uryuUltimate,
  grimmjow: grimmjowUltimate,
  renji: renjiUltimate,
};

export function getUltimateModule(heroId) {
  return ULTIMATE_REGISTRY[heroId] || ULTIMATE_REGISTRY.ichigo;
}

export function getAllUltimateSpecs() {
  return Object.values(ULTIMATE_REGISTRY).map(m => ({ id: m.id, ...m.meta }));
}
