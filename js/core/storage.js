const LEGACY_KEY = 'tracework.project.v2';
const BANK_KEY = 'tracework.projects.v3';
const ACTIVE_KEY = 'tracework.activeProject.v3';

const IDB_NAME = 'tracework-storage';
const IDB_VERSION = 1;
const IDB_STORE = 'projects';

let db = null;
let storageBackend = 'localStorage';
let memoryBank = {};
let activeProjectId = null;
const errorListeners = new Set();

function safeGetActiveKey(){
  try { return localStorage.getItem(ACTIVE_KEY); }
  catch { return null; }
}
function safeSetActiveKey(id){
  try {
    if (id) localStorage.setItem(ACTIVE_KEY, id);
    else localStorage.removeItem(ACTIVE_KEY);
  } catch {}
}
function readBank(){
  try {
    const parsed = JSON.parse(localStorage.getItem(BANK_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch { return {}; }
}
function writeBank(bank){
  try { localStorage.setItem(BANK_KEY, JSON.stringify(bank)); return true; }
  catch (err) { console.warn('TRACEWORK could not save the project bank.', err); return false; }
}
function readLegacyProjects(){
  const bank = readBank();
  if (Object.keys(bank).length) return bank;
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return bank;
    const project = JSON.parse(raw);
    if (project?.brief) {
      project.projectId = project.projectId || `tw-${Date.now()}`;
      bank[project.projectId] = project;
    }
    return bank;
  } catch { return bank; }
}
function migrateLegacy(){
  try {
    const bank = readBank();
    if (Object.keys(bank).length) return bank;
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return bank;
    const project = JSON.parse(raw);
    if (project?.brief) {
      project.projectId = project.projectId || `tw-${Date.now()}`;
      bank[project.projectId] = project;
      writeBank(bank);
      safeSetActiveKey(project.projectId);
    }
    return bank;
  } catch { return readBank(); }
}

function notifyStorageError(err){
  console.warn('TRACEWORK storage error.', err);
  errorListeners.forEach(fn => {
    try { fn(err); } catch {}
  });
}

function projectTimestamp(project){
  const t = Date.parse(project?.updatedAt || project?.createdAt || 0);
  return Number.isFinite(t) ? t : 0;
}

function openIdb(){
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined' || !indexedDB) {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }
    let req;
    try { req = indexedDB.open(IDB_NAME, IDB_VERSION); }
    catch (err) { reject(err); return; }
    req.onupgradeneeded = () => {
      const database = req.result;
      if (!database.objectStoreNames.contains(IDB_STORE)) {
        database.createObjectStore(IDB_STORE, { keyPath: 'projectId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Could not open IndexedDB.'));
    req.onblocked = () => reject(new Error('IndexedDB open request was blocked.'));
  });
}

function idbGetAll(){
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error || new Error('Could not read projects from IndexedDB.'));
    } catch (err) { reject(err); }
  });
}

function idbPutMany(projects){
  return new Promise((resolve, reject) => {
    if (!projects.length) { resolve(true); return; }
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      for (const project of projects) store.put(project);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('IndexedDB migration transaction failed.'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB migration transaction aborted.'));
    } catch (err) { reject(err); }
  });
}

function idbPutOne(project){
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(project);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('Could not save project to IndexedDB.'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB save transaction aborted.'));
    } catch (err) { reject(err); }
  });
}

function idbDeleteOne(projectId){
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(projectId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('Could not delete project from IndexedDB.'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB delete transaction aborted.'));
    } catch (err) { reject(err); }
  });
}

function idbClearAll(){
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('Could not clear IndexedDB store.'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB clear transaction aborted.'));
    } catch (err) { reject(err); }
  });
}

function clearLegacyBankKeys(){
  try {
    localStorage.removeItem(BANK_KEY);
    localStorage.removeItem(LEGACY_KEY);
  } catch {}
}

export async function initStorage(){
  const legacyBank = readLegacyProjects();
  memoryBank = {};
  for (const [id, proj] of Object.entries(legacyBank)) {
    if (proj?.projectId && proj?.brief) memoryBank[id] = proj;
  }
  activeProjectId = safeGetActiveKey();
  let migratedCount = 0;

  try {
    db = await openIdb();
    const idbProjects = await idbGetAll();
    const merged = {};
    for (const proj of idbProjects) {
      if (proj?.projectId && proj?.brief) merged[proj.projectId] = proj;
    }

    const legacyEntries = Object.values(legacyBank).filter(p => p?.projectId && p?.brief);
    const toMigrate = [];
    for (const proj of legacyEntries) {
      const existing = merged[proj.projectId];
      if (!existing || projectTimestamp(proj) >= projectTimestamp(existing)) {
        merged[proj.projectId] = proj;
        toMigrate.push(proj);
      }
    }

    if (toMigrate.length) {
      await idbPutMany(toMigrate);
      migratedCount = toMigrate.length;
    }
    if (legacyEntries.length) {
      clearLegacyBankKeys();
    } else {
      try {
        if (localStorage.getItem(BANK_KEY) !== null || localStorage.getItem(LEGACY_KEY) !== null) {
          clearLegacyBankKeys();
        }
      } catch {}
    }

    memoryBank = merged;
    storageBackend = 'indexeddb';
    try { navigator.storage?.persist?.().catch(() => {}); } catch {}
  } catch (err) {
    console.warn('TRACEWORK falling back to localStorage.', err);
    db = null;
    storageBackend = 'localStorage';
    memoryBank = migrateLegacy();
  }

  return {
    backend: storageBackend,
    projectCount: Object.keys(memoryBank).filter(k => memoryBank[k]?.brief).length,
    migratedCount
  };
}

export function getStorageBackend(){
  return storageBackend;
}

export function onStorageError(fn){
  if (typeof fn !== 'function') return () => {};
  errorListeners.add(fn);
  return () => errorListeners.delete(fn);
}

export function saveProject(state){
  if (!state?.projectId || !state?.brief) return false;
  let cloned;
  try { cloned = structuredClone(state); }
  catch (err) { notifyStorageError(err); return false; }

  memoryBank[state.projectId] = cloned;
  activeProjectId = state.projectId;
  safeSetActiveKey(state.projectId);

  if (storageBackend === 'indexeddb' && db) {
    idbPutOne(cloned).catch(err => notifyStorageError(err));
    return true;
  }
  return writeBank(memoryBank);
}

export async function saveProjectAsync(state){
  if (!state?.projectId || !state?.brief) return false;
  let cloned;
  try { cloned = structuredClone(state); }
  catch (err) { notifyStorageError(err); return false; }

  const hadPrevious = Object.prototype.hasOwnProperty.call(memoryBank, state.projectId);
  const previous = memoryBank[state.projectId];
  const prevActive = activeProjectId;
  memoryBank[state.projectId] = cloned;
  activeProjectId = state.projectId;
  safeSetActiveKey(state.projectId);

  if (storageBackend === 'indexeddb' && db) {
    try {
      await idbPutOne(cloned);
      return true;
    } catch (err) {
      if (hadPrevious) memoryBank[state.projectId] = previous;
      else delete memoryBank[state.projectId];
      activeProjectId = prevActive;
      safeSetActiveKey(prevActive);
      notifyStorageError(err);
      return false;
    }
  }
  const ok = writeBank(memoryBank);
  if (!ok) {
    if (hadPrevious) memoryBank[state.projectId] = previous;
    else delete memoryBank[state.projectId];
    activeProjectId = prevActive;
    safeSetActiveKey(prevActive);
  }
  return ok;
}

export function loadProject(projectId = null){
  const id = projectId || activeProjectId || safeGetActiveKey();
  return id && memoryBank[id] ? structuredClone(memoryBank[id]) : null;
}

export function listProjects(){
  return Object.values(memoryBank)
    .filter(p => p?.brief)
    .sort((a, b) => projectTimestamp(b) - projectTimestamp(a));
}

export function ensureProject(project){
  if (!project?.projectId || !project?.brief) return false;
  if (memoryBank[project.projectId]) return false;
  let cloned;
  try { cloned = structuredClone(project); }
  catch (err) { notifyStorageError(err); return false; }

  memoryBank[project.projectId] = cloned;
  if (storageBackend === 'indexeddb' && db) {
    idbPutOne(cloned).catch(err => notifyStorageError(err));
    return true;
  }
  const ok = writeBank(memoryBank);
  if (!ok) delete memoryBank[project.projectId];
  return ok;
}

export async function ensureProjectAsync(project){
  if (!project?.projectId || !project?.brief) return false;
  if (memoryBank[project.projectId]) return false;
  let cloned;
  try { cloned = structuredClone(project); }
  catch (err) { notifyStorageError(err); return false; }

  memoryBank[project.projectId] = cloned;
  if (storageBackend === 'indexeddb' && db) {
    try {
      await idbPutOne(cloned);
      return true;
    } catch (err) {
      delete memoryBank[project.projectId];
      notifyStorageError(err);
      return false;
    }
  }
  const ok = writeBank(memoryBank);
  if (!ok) delete memoryBank[project.projectId];
  return ok;
}

export function deleteProject(projectId){
  if (!memoryBank[projectId]) return false;
  delete memoryBank[projectId];
  if (activeProjectId === projectId) activeProjectId = null;
  if (safeGetActiveKey() === projectId) safeSetActiveKey(null);

  if (storageBackend === 'indexeddb' && db) {
    idbDeleteOne(projectId).catch(err => notifyStorageError(err));
    return true;
  }
  return writeBank(memoryBank);
}

export function clearProject(projectId = null){
  const id = projectId || activeProjectId || safeGetActiveKey();
  if (id) deleteProject(id);
}

export function clearAllProjects(){
  memoryBank = {};
  activeProjectId = null;
  try {
    localStorage.removeItem(BANK_KEY);
    localStorage.removeItem(ACTIVE_KEY);
    localStorage.removeItem(LEGACY_KEY);
    if (storageBackend === 'indexeddb' && db) {
      idbClearAll().catch(err => notifyStorageError(err));
    }
    return true;
  } catch (err) {
    console.warn('TRACEWORK could not clear local project data.', err);
    return false;
  }
}

export async function getStorageInfo(){
  const projects = listProjects();
  let projectsBytes = 0;
  for (const project of projects) {
    try { projectsBytes += JSON.stringify(project).length; }
    catch {}
  }
  let usageBytes = null;
  let quotaBytes = null;
  let persisted = false;
  try {
    const est = await navigator.storage?.estimate?.();
    if (Number.isFinite(est?.usage)) usageBytes = est.usage;
    if (Number.isFinite(est?.quota)) quotaBytes = est.quota;
  } catch {}
  try {
    persisted = Boolean(await navigator.storage?.persisted?.());
  } catch {}
  return {
    backend: storageBackend,
    projectCount: projects.length,
    projectsBytes,
    usageBytes,
    quotaBytes,
    persisted
  };
}

export function exportProject(state){
  const blob = new Blob([JSON.stringify(state,null,2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tracework-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

// D2.16 one-time clean installation. Called before project restore or shelf rendering.
// Clear only TRACEWORK-owned browser storage, never data belonging to other sites/apps.
// A release marker prevents future site reloads from deleting NEW projects.
const CLEAN_RELEASE_MARKER='tracework:d2.16-clean-slate-applied';
export function applyCleanSlateReleaseOnce(){
  try{
    if(localStorage.getItem(CLEAN_RELEASE_MARKER)==='1')return {firstRun:false,cleared:0};
    const owned=k=>/^tracework(?:[.:\-]|$)/i.test(String(k||''));
    const keys=[];
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if(owned(k))keys.push(k);
    }
    keys.forEach(k=>localStorage.removeItem(k));
    let sessionCleared=0;
    try{
      const sessionKeys=[];
      for(let i=0;i<sessionStorage.length;i++){
        const k=sessionStorage.key(i);
        if(owned(k))sessionKeys.push(k);
      }
      sessionKeys.forEach(k=>sessionStorage.removeItem(k));
      sessionCleared=sessionKeys.length;
    }catch(error){console.warn('TRACEWORK could not reset optional model session data.',error);}
    localStorage.setItem(CLEAN_RELEASE_MARKER,'1');
    return {firstRun:true,cleared:keys.length+sessionCleared};
  }catch(error){
    // The browser may disallow storage access; do not crash first use or erase unrelated keys.
    console.warn('TRACEWORK clean installation could not access browser storage.',error);
    return {firstRun:false,cleared:0,error:true};
  }
}
