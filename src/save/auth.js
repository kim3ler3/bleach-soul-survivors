// Account Authentication & Per-User Auto-Save System (ID / Password)
// Stores hashed credentials + per-user save slots in localStorage with automatic session restore.
import { createDefaultAccount, migrateAndValidateAccount, SAVE_VERSION } from './storage.js';

const AUTH_USERS_KEY = 'bleach_survivors_auth_users_v1';
const AUTH_SESSION_KEY = 'bleach_survivors_auth_session_v1';
const USER_SAVE_PREFIX = 'bleach_survivors_user_save_v1_';

function safeStorageGet(key) {
  try { return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null; } catch { return null; }
}
function safeStorageSet(key, val) {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(key, val); return true; } catch { return false; }
}
function safeStorageRemove(key) {
  try { if (typeof localStorage !== 'undefined') localStorage.removeItem(key); } catch {}
}

// Deterministic salted hash (works synchronously across both HTTPS & file:// / sandboxed origins)
function hashPasswordSync(password, salt) {
  const input = `${salt}::bleach_soul_v28::${password}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const p1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const p2 = (h2 >>> 0).toString(16).padStart(8, '0');
  // Second mixing pass for stronger avalanche
  let h3 = 0x85ebca6b ^ h1;
  let h4 = 0xc2b2ae35 ^ h2;
  for (let i = input.length - 1; i >= 0; i--) {
    const ch = input.charCodeAt(i);
    h3 = Math.imul(h3 ^ ch, 2246822507);
    h4 = Math.imul(h4 ^ ch, 3266489909);
  }
  return `${p1}${p2}${(h3 >>> 0).toString(16).padStart(8, '0')}${(h4 >>> 0).toString(16).padStart(8, '0')}`;
}

function normalizeId(rawId) {
  return String(rawId || '').trim().toLowerCase();
}

function loadUsersMap() {
  try {
    const raw = safeStorageGet(AUTH_USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return (parsed && typeof parsed === 'object') ? parsed : {};
  } catch {
    return {};
  }
}

function saveUsersMap(users) {
  return safeStorageSet(AUTH_USERS_KEY, JSON.stringify(users));
}

export function getActiveSession() {
  try {
    const raw = safeStorageGet(AUTH_SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (s && s.username) {
      const users = loadUsersMap();
      if (users[s.username]) return s;
    }
  } catch {}
  return null;
}

export function listRegisteredUsers() {
  const users = loadUsersMap();
  return Object.values(users).map(u => ({
    username: u.username,
    displayName: u.displayName || u.username,
    createdAt: u.createdAt || 0,
    lastSavedAt: u.lastSavedAt || 0,
  }));
}

export function saveUserAccountData(username, account) {
  const uid = normalizeId(username);
  if (!uid || !account) return { ok: false, error: '유효하지 않은 계정입니다.' };
  account.saveVersion = SAVE_VERSION;
  const ok = safeStorageSet(USER_SAVE_PREFIX + uid, JSON.stringify(account));
  if (ok) {
    const users = loadUsersMap();
    if (users[uid]) {
      users[uid].lastSavedAt = Date.now();
      saveUsersMap(users);
    }
  }
  return { ok, lastSavedAt: Date.now() };
}

export function loadUserAccountData(username) {
  const uid = normalizeId(username);
  if (!uid) return createDefaultAccount();
  try {
    const raw = safeStorageGet(USER_SAVE_PREFIX + uid);
    if (!raw) return createDefaultAccount();
    return migrateAndValidateAccount(JSON.parse(raw));
  } catch {
    return createDefaultAccount();
  }
}

export function registerUser(rawUsername, password, carryOverAccount = null) {
  const displayName = String(rawUsername || '').trim();
  const uid = normalizeId(displayName);
  const pw = String(password || '');

  if (uid.length < 2 || uid.length > 20) {
    return { ok: false, error: '아이디는 2~20자로 입력해 주세요.' };
  }
  if (!/^[a-z0-9가-힣_-]+$/i.test(displayName)) {
    return { ok: false, error: '아이디는 영문, 숫자, 한글, _, - 만 사용할 수 있습니다.' };
  }
  if (pw.length < 4) {
    return { ok: false, error: '비밀번호는 4자 이상 입력해 주세요.' };
  }

  const users = loadUsersMap();
  if (users[uid]) {
    return { ok: false, error: '이미 존재하는 아이디입니다. 로그인해 주세요.' };
  }

  const salt = `${uid}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const pwHash = hashPasswordSync(pw, salt);
  const now = Date.now();
  users[uid] = {
    username: uid,
    displayName,
    salt,
    pwHash,
    createdAt: now,
    lastSavedAt: now,
  };
  saveUsersMap(users);

  const initialData = carryOverAccount
    ? migrateAndValidateAccount(JSON.parse(JSON.stringify(carryOverAccount)))
    : createDefaultAccount();
  saveUserAccountData(uid, initialData);
  safeStorageSet(AUTH_SESSION_KEY, JSON.stringify({ username: uid, displayName, loggedInAt: now }));

  return { ok: true, user: { username: uid, displayName }, account: initialData };
}

export function loginUser(rawUsername, password) {
  const uid = normalizeId(rawUsername);
  const pw = String(password || '');
  if (!uid || !pw) {
    return { ok: false, error: '아이디와 비밀번호를 모두 입력해 주세요.' };
  }
  const users = loadUsersMap();
  const rec = users[uid];
  if (!rec) {
    return { ok: false, error: '존재하지 않는 아이디입니다. 회원가입을 먼저 진행해 주세요.' };
  }
  const checkHash = hashPasswordSync(pw, rec.salt);
  if (checkHash !== rec.pwHash) {
    return { ok: false, error: '비밀번호가 일치하지 않습니다.' };
  }

  const account = loadUserAccountData(uid);
  const now = Date.now();
  safeStorageSet(AUTH_SESSION_KEY, JSON.stringify({ username: uid, displayName: rec.displayName || uid, loggedInAt: now }));
  return { ok: true, user: { username: uid, displayName: rec.displayName || uid }, account };
}

export function logoutUser(currentAccount = null) {
  const sess = getActiveSession();
  if (sess && currentAccount) {
    saveUserAccountData(sess.username, currentAccount);
  }
  safeStorageRemove(AUTH_SESSION_KEY);
  return { ok: true };
}
