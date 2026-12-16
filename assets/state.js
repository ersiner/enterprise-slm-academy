/* Client-Side State & Dual Persistence Engine
 * Layer 1: Instant browser localStorage (works offline, file://, and on here.now).
 * Layer 2: Native here.now Site Data cloud persistence (./.herenow/data/learner_progress)
 *          for cross-device progress sync using a personal Sync Code (rec_...).
 */
(function () {
  "use strict";

  const STORAGE_KEY = "enterprise_slm_academy_state_v1";
  const HERENOW_COLLECTION_URL = "./.herenow/data/learner_progress";
  const MAX_CLOUD_JSON_BYTES = 14000;

  function getAllModuleIds() {
    const meta = window.SLM_COURSE_META || {};
    const chs = Array.isArray(meta.chapterOrder)
      ? meta.chapterOrder
      : ["ch00", "ch01", "ch02", "ch03", "ch04", "ch05", "ch06", "ch07", "ch08"];
    const apps = Array.isArray(meta.appendixOrder) ? meta.appendixOrder : ["appA", "appB"];
    return chs.concat(apps);
  }

  function utf8ByteLength(str) {
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(str).length;
    }
    try {
      return unescape(encodeURIComponent(str)).length;
    } catch (_e) {
      return str.length * 2;
    }
  }

  function defaultState() {
    return {
      schemaVersion: 1,
      theme: "light", // "light" | "dark"
      activeRoute: "home", // "home" | "ch00".."ch08" | "appA" | "appB" | "datasets" | "glossary"
      activeChapterTabs: {}, // { ch01: "learn" | "lab" | "practice" }
      completedChapters: {}, // { ch00: true }
      quizAnswers: {}, // { "ch01:ex-1": { selectedIndex: 2, isCorrect: true, attempts: 1 } }
      labChecklists: {}, // { "ch01:lab-1": true }
      notes: {}, // { ch01: "Benim notlarım..." }
      bookmarks: {}, // { ch01: true }
      lastVisitedChapter: "ch00",
      cloudSync: {
        recordId: "",
        profileName: "Learner",
        autoSync: false,
        lastSyncedAt: null
      },
      updatedAt: new Date().toISOString()
    };
  }

  function isPlainObject(v) {
    return Boolean(v && typeof v === "object" && !Array.isArray(v));
  }

  function sanitizeState(raw) {
    const base = defaultState();
    if (!isPlainObject(raw)) return base;

    base.theme = raw.theme === "dark" ? "dark" : "light";

    const allMods = getAllModuleIds();
    const validRoutes = new Set(["home", "datasets", "glossary", "summary"].concat(allMods));
    const validModSet = new Set(allMods);

    base.activeRoute = validRoutes.has(raw.activeRoute) ? raw.activeRoute : "home";
    base.lastVisitedChapter =
      typeof raw.lastVisitedChapter === "string" && validModSet.has(raw.lastVisitedChapter)
        ? raw.lastVisitedChapter
        : "ch00";

    if (isPlainObject(raw.activeChapterTabs)) {
      Object.keys(raw.activeChapterTabs).forEach(function (k) {
        const v = raw.activeChapterTabs[k];
        if (v === "learn" || v === "lab" || v === "practice") {
          base.activeChapterTabs[k] = v;
        }
      });
    }

    if (isPlainObject(raw.completedChapters)) {
      Object.keys(raw.completedChapters).forEach(function (k) {
        if (raw.completedChapters[k]) base.completedChapters[k] = true;
      });
    }

    if (isPlainObject(raw.bookmarks)) {
      Object.keys(raw.bookmarks).forEach(function (k) {
        if (raw.bookmarks[k]) base.bookmarks[k] = true;
      });
    }

    if (isPlainObject(raw.labChecklists)) {
      Object.keys(raw.labChecklists).forEach(function (k) {
        if (raw.labChecklists[k]) base.labChecklists[k] = true;
      });
    }

    if (isPlainObject(raw.quizAnswers)) {
      Object.keys(raw.quizAnswers).forEach(function (k) {
        const entry = raw.quizAnswers[k];
        if (isPlainObject(entry) && Number.isInteger(entry.selectedIndex) && entry.selectedIndex >= 0) {
          base.quizAnswers[k] = {
            selectedIndex: entry.selectedIndex,
            isCorrect: Boolean(entry.isCorrect),
            attempts: Number.isInteger(entry.attempts) && entry.attempts > 0 ? entry.attempts : 1,
            answeredAt: typeof entry.answeredAt === "string" ? entry.answeredAt : new Date().toISOString()
          };
        }
      });
    }

    if (isPlainObject(raw.notes)) {
      Object.keys(raw.notes).forEach(function (k) {
        if (raw.notes[k] != null) {
          base.notes[k] = String(raw.notes[k]);
        }
      });
    }

    if (isPlainObject(raw.cloudSync)) {
      const recId = typeof raw.cloudSync.recordId === "string" ? raw.cloudSync.recordId.trim() : "";
      const pname = typeof raw.cloudSync.profileName === "string" && raw.cloudSync.profileName.trim()
        ? raw.cloudSync.profileName.trim().slice(0, 64)
        : "Learner";
      base.cloudSync = {
        recordId: /^[a-zA-Z0-9_-]{4,80}$/.test(recId) ? recId : "",
        profileName: pname,
        autoSync: Boolean(raw.cloudSync.autoSync),
        lastSyncedAt: typeof raw.cloudSync.lastSyncedAt === "string" ? raw.cloudSync.lastSyncedAt : null
      };
    }

    if (typeof raw.updatedAt === "string") {
      base.updatedAt = raw.updatedAt;
    }
    return base;
  }

  function safeParse(raw) {
    try {
      return sanitizeState(JSON.parse(raw));
    } catch (_err) {
      return defaultState();
    }
  }

  function makeUuid() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "idemp-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  class LocalStorageAdapter {
    load() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        return raw ? safeParse(raw) : defaultState();
      } catch (_err) {
        return defaultState();
      }
    }

    save(st) {
      try {
        st.updatedAt = new Date().toISOString();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
        return true;
      } catch (_err) {
        return false;
      }
    }

    clear() {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (_err) {
        // ignore privacy mode errors
      }
    }
  }

  const adapter = new LocalStorageAdapter();
  let state = adapter.load();
  const listeners = new Set();
  let autoSyncTimer = null;

  function cancelPendingAutoSync() {
    if (autoSyncTimer) {
      clearTimeout(autoSyncTimer);
      autoSyncTimer = null;
    }
  }

  function scheduleAutoSync() {
    if (!state.cloudSync || !state.cloudSync.autoSync || !state.cloudSync.recordId) return;
    if (window.location.protocol === "file:") return;
    cancelPendingAutoSync();
    autoSyncTimer = setTimeout(function () {
      autoSyncTimer = null;
      window.SLMState.syncToHereNow().catch(function () {
        // silent background retry; user sees lastSyncedAt in modal
      });
    }, 2500);
  }

  function notify(skipAutoSync) {
    adapter.save(state);
    listeners.forEach(function (fn) {
      try {
        fn(state);
      } catch (_e) {
        // isolate subscriber errors
      }
    });
    if (!skipAutoSync) scheduleAutoSync();
  }

  /* Guarantee valid UTF-8 JSON within here.now 16 KB record cap — NEVER slice raw JSON */
  function buildPortablePayload() {
    const clone = Object.assign({}, state, { notes: Object.assign({}, state.notes || {}) });
    delete clone.cloudSync;

    let serialized = JSON.stringify(clone);
    if (utf8ByteLength(serialized) <= MAX_CLOUD_JSON_BYTES) return serialized;

    const caps = [800, 450, 220, 100, 0];
    for (let i = 0; i < caps.length; i++) {
      const limit = caps[i];
      const nextNotes = {};
      Object.keys(clone.notes).forEach(function (k) {
        if (limit > 0) {
          const v = String(clone.notes[k] || "");
          nextNotes[k] = v.length > limit ? v.slice(0, limit) + "…" : v;
        }
      });
      clone.notes = nextNotes;
      serialized = JSON.stringify(clone);
      if (utf8ByteLength(serialized) <= MAX_CLOUD_JSON_BYTES) return serialized;
    }

    throw new Error("Progress payload exceeds the Cloud Sync size limit (14 KB). Please download a JSON Backup instead.");
  }

  function formatSiteDataError(status, body) {
    const code = (body && body.code) || "unknown_error";
    if (status === 403 && code === "account_required") {
      return "Site is still anonymous (403 account_required). Claim it on a free here.now account to enable Site Data Cloud Sync.";
    }
    if (status === 404 && code === "collection_disabled") {
      return "Site Data collection is disabled on this host (404 collection_disabled). This feature works on the claimed here.now site.";
    }
    if (status === 404 && code === "record_not_found") {
      return "No record found for this Sync Code (404 record_not_found). Please check the code.";
    }
    if (status === 429) {
      return "Hourly write rate limit reached (429 rate_limit_exceeded). Please try again later.";
    }
    if (status === 503) {
      const wait = (body && body.retry_after) || 5;
      return "here.now Site Data is temporarily busy (503). Please retry in " + wait + " seconds.";
    }
    if (status === 404 || status === 405 || status === 501) {
      return "here.now Site Data is unavailable in local static preview (HTTP " + status + "); it works on the live here.now URL. Your localStorage progress is safe.";
    }
    return "here.now Site Data error (HTTP " + status + " / " + code + "): " + ((body && body.message) || "Request failed.");
  }

  async function safeFetch(url, opts) {
    if (window.location.protocol === "file:") {
      throw new Error("here.now Cloud Sync does not run on file:// URLs; use the live here.now URL or download a JSON Backup.");
    }
    try {
      return await fetch(url, opts);
    } catch (_err) {
      throw new Error("Could not reach the server (offline or network error). Your localStorage progress is safe.");
    }
  }

  window.SLMState = {
    get: function () {
      return state;
    },

    subscribe: function (fn) {
      listeners.add(fn);
      return function () {
        listeners.delete(fn);
      };
    },

    setTheme: function (theme) {
      state.theme = theme === "dark" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", state.theme);
      notify();
    },

    setRoute: function (route) {
      state.activeRoute = route;
      const validModSet = new Set(getAllModuleIds());
      if (route && validModSet.has(route)) {
        state.lastVisitedChapter = route;
      }
      notify(true);
    },

    setChapterTab: function (chapterId, tab) {
      state.activeChapterTabs[chapterId] = tab;
      notify(true);
    },

    getChapterTab: function (chapterId) {
      return state.activeChapterTabs[chapterId] || "learn";
    },

    toggleChapterComplete: function (chapterId, forceValue) {
      const next = typeof forceValue === "boolean" ? forceValue : !state.completedChapters[chapterId];
      if (next) {
        state.completedChapters[chapterId] = true;
      } else {
        delete state.completedChapters[chapterId];
      }
      notify();
      return next;
    },

    isChapterComplete: function (chapterId) {
      return Boolean(state.completedChapters[chapterId]);
    },

    toggleBookmark: function (chapterId) {
      if (state.bookmarks[chapterId]) {
        delete state.bookmarks[chapterId];
      } else {
        state.bookmarks[chapterId] = true;
      }
      notify();
      return Boolean(state.bookmarks[chapterId]);
    },

    recordQuizAnswer: function (chapterId, exerciseId, selectedIndex, isCorrect) {
      const key = chapterId + ":" + exerciseId;
      const prev = state.quizAnswers[key];
      state.quizAnswers[key] = {
        selectedIndex: selectedIndex,
        isCorrect: isCorrect,
        attempts: prev ? prev.attempts + 1 : 1,
        answeredAt: new Date().toISOString()
      };
      notify();
    },

    getQuizAnswer: function (chapterId, exerciseId) {
      return state.quizAnswers[chapterId + ":" + exerciseId] || null;
    },

    resetChapterQuizzes: function (chapterId) {
      const prefix = chapterId + ":";
      Object.keys(state.quizAnswers).forEach(function (k) {
        if (k.startsWith(prefix)) delete state.quizAnswers[k];
      });
      notify();
    },

    toggleLabItem: function (chapterId, itemId) {
      const key = chapterId + ":" + itemId;
      if (state.labChecklists[key]) {
        delete state.labChecklists[key];
      } else {
        state.labChecklists[key] = true;
      }
      notify();
      return Boolean(state.labChecklists[key]);
    },

    isLabItemChecked: function (chapterId, itemId) {
      return Boolean(state.labChecklists[chapterId + ":" + itemId]);
    },

    setNote: function (chapterId, text) {
      state.notes[chapterId] = String(text == null ? "" : text);
      notify();
    },

    getNote: function (chapterId) {
      return typeof state.notes[chapterId] === "string" ? state.notes[chapterId] : "";
    },

    getProgressStats: function () {
      const meta = window.SLM_COURSE_META || {};
      const coreOrder = meta.chapterOrder || [];
      const appOrder = meta.appendixOrder || [];
      const allOrder = coreOrder.concat(appOrder);
      const chapters = window.SLM_CHAPTERS || {};

      let completedCore = 0;
      let completedAppendices = 0;
      let totalExercises = 0;
      let correctExercises = 0;
      let totalLabItems = 0;
      let checkedLabItems = 0;

      coreOrder.forEach(function (chId) {
        if (state.completedChapters[chId]) completedCore++;
      });
      appOrder.forEach(function (appId) {
        if (state.completedChapters[appId]) completedAppendices++;
      });

      allOrder.forEach(function (modId) {
        const ch = chapters[modId];
        if (!ch) return;
        (ch.exercises || []).forEach(function (ex) {
          totalExercises++;
          const ans = state.quizAnswers[modId + ":" + ex.id];
          if (ans && ans.isCorrect) correctExercises++;
        });
        if (ch.colabLab && Array.isArray(ch.colabLab.checklist)) {
          ch.colabLab.checklist.forEach(function (item) {
            totalLabItems++;
            if (state.labChecklists[modId + ":" + item.id]) checkedLabItems++;
          });
        }
      });

      const pct = coreOrder.length ? Math.round((completedCore / coreOrder.length) * 100) : 0;
      return {
        totalChapters: coreOrder.length,
        completedChapters: completedCore,
        totalAppendices: appOrder.length,
        completedAppendices: completedAppendices,
        percent: pct,
        totalExercises: totalExercises,
        correctExercises: correctExercises,
        totalLabItems: totalLabItems,
        checkedLabItems: checkedLabItems
      };
    },

    getChapterStats: function (chapterId) {
      const ch = (window.SLM_CHAPTERS || {})[chapterId];
      if (!ch) return { totalEx: 0, correctEx: 0, totalLab: 0, doneLab: 0 };
      let correctEx = 0;
      const exs = ch.exercises || [];
      exs.forEach(function (ex) {
        const ans = state.quizAnswers[chapterId + ":" + ex.id];
        if (ans && ans.isCorrect) correctEx++;
      });
      let doneLab = 0;
      const labs = (ch.colabLab && ch.colabLab.checklist) || [];
      labs.forEach(function (item) {
        if (state.labChecklists[chapterId + ":" + item.id]) doneLab++;
      });
      return { totalEx: exs.length, correctEx: correctEx, totalLab: labs.length, doneLab: doneLab };
    },

    exportJSON: function () {
      return JSON.stringify(state, null, 2);
    },

    importJSON: function (jsonString) {
      cancelPendingAutoSync();
      const parsed = JSON.parse(jsonString);
      if (!isPlainObject(parsed) || typeof parsed.schemaVersion !== "number") {
        throw new Error("Invalid JSON Backup file format.");
      }
      state = sanitizeState(parsed);
      document.documentElement.setAttribute("data-theme", state.theme);
      notify(true);
      return state;
    },

    resetAll: function () {
      cancelPendingAutoSync();
      adapter.clear();
      state = defaultState();
      document.documentElement.setAttribute("data-theme", state.theme);
      notify(true);
    },

    /* ==================== HERE.NOW SITE DATA CLOUD SYNC ==================== */
    setCloudSettings: function (profileName, autoSync) {
      state.cloudSync.profileName = (profileName || "Learner").trim().slice(0, 64) || "Learner";
      state.cloudSync.autoSync = Boolean(autoSync);
      notify(true);
    },

    syncToHereNow: async function (profileNameOverride) {
      if (profileNameOverride && profileNameOverride.trim()) {
        state.cloudSync.profileName = profileNameOverride.trim().slice(0, 64);
      }
      const stats = this.getProgressStats();
      const recordBody = {
        profile_name: state.cloudSync.profileName || "Learner",
        state_json: buildPortablePayload(),
        percent: stats.percent,
        updated_at_client: new Date().toISOString()
      };

      const existingId = state.cloudSync.recordId;
      let res;
      let body = null;

      if (existingId) {
        res = await safeFetch(HERENOW_COLLECTION_URL + "/" + encodeURIComponent(existingId), {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(recordBody)
        });
        body = await res.json().catch(function () { return null; });
        if (res.status === 404 && body && body.code === "record_not_found") {
          state.cloudSync.recordId = "";
        } else if (!res.ok) {
          throw new Error(formatSiteDataError(res.status, body));
        } else {
          state.cloudSync.lastSyncedAt = new Date().toISOString();
          notify(true);
          return { recordId: existingId, action: "updated" };
        }
      }

      res = await safeFetch(HERENOW_COLLECTION_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": makeUuid()
        },
        body: JSON.stringify(recordBody)
      });
      body = await res.json().catch(function () { return null; });
      if (!res.ok) {
        throw new Error(formatSiteDataError(res.status, body));
      }
      const newId = body && body.record && body.record.id;
      if (!newId) throw new Error("Server did not return a valid Sync Code.");
      state.cloudSync.recordId = newId;
      state.cloudSync.lastSyncedAt = new Date().toISOString();
      notify(true);
      return { recordId: newId, action: "created" };
    },

    loadFromHereNow: async function (recordId) {
      cancelPendingAutoSync();
      const cleanId = String(recordId || "").trim();
      if (!/^[a-zA-Z0-9_-]{4,80}$/.test(cleanId)) {
        throw new Error("Please enter a valid Sync Code (e.g. rec_...).");
      }
      const res = await safeFetch(HERENOW_COLLECTION_URL + "/" + encodeURIComponent(cleanId), {
        method: "GET",
        headers: { Accept: "application/json" }
      });
      const body = await res.json().catch(function () { return null; });
      if (!res.ok) {
        throw new Error(formatSiteDataError(res.status, body));
      }
      const rec = body && body.record;
      const payloadStr = rec && rec.data && rec.data.state_json;
      if (!payloadStr) throw new Error("No progress data found in this cloud record.");
      let parsed;
      try {
        parsed = JSON.parse(payloadStr);
      } catch (_e) {
        throw new Error("Cloud progress payload is corrupted or unreadable.");
      }
      const next = sanitizeState(parsed);
      next.cloudSync = {
        recordId: cleanId,
        profileName: (rec.data && rec.data.profile_name) || state.cloudSync.profileName || "Learner",
        autoSync: state.cloudSync.autoSync,
        lastSyncedAt: new Date().toISOString()
      };
      state = next;
      document.documentElement.setAttribute("data-theme", state.theme);
      notify(true);
      return state;
    },

    storageBytes: function () {
      try {
        return (window.localStorage.getItem(STORAGE_KEY) || "").length;
      } catch (_e) {
        return 0;
      }
    }
  };

  document.documentElement.setAttribute("data-theme", state.theme);
})();
