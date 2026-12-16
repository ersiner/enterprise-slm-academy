/* Client-Side State & Dual Persistence Engine
 * Layer 1: Instant browser localStorage (works offline, file://, and on here.now).
 * Layer 2: Native here.now Site Data cloud persistence (./.herenow/data/learner_progress)
 *          for cross-device progress sync using a personal Sync Record ID (rec_...).
 */
(function () {
  "use strict";

  const STORAGE_KEY = "enterprise_slm_academy_state_v1";
  const HERENOW_COLLECTION_URL = "./.herenow/data/learner_progress";
  const MAX_CLOUD_JSON_CHARS = 13800;

  function defaultState() {
    return {
      schemaVersion: 1,
      theme: "light", // "light" | "dark"
      activeRoute: "home", // "home" | "ch00".."ch08" | "datasets" | "glossary"
      activeChapterTabs: {}, // { ch01: "learn" | "lab" | "practice" }
      completedChapters: {}, // { ch00: true }
      quizAnswers: {}, // { "ch01:ex-1": { selectedIndex: 2, isCorrect: true, attempts: 1 } }
      labChecklists: {}, // { "ch01:lab-1": true }
      notes: {}, // { ch01: "Benim notlarım..." }
      bookmarks: {}, // { ch01: true }
      lastVisitedChapter: "ch00",
      cloudSync: {
        recordId: "",
        profileName: "Öğrenci",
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

    const validRoutes = new Set(
      ["home", "datasets", "glossary"].concat(
        (window.SLM_COURSE_META && window.SLM_COURSE_META.chapterOrder) ||
          ["ch00", "ch01", "ch02", "ch03", "ch04", "ch05", "ch06", "ch07", "ch08"]
      )
    );
    base.activeRoute = validRoutes.has(raw.activeRoute) ? raw.activeRoute : "home";
    base.lastVisitedChapter =
      typeof raw.lastVisitedChapter === "string" && raw.lastVisitedChapter.startsWith("ch") && validRoutes.has(raw.lastVisitedChapter)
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
        if (isPlainObject(entry) && typeof entry.selectedIndex === "number") {
          base.quizAnswers[k] = {
            selectedIndex: entry.selectedIndex,
            isCorrect: Boolean(entry.isCorrect),
            attempts: typeof entry.attempts === "number" ? entry.attempts : 1,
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
        : "Öğrenci";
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

  function scheduleAutoSync() {
    if (!state.cloudSync || !state.cloudSync.autoSync || !state.cloudSync.recordId) return;
    if (window.location.protocol === "file:") return;
    clearTimeout(autoSyncTimer);
    autoSyncTimer = setTimeout(function () {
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

  function buildPortablePayload() {
    const clone = Object.assign({}, state);
    delete clone.cloudSync;
    const raw = JSON.stringify(clone);
    if (raw.length <= MAX_CLOUD_JSON_CHARS) return raw;
    // Trim very long notes gracefully if near here.now 16 KB record cap
    const trimmedNotes = {};
    Object.keys(clone.notes || {}).forEach(function (k) {
      trimmedNotes[k] = String(clone.notes[k]).slice(0, 900);
    });
    clone.notes = trimmedNotes;
    return JSON.stringify(clone).slice(0, MAX_CLOUD_JSON_CHARS);
  }

  function formatSiteDataError(status, body) {
    const code = (body && body.code) || "unknown_error";
    if (status === 403 && code === "account_required") {
      return "Site henüz anonim modda (403 account_required). Siteyi ücretsiz here.now hesabınıza eklediğinizde (Claim URL ile 1 tık) Site Data bulut kaydı otomatik aktif olur.";
    }
    if (status === 404 && code === "collection_disabled") {
      return "Site Data koleksiyonu bu sunucuda aktif değil (404 collection_disabled). Bu özellik here.now üzerinde barındırılan sahiplenilmiş sitede çalışır.";
    }
    if (status === 404 && code === "record_not_found") {
      return "Bu Senkronizasyon Kodu ile kayıt bulunamadı (404 record_not_found). Kodu kontrol edin.";
    }
    if (status === 429) {
      return "Saatlik yazma sınırına ulaşıldı (429 rate_limit_exceeded). Bir süre sonra tekrar deneyin.";
    }
    if (status === 503) {
      const wait = (body && body.retry_after) || 5;
      return "here.now Site Data geçici olarak meşgul (503). " + wait + " saniye sonra tekrar deneyin.";
    }
    if (status === 404 || status === 405 || status === 501) {
      return "here.now Site Data yerel statik önizlemede devre dışıdır (HTTP " + status + "); canlı here.now adresinde çalışır. Yerel localStorage kaydınız güvende.";
    }
    return "here.now Site Data hatası (HTTP " + status + " / " + code + "): " + ((body && body.message) || "İstek başarısız.");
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
      if (route && route.startsWith("ch")) {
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
      const order = (window.SLM_COURSE_META && window.SLM_COURSE_META.chapterOrder) || [];
      const chapters = window.SLM_CHAPTERS || {};
      let completedCount = 0;
      let totalExercises = 0;
      let correctExercises = 0;
      let totalLabItems = 0;
      let checkedLabItems = 0;

      order.forEach(function (chId) {
        if (state.completedChapters[chId]) completedCount++;
        const ch = chapters[chId];
        if (!ch) return;
        (ch.exercises || []).forEach(function (ex) {
          totalExercises++;
          const ans = state.quizAnswers[chId + ":" + ex.id];
          if (ans && ans.isCorrect) correctExercises++;
        });
        if (ch.colabLab && Array.isArray(ch.colabLab.checklist)) {
          ch.colabLab.checklist.forEach(function (item) {
            totalLabItems++;
            if (state.labChecklists[chId + ":" + item.id]) checkedLabItems++;
          });
        }
      });

      const pct = order.length ? Math.round((completedCount / order.length) * 100) : 0;
      return {
        totalChapters: order.length,
        completedChapters: completedCount,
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
      const parsed = JSON.parse(jsonString);
      if (!isPlainObject(parsed) || typeof parsed.schemaVersion !== "number") {
        throw new Error("Geçersiz yedek dosyası formatı.");
      }
      state = sanitizeState(parsed);
      document.documentElement.setAttribute("data-theme", state.theme);
      notify(true);
      return state;
    },

    resetAll: function () {
      adapter.clear();
      state = defaultState();
      document.documentElement.setAttribute("data-theme", state.theme);
      notify(true);
    },

    /* ==================== HERE.NOW SITE DATA CLOUD SYNC ==================== */
    setCloudSettings: function (profileName, autoSync) {
      state.cloudSync.profileName = (profileName || "Öğrenci").trim().slice(0, 64) || "Öğrenci";
      state.cloudSync.autoSync = Boolean(autoSync);
      notify(true);
    },

    syncToHereNow: async function (profileNameOverride) {
      if (profileNameOverride && profileNameOverride.trim()) {
        state.cloudSync.profileName = profileNameOverride.trim().slice(0, 64);
      }
      const stats = this.getProgressStats();
      const recordBody = {
        profile_name: state.cloudSync.profileName || "Öğrenci",
        state_json: buildPortablePayload(),
        percent: stats.percent,
        updated_at_client: new Date().toISOString()
      };

      const existingId = state.cloudSync.recordId;
      let res;
      let body = null;

      if (existingId) {
        res = await fetch(HERENOW_COLLECTION_URL + "/" + encodeURIComponent(existingId), {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(recordBody)
        });
        body = await res.json().catch(function () { return null; });
        if (res.status === 404 && body && body.code === "record_not_found") {
          // Record was deleted remotely; create fresh record
          state.cloudSync.recordId = "";
        } else if (!res.ok) {
          throw new Error(formatSiteDataError(res.status, body));
        } else {
          state.cloudSync.lastSyncedAt = new Date().toISOString();
          notify(true);
          return { recordId: existingId, action: "updated" };
        }
      }

      res = await fetch(HERENOW_COLLECTION_URL, {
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
      if (!newId) throw new Error("Sunucudan geçerli kayıt ID alınamadı.");
      state.cloudSync.recordId = newId;
      state.cloudSync.lastSyncedAt = new Date().toISOString();
      notify(true);
      return { recordId: newId, action: "created" };
    },

    loadFromHereNow: async function (recordId) {
      const cleanId = String(recordId || "").trim();
      if (!/^[a-zA-Z0-9_-]{4,80}$/.test(cleanId)) {
        throw new Error("Geçerli bir Senkronizasyon Kodu girin (örn. rec_...).");
      }
      const res = await fetch(HERENOW_COLLECTION_URL + "/" + encodeURIComponent(cleanId), {
        method: "GET",
        headers: { Accept: "application/json" }
      });
      const body = await res.json().catch(function () { return null; });
      if (!res.ok) {
        throw new Error(formatSiteDataError(res.status, body));
      }
      const rec = body && body.record;
      const payloadStr = rec && rec.data && rec.data.state_json;
      if (!payloadStr) throw new Error("Kayıtta ilerleme verisi bulunamadı.");
      const parsed = JSON.parse(payloadStr);
      const next = sanitizeState(parsed);
      next.cloudSync = {
        recordId: cleanId,
        profileName: (rec.data && rec.data.profile_name) || state.cloudSync.profileName || "Öğrenci",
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
