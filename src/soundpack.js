// BLEACH: SOUL SURVIVORS v2.1 — Local Custom Soundpack Manager (IndexedDB)
// Users can register their own legally obtained audio files (ZIP or individual files)
// locally in their browser without uploading anything to a server.

const DB_NAME = 'bleach_soundpacks_v21';
const STORE_PACKS = 'packs';
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const VALID_EXTS = ['.ogg', '.mp3', '.wav', '.m4a', '.webm', '.flac'];

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PACKS)) {
        db.createObjectStore(STORE_PACKS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function isAudioName(name) {
  const lower = String(name || '').toLowerCase();
  return VALID_EXTS.some(ext => lower.endsWith(ext));
}

// Lightweight native browser ZIP extractor (supports Stored=0 & Deflate=8 via DecompressionStream)
async function extractZipFiles(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  const bytes = new Uint8Array(arrayBuffer);
  const files = [];
  let offset = 0;

  while (offset + 30 <= bytes.length) {
    const sig = view.getUint32(offset, true);
    if (sig !== 0x04034b50) break;
    const method = view.getUint16(offset + 8, true);
    const compSize = view.getUint32(offset + 18, true);
    const nameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const nameBytes = bytes.slice(offset + 30, offset + 30 + nameLen);
    const name = new TextDecoder('utf-8').decode(nameBytes);
    const dataStart = offset + 30 + nameLen + extraLen;
    const dataEnd = dataStart + compSize;
    offset = dataEnd;

    if (!name || name.endsWith('/') || name.includes('__MACOSX')) continue;
    const compData = bytes.slice(dataStart, dataEnd);
    let rawBytes = null;
    if (method === 0) {
      rawBytes = compData;
    } else if (method === 8 && typeof DecompressionStream !== 'undefined') {
      try {
        const ds = new DecompressionStream('deflate-raw');
        const stream = new Blob([compData]).stream().pipeThrough(ds);
        rawBytes = new Uint8Array(await new Response(stream).arrayBuffer());
      } catch {
        continue;
      }
    }
    if (rawBytes) {
      files.push({ path: name.replace(/^[^/]+\/(?=(manifest\.json|bgm\/|voices\/|sfx\/|LICENSES\.md))/i, ''), data: rawBytes });
    }
  }
  return files;
}

export class SoundpackManager {
  constructor() {
    this.packs = new Map(); // id -> { id, name, manifest, blobs: Map(path -> ArrayBuffer) }
    this.activePackId = 'builtin';
    this.loaded = false;
  }

  async init(activeId = 'builtin') {
    this.activePackId = activeId || 'builtin';
    try {
      const db = await openDb();
      if (!db) return;
      const all = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_PACKS, 'readonly');
        const req = tx.objectStore(STORE_PACKS).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
      this.packs.clear();
      for (const p of all) {
        this.packs.set(p.id, p);
      }
      if (this.activePackId !== 'builtin' && !this.packs.has(this.activePackId)) {
        this.activePackId = 'builtin';
      }
      this.loaded = true;
    } catch {
      this.activePackId = 'builtin';
    }
  }

  listPacks() {
    const out = [{ id: 'builtin', name: '기본 스튜디오 사운드팩 (내장)', fileCount: 187, builtin: true }];
    for (const p of this.packs.values()) {
      out.push({
        id: p.id,
        name: p.name,
        fileCount: Object.keys(p.files || {}).length,
        builtin: false,
        createdAt: p.createdAt,
      });
    }
    return out;
  }

  setActivePack(id) {
    if (id === 'builtin' || this.packs.has(id)) {
      this.activePackId = id;
      return true;
    }
    return false;
  }

  async deletePack(id) {
    if (id === 'builtin') return false;
    this.packs.delete(id);
    if (this.activePackId === id) this.activePackId = 'builtin';
    try {
      const db = await openDb();
      if (!db) return true;
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_PACKS, 'readwrite');
        tx.objectStore(STORE_PACKS).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return true;
    } catch {
      return false;
    }
  }

  // Import a ZIP or list of File objects, validate format/size/decodability, store in IndexedDB
  async importFiles(fileList, audioCtx = null, packName = '') {
    const rawEntries = [];
    const arr = Array.from(fileList || []);
    if (!arr.length) return { ok: false, error: '선택된 파일이 없습니다.' };

    for (const f of arr) {
      if (f.size > MAX_FILE_BYTES) {
        return { ok: false, error: `파일 크기 초과 (최대 25MB): ${f.name}` };
      }
      const lower = f.name.toLowerCase();
      if (lower.endsWith('.zip')) {
        const buf = await f.arrayBuffer();
        const extracted = await extractZipFiles(buf);
        for (const e of extracted) rawEntries.push(e);
        if (!packName) packName = f.name.replace(/\.zip$/i, '');
      } else {
        const buf = await f.arrayBuffer();
        const rel = f.webkitRelativePath || f.name;
        rawEntries.push({ path: rel.replace(/^[^/]+\/(?=(manifest\.json|bgm\/|voices\/|sfx\/))/i, ''), data: new Uint8Array(buf) });
      }
    }

    let manifest = null;
    const files = {};
    const errors = [];
    let validAudioCount = 0;

    for (const entry of rawEntries) {
      const norm = entry.path.replace(/\\/g, '/').replace(/^\.\//, '');
      if (norm.toLowerCase().endsWith('manifest.json')) {
        try {
          manifest = JSON.parse(new TextDecoder('utf-8').decode(entry.data));
        } catch {
          errors.push('manifest.json 파싱 실패');
        }
        continue;
      }
      if (!isAudioName(norm)) continue;
      if (entry.data.byteLength > MAX_FILE_BYTES) {
        errors.push(`용량 초과 제외: ${norm}`);
        continue;
      }
      // Validate decodability if AudioContext is available
      if (audioCtx) {
        try {
          await audioCtx.decodeAudioData(entry.data.buffer.slice(entry.data.byteOffset, entry.data.byteOffset + entry.data.byteLength));
        } catch {
          errors.push(`디코딩 불가 제외: ${norm}`);
          continue;
        }
      }
      files[norm] = entry.data.buffer.slice(entry.data.byteOffset, entry.data.byteOffset + entry.data.byteLength);
      validAudioCount++;
    }

    if (validAudioCount === 0) {
      return { ok: false, error: errors[0] || '유효한 오디오 파일(OGG/MP3/WAV)이 없습니다.' };
    }

    const id = 'pack_' + Date.now();
    const pack = {
      id,
      name: (manifest && manifest.packName) || packName || `커스텀 사운드팩 (${validAudioCount}파일)`,
      manifest: manifest || null,
      files,
      createdAt: new Date().toISOString(),
    };

    try {
      const db = await openDb();
      if (db) {
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_PACKS, 'readwrite');
          tx.objectStore(STORE_PACKS).put(pack);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      }
      this.packs.set(id, pack);
      this.activePackId = id;
      return { ok: true, id, name: pack.name, count: validAudioCount, warnings: errors };
    } catch (e) {
      return { ok: false, error: 'IndexedDB 저장 실패: ' + (e?.message || '용량 부족') };
    }
  }

  // Look up ArrayBuffer override for a requested audio category/key or relative path
  resolveBuffer(category, key, heroId = null) {
    if (this.activePackId === 'builtin') return null;
    const pack = this.packs.get(this.activePackId);
    if (!pack || !pack.files) return null;

    // 1. Check explicit manifest mapping first
    if (pack.manifest) {
      let mapped = null;
      if (category === 'bgm' && pack.manifest.bgm?.[key]) {
        const v = pack.manifest.bgm[key];
        mapped = typeof v === 'string' ? v : v.file;
      } else if (category === 'sfx' && pack.manifest.sfx?.[key]) {
        mapped = pack.manifest.sfx[key];
      } else if (category === 'voices' && heroId && pack.manifest.voices?.[heroId]?.[key]) {
        mapped = pack.manifest.voices[heroId][key];
      }
      if (mapped) {
        const clean = mapped.replace(/^assets\/audio\//, '');
        if (pack.files[clean]) return pack.files[clean];
        if (pack.files[mapped]) return pack.files[mapped];
      }
    }

    // 2. Convention-based lookup (bgm/<key>.ext, sfx/<key>.ext, voices/<hero>/<key>.ext)
    const prefixes = category === 'voices' && heroId
      ? [`voices/${heroId}/${key}`, `${heroId}_${key}`]
      : [`${category}/${key}`, key];
    for (const pref of prefixes) {
      for (const ext of VALID_EXTS) {
        if (pack.files[pref + ext]) return pack.files[pref + ext];
      }
    }
    return null;
  }

  // v2.5.1: Cumulatively add/replace a single audio file inside the active custom pack (NEVER overwrites other slots!)
  async upsertSingleFile(fileOrBuf, mappedPath, audioCtx = null, packName = '내 커스텀 사운드팩') {
    if (!mappedPath) return { ok: false, error: '매핑 경로가 없습니다.' };
    let buf;
    if (fileOrBuf instanceof ArrayBuffer) {
      buf = fileOrBuf.slice(0);
    } else if (fileOrBuf && typeof fileOrBuf.arrayBuffer === 'function') {
      if (fileOrBuf.size > MAX_FILE_BYTES) return { ok: false, error: '파일 크기 초과 (최대 25MB)' };
      buf = await fileOrBuf.arrayBuffer();
    } else {
      return { ok: false, error: '유효하지 않은 오디오 데이터입니다.' };
    }
    if (audioCtx) {
      try {
        await audioCtx.decodeAudioData(buf.slice(0));
      } catch {
        return { ok: false, error: '브라우저에서 디코딩할 수 없는 오디오 형식입니다.' };
      }
    }
    let packId = this.activePackId;
    let pack = (packId && packId !== 'builtin') ? this.packs.get(packId) : null;
    if (!pack) {
      packId = 'pack_custom_main';
      pack = this.packs.get(packId) || {
        id: packId,
        name: packName,
        manifest: null,
        files: {},
        createdAt: new Date().toISOString(),
      };
    }
    const norm = mappedPath.replace(/\\/g, '/').replace(/^\.\//, '');
    pack.files[norm] = buf;
    pack.updatedAt = new Date().toISOString();
    this.packs.set(packId, pack);
    this.activePackId = packId;
    try {
      const db = await openDb();
      if (db) {
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_PACKS, 'readwrite');
          tx.objectStore(STORE_PACKS).put(pack);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      }
    } catch {}
    return { ok: true, id: packId, name: pack.name, path: norm, count: Object.keys(pack.files).length };
  }

  async removeFile(packId, mappedPath) {
    const pack = this.packs.get(packId);
    if (!pack || !pack.files || !(mappedPath in pack.files)) return false;
    delete pack.files[mappedPath];
    try {
      const db = await openDb();
      if (db) {
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_PACKS, 'readwrite');
          tx.objectStore(STORE_PACKS).put(pack);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      }
    } catch {}
    return true;
  }

  listEntries(packId = this.activePackId) {
    const pack = this.packs.get(packId);
    if (!pack || !pack.files) return [];
    return Object.keys(pack.files).sort().map(k => ({ path: k, bytes: pack.files[k]?.byteLength || 0 }));
  }

  exportPackJson(packId = this.activePackId) {
    const pack = this.packs.get(packId);
    if (!pack) return null;
    const filesB64 = {};
    for (const [k, ab] of Object.entries(pack.files || {})) {
      const bytes = new Uint8Array(ab);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      filesB64[k] = typeof btoa === 'function' ? btoa(bin) : Buffer.from(bytes).toString('base64');
    }
    return JSON.stringify({ id: pack.id, name: pack.name, version: '2.5.1', filesB64 });
  }

  async importPackJson(jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || !parsed.filesB64) return { ok: false, error: '유효하지 않은 사운드팩 JSON' };
      const files = {};
      for (const [k, b64] of Object.entries(parsed.filesB64)) {
        if (typeof atob === 'function') {
          const bin = atob(b64);
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          files[k] = arr.buffer;
        } else {
          const b = Buffer.from(b64, 'base64');
          files[k] = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
        }
      }
      const id = parsed.id || ('pack_' + Date.now());
      const pack = { id, name: parsed.name || '가져온 사운드팩', manifest: null, files, createdAt: new Date().toISOString() };
      this.packs.set(id, pack);
      this.activePackId = id;
      const db = await openDb();
      if (db) {
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_PACKS, 'readwrite');
          tx.objectStore(STORE_PACKS).put(pack);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      }
      return { ok: true, id, count: Object.keys(files).length };
    } catch (e) {
      return { ok: false, error: 'JSON 파싱 오류: ' + (e?.message || '') };
    }
  }
}
