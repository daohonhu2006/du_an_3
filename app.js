/**
 * Logic Bio Link, Kho Tài Liệu Google Drive, Chỉnh Màu Tùy Chọn & Studio Chỉnh Sửa
 */
(() => {
  "use strict";

  const STORAGE_KEY = "du_an_3_bio_preview_v4";
  const LEGACY_STORAGE_KEY = "du_an_3_bio_preview_v3";
  const THEME_PRESETS = [
    { id: "rose-taphub", label: "Hồng Rose (TAPhub)", c1: "#e63b7a", c2: "#ff6b9d", bg: "#f4f7f6" },
    { id: "midnight", label: "Đêm Neon (TikTok)", c1: "#00f2ea", c2: "#ff0050", bg: "#0b0d14" },
    { id: "clean-light", label: "Trắng Tối Giản", c1: "#2563eb", c2: "#0ea5e9", bg: "#f1f5f9" },
    { id: "matcha-mint", label: "Xanh Matcha Học Tập", c1: "#10b981", c2: "#0d9488", bg: "#eef6f1" },
    { id: "sunset-pastel", label: "Hoàng Hôn Pastel", c1: "#ff8fab", c2: "#ffb703", bg: "#25162b" },
    { id: "ocean-glass", label: "Xanh Biển Glass", c1: "#38bdf8", c2: "#2dd4bf", bg: "#071928" },
    { id: "luxury-gold", label: "Đen Vàng Sang Trọng", c1: "#f5c451", c2: "#d97706", bg: "#0c0b09" },
  ];

  const ACCENT_SWATCHES = [
    { name: "Neon TikTok", c1: "#00f2ea", c2: "#ff0050" },
    { name: "Hồng Aurora", c1: "#e63b7a", c2: "#ff758f" },
    { name: "Xanh Ocean", c1: "#2563eb", c2: "#06b6d4" },
    { name: "Xanh Drive", c1: "#22c55e", c2: "#3b82f6" },
    { name: "Tím Mơ", c1: "#a855f7", c2: "#ec4899" },
    { name: "Cam Nắng", c1: "#f97316", c2: "#eab308" },
    { name: "Xanh Ngọc", c1: "#06b6d4", c2: "#10b981" },
    { name: "Vàng Luxury", c1: "#f59e0b", c2: "#d97706" },
  ];

  const PALETTE_50_COLORS = [
    "#ff0050", "#e63b7a", "#f43f5e", "#fb7185", "#fda4af", "#ec4899", "#db2777", "#f472b6", "#be123c", "#ef4444",
    "#f97316", "#fb923c", "#fdba74", "#f59e0b", "#fbbf24", "#eab308", "#fde047", "#d97706", "#b45309", "#92400e",
    "#10b981", "#34d399", "#6ee7b7", "#22c55e", "#4ade80", "#84cc16", "#14b8a6", "#2dd4bf", "#0d9488", "#047857",
    "#00f2ea", "#06b6d4", "#38bdf8", "#0ea5e9", "#2563eb", "#3b82f6", "#6366f1", "#8b5cf6", "#a855f7", "#7c3aed",
    "#ffffff", "#f8fafc", "#f1f5f9", "#fdf2f8", "#eff6ff", "#ecfdf5", "#fefce8", "#334155", "#1e293b", "#0b0d14",
  ];

  const PLATFORM_LABELS = {
    tiktok: "TikTok",
    facebook: "Facebook",
    zalo: "Zalo",
    instagram: "Instagram",
    youtube: "YouTube",
    threads: "Threads",
    github: "GitHub",
    drive: "Google Drive",
    shop: "Cửa hàng / Sản phẩm",
    website: "Website / Link khác",
  };

  const DOC_TYPES = {
    folder: { label: "DRIVE", name: "Thư mục", cls: "doc-folder" },
    pdf: { label: "PDF", name: "PDF", cls: "doc-pdf" },
    docs: { label: "DOCS", name: "Tài liệu", cls: "doc-docs" },
    sheets: { label: "SHEET", name: "Bảng tính", cls: "doc-sheets" },
    slides: { label: "SLIDE", name: "Slide", cls: "doc-slides" },
    video: { label: "VIDEO", name: "Video", cls: "doc-video" },
    link: { label: "LINK", name: "Liên kết", cls: "doc-link" },
  };

  const IDB_NAME = "du_an_3_bio_db";
  const IDB_STORE = "media";
  const IDB_AUDIO_KEY = "bg_music";
  const IDB_BG_KEY = "bg_image";
  const IDB_CONFIG_KEY = "config_snapshot";
  const IDB_SRC_PREFIX = "__idb__:";
  const IDB_BG_MARKER = "__idb_bg__";
  const MAX_EMBED_AUDIO_BYTES = Math.round(5.5 * 1024 * 1024);
  const MAX_VERCEL_AUDIO_BYTES = Math.round(2.95 * 1024 * 1024);
  const MAX_AUTO_OPTIMIZE_AUDIO_BYTES = 12 * 1024 * 1024;
  const MAX_LOCAL_AUDIO_BYTES = 50 * 1024 * 1024;
  const vercelOptimizedAudioCache = new Map();
  const REMOTE_VERCEL_SYNC_URL = "https://duan3-nine.vercel.app/api/sync";
  const OWNER_SESSION_KEY = "du_an_3_owner_session_v1";
  const OWNER_PIN_SESSION_KEY = "du_an_3_owner_pin_v1";
  const OWNER_LOCAL_HASH_KEY = "du_an_3_owner_local_hash_v1";
  const OWNER_LOCAL_PIN_KEY = "du_an_3_owner_local_pin_v1";
  const GH_TOKEN_KEY = "du_an_3_gh_token_v1";
  const GH_LAST_SHA_KEY = "du_an_3_gh_last_sha_v1";

  const DEFAULT_CONFIG = cloneData(window.PROFILE_CONFIG || {});
  let activeConfig = loadInitialConfig();
  let draftLinks = [];
  let draftDriveItems = [];
  let activeDocTypeFilter = "all";
  let driveSearchQuery = "";
  let editingLinkIndex = -1;
  let editingDriveIndex = -1;
  let editingShowcaseIndex = -1;
  let pendingDeleteAction = null;
  let localTempAudioUrl = null;
  let localTempAudioName = "";
  let lastPickedMediaFile = null;
  let previewMp3BlobUrl = null;
  let currentAudioKey = "";
  let autoplayHookAttached = false;
  let autoplayUserPaused = false;
  let toastTimer = null;
  let idbAudioName = "";
  let idbAudioBlob = null;
  let idbAudioDataUrl = "";
  let idbConfirmedSaved = false;
  let idbPendingWritePromise = Promise.resolve(false);
  let idbPendingRestore = false;
  let sessionOwnerUnlocked = false;
  let sessionOwnerPin = "";
  let vercelServerSyncReady = false;
  let vercelProbeDone = false;
  let pendingGitHubPushAfterAuth = false;
  let ghPushTimer = null;
  let ghPushBusy = false;
  let ghPushQueued = false;
  let ghPushQueuedToast = false;
  let syncLabelResetTimer = null;
  let lastPullCheckAt = 0;
  let musicDialogAddMode = false;
  let activeColorTarget = "accent1";
  let activeBioTab = "all";
  let activeShowcaseFilter = "all";
  const AFFILIATE_PLATFORMS = [
    { id: "tiktok", label: "TikTok Shop" },
    { id: "shopee", label: "Shopee" },
    { id: "lazada", label: "Lazada" },
    { id: "tiki", label: "Tiki" },
    { id: "other", label: "Khác" },
  ];
  const idbTrackBlobs = {};

  const $ = (id) => document.getElementById(id);

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function isLocalOwnerEnvironment() {
    const loc = window.location || {};
    const proto = loc.protocol || "";
    const host = loc.hostname || "";
    return proto === "file:" || host === "localhost" || host === "127.0.0.1" || host === "[::1]";
  }

  function encodeUtf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(String(str || ""));
    }
    const utf8 = unescape(encodeURIComponent(String(str || "")));
    const arr = new Uint8Array(utf8.length);
    for (let i = 0; i < utf8.length; i += 1) arr[i] = utf8.charCodeAt(i);
    return arr;
  }

  function sha256Hex(str) {
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const bytes = encodeUtf8Bytes(str);
    const bitLenHi = Math.floor((bytes.length * 8) / 0x100000000);
    const bitLenLo = (bytes.length * 8) >>> 0;
    const padLen = ((bytes.length + 9 + 63) >> 6) << 6;
    const msg = new Uint8Array(padLen);
    msg.set(bytes);
    msg[bytes.length] = 0x80;
    const dv = new DataView(msg.buffer);
    dv.setUint32(padLen - 8, bitLenHi);
    dv.setUint32(padLen - 4, bitLenLo);
    const w = new Uint32Array(64);
    const rotr = (n, x) => (x >>> n) | (x << (32 - n));

    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i += 1) w[i] = dv.getUint32(off + i * 4);
      for (let i = 16; i < 64; i += 1) {
        const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
        const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i += 1) {
        const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
        const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
      H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
      H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return H.map((x) => x.toString(16).padStart(8, "0")).join("");
  }

  function loadInitialConfig() {
    const base = cloneData(DEFAULT_CONFIG);
    const localOwner = isLocalOwnerEnvironment();
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object" && parsed.profile) {
          return {
            ...base,
            ...parsed,
            githubSync: cloneData(base.githubSync || { owner: "", repo: "", branch: "main", filePath: "profile-config.js" }),
            ownerPinHash: localOwner
              ? (parsed.ownerPinHash !== undefined ? parsed.ownerPinHash : (base.ownerPinHash || ""))
              : (base.ownerPinHash || ""),
            showEditButton: localOwner
              ? (parsed.showEditButton !== undefined ? parsed.showEditButton : Boolean(base.showEditButton))
              : Boolean(base.showEditButton),
            customStyle: { ...(base.customStyle || {}), ...(parsed.customStyle || {}) },
            driveLibrary: { ...(base.driveLibrary || {}), ...(parsed.driveLibrary || {}) },
            showcase: { ...(base.showcase || {}), ...(parsed.showcase || {}) },
            music: { ...(base.music || {}), ...(parsed.music || {}) },
          };
        }
      }
      // Giữ lại thông tin người dùng từ v3 nhưng nâng cấp sang layout TAPhub mới
      const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy) {
        const old = JSON.parse(legacy);
        if (old && typeof old === "object" && old.profile) {
          const migrated = {
            ...base,
            theme: "rose-taphub",
            customStyle: {
              ...base.customStyle,
              bgImage: (old.customStyle && old.customStyle.bgImage) || "",
              bgOverlay: (old.customStyle && old.customStyle.bgOverlay) ?? 55,
              bgBlur: (old.customStyle && old.customStyle.bgBlur) ?? 2,
            },
            profile: { ...(base.profile || {}), ...(old.profile || {}) },
            quickContacts: { ...(base.quickContacts || {}), ...(old.quickContacts || {}) },
            links: Array.isArray(old.links) ? old.links : base.links,
            music: { ...(base.music || {}), ...(old.music || {}) },
            driveLibrary: {
              ...(base.driveLibrary || {}),
              ...(old.driveLibrary || {}),
            },
            showcase: cloneData(base.showcase || { enabled: true, title: "Sản phẩm & Gợi ý nổi bật", items: [] }),
            about: { ...(base.about || {}), enabled: false },
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
          return migrated;
        }
      }
    } catch (_err) {
      // Bỏ qua lỗi đọc localStorage
    }
    return base;
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(reader.error || new Error("Không đọc được file âm thanh."));
      reader.readAsDataURL(blob);
    });
  }

  function dataUrlToBlob(dataUrl) {
    try {
      const commaIdx = String(dataUrl || "").indexOf(",");
      if (commaIdx < 0) return null;
      const header = dataUrl.slice(0, commaIdx);
      const mimeMatch = header.match(/data:([^;]+)/i);
      const mimeType = (mimeMatch && mimeMatch[1]) || "audio/mpeg";
      const binary = atob(dataUrl.slice(commaIdx + 1));
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i += 1) bytes[i] = binary.charCodeAt(i);
      return new Blob([bytes], { type: mimeType });
    } catch (_err) {
      return null;
    }
  }

  function openMediaDb() {
    return new Promise((resolve) => {
      if (typeof indexedDB === "undefined") {
        resolve(null);
        return;
      }
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE, { keyPath: "key" });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_err) {
        resolve(null);
      }
    });
  }

  function saveAudioBlobToIdb(blob, name, dataUrlOpt = "") {
    if (!blob) return Promise.resolve(false);
    idbAudioBlob = blob;
    idbAudioName = name || "nhac_nen.mp3";
    idbAudioDataUrl = dataUrlOpt || "";
    idbConfirmedSaved = false;

    const job = openMediaDb().then((db) => {
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, "readwrite");
          tx.objectStore(IDB_STORE).put({
            key: IDB_AUDIO_KEY,
            name: idbAudioName,
            blob,
            mimeType: blob.type || "audio/mpeg",
            updatedAt: Date.now(),
          });
          tx.oncomplete = () => {
            idbConfirmedSaved = true;
            resolve(true);
          };
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch (_err) {
          resolve(false);
        }
      });
    });

    idbPendingWritePromise = job;
    return job;
  }

  function loadAudioRecordFromIdb() {
    return openMediaDb().then((db) => {
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, "readonly");
          const req = tx.objectStore(IDB_STORE).get(IDB_AUDIO_KEY);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        } catch (_err) {
          resolve(null);
        }
      });
    });
  }

  function clearAudioBlobFromIdb() {
    idbAudioName = "";
    idbAudioBlob = null;
    idbAudioDataUrl = "";
    idbConfirmedSaved = false;
    const job = openMediaDb().then((db) => {
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, "readwrite");
          tx.objectStore(IDB_STORE).delete(IDB_AUDIO_KEY);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_err) {
          resolve(false);
        }
      });
    });
    idbPendingWritePromise = Promise.resolve(false);
    return job;
  }

  function saveRecordToIdb(key, payload) {
    return openMediaDb().then((db) => {
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, "readwrite");
          tx.objectStore(IDB_STORE).put({ key, payload, updatedAt: Date.now() });
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch (_err) {
          resolve(false);
        }
      });
    });
  }

  function loadRecordFromIdb(key) {
    return openMediaDb().then((db) => {
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, "readonly");
          const req = tx.objectStore(IDB_STORE).get(key);
          req.onsuccess = () => resolve(req.result ? req.result.payload : null);
          req.onerror = () => resolve(null);
        } catch (_err) {
          resolve(null);
        }
      });
    });
  }

  function utf8ToBase64(str) {
    const bytes = encodeUtf8Bytes(str);
    let bin = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    const clean = String(b64 || "").replace(/\s+/g, "");
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    if (typeof TextDecoder !== "undefined") {
      return new TextDecoder("utf-8").decode(bytes);
    }
    let pct = "";
    for (let i = 0; i < bytes.length; i += 1) {
      pct += "%" + bytes[i].toString(16).padStart(2, "0");
    }
    return decodeURIComponent(pct);
  }

  function parseProfileConfigJsText(rawJs) {
    const txt = String(rawJs || "");
    const start = txt.indexOf("{");
    const end = txt.lastIndexOf("}");
    if (start < 0 || end <= start) return null;
    try {
      const parsed = JSON.parse(txt.slice(start, end + 1));
      return parsed && typeof parsed === "object" && parsed.profile ? parsed : null;
    } catch (_err) {
      return null;
    }
  }

  function getGitHubSyncMeta() {
    const gs = (DEFAULT_CONFIG && DEFAULT_CONFIG.githubSync) || {};
    const owner = String(gs.owner || "").trim();
    const repo = String(gs.repo || "").trim();
    const branch = String(gs.branch || "main").trim() || "main";
    const filePath = String(gs.filePath || "profile-config.js").trim() || "profile-config.js";
    if (!owner || !repo) return null;
    return { owner, repo, branch, filePath };
  }

  function getGitHubToken() {
    if (!canEditMode()) return "";
    try {
      return String(localStorage.getItem(GH_TOKEN_KEY) || "").trim();
    } catch (_err) {
      return "";
    }
  }

  function isVercelBackendHost() {
    const loc = window.location || {};
    const host = String(loc.hostname || "");
    return !isLocalOwnerEnvironment() && !/\.github\.io$/i.test(host);
  }

  function getVercelSyncApiUrl() {
    return isVercelBackendHost() ? "./api/sync" : REMOTE_VERCEL_SYNC_URL;
  }

  function hasActiveGitHubSync() {
    return Boolean(getGitHubToken() || vercelServerSyncReady);
  }

  async function probeVercelSyncStatus() {
    if (vercelProbeDone || isLocalOwnerEnvironment() || typeof fetch !== "function") {
      return vercelServerSyncReady;
    }
    vercelProbeDone = true;
    try {
      const resp = await fetch(`${getVercelSyncApiUrl()}?status=1`, { cache: "no-store" });
      if (resp && resp.ok) {
        const json = await resp.json();
        vercelServerSyncReady = Boolean(json && json.hasServerToken);
        refreshGitHubDialogStatus();
        if (canEditMode()) renderAll();
      }
    } catch (_err) {
      vercelServerSyncReady = false;
    }
    return vercelServerSyncReady;
  }

  function refreshGitHubDialogStatus() {
    const statusEl = $("gh-sync-status");
    if (!statusEl) return;
    const meta = getGitHubSyncMeta();
    const token = getGitHubToken();
    const repoLabel = meta ? `${meta.owner}/${meta.repo}` : "chưa cấu hình repo";
    if (vercelServerSyncReady) {
      statusEl.textContent = `✓ Đã kết nối tự động Vercel ↔ GitHub (${repoLabel})! Bạn không cần dán GitHub Token trên từng máy nữa.`;
    } else if (token) {
      statusEl.textContent = `✓ Đã kết nối GitHub (${repoLabel}). Mọi thay đổi trên máy này sẽ tự đẩy thẳng lên GitHub & Vercel để điện thoại, máy tính và khách xem đồng bộ với nhau!`;
    } else {
      statusEl.textContent = `Chưa nhập GitHub Token trên máy này (${repoLabel}). Dán Token vào đây (hoặc đặt biến GITHUB_TOKEN trên Vercel) để tự động đồng bộ điện thoại ↔ máy tính.`;
    }
    if ($("btn-gh-push-now")) $("btn-gh-push-now").disabled = !(token || vercelServerSyncReady);
    if ($("btn-gh-pull-now")) $("btn-gh-pull-now").disabled = !(token || vercelServerSyncReady);
    if ($("btn-gh-clear-token")) $("btn-gh-clear-token").disabled = !token;
  }

  function openGitHubSyncDialog() {
    if (!requireOwnerMode()) return;
    const token = getGitHubToken();
    $("gh-token-input").value = "";
    $("gh-token-input").placeholder = token
      ? "Đã lưu Token trên máy (dán mới nếu muốn đổi)"
      : "Dán mã github_pat_... hoặc ghp_...";
    refreshGitHubDialogStatus();
    $("github-sync-dialog").showModal();
  }

  function dataUrlToBlob(dataUrl) {
    const comma = String(dataUrl || "").indexOf(",");
    if (comma < 0) return null;
    const meta = dataUrl.slice(5, comma);
    const b64 = dataUrl.slice(comma + 1);
    const mime = meta.split(";")[0] || "audio/mpeg";
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }

  async function resolveEmbeddableAudioDataUrl(blob, dataUrlFallback, maxBytes) {
    let sourceBlob = blob || null;
    if (!sourceBlob && typeof dataUrlFallback === "string" && dataUrlFallback.startsWith("data:")) {
      sourceBlob = dataUrlToBlob(dataUrlFallback);
    }
    if (!sourceBlob) return "";
    if (sourceBlob.size <= maxBytes) {
      if (typeof dataUrlFallback === "string" && dataUrlFallback.startsWith("data:")) {
        return dataUrlFallback;
      }
      return await blobToDataUrl(sourceBlob);
    }
    if (sourceBlob.size <= MAX_AUTO_OPTIMIZE_AUDIO_BYTES) {
      const cacheKey = `${sourceBlob.size}:${maxBytes}:${sourceBlob.type || ""}`;
      if (vercelOptimizedAudioCache.has(cacheKey)) {
        return vercelOptimizedAudioCache.get(cacheKey);
      }
      try {
        if ($("toast")) showToast("⏳ Đang tối ưu dung lượng bài hát để đồng bộ lên web...");
        const ab = await sourceBlob.arrayBuffer();
        const optBlob = await convertArrayBufferToMp3Blob(ab, Math.max(512 * 1024, Math.min(Math.round(2.7 * 1024 * 1024), maxBytes - 180 * 1024)));
        if (optBlob && optBlob.size <= maxBytes) {
          const optDataUrl = await blobToDataUrl(optBlob);
          vercelOptimizedAudioCache.set(cacheKey, optDataUrl);
          return optDataUrl;
        }
      } catch (_err) {
        // Bỏ qua nếu trình duyệt không giải mã được, rơi về thông báo bên dưới
      }
    }
    return "";
  }

  async function buildPublishableConfig({ maxAudioBytes = MAX_EMBED_AUDIO_BYTES } = {}) {
    await idbPendingWritePromise;
    const cfg = cloneData(activeConfig);
    cfg.showEditButton = false;
    cfg.githubSync = cloneData((DEFAULT_CONFIG && DEFAULT_CONFIG.githubSync) || cfg.githubSync || {
      owner: "daohonhu2006",
      repo: "du_an_3",
      branch: "main",
      filePath: "profile-config.js",
    });

    const mu = cfg.music;
    if (mu && Array.isArray(mu.tracks) && mu.tracks.length > 0) {
      const keptTracks = [];
      for (const tr of mu.tracks) {
        if (!tr || typeof tr.src !== "string") continue;
        const cached = tr.id && idbTrackBlobs[tr.id] ? idbTrackBlobs[tr.id] : null;
        const isLocalMarker =
          tr.src.startsWith(IDB_SRC_PREFIX) ||
          (cached && tr.src === cached.name) ||
          (localTempAudioName && tr.src === localTempAudioName);
        if (isLocalMarker || tr.src.startsWith("data:")) {
          const blob = isLocalMarker ? ((cached && cached.blob) || idbAudioBlob) : null;
          try {
            const embeddedUrl = await resolveEmbeddableAudioDataUrl(blob, isLocalMarker ? "" : tr.src, maxAudioBytes);
            if (embeddedUrl) {
              keptTracks.push({ ...tr, src: embeddedUrl });
            } else if ($("toast")) {
              showToast("⚠ Bài hát quá lớn so với mức đồng bộ — hãy up lên Google Drive rồi dán link /file/d/... (hỗ trợ 50MB+). Các mục khác vẫn được lưu!");
            }
          } catch (_err) {
            // Bỏ qua bài lỗi đọc
          }
        } else {
          keptTracks.push(tr);
        }
      }
      mu.tracks = keptTracks;
      mu.activeTrackIndex = Math.max(0, Math.min(keptTracks.length - 1, Number(mu.activeTrackIndex) || 0));
      const cur = keptTracks[mu.activeTrackIndex] || null;
      if (cur) {
        mu.title = cur.title || mu.title;
        mu.artist = cur.artist ?? mu.artist;
        mu.src = cur.src;
      } else {
        mu.src = "";
        mu.enabled = false;
      }
    } else if (mu && typeof mu.src === "string" && mu.src) {
      const isLocalMarker =
        mu.src.startsWith(IDB_SRC_PREFIX) ||
        (localTempAudioName && mu.src === localTempAudioName);
      if (isLocalMarker || mu.src.startsWith("data:")) {
        try {
          const embeddedUrl = await resolveEmbeddableAudioDataUrl(
            isLocalMarker ? idbAudioBlob : null,
            isLocalMarker ? "" : mu.src,
            maxAudioBytes
          );
          if (embeddedUrl) {
            mu.src = embeddedUrl;
          } else {
            if ($("toast")) {
              showToast("⚠ Bài hát quá lớn so với mức đồng bộ — hãy up lên Google Drive rồi dán link /file/d/... (hỗ trợ 50MB+). Các mục khác vẫn được lưu!");
            }
            mu.src = "";
            mu.enabled = false;
          }
        } catch (_err) {
          mu.src = "";
          mu.enabled = false;
        }
      }
    }
    return cfg;
  }

  async function githubGetFileInfo(meta, token) {
    const url = `https://api.github.com/repos/${encodeURIComponent(meta.owner)}/${encodeURIComponent(meta.repo)}/contents/${meta.filePath}?ref=${encodeURIComponent(meta.branch)}&t=${Date.now()}`;
    const resp = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
      },
      cache: "no-store",
    });
    return resp;
  }

  function setSyncTopLabel(text, resetAfterMs = 0) {
    const el = $("btn-save-top-label");
    if (!el) return;
    if (syncLabelResetTimer) {
      clearTimeout(syncLabelResetTimer);
      syncLabelResetTimer = null;
    }
    el.textContent = text;
    if (resetAfterMs > 0) {
      syncLabelResetTimer = setTimeout(() => {
        syncLabelResetTimer = null;
        if ($("btn-save-top-label")) {
          $("btn-save-top-label").textContent = vercelServerSyncReady
            ? "☁️ Vercel+GH"
            : (getGitHubToken() ? "☁️ GitHub" : "☁️ Đồng bộ");
        }
      }, resetAfterMs);
    }
  }

  async function pushToGitHubRepo({ showToastOnSuccess = false } = {}) {
    const meta = getGitHubSyncMeta();
    const token = getGitHubToken();
    if (!meta || (!token && !vercelServerSyncReady) || !canEditMode() || typeof fetch !== "function") return false;

    if (!token && vercelServerSyncReady && !sessionOwnerPin) {
      pendingGitHubPushAfterAuth = true;
      if ($("owner-auth-dialog") && !$("owner-auth-dialog").open) {
        $("owner-pin-input").value = "";
        $("owner-auth-error").textContent = "Nhập Mật khẩu Chủ trang để đồng bộ qua Vercel → GitHub.";
        $("owner-auth-error").classList.remove("hidden");
        $("owner-auth-dialog").showModal();
      }
      return false;
    }

    if (ghPushBusy) {
      ghPushQueued = true;
      ghPushQueuedToast = ghPushQueuedToast || showToastOnSuccess;
      return true;
    }

    ghPushBusy = true;
    const startedAt = Date.now();
    let pushedOk = false;
    setSyncTopLabel("⏳ Đang lưu...");
    try {
      const usingVercelApi = !token && vercelServerSyncReady;
      const publishCfg = await buildPublishableConfig({
        maxAudioBytes: usingVercelApi ? MAX_VERCEL_AUDIO_BYTES : MAX_EMBED_AUDIO_BYTES,
      });
      const fileContent = serializeConfigFile(publishCfg);

      if (!token && vercelServerSyncReady) {
        const apiEndpoint = getVercelSyncApiUrl();
        const postBodyText = JSON.stringify({
          pin: sessionOwnerPin,
          content: fileContent,
          message: "Update bio config from Vercel editor",
        });
        if (encodeUtf8Bytes(postBodyText).length > 4.45 * 1024 * 1024) {
          showToast("⚠ Tổng dữ liệu vượt 4.5MB (giới hạn Vercel) — hãy dùng link Google Drive cho bài hát hoặc dán GitHub Token ở nút '☁️ Đồng bộ'!");
          return false;
        }
        const vResp = await fetch(apiEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: postBodyText,
        });
        let vJson = null;
        try {
          vJson = await vResp.json();
        } catch (_err) {
          vJson = null;
        }
        if (!vResp.ok) {
          if (vResp.status === 413) {
            showToast("⚠ Dữ liệu vượt 4.5MB (giới hạn Vercel) — hãy dùng link nhạc Google Drive hoặc dán GitHub Token ở nút '☁️ Đồng bộ'!");
            return false;
          }
          if (vResp.status === 401 || (vJson && vJson.error === "INVALID_OWNER_PIN")) {
            sessionOwnerPin = "";
            try {
              if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(OWNER_PIN_SESSION_KEY);
              if (typeof localStorage !== "undefined") {
                localStorage.removeItem(OWNER_LOCAL_PIN_KEY);
                localStorage.removeItem(OWNER_LOCAL_HASH_KEY);
              }
            } catch (_err) {
              // Bỏ qua lỗi storage
            }
            pendingGitHubPushAfterAuth = true;
            if ($("owner-auth-dialog") && !$("owner-auth-dialog").open) {
              $("owner-pin-input").value = "";
              $("owner-auth-error").textContent = "Mật khẩu đồng bộ chưa khớp — nhập lại mật khẩu chủ trang.";
              $("owner-auth-error").classList.remove("hidden");
              $("owner-auth-dialog").showModal();
            }
            return false;
          }
          showToast(`⚠ Chưa đồng bộ qua Vercel được (${vResp.status}) — đã lưu tạm trên máy.`);
          return false;
        }
        if (vJson && vJson.sha) {
          try {
            localStorage.setItem(GH_LAST_SHA_KEY, String(vJson.sha));
          } catch (_err) {
            // Bỏ qua lỗi localStorage
          }
        }
        pushedOk = true;
        refreshGitHubDialogStatus();
        const elapsedSec = Math.max(0.1, (Date.now() - startedAt) / 1000).toFixed(1);
        setSyncTopLabel(`✓ Đã lưu (${elapsedSec}s)`, 2500);
        if (showToastOnSuccess && $("toast")) {
          showToast(`☁️ Đã lưu & đồng bộ qua Vercel trong ${elapsedSec}s!`);
        }
        return true;
      }

      const b64 = utf8ToBase64(fileContent);

      let attempt = 0;
      while (attempt < 2) {
        attempt += 1;
        const headResp = await githubGetFileInfo(meta, token);
        if (!headResp.ok && headResp.status !== 404) {
          if (headResp.status === 401 || headResp.status === 403) {
            showToast("⚠ GitHub Token sai hoặc thiếu quyền 'Contents: Read and write' cho du_an_3!");
          } else {
            showToast(`⚠ Chưa đọc được GitHub (${headResp.status}) — đã lưu trên máy này.`);
          }
          return false;
        }

        let currentSha = "";
        if (headResp.ok) {
          const headJson = await headResp.json();
          currentSha = String((headJson && headJson.sha) || "");
        }

        const putUrl = `https://api.github.com/repos/${encodeURIComponent(meta.owner)}/${encodeURIComponent(meta.repo)}/contents/${meta.filePath}`;
        const putBody = {
          message: "Update bio config from web editor",
          content: b64,
          branch: meta.branch,
        };
        if (currentSha) putBody.sha = currentSha;

        const putResp = await fetch(putUrl, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/vnd.github+json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(putBody),
        });

        if (putResp.status === 409 && attempt === 1) {
          continue;
        }

        if (!putResp.ok) {
          if (putResp.status === 401 || putResp.status === 403) {
            showToast("⚠ Token không có quyền ghi vào repo du_an_3 — hãy kiểm tra quyền Contents (Read and write)!");
          } else {
            showToast(`⚠ Chưa đẩy lên GitHub được (${putResp.status}) — đã lưu tạm trên máy.`);
          }
          return false;
        }

        const putJson = await putResp.json();
        const newSha = putJson && putJson.content && putJson.content.sha ? String(putJson.content.sha) : "";
        if (newSha) {
          try {
            localStorage.setItem(GH_LAST_SHA_KEY, newSha);
          } catch (_err) {
            // Bỏ qua lỗi localStorage
          }
        }
        pushedOk = true;
        refreshGitHubDialogStatus();
        const elapsedSec = Math.max(0.1, (Date.now() - startedAt) / 1000).toFixed(1);
        setSyncTopLabel(`✓ Đã lưu (${elapsedSec}s)`, 2500);
        if (showToastOnSuccess && $("toast")) {
          showToast(`☁️ Đã đẩy lên GitHub trong ${elapsedSec}s! Điện thoại & máy tính đồng bộ ngay.`);
        }
        return true;
      }
      return false;
    } catch (_err) {
      if (showToastOnSuccess && $("toast")) {
        showToast("⚠ Lỗi mạng khi đẩy lên GitHub — thay đổi vẫn đã lưu trên máy này.");
      }
      return false;
    } finally {
      ghPushBusy = false;
      if (!pushedOk) {
        setSyncTopLabel(
          vercelServerSyncReady ? "☁️ Vercel+GH" : (getGitHubToken() ? "☁️ GitHub" : "☁️ Đồng bộ")
        );
      }
      if (ghPushQueued) {
        const toastFlag = ghPushQueuedToast;
        ghPushQueued = false;
        ghPushQueuedToast = false;
        pushToGitHubRepo({ showToastOnSuccess: toastFlag });
      }
    }
  }

  function scheduleGitHubPush(immediate = false) {
    if (!canEditMode() || !hasActiveGitHubSync() || !getGitHubSyncMeta()) return;
    if (ghPushTimer) {
      clearTimeout(ghPushTimer);
      ghPushTimer = null;
    }
    if (immediate) {
      pushToGitHubRepo({ showToastOnSuccess: true });
      return;
    }
    ghPushTimer = setTimeout(() => {
      ghPushTimer = null;
      pushToGitHubRepo({ showToastOnSuccess: true });
    }, 250);
  }

  async function applyRemoteConfigObject(d) {
    if (!d || typeof d !== "object" || !d.profile) return false;
    const base = cloneData(DEFAULT_CONFIG);
    const localOwner = isLocalOwnerEnvironment();
    activeConfig = {
      ...base,
      ...d,
      githubSync: cloneData(base.githubSync || d.githubSync || { owner: "daohonhu2006", repo: "du_an_3", branch: "main", filePath: "profile-config.js" }),
      ownerPinHash: localOwner ? (d.ownerPinHash || base.ownerPinHash || "") : (base.ownerPinHash || ""),
      showEditButton: localOwner ? Boolean(d.showEditButton) : Boolean(base.showEditButton),
      customStyle: { ...(base.customStyle || {}), ...(d.customStyle || {}) },
      driveLibrary: { ...(base.driveLibrary || {}), ...(d.driveLibrary || {}) },
      showcase: { ...(base.showcase || {}), ...(d.showcase || {}) },
      music: { ...(base.music || {}), ...(d.music || {}) },
    };

    const mu = activeConfig.music;
    if (mu && mu.enabled && typeof mu.src === "string" && mu.src.startsWith("data:")) {
      const blob = dataUrlToBlob(mu.src);
      if (blob) {
        const cleanName = ((mu.title || "nhac_nen").replace(/[^\w.-]+/g, "_") || "nhac_nen") + ".mp3";
        if (localTempAudioUrl && localTempAudioUrl !== previewMp3BlobUrl) {
          URL.revokeObjectURL(localTempAudioUrl);
        }
        localTempAudioUrl = URL.createObjectURL(blob);
        localTempAudioName = cleanName;
        await saveAudioBlobToIdb(blob, cleanName, mu.src);
      }
    } else if (!mu || !mu.enabled || !mu.src || /^https?:\/\//i.test(String(mu.src || ""))) {
      if (localTempAudioUrl && localTempAudioUrl !== previewMp3BlobUrl) {
        URL.revokeObjectURL(localTempAudioUrl);
      }
      localTempAudioUrl = null;
      localTempAudioName = "";
      await clearAudioBlobFromIdb();
    }

    persistPreviewConfig({ skipGitHubPush: true });
    renderAll();
    return true;
  }

  async function pullFromGitHubRepo(forceToast = false) {
    const meta = getGitHubSyncMeta();
    const token = getGitHubToken();
    if (!meta || !token || typeof fetch !== "function") return false;
    try {
      const resp = await githubGetFileInfo(meta, token);
      if (!resp.ok) {
        if (forceToast) {
          showToast(resp.status === 401 || resp.status === 403
            ? "⚠ Token GitHub không hợp lệ hoặc thiếu quyền đọc du_an_3!"
            : `⚠ Không tải được từ GitHub (${resp.status}).`);
        }
        return false;
      }
      const json = await resp.json();
      const remoteSha = String((json && json.sha) || "");
      const localSha = localStorage.getItem(GH_LAST_SHA_KEY) || "";
      const hasLocalSaved = Boolean(localStorage.getItem(STORAGE_KEY));

      if (!forceToast && remoteSha && remoteSha === localSha && hasLocalSaved) {
        return false;
      }

      let rawB64 = json && json.content ? String(json.content) : "";
      if (!rawB64 && remoteSha) {
        const blobUrl = `https://api.github.com/repos/${encodeURIComponent(meta.owner)}/${encodeURIComponent(meta.repo)}/git/blobs/${encodeURIComponent(remoteSha)}`;
        const blobResp = await fetch(blobUrl, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/vnd.github+json",
          },
          cache: "no-store",
        });
        if (blobResp.ok) {
          const blobJson = await blobResp.json();
          if (blobJson && blobJson.content) rawB64 = String(blobJson.content);
        }
      }
      if (!rawB64) return false;
      const decodedText = base64ToUtf8(rawB64);
      const parsedCfg = parseProfileConfigJsText(decodedText);
      if (!parsedCfg) {
        if (forceToast) showToast("File profile-config.js trên GitHub chưa có thay đổi JSON mới.");
        return false;
      }

      await applyRemoteConfigObject(parsedCfg);
      if (remoteSha) {
        try {
          localStorage.setItem(GH_LAST_SHA_KEY, remoteSha);
        } catch (_err) {
          // Bỏ qua lỗi localStorage
        }
      }
      if (forceToast && $("toast")) {
        showToast("⬇️ Đã đồng bộ bản mới nhất từ GitHub về máy này!");
      }
      return true;
    } catch (_err) {
      if (forceToast && $("toast")) {
        showToast("⚠ Lỗi mạng khi lấy dữ liệu từ GitHub.");
      }
      return false;
    }
  }

  async function pullFromVercelApi(forceToast = false) {
    if (isLocalOwnerEnvironment() || typeof fetch !== "function") return false;
    try {
      const resp = await fetch(`${getVercelSyncApiUrl()}?latest=1&t=${Date.now()}`, { cache: "no-store" });
      if (!resp || !resp.ok) return false;
      const json = await resp.json();
      if (!json || !json.hasServerToken) return false;
      vercelServerSyncReady = true;
      vercelProbeDone = true;

      if (!json.ok || !json.config) {
        if (forceToast) showToast("Chưa có dữ liệu đồng bộ mới trên GitHub.");
        return false;
      }

      const remoteSha = String(json.sha || "");
      const localSha = localStorage.getItem(GH_LAST_SHA_KEY) || "";
      const hasLocalSaved = Boolean(localStorage.getItem(STORAGE_KEY));
      if (!forceToast && remoteSha && remoteSha === localSha && hasLocalSaved) {
        return true;
      }

      await applyRemoteConfigObject(json.config);
      if (remoteSha) {
        try {
          localStorage.setItem(GH_LAST_SHA_KEY, remoteSha);
        } catch (_err) {
          // Bỏ qua lỗi localStorage
        }
      }
      refreshGitHubDialogStatus();
      if (canEditMode()) renderAll();
      if (forceToast && $("toast")) {
        showToast("⬇️ Đã đồng bộ bản mới nhất từ GitHub qua Vercel!");
      }
      return true;
    } catch (_err) {
      if (forceToast && $("toast")) {
        showToast("⚠ Chưa kéo được dữ liệu mới từ Vercel.");
      }
      return false;
    }
  }

  async function syncPublicProfileConfig() {
    if (canEditMode() && getGitHubToken()) {
      return pullFromGitHubRepo(false);
    }
    if (!isLocalOwnerEnvironment()) {
      const synced = await pullFromVercelApi(false);
      if (synced) return true;
    }
    if (canEditMode() || typeof fetch !== "function" || isLocalOwnerEnvironment()) {
      return false;
    }
    const meta = getGitHubSyncMeta();
    const path = meta ? `./${meta.filePath}` : "./profile-config.js";
    try {
      const resp = await fetch(path, { cache: "no-cache" });
      if (!resp.ok) return false;
      const text = await resp.text();
      const parsed = parseProfileConfigJsText(text);
      if (!parsed) return false;
      await applyRemoteConfigObject(parsed);
      return true;
    } catch (_err) {
      return false;
    }
  }

  function hasAnyOpenDialog() {
    if (typeof document === "undefined" || !document.querySelectorAll) return false;
    const dialogs = document.querySelectorAll("dialog[open]");
    return Boolean(dialogs && dialogs.length > 0);
  }

  async function pullLatestSilent() {
    const now = Date.now();
    if (ghPushBusy || hasAnyOpenDialog() || isLocalOwnerEnvironment()) return false;
    if (now - lastPullCheckAt < 2500) return false;
    lastPullCheckAt = now;
    if (canEditMode() && getGitHubToken()) {
      return pullFromGitHubRepo(false);
    }
    if (isVercelBackendHost() || vercelServerSyncReady) {
      return pullFromVercelApi(false);
    }
    return false;
  }

  function notifyLocalSave(baseMsg) {
    if (hasActiveGitHubSync()) {
      showToast(`${baseMsg} Đang đẩy lên GitHub/web...`);
    } else {
      showToast(`${baseMsg} (Đã lưu trên máy này — bấm '☁️ Đồng bộ' ở góc trên để đẩy lên web cho máy khác thấy).`);
    }
  }

  function persistPreviewConfig(options = {}) {
    const storageCopy = cloneData(activeConfig);
    const mu = storageCopy && storageCopy.music;
    if (mu && Array.isArray(mu.tracks)) {
      mu.tracks.forEach((tr) => {
        if (!tr || typeof tr.src !== "string" || !tr.src) return;
        const cached = tr.id && idbTrackBlobs[tr.id] ? idbTrackBlobs[tr.id] : null;
        if (cached && cached.name && tr.src === cached.name) {
          tr.src = IDB_SRC_PREFIX + cached.name;
        } else if (tr.src.startsWith("data:") && tr.src.length > 150000) {
          const blob = (cached && cached.blob) || dataUrlToBlob(tr.src);
          const fallbackName =
            (cached && cached.name) ||
            `${(tr.title || "nhac_nen").replace(/[^\w.-]+/g, "_") || "nhac_nen"}.mp3`;
          if (blob) {
            saveRecordToIdb("track_" + (tr.id || "main"), { name: fallbackName, blob });
            tr.src = IDB_SRC_PREFIX + fallbackName;
          }
        }
      });
    }
    if (mu && typeof mu.src === "string" && mu.src) {
      const matchesIdbTemp = localTempAudioUrl && localTempAudioName && mu.src === localTempAudioName;
      const matchesIdbData = idbAudioDataUrl && mu.src === idbAudioDataUrl;
      if ((idbConfirmedSaved || idbAudioBlob) && idbAudioName && (matchesIdbTemp || matchesIdbData)) {
        mu.src = IDB_SRC_PREFIX + idbAudioName;
      } else if (mu.src.startsWith("data:") && mu.src.length > 150000) {
        const blob = idbAudioBlob || dataUrlToBlob(mu.src);
        const fallbackName =
          idbAudioName ||
          localTempAudioName ||
          `${(mu.title || "nhac_nen").replace(/[^\w.-]+/g, "_") || "nhac_nen"}.mp3`;
        if (blob) {
          saveAudioBlobToIdb(blob, fallbackName, mu.src);
          mu.src = IDB_SRC_PREFIX + fallbackName;
        }
      }
    }

    saveRecordToIdb(IDB_CONFIG_KEY, storageCopy);

    let savedLocal = false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storageCopy));
      savedLocal = true;
    } catch (_err) {
      if (
        storageCopy &&
        storageCopy.customStyle &&
        typeof storageCopy.customStyle.bgImage === "string" &&
        storageCopy.customStyle.bgImage.startsWith("data:")
      ) {
        saveRecordToIdb(IDB_BG_KEY, storageCopy.customStyle.bgImage);
        storageCopy.customStyle.bgImage = IDB_BG_MARKER;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(storageCopy));
          savedLocal = true;
        } catch (_err2) {
          // Bỏ qua nếu vẫn quá lớn; IndexedDB config_snapshot vẫn giữ
        }
      }
      if (!savedLocal && $("toast")) {
        showToast("⚠ Ảnh quá nặng cho bộ nhớ nhanh — đã sao lưu sang IndexedDB. Hãy dùng ảnh nhẹ hơn hoặc link Google Drive.");
      }
    }

    if (!options.skipGitHubPush && !options.skipCloudPush && canEditMode() && hasActiveGitHubSync()) {
      scheduleGitHubPush(Boolean(options.immediateSync));
    }
  }

  async function restoreAudioFromIdb() {
    if (!localStorage.getItem(STORAGE_KEY)) {
      const snap = await loadRecordFromIdb(IDB_CONFIG_KEY);
      if (snap && typeof snap === "object" && snap.profile) {
        activeConfig = {
          ...cloneData(DEFAULT_CONFIG),
          ...snap,
          githubSync: cloneData(DEFAULT_CONFIG.githubSync || snap.githubSync || {}),
          customStyle: { ...(DEFAULT_CONFIG.customStyle || {}), ...(snap.customStyle || {}) },
          driveLibrary: { ...(DEFAULT_CONFIG.driveLibrary || {}), ...(snap.driveLibrary || {}) },
          showcase: { ...(DEFAULT_CONFIG.showcase || {}), ...(snap.showcase || {}) },
          music: { ...(DEFAULT_CONFIG.music || {}), ...(snap.music || {}) },
        };
        renderAll();
      }
    }

    if (activeConfig && activeConfig.customStyle && activeConfig.customStyle.bgImage === IDB_BG_MARKER) {
      const bgVal = await loadRecordFromIdb(IDB_BG_KEY);
      activeConfig.customStyle.bgImage = typeof bgVal === "string" ? bgVal : "";
      renderAll();
    }

    const mu = activeConfig && activeConfig.music;
    if (mu && Array.isArray(mu.tracks) && mu.tracks.length > 0) {
      for (const tr of mu.tracks) {
        if (tr && tr.id && typeof tr.src === "string" && tr.src.startsWith(IDB_SRC_PREFIX)) {
          const tRec = await loadRecordFromIdb("track_" + tr.id);
          if (tRec && tRec.blob) {
            const url = URL.createObjectURL(tRec.blob);
            idbTrackBlobs[tr.id] = { url, name: tRec.name || tr.src.slice(IDB_SRC_PREFIX.length), blob: tRec.blob };
          }
        }
      }
    }
    const rawSrc = mu && typeof mu.src === "string" ? mu.src.trim() : "";
    const isIdbMarker = rawSrc.startsWith(IDB_SRC_PREFIX);
    const needsIdb =
      isIdbMarker ||
      (mu && mu.enabled && rawSrc && !/^(https?:|data:|blob:)/i.test(rawSrc));

    if (!needsIdb) {
      idbPendingRestore = false;
      return;
    }

    const record = await loadAudioRecordFromIdb();
    idbPendingRestore = false;

    if (!record || !record.blob) {
      if (isIdbMarker) {
        activeConfig.music.src = "";
        activeConfig.music.enabled = false;
        renderMusicSection(activeConfig.music || {});
      }
      return;
    }

    const expectedName = isIdbMarker ? rawSrc.slice(IDB_SRC_PREFIX.length) : rawSrc;
    if (!isIdbMarker && record.name && expectedName && record.name !== expectedName) {
      return;
    }

    const restoredName = record.name || expectedName || "nhac_da_luu.mp3";
    if (localTempAudioUrl && localTempAudioUrl !== previewMp3BlobUrl) {
      URL.revokeObjectURL(localTempAudioUrl);
    }
    localTempAudioUrl = URL.createObjectURL(record.blob);
    localTempAudioName = restoredName;
    idbAudioName = restoredName;
    idbAudioBlob = record.blob;
    idbConfirmedSaved = true;

    try {
      lastPickedMediaFile = new File([record.blob], restoredName, { type: record.blob.type || "audio/mpeg" });
    } catch (_err) {
      lastPickedMediaFile = record.blob;
    }

    if (record.blob.size <= MAX_EMBED_AUDIO_BYTES) {
      try {
        const dataUrl = await blobToDataUrl(record.blob);
        idbAudioDataUrl = dataUrl;
        activeConfig.music.src = dataUrl;
      } catch (_err) {
        activeConfig.music.src = restoredName;
      }
    } else {
      activeConfig.music.src = restoredName;
    }

    renderMusicSection(activeConfig.music || {});
    if ($("music-dialog") && $("music-dialog").open) {
      $("mu-src").value = activeConfig.music.src;
      setDialogMusicPreview(localTempAudioUrl);
      updateMusicSourceHint();
    }
  }

  function sanitizeUrl(rawUrl) {
    const trimmed = String(rawUrl || "").trim();
    if (!trimmed) return "";
    if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return "https://" + trimmed;
    return "";
  }

  function cleanPhone(raw) {
    return String(raw || "").replace(/[^\d+]/g, "");
  }

  function getInitials(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function hexToRgb(hex) {
    const clean = String(hex || "").replace("#", "");
    if (!/^[0-9a-f]{6}$/i.test(clean)) return { r: 0, g: 242, b: 234 };
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }

  function relativeLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  }

  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function copyText(text, successMsg) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch (_err) {
      showToast("Không tự copy được, bạn hãy bôi đen và copy thủ công nhé.");
    }
    ta.remove();
  }

  function createSvgIcon(platform) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "currentColor");
    svg.setAttribute("aria-hidden", "true");

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const paths = {
      tiktok:
        "M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.02-.07z",
      facebook:
        "M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z",
      zalo:
        "M12 2C6.48 2 2 5.92 2 10.76c0 2.75 1.46 5.21 3.74 6.82L4.9 21.5l4.21-2.16c.92.25 1.89.38 2.89.38 5.52 0 10-3.92 10-8.96S17.52 2 12 2zm3.78 11.4H8.62v-1.3l4.66-4.46H8.85V6.2h6.72v1.3l-4.64 4.46h4.85v1.44z",
      instagram:
        "M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z",
      youtube:
        "M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46A2.75 2.75 0 0 0 2.42 7.2 28.8 28.8 0 0 0 2 12a28.8 28.8 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.8 28.8 0 0 0 22 12a28.8 28.8 0 0 0-.42-4.81zM10 15.11V8.89L15.4 12 10 15.11z",
      threads:
        "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1.1 14.8c-2.5 0-4.3-1.4-4.3-3.6 0-2 1.6-3.4 4.1-3.5.4 0 .8 0 1.2.1-.2-1.1-.9-1.7-2-1.7-.9 0-1.6.4-2.1 1l-1.5-1.1C9.3 6.8 10.6 6.2 12.2 6.2c2.3 0 3.9 1.5 4 4.1.9.4 1.5 1.2 1.5 2.2 0 2.4-2 4.3-4.6 4.3z",
      github:
        "M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z",
      drive:
        "M7.71 3.5L1.15 15l3.43 6 6.55-11.5M9.73 15L6.3 21h13.12l3.43-6M22.28 14L15.42 2H8.57l6.86 12",
      shop:
        "M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 16H6V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h4v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z",
      website:
        "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm6.93 6h-2.95a15.65 15.65 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.93 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.81 2h2.95a15.65 15.65 0 0 0 1.38 3.56A8.03 8.03 0 0 1 5.07 16zm2.95-8H5.07a8.03 8.03 0 0 1 4.33-3.56A15.65 15.65 0 0 0 8.02 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.34.16-2h4.68c.09.66.16 1.32.16 2s-.07 1.34-.16 2zm.25 5.56A15.65 15.65 0 0 0 15.97 16h2.95a8.03 8.03 0 0 1-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z",
      phone:
        "M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z",
      mail:
        "M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z",
      messenger:
        "M12 2C6.48 2 2 6.14 2 11.26c0 2.91 1.44 5.5 3.69 7.21V22l3.4-1.87c.92.25 1.89.39 2.91.39 5.52 0 10-4.14 10-9.26S17.52 2 12 2zm1 12.48-2.55-2.72-4.97 2.72 5.47-5.8 2.61 2.72 4.91-2.72-5.47 5.8z",
    };

    path.setAttribute("d", paths[platform] || paths.website);
    svg.appendChild(path);
    return svg;
  }

  const LINKS_LAYOUTS = [
    { id: "list", label: "📐 Dạng: 1 cột" },
    { id: "grid", label: "📐 Dạng: Ô 2 cột" },
    { id: "pill", label: "📐 Dạng: Viên thuốc" },
    { id: "photo", label: "📐 Dạng: Thẻ ảnh" },
  ];

  function applyHeroCoverPhoto(cs) {
    const coverEl = $("hero-cover");
    const dotsEl = $("hero-cover-dots");
    if (!coverEl) return;
    const raw = String((cs && cs.heroCoverImage) || "").trim();
    const isValid =
      raw &&
      (/^(https?:|data:image\/|blob:)/i.test(raw) || /^[a-z0-9._/-]+\.(png|jpe?g|webp|gif|avif)$/i.test(raw));
    if (!isValid) {
      coverEl.classList.remove("has-photo");
      coverEl.style.backgroundImage = "";
      if (dotsEl) dotsEl.classList.remove("hidden");
      return;
    }
    const safeCssUrl = raw.replace(/["\\\n\r]/g, "");
    coverEl.style.backgroundImage = `url("${safeCssUrl}")`;
    coverEl.classList.add("has-photo");
    if (dotsEl) dotsEl.classList.add("hidden");
  }

  function applyBackgroundPhoto(cs) {
    const bgPhoto = $("page-bg-photo");
    const bgOverlay = $("page-bg-overlay");
    const raw = String((cs && cs.bgImage) || "").trim();
    const isValid =
      raw &&
      (/^(https?:|data:image\/|blob:)/i.test(raw) || /^[a-z0-9._/-]+\.(png|jpe?g|webp|gif|avif)$/i.test(raw));

    if (!isValid) {
      bgPhoto.classList.add("hidden");
      bgPhoto.style.backgroundImage = "";
      return;
    }

    const safeCssUrl = raw.replace(/["\\\n\r]/g, "");
    const blurPx = Number.isFinite(Number(cs.bgBlur)) ? Math.max(0, Math.min(20, Number(cs.bgBlur))) : 2;
    const overlayPct = Number.isFinite(Number(cs.bgOverlay)) ? Math.max(0, Math.min(85, Number(cs.bgOverlay))) : 55;

    const overlayRgb = hexToRgb(cs.bgOverlayColor || "#080c16");
    bgPhoto.style.backgroundImage = `url("${safeCssUrl}")`;
    bgPhoto.style.filter = blurPx > 0 ? `blur(${blurPx}px)` : "none";
    bgOverlay.style.background = `rgba(${overlayRgb.r}, ${overlayRgb.g}, ${overlayRgb.b}, ${(overlayPct / 100).toFixed(2)})`;
    bgPhoto.classList.remove("hidden");
  }

  // -------------------------------------------------------------------
  // Áp dụng Theme & Tự Phối Màu
  // -------------------------------------------------------------------
  function applyVisualStyle() {
    const html = document.documentElement;
    const cs = activeConfig.customStyle || {};
    applyHeroCoverPhoto(cs);
    applyBackgroundPhoto(cs);
    const validThemes = THEME_PRESETS.map((t) => t.id);
    const theme = validThemes.includes(activeConfig.theme) ? activeConfig.theme : "midnight";
    const validLayouts = LINKS_LAYOUTS.map((l) => l.id);
    const linksLayout = validLayouts.includes(cs.linksLayout) ? cs.linksLayout : "list";

    html.setAttribute("data-theme", theme);
    html.setAttribute("data-radius", cs.cardRadius || "rounded");
    html.setAttribute("data-surface", cs.cardSurface || "glass");
    html.setAttribute("data-font", cs.fontStyle || "sans");
    html.setAttribute("data-links-layout", linksLayout);

    const customProps = [
      "--accent-1",
      "--accent-2",
      "--accent-btn-text",
      "--highlight-bg",
      "--blob-1",
      "--blob-2",
      "--bg-page",
      "--bg-card",
      "--bg-item",
      "--bg-item-hover",
      "--bg-pill",
      "--border-card",
      "--border-item",
      "--text-primary",
      "--text-secondary",
      "--text-muted",
      "--modal-bg",
      "--input-bg",
    ];
    customProps.forEach((p) => html.style.removeProperty(p));

    if (cs.useCustomColors) {
      const a1 = cs.accentPrimary || "#00f2ea";
      const a2 = cs.accentSecondary || "#ff0050";
      const rgb1 = hexToRgb(a1);
      const rgb2 = hexToRgb(a2);

      html.style.setProperty("--accent-1", a1);
      html.style.setProperty("--accent-2", a2);
      html.style.setProperty("--accent-btn-text", relativeLuminance(a1) > 0.62 ? "#0f172a" : "#ffffff");
      html.style.setProperty(
        "--highlight-bg",
        `linear-gradient(135deg, rgba(${rgb1.r},${rgb1.g},${rgb1.b},0.18), rgba(${rgb2.r},${rgb2.g},${rgb2.b},0.16))`
      );
      html.style.setProperty("--blob-1", `rgba(${rgb1.r},${rgb1.g},${rgb1.b},0.24)`);
      html.style.setProperty("--blob-2", `rgba(${rgb2.r},${rgb2.g},${rgb2.b},0.22)`);

      if (cs.bgMode === "light") {
        html.setAttribute("data-theme", "clean-light");
        html.style.setProperty("--accent-1", a1);
        html.style.setProperty("--accent-2", a2);
        html.style.setProperty("--accent-btn-text", relativeLuminance(a1) > 0.62 ? "#0f172a" : "#ffffff");
      } else if (cs.bgMode === "custom" && cs.customBgColor) {
        const bgHex = cs.customBgColor;
        const isLight = relativeLuminance(bgHex) > 0.55;
        html.style.setProperty("--bg-page", bgHex);
        html.style.setProperty("--modal-bg", bgHex);
        if (isLight) {
          html.style.setProperty("--bg-card", "rgba(255,255,255,0.88)");
          html.style.setProperty("--bg-item", "rgba(255,255,255,0.92)");
          html.style.setProperty("--bg-item-hover", "rgba(241,245,249,0.98)");
          html.style.setProperty("--bg-pill", "rgba(15,23,42,0.07)");
          html.style.setProperty("--border-card", "rgba(15,23,42,0.12)");
          html.style.setProperty("--border-item", "rgba(15,23,42,0.12)");
          html.style.setProperty("--text-primary", "#0f172a");
          html.style.setProperty("--text-secondary", "#334155");
          html.style.setProperty("--text-muted", "#64748b");
          html.style.setProperty("--input-bg", "#ffffff");
        } else {
          html.style.setProperty("--bg-card", "rgba(15,20,32,0.78)");
          html.style.setProperty("--bg-item", "rgba(255,255,255,0.07)");
          html.style.setProperty("--bg-item-hover", "rgba(255,255,255,0.13)");
          html.style.setProperty("--bg-pill", "rgba(255,255,255,0.09)");
          html.style.setProperty("--border-card", "rgba(255,255,255,0.14)");
          html.style.setProperty("--border-item", "rgba(255,255,255,0.12)");
          html.style.setProperty("--text-primary", "#f8fafc");
          html.style.setProperty("--text-secondary", "#cbd5e1");
          html.style.setProperty("--text-muted", "#94a3b8");
          html.style.setProperty("--input-bg", "rgba(10,14,24,0.85)");
        }
      }
    }

    if (cs.useCustomCardColor && cs.customCardColor) {
      const cardHex = cs.customCardColor;
      const cRgb = hexToRgb(cardHex);
      const cardLight = relativeLuminance(cardHex) > 0.52;
      html.style.setProperty("--bg-card", `rgba(${cRgb.r},${cRgb.g},${cRgb.b},0.92)`);
      html.style.setProperty("--modal-bg", cardHex);
      html.style.setProperty("--bg-item", cardLight ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.09)");
      html.style.setProperty("--bg-item-hover", cardLight ? "rgba(255,255,255,0.94)" : "rgba(255,255,255,0.15)");
      html.style.setProperty("--bg-pill", cardLight ? "rgba(15,23,42,0.07)" : "rgba(255,255,255,0.1)");
      html.style.setProperty("--border-card", cardLight ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.16)");
      html.style.setProperty("--border-item", cardLight ? "rgba(15,23,42,0.1)" : "rgba(255,255,255,0.13)");
      html.style.setProperty("--input-bg", cardLight ? "#ffffff" : "rgba(10,14,24,0.85)");
      if (!cs.useCustomTextColor) {
        html.style.setProperty("--text-primary", cardLight ? "#0f172a" : "#f8fafc");
        html.style.setProperty("--text-secondary", cardLight ? "#334155" : "#cbd5e1");
        html.style.setProperty("--text-muted", cardLight ? "#64748b" : "#94a3b8");
      }
    }

    if (cs.useCustomTextColor && cs.customTextColor) {
      const tHex = cs.customTextColor;
      const tRgb = hexToRgb(tHex);
      html.style.setProperty("--text-primary", tHex);
      html.style.setProperty("--text-secondary", `rgba(${tRgb.r},${tRgb.g},${tRgb.b},0.84)`);
      html.style.setProperty("--text-muted", `rgba(${tRgb.r},${tRgb.g},${tRgb.b},0.65)`);
    }
  }

  function canEditMode() {
    if (isLocalOwnerEnvironment()) return true;
    const publicEnabled = Boolean(
      DEFAULT_CONFIG &&
      DEFAULT_CONFIG.showEditButton === true &&
      activeConfig &&
      activeConfig.showEditButton === true
    );
    if (publicEnabled) return true;
    return sessionOwnerUnlocked;
  }

  function requireOwnerMode() {
    if (canEditMode()) return true;
    if ($("toast")) {
      showToast("Trang đang ở chế độ Chỉ Xem: chỉ chủ trang mới có quyền Lưu, Xóa và Sửa.");
    }
    return false;
  }

  function restoreOwnerSession() {
    if (isLocalOwnerEnvironment()) {
      sessionOwnerUnlocked = true;
      try {
        if (typeof sessionStorage !== "undefined") {
          sessionOwnerPin = sessionStorage.getItem(OWNER_PIN_SESSION_KEY) || "";
        }
        if (!sessionOwnerPin && typeof localStorage !== "undefined") {
          sessionOwnerPin = localStorage.getItem(OWNER_LOCAL_PIN_KEY) || "";
        }
      } catch (_err) {
        sessionOwnerPin = "";
      }
      return;
    }
    const expectedHash = String((DEFAULT_CONFIG && DEFAULT_CONFIG.ownerPinHash) || "").trim();
    if (!expectedHash) return;
    try {
      const fromSession =
        typeof sessionStorage !== "undefined" && sessionStorage.getItem(OWNER_SESSION_KEY) === expectedHash;
      const fromLocal =
        typeof localStorage !== "undefined" && localStorage.getItem(OWNER_LOCAL_HASH_KEY) === expectedHash;
      if (fromSession || fromLocal) {
        sessionOwnerUnlocked = true;
        sessionOwnerPin =
          (typeof sessionStorage !== "undefined" && sessionStorage.getItem(OWNER_PIN_SESSION_KEY)) ||
          (typeof localStorage !== "undefined" && localStorage.getItem(OWNER_LOCAL_PIN_KEY)) ||
          "";
      }
    } catch (_err) {
      // Bỏ qua lỗi đọc storage
    }
  }

  function hasUnsavedDiff() {
    try {
      return JSON.stringify(activeConfig) !== JSON.stringify(DEFAULT_CONFIG);
    } catch (_err) {
      return false;
    }
  }

  // -------------------------------------------------------------------
  // Render Giao Diện Chính
  // -------------------------------------------------------------------
  function renderAll() {
    applyVisualStyle();
    const cfg = activeConfig;

    const canEdit = canEditMode();
    $("btn-open-theme").classList.toggle("hidden", !canEdit);
    $("btn-open-editor").classList.toggle("hidden", !canEdit);
    $("btn-open-music").classList.toggle("hidden", !canEdit);
    $("btn-edit-avatar").classList.toggle("hidden", !canEdit);
    if ($("btn-edit-cover")) $("btn-edit-cover").classList.toggle("hidden", !canEdit);
    if ($("btn-links-layout-cycle")) {
      const curLayout = (cfg.customStyle && cfg.customStyle.linksLayout) || "list";
      const foundLayout = LINKS_LAYOUTS.find((l) => l.id === curLayout) || LINKS_LAYOUTS[0];
      $("btn-links-layout-cycle").textContent = foundLayout.label;
      $("btn-links-layout-cycle").classList.toggle("hidden", !canEdit);
    }
    $("btn-save-top").classList.toggle("hidden", !canEdit);
    if ($("btn-save-top-label")) {
      $("btn-save-top-label").textContent = vercelServerSyncReady
        ? "☁️ Vercel+GH"
        : (getGitHubToken() ? "☁️ GitHub" : "☁️ Đồng bộ");
    }
    $("btn-quick-add-link").classList.toggle("hidden", !canEdit);
    $("btn-quick-add-drive").classList.toggle("hidden", !canEdit);
    $("btn-quick-add-showcase").classList.toggle("hidden", !canEdit);
    $("unsaved-dot").classList.toggle("hidden", !(canEdit && hasUnsavedDiff()));

    const p = cfg.profile || {};
    document.title = p.name ? `${p.name} — Bio Link & Kho Tài Liệu` : "Trang Thông Tin Cá Nhân";

    $("profile-name").textContent = p.name || "Tên Của Bạn";
    $("profile-verified").classList.toggle("hidden", !p.verified);
    $("profile-handle").textContent = p.handle || "";
    $("profile-handle").classList.toggle("hidden", !p.handle);

    $("sticky-name").textContent = p.name || "Tên Của Bạn";
    $("sticky-handle").textContent = p.handle || "";

    $("profile-badge").textContent = p.badge || "";
    $("profile-badge").classList.toggle("hidden", !p.badge);

    $("profile-location").textContent = p.location ? `📍 ${p.location}` : "";
    $("profile-location").classList.toggle("hidden", !p.location);

    $("profile-bio").textContent = p.bio || "";
    $("profile-bio").classList.toggle("hidden", !p.bio);

    const catWrap = $("profile-categories");
    catWrap.replaceChildren();
    const cats = Array.isArray(p.categories) ? p.categories.map((c) => String(c || "").trim()).filter(Boolean) : [];
    cats.forEach((c) => {
      const sp = document.createElement("span");
      sp.className = "cat-pill";
      sp.textContent = c;
      catWrap.appendChild(sp);
    });
    catWrap.classList.toggle("hidden", cats.length === 0);

    const avatarImg = $("profile-avatar-img");
    const avatarFallback = $("profile-avatar-fallback");
    const stickyImg = $("sticky-avatar-img");
    const stickyFb = $("sticky-avatar-fallback");
    const initials = getInitials(p.name);
    avatarFallback.textContent = initials;
    stickyFb.textContent = initials;

    if (p.avatar && p.avatar.trim()) {
      const avSrc = p.avatar.trim();
      avatarImg.src = avSrc;
      avatarImg.alt = `Ảnh đại diện của ${p.name || "bạn"}`;
      avatarImg.classList.remove("hidden");
      avatarFallback.classList.add("hidden");
      stickyImg.src = avSrc;
      stickyImg.classList.remove("hidden");
      stickyFb.classList.add("hidden");
      avatarImg.onerror = () => {
        avatarImg.classList.add("hidden");
        avatarFallback.classList.remove("hidden");
        stickyImg.classList.add("hidden");
        stickyFb.classList.remove("hidden");
      };
    } else {
      avatarImg.classList.add("hidden");
      avatarFallback.classList.remove("hidden");
      stickyImg.classList.add("hidden");
      stickyFb.classList.remove("hidden");
    }

    renderSocialIconRow(cfg.links || []);
    renderQuickActions(cfg.quickContacts || {});
    renderMusicSection(cfg.music || {});
    renderLinks(cfg.links || []);
    renderDriveLibrary(cfg.driveLibrary || {});
    renderShowcase(cfg.showcase || {});
    renderAbout(cfg.about || {});
    applyBioTabState();
  }

  function isMobileDevice() {
    const ua = typeof navigator !== "undefined" && navigator.userAgent ? navigator.userAgent : "";
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  }

  function isZaloQrOnlyUrl(url) {
    return /^https?:\/\/(?:www\.)?zaloapp\.com\/qr\//i.test(String(url || "").trim());
  }

  function renderSocialIconRow(links) {
    const nav = $("social-icon-row");
    nav.replaceChildren();
    (links || []).forEach((item) => {
      const safeUrl = sanitizeUrl(item.url);
      if (!safeUrl) return;
      const plat = PLATFORM_LABELS[item.platform] ? item.platform : "website";
      const isZaloPhone = plat === "zalo" && /zalo\.me\/\d+/i.test(safeUrl);

      const el = isZaloPhone ? document.createElement("button") : document.createElement("a");
      el.className = "soc-circle-btn";
      el.title = item.title || PLATFORM_LABELS[plat];
      el.setAttribute("aria-label", item.title || PLATFORM_LABELS[plat]);
      el.appendChild(createSvgIcon(plat));

      if (isZaloPhone) {
        el.type = "button";
        const phoneMatch = safeUrl.match(/zalo\.me\/(\d+)/i);
        el.addEventListener("click", () => openZaloModal(phoneMatch ? phoneMatch[1] : ""));
      } else {
        el.href = safeUrl;
        el.target = "_blank";
        el.rel = "noopener noreferrer";
        if (isZaloQrOnlyUrl(safeUrl)) {
          el.addEventListener("click", (e) => {
            if (!isMobileDevice()) {
              e.preventDefault();
              openZaloQrModal(safeUrl);
            }
          });
        }
      }
      nav.appendChild(el);
    });
    nav.classList.toggle("hidden", nav.children.length === 0);
  }

  function detectLinkPlatformFromUrl(rawUrl) {
    const u = String(rawUrl || "").toLowerCase();
    if (/zaloapp\.com|zalo\.me/.test(u)) return "zalo";
    if (/tiktok\.com|vt\.tiktok\.com/.test(u)) return "tiktok";
    if (/facebook\.com|fb\.com|fb\.watch|m\.me/.test(u)) return "facebook";
    if (/instagram\.com/.test(u)) return "instagram";
    if (/youtube\.com|youtu\.be/.test(u)) return "youtube";
    if (/threads\.net/.test(u)) return "threads";
    if (/github\.com/.test(u)) return "github";
    if (/drive\.google\.com|docs\.google\.com/.test(u)) return "drive";
    if (/shopee\.|shope\.ee|lazada\.|tiki\.vn/.test(u)) return "shop";
    return "website";
  }

  async function decodeQrFromImageFile(file) {
    if (!file || !file.type || !file.type.startsWith("image/")) {
      throw new Error("Vui lòng chọn file ảnh (JPG, PNG...).");
    }
    const blobUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error("Không đọc được ảnh này."));
        im.src = blobUrl;
      });
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      if (!iw || !ih) throw new Error("Ảnh không hợp lệ.");

      const scanRegions = [
        { sx: 0, sy: 0, sw: iw, sh: ih, scaleTo: 1000 },
        { sx: Math.floor(iw * 0.55), sy: Math.floor(ih * 0.25), sw: Math.ceil(iw * 0.45), sh: Math.ceil(ih * 0.72), scaleTo: 900 },
        { sx: Math.floor(iw * 0.15), sy: Math.floor(ih * 0.15), sw: Math.ceil(iw * 0.7), sh: Math.ceil(ih * 0.7), scaleTo: 900 },
        { sx: 0, sy: Math.floor(ih * 0.3), sw: Math.ceil(iw * 0.55), sh: Math.ceil(ih * 0.7), scaleTo: 900 },
      ];

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const hasBarcode = typeof window.BarcodeDetector === "function";
      const detector = hasBarcode ? new window.BarcodeDetector({ formats: ["qr_code"] }) : null;

      for (const reg of scanRegions) {
        const maxSide = Math.max(reg.sw, reg.sh) || 1;
        const factor = Math.min(4, Math.max(1, reg.scaleTo / maxSide));
        const cw = Math.max(1, Math.round(reg.sw * factor));
        const ch = Math.max(1, Math.round(reg.sh * factor));
        canvas.width = cw;
        canvas.height = ch;
        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(img, reg.sx, reg.sy, reg.sw, reg.sh, 0, 0, cw, ch);

        if (detector) {
          try {
            const codes = await detector.detect(canvas);
            if (codes && codes[0] && codes[0].rawValue) {
              return String(codes[0].rawValue).trim();
            }
          } catch (_err) {
            // Tiếp tục thử jsQR
          }
        }
        if (typeof window.jsQR === "function") {
          const imgData = ctx.getImageData(0, 0, cw, ch);
          const code = window.jsQR(imgData.data, cw, ch, { inversionAttempts: "attemptBoth" });
          if (code && code.data) {
            return String(code.data).trim();
          }
        }
      }
      throw new Error("Không thấy mã QR rõ nét trong ảnh — thử cắt gọn vào ô vuông QR rồi chọn lại nhé.");
    } finally {
      URL.revokeObjectURL(blobUrl);
    }
  }

  function detectAffiliatePlatform(url, badge) {
    const raw = String(url || "").toLowerCase();
    if (/tiktok\.com|vt\.tiktok\.com|tiktokshop/i.test(raw)) return "tiktok";
    if (/shopee\.|shope\.ee|shp\.ee/i.test(raw)) return "shopee";
    if (/lazada\.|lzd\.co|s\.lazada/i.test(raw)) return "lazada";
    if (/tiki\.vn|ti\.ki/i.test(raw)) return "tiki";
    const b = String(badge || "").toLowerCase();
    if (b.includes("tiktok")) return "tiktok";
    if (b.includes("shopee")) return "shopee";
    if (b.includes("lazada")) return "lazada";
    if (b.includes("tiki")) return "tiki";
    return "";
  }

  function getShowcaseItemPlatform(item) {
    const explicit = String((item && item.platform) || "").trim().toLowerCase();
    if (AFFILIATE_PLATFORMS.some((p) => p.id === explicit)) return explicit;
    return detectAffiliatePlatform(item && item.url, item && item.badge) || "other";
  }

  function getAffiliatePlatformLabel(id) {
    const found = AFFILIATE_PLATFORMS.find((p) => p.id === id);
    return found ? found.label : "Khác";
  }

  function applyBioTabState() {
    document.querySelectorAll(".bio-seg-tab").forEach((btn) => {
      const isAct = btn.dataset.bioTab === activeBioTab;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-selected", isAct ? "true" : "false");
    });

    const linksSec = $("links-section");
    const driveSec = $("drive-section");
    const showcaseSec = $("showcase-section");
    const aboutSec = $("about-section");
    const driveEnabled = Boolean(activeConfig.driveLibrary && activeConfig.driveLibrary.enabled);
    const aboutEnabled = Boolean(activeConfig.about && activeConfig.about.enabled);
    const sc = activeConfig.showcase || {};
    const scItems = Array.isArray(sc.items) ? sc.items : [];
    const scVisibleInAll = Boolean(sc.enabled !== false && (scItems.length > 0 || canEditMode()));

    if (activeBioTab === "drive") {
      if (linksSec) linksSec.classList.add("hidden");
      if (driveSec) driveSec.classList.toggle("hidden", !driveEnabled);
      if (showcaseSec) showcaseSec.classList.add("hidden");
      if (aboutSec) aboutSec.classList.add("hidden");
    } else if (activeBioTab === "shop") {
      if (linksSec) linksSec.classList.add("hidden");
      if (driveSec) driveSec.classList.add("hidden");
      if (showcaseSec) showcaseSec.classList.remove("hidden");
      if (aboutSec) aboutSec.classList.add("hidden");
    } else {
      if (linksSec) linksSec.classList.remove("hidden");
      if (driveSec) driveSec.classList.toggle("hidden", !driveEnabled);
      if (showcaseSec) showcaseSec.classList.toggle("hidden", !scVisibleInAll);
      if (aboutSec) aboutSec.classList.toggle("hidden", !aboutEnabled);
    }
  }

  function renderShowcaseFilterChips(items) {
    const wrap = $("showcase-filter-chips");
    if (!wrap) return;
    wrap.replaceChildren();
    if (!items || items.length < 2) {
      activeShowcaseFilter = "all";
      wrap.classList.add("hidden");
      return;
    }

    const counts = { all: items.length };
    items.forEach((it) => {
      const p = getShowcaseItemPlatform(it);
      counts[p] = (counts[p] || 0) + 1;
    });

    if (activeShowcaseFilter !== "all" && !counts[activeShowcaseFilter]) {
      activeShowcaseFilter = "all";
    }

    const chipDefs = [{ id: "all", label: `Tất cả (${counts.all})` }];
    AFFILIATE_PLATFORMS.forEach((p) => {
      if (counts[p.id]) {
        chipDefs.push({ id: p.id, label: `${p.label} (${counts[p.id]})` });
      }
    });

    if (chipDefs.length <= 2) {
      wrap.classList.add("hidden");
      return;
    }

    wrap.classList.remove("hidden");
    chipDefs.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "drive-chip" + (activeShowcaseFilter === c.id ? " active" : "");
      btn.textContent = c.label;
      btn.addEventListener("click", () => {
        activeShowcaseFilter = c.id;
        renderShowcase(activeConfig.showcase || {});
        applyBioTabState();
      });
      wrap.appendChild(btn);
    });
  }

  function renderShowcase(sc) {
    const sec = $("showcase-section");
    const grid = $("showcase-grid");
    const emptyBtn = $("btn-showcase-empty-add");
    const canEdit = canEditMode();
    const items = Array.isArray(sc.items) ? sc.items : [];

    const countEl = $("tab-showcase-count");
    if (countEl) {
      countEl.textContent = String(items.length);
      countEl.classList.toggle("hidden", items.length === 0);
    }

    $("jump-showcase-pill").classList.toggle("hidden", items.length === 0);
    if (emptyBtn) emptyBtn.classList.toggle("hidden", !(canEdit && items.length === 0));

    if ((sc.enabled === false && activeBioTab !== "shop") || (items.length === 0 && !canEdit && activeBioTab !== "shop")) {
      sec.classList.add("hidden");
      return;
    }
    sec.classList.remove("hidden");
    $("showcase-title").textContent = (sc.title || "SẢN PHẨM & TIẾP THỊ LIÊN KẾT").toUpperCase();

    renderShowcaseFilterChips(items);

    grid.replaceChildren();
    if (items.length === 0) {
      if (!canEdit && activeBioTab === "shop") {
        grid.classList.remove("hidden");
        const emptyMsg = document.createElement("div");
        emptyMsg.className = "showcase-empty-visitor";
        emptyMsg.textContent = "Chưa có sản phẩm tiếp thị liên kết nào.";
        grid.appendChild(emptyMsg);
      } else {
        grid.classList.add("hidden");
      }
      return;
    }
    grid.classList.remove("hidden");

    items.forEach((item, idx) => {
      const plat = getShowcaseItemPlatform(item);
      if (activeShowcaseFilter !== "all" && plat !== activeShowcaseFilter) return;

      const card = document.createElement("div");
      card.className = "showcase-card" + (item.hot ? " is-hot" : "");

      const imgWrap = document.createElement("div");
      imgWrap.className = "showcase-img-wrap";
      const safeImg = String(item.img || "").trim();
      if (safeImg && (/^(https?:|data:image\/|blob:)/i.test(safeImg) || /^[a-z0-9._/-]+\.(png|jpe?g|webp|gif)$/i.test(safeImg))) {
        const img = document.createElement("img");
        img.className = "showcase-img";
        img.src = safeImg;
        img.alt = item.title || "Sản phẩm";
        img.loading = "lazy";
        imgWrap.appendChild(img);
      } else {
        const ph = document.createElement("div");
        ph.className = "showcase-img-ph";
        ph.textContent = "🛍️";
        imgWrap.appendChild(ph);
      }

      const badgeText = String(item.badge || "").trim() || (plat && plat !== "other" ? getAffiliatePlatformLabel(plat) : "");
      if (badgeText) {
        const b = document.createElement("span");
        b.className = "showcase-badge" + (plat && plat !== "other" ? ` plat-${plat}` : "");
        b.textContent = badgeText;
        imgWrap.appendChild(b);
      }
      if (item.hot) {
        const h = document.createElement("span");
        h.className = "showcase-hot-badge";
        h.textContent = "🔥 HOT";
        imgWrap.appendChild(h);
      }
      card.appendChild(imgWrap);

      const body = document.createElement("div");
      body.className = "showcase-body";
      const h4 = document.createElement("h4");
      h4.className = "showcase-card-title";
      h4.textContent = item.title || "Sản phẩm";
      body.appendChild(h4);

      if (item.price) {
        const pr = document.createElement("span");
        pr.className = "showcase-price";
        pr.textContent = item.price;
        body.appendChild(pr);
      }

      const acts = document.createElement("div");
      acts.className = "showcase-actions";
      const mainUrl = sanitizeUrl(item.url);
      const aBuy = document.createElement("a");
      aBuy.className = "showcase-btn";
      aBuy.textContent = (plat && plat !== "other") ? "🛒 Mua ngay" : "Xem ngay";
      aBuy.href = mainUrl || "#";
      if (mainUrl) {
        aBuy.target = "_blank";
        aBuy.rel = "noopener noreferrer";
      }
      acts.appendChild(aBuy);

      const vidUrl = sanitizeUrl(item.video);
      if (vidUrl) {
        const aVid = document.createElement("a");
        aVid.className = "showcase-btn video-btn";
        aVid.textContent = "▶ Video";
        aVid.href = vidUrl;
        aVid.target = "_blank";
        aVid.rel = "noopener noreferrer";
        acts.appendChild(aVid);
      }
      body.appendChild(acts);
      card.appendChild(body);

      if (canEdit) {
        const editBar = document.createElement("div");
        editBar.className = "showcase-edit-bar";
        const btnEd = document.createElement("button");
        btnEd.type = "button";
        btnEd.className = "item-action-btn";
        btnEd.textContent = "✏️";
        btnEd.title = "Sửa thẻ này";
        btnEd.addEventListener("click", () => openQuickShowcaseDialog(idx));

        const btnDel = document.createElement("button");
        btnDel.type = "button";
        btnDel.className = "item-action-btn del";
        btnDel.textContent = "🗑";
        btnDel.title = "Xóa thẻ này";
        btnDel.addEventListener("click", () => {
          openConfirmDelete(item.title || "thẻ này", () => {
            activeConfig.showcase.items.splice(idx, 1);
            persistPreviewConfig({ immediateSync: true });
            renderAll();
            showToast("Đã xóa sản phẩm!");
          });
        });
        editBar.appendChild(btnEd);
        editBar.appendChild(btnDel);
        card.appendChild(editBar);
      }

      grid.appendChild(card);
    });
  }

  // -------------------------------------------------------------------
  // Trình Phát Nhạc MP3 & Link Nhạc (YouTube / Spotify / SoundCloud)
  // -------------------------------------------------------------------
  function sanitizeAudioSrc(raw) {
    const val = String(raw || "").trim();
    if (!val || val.startsWith(IDB_SRC_PREFIX)) return "";
    if (/^(https?:|data:audio\/|data:video\/mp4|blob:)/i.test(val)) return val;
    if (!val.includes("..") && !/^[a-z]+:/i.test(val) && /^[^<>:"\\|?*?#]+\.(mp3|wav|m4a|ogg|aac|mp4)$/i.test(val)) {
      return val;
    }
    return "";
  }

  function parseMusicSource(rawSrc, opts = {}) {
    const src = String(rawSrc || "").trim();
    if (!src) return { mode: "none" };
    if (src.startsWith(IDB_SRC_PREFIX)) {
      return { mode: "none", pendingIdb: true };
    }
    const wantAutoplay = opts.autoplay !== false;
    const wantLoop = opts.loop !== false;

    // YouTube
    const ytMatch = src.match(
      /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i
    );
    if (ytMatch) {
      const ytParams = ["rel=0", "playsinline=1"];
      if (wantAutoplay) ytParams.push("autoplay=1");
      if (wantLoop) {
        ytParams.push("loop=1");
        ytParams.push(`playlist=${ytMatch[1]}`);
      }
      return {
        mode: "embed",
        provider: "YouTube",
        embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?${ytParams.join("&")}`,
        height: 215,
      };
    }

    // Spotify
    const spMatch = src.match(/open\.spotify\.com\/(track|album|playlist)\/([A-Za-z0-9]+)/i);
    if (spMatch) {
      return {
        mode: "embed",
        provider: "Spotify",
        embedUrl: `https://open.spotify.com/embed/${spMatch[1].toLowerCase()}/${spMatch[2]}`,
        height: 152,
      };
    }

    // SoundCloud
    if (/^https?:\/\/(www\.)?soundcloud\.com\/.+/i.test(src)) {
      return {
        mode: "embed",
        provider: "SoundCloud",
        embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(src)}&color=%2300d2d3&auto_play=${wantAutoplay ? "true" : "false"}`,
        height: 166,
      };
    }

    // Google Drive (hỗ trợ phát file nhạc 50MB+ từ Drive)
    if (/drive\.google\.com\/drive\/folders\//i.test(src)) {
      return {
        mode: "unsupported",
        message: "Đây là link thư mục Drive — hãy bấm vào đúng 1 bài hát (.mp3 / .mp4) trên Drive → Chia sẻ → Sao chép đường liên kết (có /file/d/...).",
      };
    }
    const gdMatch =
      src.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]{10,})/i) ||
      src.match(/drive\.(?:google|usercontent\.google)\.com\/.*[?&]id=([A-Za-z0-9_-]{10,})/i);
    if (gdMatch) {
      return {
        mode: "embed",
        provider: "Google Drive",
        driveId: gdMatch[1],
        downloadUrl: `https://drive.google.com/uc?export=download&id=${gdMatch[1]}`,
        embedUrl: `https://drive.google.com/file/d/${gdMatch[1]}/preview`,
        height: 140,
      };
    }

    if (/tiktok\.com/i.test(src)) {
      return {
        mode: "unsupported",
        message: "Link TikTok không tự tách ra MP3 trên trình duyệt được — hãy tải video về máy rồi chọn file đó vào trình phát.",
      };
    }

    const audioUrl = sanitizeAudioSrc(src);
    if (audioUrl) {
      return { mode: "audio", audioUrl };
    }
    return { mode: "none" };
  }

  function formatAudioTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
    const s = Math.floor(seconds);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  function syncDiscCoverImages() {
    const av = String((activeConfig.profile && activeConfig.profile.avatar) || "").trim();
    const pairs = [
      ["music-disc-cover", "music-disc-icon"],
      ["floating-disc-cover", "floating-disc-icon"],
    ];
    pairs.forEach(([imgId, iconId]) => {
      const img = $(imgId);
      const icon = $(iconId);
      if (av) {
        img.src = av;
        img.classList.remove("hidden");
        icon.classList.add("hidden");
      } else {
        img.classList.add("hidden");
        icon.classList.remove("hidden");
      }
    });
  }

  function normalizeMusicConfig(rawMusic) {
    const mu = rawMusic && typeof rawMusic === "object" ? rawMusic : {};
    let tracks = Array.isArray(mu.tracks)
      ? mu.tracks.filter((t) => t && typeof t === "object" && String(t.src || "").trim())
      : [];
    if (tracks.length === 0 && String(mu.src || "").trim()) {
      tracks = [
        {
          id: "trk-main",
          title: mu.title || "Bài hát yêu thích",
          artist: mu.artist || "",
          src: String(mu.src || "").trim(),
        },
      ];
    }
    const maxIdx = Math.max(0, tracks.length - 1);
    const activeIdx = Number.isInteger(Number(mu.activeTrackIndex))
      ? Math.max(0, Math.min(maxIdx, Number(mu.activeTrackIndex)))
      : 0;
    const activeTrack = tracks[activeIdx] || null;
    if (activeTrack) {
      mu.title = activeTrack.title || mu.title || "Bài hát yêu thích";
      mu.artist = activeTrack.artist ?? mu.artist ?? "";
      mu.src = activeTrack.src || mu.src || "";
    }
    mu.tracks = tracks;
    mu.activeTrackIndex = activeIdx;
    mu.loop = mu.loop !== false;
    mu.autoplayOnInteract = mu.autoplayOnInteract !== false;
    return mu;
  }

  function resolveTrackPlaybackSrc(trackOrSrc, trackId = "") {
    const raw = typeof trackOrSrc === "string" ? trackOrSrc : String((trackOrSrc && trackOrSrc.src) || "");
    if (trackId && idbTrackBlobs[trackId] && idbTrackBlobs[trackId].url && (raw === idbTrackBlobs[trackId].name || raw.startsWith(IDB_SRC_PREFIX))) {
      return idbTrackBlobs[trackId].url;
    }
    if (localTempAudioUrl && localTempAudioName && (raw === localTempAudioName || raw.startsWith(IDB_SRC_PREFIX))) {
      return localTempAudioUrl;
    }
    return raw;
  }

  function switchMusicTrack(nextIndex, autoPlay = true) {
    if (!activeConfig.music) return;
    const mu = normalizeMusicConfig(activeConfig.music);
    if (!mu.tracks.length) return;
    const idx = ((nextIndex % mu.tracks.length) + mu.tracks.length) % mu.tracks.length;
    const tr = mu.tracks[idx];
    mu.activeTrackIndex = idx;
    mu.title = tr.title || "Bài hát";
    mu.artist = tr.artist || "";
    mu.src = tr.src || "";
    mu.enabled = true;
    autoplayUserPaused = false;
    renderMusicSection(mu);
    if (autoPlay) {
      const audioEl = $("bio-audio-el");
      const parsed = parseMusicSource(resolveTrackPlaybackSrc(tr, tr.id), {
        autoplay: true,
        loop: mu.loop !== false,
      });
      if (parsed.mode === "audio" && audioEl && audioEl.src) {
        audioEl.currentTime = 0;
        const p = audioEl.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    }
  }

  function renderMusicPlaylist(mu, canEdit) {
    const wrap = $("music-playlist");
    if (!wrap) return;
    wrap.replaceChildren();
    const tracks = Array.isArray(mu.tracks) ? mu.tracks : [];
    if (tracks.length < 2) {
      wrap.classList.add("hidden");
      return;
    }
    wrap.classList.remove("hidden");
    tracks.forEach((tr, idx) => {
      const row = document.createElement("div");
      row.className = "music-track-row";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "music-track-btn" + (idx === mu.activeTrackIndex ? " active" : "");

      const nameSpan = document.createElement("span");
      nameSpan.className = "music-track-name";
      nameSpan.textContent = `${idx === mu.activeTrackIndex ? "▶ " : `${idx + 1}. `}${tr.title || "Bài hát"}${tr.artist ? " — " + tr.artist : ""}`;

      const badge = document.createElement("span");
      badge.textContent = idx === mu.activeTrackIndex ? "Đang chọn" : "Nghe";
      btn.appendChild(nameSpan);
      btn.appendChild(badge);
      btn.addEventListener("click", () => switchMusicTrack(idx, true));
      row.appendChild(btn);

      if (canEdit) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "music-track-del";
        delBtn.title = "Xóa bài này khỏi danh sách";
        delBtn.setAttribute("aria-label", `Xóa ${tr.title || "bài hát"}`);
        delBtn.textContent = "🗑";
        delBtn.addEventListener("click", () => {
          mu.tracks.splice(idx, 1);
          if (mu.tracks.length === 0) {
            mu.enabled = false;
            mu.src = "";
            mu.activeTrackIndex = 0;
          } else {
            mu.activeTrackIndex = Math.min(mu.activeTrackIndex, mu.tracks.length - 1);
            const nextTr = mu.tracks[mu.activeTrackIndex];
            mu.title = nextTr.title || "Bài hát";
            mu.artist = nextTr.artist || "";
            mu.src = nextTr.src || "";
          }
          persistPreviewConfig({ immediateSync: true });
          renderMusicSection(mu);
          showToast("Đã xóa bài khỏi danh sách phát!");
        });
        row.appendChild(delBtn);
      }

      wrap.appendChild(row);
    });
  }

  function applyDownloadButtonState(btn, url, title) {
    if (!btn) return;
    if (url) {
      const cleanName = ((title || "nhac_nen").replace(/[^\w.-]+/g, "_") || "nhac_nen") + ".mp3";
      btn.href = url;
      btn.setAttribute("download", cleanName);
      btn.classList.remove("hidden");
    } else {
      btn.classList.add("hidden");
      btn.removeAttribute("href");
    }
  }

  function detachAutoplayGestureHooks(fn) {
    ["pointerdown", "touchstart", "click", "keydown"].forEach((ev) => {
      document.removeEventListener(ev, fn, true);
    });
  }

  function attemptAutoplayMusic() {
    const audioEl = $("bio-audio-el");
    const music = normalizeMusicConfig(activeConfig.music || {});
    if (!audioEl || !music.enabled || music.autoplayOnInteract === false || !currentAudioKey || autoplayUserPaused) {
      return;
    }
    if (!audioEl.paused) return;
    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        if (autoplayHookAttached) return;
        autoplayHookAttached = true;
        const unlock = (e) => {
          const tgt = e && e.target;
          if (tgt && tgt.closest && tgt.closest("#btn-music-play, #floating-music-disc, #btn-music-replay, #btn-music-prev, #btn-music-next")) {
            return;
          }
          const curMusic = normalizeMusicConfig(activeConfig.music || {});
          if (!curMusic.enabled || curMusic.autoplayOnInteract === false || !currentAudioKey || autoplayUserPaused) {
            detachAutoplayGestureHooks(unlock);
            autoplayHookAttached = false;
            return;
          }
          if (audioEl.paused) {
            const retry = audioEl.play();
            if (retry && typeof retry.then === "function") {
              retry.then(() => {
                detachAutoplayGestureHooks(unlock);
                autoplayHookAttached = false;
              }).catch(() => {});
            }
          } else {
            detachAutoplayGestureHooks(unlock);
            autoplayHookAttached = false;
          }
        };
        ["pointerdown", "touchstart", "click", "keydown"].forEach((ev) => {
          document.addEventListener(ev, unlock, { passive: true, capture: true });
        });
      });
    }
  }

  function renderMusicSection(rawMusic) {
    const music = normalizeMusicConfig(rawMusic);
    const sec = $("music-section");
    const playerCard = $("music-player-card");
    const embedCard = $("music-embed-card");
    const emptyBtn = $("btn-music-empty-add");
    const floatDisc = $("floating-music-disc");
    const audioEl = $("bio-audio-el");
    const canEdit = canEditMode();
    const activeTrack = music.tracks[music.activeTrackIndex] || null;
    const trackCount = music.tracks.length;

    syncDiscCoverImages();

    const resolvedSrc = resolveTrackPlaybackSrc(activeTrack || music.src, activeTrack && activeTrack.id);
    const parsed = parseMusicSource(resolvedSrc, {
      autoplay: music.autoplayOnInteract !== false,
      loop: music.loop !== false,
    });

    if (!music.enabled || parsed.mode === "none" || parsed.mode === "unsupported") {
      if (!audioEl.paused) audioEl.pause();
      playerCard.classList.add("hidden");
      embedCard.classList.add("hidden");
      floatDisc.classList.add("hidden");
      floatDisc.classList.remove("is-playing");
      $("music-embed-frame-wrap").replaceChildren();
      if ($("music-playlist")) $("music-playlist").classList.add("hidden");

      if (parsed.pendingIdb) {
        sec.classList.add("hidden");
        emptyBtn.classList.add("hidden");
      } else if (canEdit) {
        sec.classList.remove("hidden");
        emptyBtn.classList.remove("hidden");
      } else {
        sec.classList.add("hidden");
        emptyBtn.classList.add("hidden");
      }
      return;
    }

    sec.classList.remove("hidden");
    emptyBtn.classList.add("hidden");
    renderMusicPlaylist(music, canEdit);

    if (parsed.mode === "embed") {
      if (!audioEl.paused) audioEl.pause();
      playerCard.classList.add("hidden");
      floatDisc.classList.add("hidden");
      floatDisc.classList.remove("is-playing");
      embedCard.classList.remove("hidden");
      $("music-embed-title").textContent = `${music.title || parsed.provider}${music.artist ? " — " + music.artist : ""}`;
      $("btn-music-edit-embed").classList.toggle("hidden", !canEdit);
      if ($("btn-music-add-embed")) $("btn-music-add-embed").classList.toggle("hidden", !canEdit);
      applyDownloadButtonState($("btn-music-embed-download"), parsed.downloadUrl || "", music.title);

      const wrap = $("music-embed-frame-wrap");
      const currentIframe = wrap.querySelector("iframe");
      if (!currentIframe || currentIframe.src !== parsed.embedUrl) {
        wrap.replaceChildren();
        const iframe = document.createElement("iframe");
        iframe.src = parsed.embedUrl;
        iframe.height = String(parsed.height);
        iframe.loading = "lazy";
        iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
        iframe.title = `Trình phát nhạc ${parsed.provider}`;
        wrap.appendChild(iframe);
      }
      return;
    }

    // Chế độ phát file MP3 / âm thanh trực tiếp
    embedCard.classList.add("hidden");
    $("music-embed-frame-wrap").replaceChildren();
    playerCard.classList.remove("hidden");
    floatDisc.classList.remove("hidden");

    $("music-title-display").textContent = music.title || "Nhạc nền";
    $("music-artist-display").textContent = music.artist ? `• ${music.artist}` : "";
    $("btn-music-edit-inline").classList.toggle("hidden", !canEdit);
    if ($("btn-music-add-inline")) $("btn-music-add-inline").classList.toggle("hidden", !canEdit);
    if ($("btn-music-prev")) $("btn-music-prev").classList.toggle("hidden", trackCount < 2);
    if ($("btn-music-next")) $("btn-music-next").classList.toggle("hidden", trackCount < 2);
    applyDownloadButtonState($("btn-music-download"), parsed.audioUrl, music.title);

    audioEl.loop = trackCount < 2 ? music.loop !== false : false;
    audioEl.autoplay = music.autoplayOnInteract !== false;
    if (currentAudioKey !== parsed.audioUrl) {
      currentAudioKey = parsed.audioUrl;
      audioEl.src = parsed.audioUrl;
      $("music-seek").value = "0";
      $("music-time-display").textContent = "00:00";
      playerCard.classList.remove("is-playing");
      floatDisc.classList.remove("is-playing");
      $("btn-music-play").textContent = "▶";
    }

    if (music.autoplayOnInteract !== false) {
      attemptAutoplayMusic();
    }
  }

  function renderQuickActions(qc) {
    const wrap = $("quick-actions");
    wrap.replaceChildren();

    const phoneRaw = cleanPhone(qc.phone);
    const phone = phoneRaw && phoneRaw !== "0900000000" ? phoneRaw : "";
    if (phone) {
      const a = document.createElement("a");
      a.className = "quick-btn";
      a.href = `tel:${phone}`;
      a.appendChild(createSvgIcon("phone"));
      a.appendChild(document.createTextNode("Gọi điện"));
      wrap.appendChild(a);
    }

    const zaloRaw = cleanPhone(qc.zaloPhone);
    const zalo = zaloRaw && zaloRaw !== "0900000000" ? zaloRaw : "";
    if (zalo) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quick-btn";
      btn.appendChild(createSvgIcon("zalo"));
      btn.appendChild(document.createTextNode("Zalo"));
      btn.addEventListener("click", () => openZaloModal(zalo));
      wrap.appendChild(btn);
    }

    const msgCandidate = sanitizeUrl(qc.messengerUrl);
    const msgUrl = msgCandidate && !/^https?:\/\/(www\.)?m\.me\/?$/i.test(msgCandidate) ? msgCandidate : "";
    if (msgUrl) {
      const a = document.createElement("a");
      a.className = "quick-btn";
      a.href = msgUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.appendChild(createSvgIcon("messenger"));
      a.appendChild(document.createTextNode("Messenger"));
      wrap.appendChild(a);
    }

    const emailRaw = String(qc.email || "").trim();
    const email = emailRaw && emailRaw.toLowerCase() !== "email@example.com" ? emailRaw : "";
    if (email) {
      const a = document.createElement("a");
      a.className = "quick-btn";
      a.href = `mailto:${email}`;
      a.appendChild(createSvgIcon("mail"));
      a.appendChild(document.createTextNode("Email"));
      wrap.appendChild(a);
    }

    wrap.classList.toggle("hidden", wrap.children.length === 0);
  }

  function renderLinks(links) {
    const list = $("links-list");
    list.replaceChildren();
    const canEdit = canEditMode();

    if (!links || links.length === 0) {
      const empty = document.createElement("p");
      empty.className = "drive-empty";
      empty.textContent = canEdit
        ? "Chưa có liên kết nào — bấm '➕ Thêm link' ở trên để thêm mới."
        : "Chưa có liên kết nào.";
      list.appendChild(empty);
      return;
    }

    links.forEach((item, idx) => {
      const safeUrl = sanitizeUrl(item.url);
      if (!safeUrl && !item.title && !canEdit) return;

      const row = document.createElement("div");
      row.className = "link-row";

      const plat = PLATFORM_LABELS[item.platform] ? item.platform : "website";
      const isZalo = plat === "zalo" && /zalo\.me\/\d+/i.test(safeUrl);

      const el = isZalo ? document.createElement("button") : document.createElement("a");
      if (isZalo) {
        el.type = "button";
        const phoneMatch = safeUrl.match(/zalo\.me\/(\d+)/i);
        el.addEventListener("click", () => openZaloModal(phoneMatch ? phoneMatch[1] : ""));
      } else {
        el.href = safeUrl || "#";
        if (safeUrl) {
          el.target = "_blank";
          el.rel = "noopener noreferrer";
          if (isZaloQrOnlyUrl(safeUrl)) {
            el.addEventListener("click", (e) => {
              if (!isMobileDevice()) {
                e.preventDefault();
                openZaloQrModal(safeUrl);
              }
            });
          }
        } else {
          el.addEventListener("click", (e) => {
            e.preventDefault();
            showToast("Link này chưa có đường dẫn hợp lệ.");
          });
        }
      }

      el.className = "link-card" + (item.highlight ? " is-highlight" : "");

      const badge = document.createElement("span");
      const rawThumb = String(item.img || "").trim();
      const validThumb =
        rawThumb &&
        (/^(https?:|data:image\/|blob:)/i.test(rawThumb) || /^[a-z0-9._/-]+\.(png|jpe?g|webp|gif|avif)$/i.test(rawThumb));
      if (validThumb) {
        badge.className = "link-icon-badge has-thumb";
        const thumbImg = document.createElement("img");
        thumbImg.className = "link-custom-thumb";
        thumbImg.src = rawThumb;
        thumbImg.alt = "";
        thumbImg.loading = "lazy";
        thumbImg.onerror = () => {
          badge.className = `link-icon-badge plat-${plat}`;
          badge.replaceChildren(createSvgIcon(plat));
        };
        badge.appendChild(thumbImg);
      } else {
        badge.className = `link-icon-badge plat-${plat}`;
        badge.appendChild(createSvgIcon(plat));
      }

      const txtWrap = document.createElement("span");
      txtWrap.className = "link-text";

      const titleEl = document.createElement("span");
      titleEl.className = "link-title";
      titleEl.textContent = item.title || PLATFORM_LABELS[plat];
      txtWrap.appendChild(titleEl);

      if (item.subtitle) {
        const subEl = document.createElement("span");
        subEl.className = "link-sub";
        subEl.textContent = item.subtitle;
        txtWrap.appendChild(subEl);
      }

      const arrow = document.createElement("span");
      arrow.className = "link-arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "›";

      el.appendChild(badge);
      el.appendChild(txtWrap);
      el.appendChild(arrow);
      row.appendChild(el);

      if (canEdit) {
        const actions = document.createElement("div");
        actions.className = "inline-item-actions";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "item-action-btn";
        editBtn.title = "Sửa liên kết này";
        editBtn.setAttribute("aria-label", `Sửa ${item.title || "liên kết"}`);
        editBtn.textContent = "✏️";
        editBtn.addEventListener("click", () => openQuickLinkDialog(idx));

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "item-action-btn del";
        delBtn.title = "Xóa liên kết này";
        delBtn.setAttribute("aria-label", `Xóa ${item.title || "liên kết"}`);
        delBtn.textContent = "🗑";
        delBtn.addEventListener("click", () => {
          openConfirmDelete(item.title || "liên kết này", () => {
            activeConfig.links.splice(idx, 1);
            persistPreviewConfig();
            renderAll();
            showToast("Đã xóa liên kết!");
          });
        });

        actions.appendChild(editBtn);
        actions.appendChild(delBtn);
        row.appendChild(actions);
      }

      list.appendChild(row);
    });
  }

  function renderDriveLibrary(lib) {
    const sec = $("drive-section");
    const enabled = Boolean(lib && lib.enabled);
    if ($("jump-drive-pill")) $("jump-drive-pill").classList.toggle("hidden", !enabled);
    if (!enabled) {
      sec.classList.add("hidden");
      return;
    }
    sec.classList.remove("hidden");

    $("drive-section-title").textContent = (lib.title || "KHO TÀI LIỆU HỌC TẬP").toUpperCase();
    $("drive-desc").textContent = lib.description || "Truy cập thư viện tài liệu học tập trên Google Drive.";

    const mainUrl = sanitizeUrl(lib.mainFolderUrl);
    const mainBtn = $("drive-main-btn");
    mainBtn.textContent = `📂 ${lib.mainButtonText || "Mở Toàn Bộ Kho Drive"}`;
    mainBtn.href = mainUrl || "#";
    mainBtn.classList.toggle("hidden", !mainUrl);
    $("btn-copy-drive-main").classList.toggle("hidden", !mainUrl);

    const items = Array.isArray(lib.items) ? lib.items : [];
    const filterBar = $("drive-filter-bar");
    filterBar.classList.toggle("hidden", items.length < 2);

    if (items.length >= 2) {
      renderDriveFilterChips(items);
    }
    renderDriveItems(items);
  }

  function renderDriveFilterChips(items) {
    const chipsWrap = $("drive-type-chips");
    chipsWrap.replaceChildren();

    const presentTypes = Array.from(new Set(items.map((it) => (DOC_TYPES[it.type] ? it.type : "folder"))));
    const options = [{ key: "all", label: `Tất cả (${items.length})` }].concat(
      presentTypes.map((t) => ({ key: t, label: DOC_TYPES[t].name }))
    );

    if (!options.some((o) => o.key === activeDocTypeFilter)) {
      activeDocTypeFilter = "all";
    }

    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-chip" + (activeDocTypeFilter === opt.key ? " active" : "");
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        activeDocTypeFilter = opt.key;
        renderDriveFilterChips(items);
        renderDriveItems(items);
      });
      chipsWrap.appendChild(btn);
    });
  }

  function renderDriveItems(items) {
    const list = $("drive-items-list");
    list.replaceChildren();
    const canEdit = canEditMode();

    if (items.length === 0) {
      list.classList.add("hidden");
      return;
    }
    list.classList.remove("hidden");

    const q = driveSearchQuery.trim().toLowerCase();
    const filtered = items.filter((item) => {
      const t = DOC_TYPES[item.type] ? item.type : "folder";
      if (activeDocTypeFilter !== "all" && t !== activeDocTypeFilter) return false;
      if (!q) return true;
      const hay = `${item.title || ""} ${item.subject || ""} ${item.description || ""}`.toLowerCase();
      return hay.includes(q);
    });

    if (items.length > 0 && filtered.length === 0) {
      const empty = document.createElement("p");
      empty.className = "drive-empty";
      empty.textContent = "Không tìm thấy tài liệu phù hợp với từ khóa của bạn.";
      list.appendChild(empty);
      return;
    }

    filtered.forEach((item) => {
      const realIdx = items.indexOf(item);
      const t = DOC_TYPES[item.type] ? item.type : "folder";
      const meta = DOC_TYPES[t];
      const safeUrl = sanitizeUrl(item.url);

      const card = document.createElement("div");
      card.className = "drive-item-card";

      const link = document.createElement("a");
      link.className = "drive-item-link";
      link.href = safeUrl || "#";
      if (safeUrl) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      } else {
        link.addEventListener("click", (e) => {
          e.preventDefault();
          showToast("Mục tài liệu này chưa có link Drive.");
        });
      }

      const typeBadge = document.createElement("span");
      typeBadge.className = `doc-type-badge ${meta.cls}`;
      typeBadge.textContent = meta.label;

      const textBox = document.createElement("span");
      textBox.className = "drive-item-text";

      const topRow = document.createElement("span");
      topRow.className = "drive-item-top";

      const title = document.createElement("span");
      title.className = "drive-item-title";
      title.textContent = item.title || "Tài liệu học tập";
      topRow.appendChild(title);

      if (item.subject) {
        const subPill = document.createElement("span");
        subPill.className = "drive-subject-pill";
        subPill.textContent = item.subject;
        topRow.appendChild(subPill);
      }

      textBox.appendChild(topRow);
      if (item.description) {
        const desc = document.createElement("span");
        desc.className = "drive-item-desc";
        desc.textContent = item.description;
        textBox.appendChild(desc);
      }

      link.appendChild(typeBadge);
      link.appendChild(textBox);

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "drive-copy-btn";
      copyBtn.title = "Copy link tài liệu này";
      copyBtn.setAttribute("aria-label", `Copy link ${item.title || "tài liệu"}`);
      copyBtn.textContent = "📋";
      copyBtn.addEventListener("click", () => {
        if (safeUrl) {
          copyText(safeUrl, `Đã copy link: ${item.title || "Tài liệu"}`);
        } else {
          showToast("Tài liệu này chưa có đường dẫn.");
        }
      });

      card.appendChild(link);
      card.appendChild(copyBtn);

      if (canEdit) {
        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "item-action-btn";
        editBtn.title = "Sửa tài liệu này";
        editBtn.setAttribute("aria-label", `Sửa ${item.title || "tài liệu"}`);
        editBtn.textContent = "✏️";
        editBtn.addEventListener("click", () => openQuickDriveDialog(realIdx));

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "item-action-btn del";
        delBtn.title = "Xóa tài liệu này";
        delBtn.setAttribute("aria-label", `Xóa ${item.title || "tài liệu"}`);
        delBtn.textContent = "🗑";
        delBtn.addEventListener("click", () => {
          openConfirmDelete(item.title || "tài liệu này", () => {
            if (realIdx >= 0) {
              activeConfig.driveLibrary.items.splice(realIdx, 1);
              persistPreviewConfig();
              renderAll();
              showToast("Đã xóa tài liệu!");
            }
          });
        });

        card.appendChild(editBtn);
        card.appendChild(delBtn);
      }

      list.appendChild(card);
    });
  }

  function renderAbout(about) {
    const sec = $("about-section");
    if (!about.enabled) {
      sec.classList.add("hidden");
      return;
    }
    sec.classList.remove("hidden");
    $("about-title").textContent = (about.title || "VỀ MÌNH").toUpperCase();

    const tagsWrap = $("about-tags");
    tagsWrap.replaceChildren();
    (about.tags || []).forEach((tag) => {
      const clean = String(tag || "").trim();
      if (!clean) return;
      const span = document.createElement("span");
      span.className = "tag-chip";
      span.textContent = clean;
      tagsWrap.appendChild(span);
    });

    $("about-note").textContent = about.note || "";
    $("about-note").classList.toggle("hidden", !about.note);
  }

  // -------------------------------------------------------------------
  // Hộp thoại Chọn Màu & Kiểu Dáng
  // -------------------------------------------------------------------
  function openThemeDialog() {
    if (!requireOwnerMode()) return;
    const cs = activeConfig.customStyle || {};
    renderThemePresetButtons();
    renderAccentSwatches();

    $("th-use-custom").checked = Boolean(cs.useCustomColors);
    $("th-accent-1").value = cs.accentPrimary || "#00f2ea";
    $("th-accent-1-hex").textContent = cs.accentPrimary || "#00f2ea";
    $("th-accent-2").value = cs.accentSecondary || "#ff0050";
    $("th-accent-2-hex").textContent = cs.accentSecondary || "#ff0050";
    $("th-bg-mode").value = cs.bgMode || "dark";
    $("th-custom-bg").value = cs.customBgColor || "#0f172a";
    $("th-custom-bg-hex").textContent = cs.customBgColor || "#0f172a";
    $("th-custom-bg-wrap").classList.toggle("hidden", $("th-bg-mode").value !== "custom");
    $("th-use-custom-card").checked = Boolean(cs.useCustomCardColor);
    $("th-custom-card").value = cs.customCardColor || "#ffffff";
    $("th-custom-card-hex").textContent = cs.customCardColor || "#ffffff";
    $("th-custom-card-wrap").classList.toggle("hidden", !$("th-use-custom-card").checked);
    $("th-use-custom-text").checked = Boolean(cs.useCustomTextColor);
    $("th-custom-text").value = cs.customTextColor || "#0f172a";
    $("th-custom-text-hex").textContent = cs.customTextColor || "#0f172a";
    $("th-custom-text-wrap").classList.toggle("hidden", !$("th-use-custom-text").checked);
    $("th-radius").value = cs.cardRadius || "rounded";
    $("th-surface").value = cs.cardSurface || "glass";
    $("th-font").value = cs.fontStyle || "sans";
    if ($("th-links-layout")) $("th-links-layout").value = cs.linksLayout || "list";
    $("th-bg-image").value = cs.bgImage || "";
    $("th-bg-overlay-color").value = cs.bgOverlayColor || "#080c16";
    $("th-bg-overlay-color-hex").textContent = cs.bgOverlayColor || "#080c16";
    $("th-bg-overlay").value = String(cs.bgOverlay ?? 55);
    $("th-bg-overlay-val").textContent = String(cs.bgOverlay ?? 55);
    $("th-bg-blur").value = String(cs.bgBlur ?? 2);
    $("th-bg-blur-val").textContent = String(cs.bgBlur ?? 2);

    renderColorPalette50();
    updateThemeLivePreview();
    $("theme-dialog").showModal();
  }

  function getActiveColorTargetHex() {
    if (activeColorTarget === "accent1") return $("th-accent-1").value;
    if (activeColorTarget === "accent2") return $("th-accent-2").value;
    if (activeColorTarget === "bg") return $("th-custom-bg").value;
    if (activeColorTarget === "card") return $("th-custom-card").value;
    if (activeColorTarget === "text") return $("th-custom-text").value;
    return $("th-accent-1").value;
  }

  function applyColorToTarget(hex) {
    const clean = String(hex || "").toLowerCase();
    if (!/^#[0-9a-f]{6}$/i.test(clean)) return;
    $("th-use-custom").checked = true;
    if (activeColorTarget === "accent1") {
      $("th-accent-1").value = clean;
    } else if (activeColorTarget === "accent2") {
      $("th-accent-2").value = clean;
    } else if (activeColorTarget === "bg") {
      $("th-bg-mode").value = "custom";
      $("th-custom-bg").value = clean;
    } else if (activeColorTarget === "card") {
      $("th-use-custom-card").checked = true;
      $("th-custom-card").value = clean;
    } else if (activeColorTarget === "text") {
      $("th-use-custom-text").checked = true;
      $("th-custom-text").value = clean;
    }
    syncThemeDialogToConfig();
  }

  function renderColorPalette50() {
    const grid = $("color-palette-50");
    if (!grid) return;
    grid.replaceChildren();
    const currentHex = String(getActiveColorTargetHex() || "").toLowerCase();
    PALETTE_50_COLORS.forEach((hex, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-dot-50" + (hex.toLowerCase() === currentHex ? " active" : "");
      btn.style.background = hex;
      btn.title = `Màu #${idx + 1}: ${hex}`;
      btn.setAttribute("aria-label", `Chọn màu ${hex}`);
      btn.addEventListener("click", () => applyColorToTarget(hex));
      grid.appendChild(btn);
    });
  }

  function updateThemeLivePreview() {
    const card = $("th-live-preview-card");
    if (!card) return;
    const a1 = $("th-accent-1").value || "#2563eb";
    const a2 = $("th-accent-2").value || "#06b6d4";
    const bgMode = $("th-bg-mode").value;
    const pageBg = bgMode === "custom" ? $("th-custom-bg").value : (bgMode === "dark" ? "#0b0d14" : "#f5f7fb");
    const isDarkPage = relativeLuminance(pageBg) <= 0.5;
    const cardBg = $("th-use-custom-card").checked
      ? $("th-custom-card").value
      : (isDarkPage ? "#141824" : "#ffffff");
    const textCol = $("th-use-custom-text").checked
      ? $("th-custom-text").value
      : (relativeLuminance(cardBg) > 0.52 ? "#0b1221" : "#f8fafc");
    const btnText = relativeLuminance(a1) > 0.62 ? "#0f172a" : "#ffffff";

    card.style.background = pageBg;
    if ($("th-preview-cover")) $("th-preview-cover").style.background = `linear-gradient(135deg, ${a1}, ${a2})`;
    if ($("th-preview-card-box")) $("th-preview-card-box").style.background = cardBg;
    if ($("th-preview-title")) {
      $("th-preview-title").style.color = textCol;
      $("th-preview-title").textContent = (activeConfig.profile && activeConfig.profile.name) || "Đào Hồ Như";
    }
    if ($("th-preview-btn")) {
      $("th-preview-btn").style.background = `linear-gradient(135deg, ${a1}, ${a2})`;
      $("th-preview-btn").style.color = btnText;
    }
  }

  function renderThemePresetButtons() {
    const grid = $("theme-presets-grid");
    grid.replaceChildren();
    const cs = activeConfig.customStyle || {};

    THEME_PRESETS.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isSelected = !cs.useCustomColors && activeConfig.theme === p.id;
      btn.className = "theme-preset-btn" + (isSelected ? " active" : "");

      const dot = document.createElement("span");
      dot.className = "theme-swatch-dot";
      dot.style.background = `linear-gradient(135deg, ${p.c1}, ${p.c2})`;

      const lbl = document.createElement("span");
      lbl.textContent = p.label;

      btn.appendChild(dot);
      btn.appendChild(lbl);
      btn.addEventListener("click", () => {
        activeConfig.theme = p.id;
        activeConfig.customStyle = {
          ...(activeConfig.customStyle || {}),
          useCustomColors: false,
          accentPrimary: p.c1,
          accentSecondary: p.c2,
        };
        $("th-use-custom").checked = false;
        $("th-accent-1").value = p.c1;
        $("th-accent-1-hex").textContent = p.c1;
        $("th-accent-2").value = p.c2;
        $("th-accent-2-hex").textContent = p.c2;
        persistPreviewConfig();
        renderAll();
        renderThemePresetButtons();
        renderColorPalette50();
        updateThemeLivePreview();
      });
      grid.appendChild(btn);
    });
  }

  function renderAccentSwatches() {
    const row = $("accent-swatches");
    row.replaceChildren();
    ACCENT_SWATCHES.forEach((sw) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quick-swatch-btn";

      const circle = document.createElement("span");
      circle.className = "quick-swatch-circle";
      circle.style.background = `linear-gradient(135deg, ${sw.c1}, ${sw.c2})`;

      btn.appendChild(circle);
      btn.appendChild(document.createTextNode(sw.name));
      btn.addEventListener("click", () => {
        $("th-use-custom").checked = true;
        $("th-accent-1").value = sw.c1;
        $("th-accent-1-hex").textContent = sw.c1;
        $("th-accent-2").value = sw.c2;
        $("th-accent-2-hex").textContent = sw.c2;
        syncThemeDialogToConfig();
      });
      row.appendChild(btn);
    });
  }

  function syncThemeDialogToConfig() {
    $("th-accent-1-hex").textContent = $("th-accent-1").value;
    $("th-accent-2-hex").textContent = $("th-accent-2").value;
    $("th-custom-bg-hex").textContent = $("th-custom-bg").value;
    $("th-custom-bg-wrap").classList.toggle("hidden", $("th-bg-mode").value !== "custom");
    $("th-custom-card-hex").textContent = $("th-custom-card").value;
    $("th-custom-card-wrap").classList.toggle("hidden", !$("th-use-custom-card").checked);
    $("th-custom-text-hex").textContent = $("th-custom-text").value;
    $("th-custom-text-wrap").classList.toggle("hidden", !$("th-use-custom-text").checked);
    $("th-bg-overlay-color-hex").textContent = $("th-bg-overlay-color").value;
    $("th-bg-overlay-val").textContent = $("th-bg-overlay").value;
    $("th-bg-blur-val").textContent = $("th-bg-blur").value;

    activeConfig.customStyle = {
      ...(activeConfig.customStyle || {}),
      useCustomColors: $("th-use-custom").checked,
      accentPrimary: $("th-accent-1").value,
      accentSecondary: $("th-accent-2").value,
      bgMode: $("th-bg-mode").value,
      customBgColor: $("th-custom-bg").value,
      useCustomCardColor: $("th-use-custom-card").checked,
      customCardColor: $("th-custom-card").value,
      useCustomTextColor: $("th-use-custom-text").checked,
      customTextColor: $("th-custom-text").value,
      bgImage: $("th-bg-image").value.trim(),
      bgOverlayColor: $("th-bg-overlay-color").value,
      bgOverlay: Number($("th-bg-overlay").value),
      bgBlur: Number($("th-bg-blur").value),
      cardRadius: $("th-radius").value,
      cardSurface: $("th-surface").value,
      fontStyle: $("th-font").value,
      linksLayout: $("th-links-layout") ? $("th-links-layout").value : ((activeConfig.customStyle && activeConfig.customStyle.linksLayout) || "list"),
    };
    persistPreviewConfig();
    renderAll();
    renderThemePresetButtons();
    renderColorPalette50();
    updateThemeLivePreview();
  }

  // -------------------------------------------------------------------
  // Zalo, Share QR & Lưu danh bạ (.vcf)
  // -------------------------------------------------------------------
  function openZaloModal(phone) {
    const clean = cleanPhone(phone || (activeConfig.quickContacts && activeConfig.quickContacts.zaloPhone));
    const zaloId = clean.replace(/^\+/, "");
    const qrBox = $("zalo-qr-box");
    if (qrBox) {
      qrBox.replaceChildren();
      qrBox.classList.add("hidden");
    }
    if ($("zalo-modal-desc")) $("zalo-modal-desc").textContent = "Số điện thoại / Zalo của mình:";
    $("zalo-phone-display").textContent = clean || "Chưa có SĐT Zalo";
    $("zalo-open-link").textContent = "Mở Zalo Ngay";
    $("zalo-open-link").href = zaloId ? `https://zalo.me/${zaloId}` : "https://zalo.me/";
    $("btn-copy-zalo").textContent = "📋 Copy Số Điện Thoại";
    $("btn-copy-zalo").onclick = () => copyText(clean, "Đã copy số điện thoại Zalo!");
    $("zalo-dialog").showModal();
  }

  function openZaloQrModal(zaloQrUrl) {
    const qrBox = $("zalo-qr-box");
    if (qrBox) {
      qrBox.replaceChildren();
      if (typeof window.QRCode === "function") {
        try {
          new window.QRCode(qrBox, {
            text: zaloQrUrl,
            width: 196,
            height: 196,
            colorDark: "#0f172a",
            colorLight: "#ffffff",
            correctLevel: window.QRCode.CorrectLevel.M,
          });
          qrBox.classList.remove("hidden");
        } catch (_err) {
          qrBox.classList.add("hidden");
        }
      } else {
        qrBox.classList.add("hidden");
      }
    }
    if ($("zalo-modal-desc")) {
      $("zalo-modal-desc").textContent = "Quét mã QR bằng app Zalo trên điện thoại để kết bạn trực tiếp:";
    }
    $("zalo-phone-display").textContent = zaloQrUrl;
    $("zalo-open-link").textContent = "📱 Mở Zalo (dành cho điện thoại)";
    $("zalo-open-link").href = zaloQrUrl;
    $("btn-copy-zalo").textContent = "📋 Copy Link Zalo";
    $("btn-copy-zalo").onclick = () => copyText(zaloQrUrl, "Đã copy link Zalo!");
    $("zalo-dialog").showModal();
  }

  function openShareModal() {
    const currentUrl = window.location.href.split(/[?#]/)[0];
    $("share-url-preview").textContent = currentUrl;
    $("local-file-note").classList.toggle("hidden", window.location.protocol !== "file:");
    $("btn-native-share").classList.toggle("hidden", typeof navigator.share !== "function");
    const shareOwnerBtn = $("btn-share-owner-unlock");
    if (shareOwnerBtn) {
      const hideToggle = isLocalOwnerEnvironment();
      shareOwnerBtn.classList.toggle("hidden", hideToggle);
      shareOwnerBtn.textContent = canEditMode()
        ? "🔒 Khóa lại (xem như khách)"
        : "🔐 Chủ trang đăng nhập để sửa";
    }

    const qrBox = $("qr-container");
    qrBox.replaceChildren();
    if (typeof window.QRCode === "function") {
      try {
        new window.QRCode(qrBox, {
          text: currentUrl,
          width: 156,
          height: 156,
          colorDark: "#0f172a",
          colorLight: "#ffffff",
        });
      } catch (_err) {
        renderQrFallback(qrBox);
      }
    } else {
      renderQrFallback(qrBox);
    }

    $("share-dialog").showModal();
  }

  function renderQrFallback(box) {
    const p = document.createElement("p");
    p.style.margin = "0";
    p.style.color = "#334155";
    p.style.fontSize = "0.82rem";
    p.textContent = "Đang offline — hãy bấm nút Copy Link bên dưới để gắn lên TikTok / FB / Zalo.";
    box.appendChild(p);
  }

  // -------------------------------------------------------------------
  // Studio Chỉnh Sửa Trực Quan
  // -------------------------------------------------------------------
  function openEditor() {
    if (!requireOwnerMode()) return;
    const cfg = activeConfig;
    const p = cfg.profile || {};
    const qc = cfg.quickContacts || {};
    const drv = cfg.driveLibrary || {};
    const ab = cfg.about || {};

    $("ed-name").value = p.name || "";
    $("ed-handle").value = p.handle || "";
    $("ed-verified").checked = Boolean(p.verified);
    $("ed-categories").value = Array.isArray(p.categories) ? p.categories.join(", ") : "";
    $("ed-badge").value = p.badge || "";
    $("ed-location").value = p.location || "";
    $("ed-bio").value = p.bio || "";
    $("ed-avatar").value = p.avatar || "";
    $("ed-theme").value = cfg.theme || "rose-taphub";
    $("ed-show-edit").checked = cfg.showEditButton === true;
    $("ed-owner-pin").value = "";
    $("ed-clear-owner-pin").checked = false;
    $("ed-owner-pin-status").textContent = cfg.ownerPinHash
      ? "✓ Đã cài Mật khẩu Chủ trang (chỉ nhập ô trên nếu muốn đổi mật khẩu mới)."
      : "Chưa cài mật khẩu online — hiện chỉ bạn mở file index.html trên máy tính mới sửa được.";

    $("ed-phone").value = qc.phone || "";
    $("ed-zalo").value = qc.zaloPhone || "";
    $("ed-messenger").value = qc.messengerUrl || "";
    $("ed-email").value = qc.email || "";

    $("ed-drive-enabled").checked = drv.enabled !== false;
    $("ed-drive-title").value = drv.title || "Kho Tài Liệu Học Tập (Google Drive)";
    $("ed-drive-btn-text").value = drv.mainButtonText || "Mở Toàn Bộ Kho Drive";
    $("ed-drive-main-url").value = drv.mainFolderUrl || "";
    $("ed-drive-desc").value = drv.description || "";

    $("ed-about-enabled").checked = Boolean(ab.enabled);
    $("ed-about-title").value = ab.title || "Về mình";
    $("ed-about-tags").value = Array.isArray(ab.tags) ? ab.tags.join(", ") : "";
    $("ed-about-note").value = ab.note || "";

    draftDriveItems = cloneData(drv.items || []);
    draftLinks = cloneData(cfg.links || []);
    renderEditorDriveItems();
    renderEditorLinks();
    $("editor-dialog").showModal();
  }

  function createFieldInput(labelText, type, value, placeholder, onInput) {
    const label = document.createElement("label");
    label.className = "field";
    const span = document.createElement("span");
    span.textContent = labelText;
    const input = document.createElement("input");
    input.type = type;
    input.value = value || "";
    input.placeholder = placeholder || "";
    input.addEventListener("input", () => onInput(input.value));
    label.appendChild(span);
    label.appendChild(input);
    return label;
  }

  function renderEditorDriveItems() {
    const container = $("ed-drive-items-container");
    container.replaceChildren();

    draftDriveItems.forEach((doc, idx) => {
      const card = document.createElement("div");
      card.className = "ed-link-item";

      const top = document.createElement("div");
      top.className = "ed-link-top";

      const select = document.createElement("select");
      Object.entries(DOC_TYPES).forEach(([key, meta]) => {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = `${meta.label} — ${meta.name}`;
        if (doc.type === key) opt.selected = true;
        select.appendChild(opt);
      });
      select.addEventListener("change", () => {
        draftDriveItems[idx].type = select.value;
      });

      const controls = document.createElement("div");
      controls.className = "ed-link-controls";

      const btnUp = document.createElement("button");
      btnUp.type = "button";
      btnUp.className = "mini-btn";
      btnUp.textContent = "↑";
      btnUp.disabled = idx === 0;
      btnUp.addEventListener("click", () => {
        [draftDriveItems[idx - 1], draftDriveItems[idx]] = [draftDriveItems[idx], draftDriveItems[idx - 1]];
        renderEditorDriveItems();
      });

      const btnDown = document.createElement("button");
      btnDown.type = "button";
      btnDown.className = "mini-btn";
      btnDown.textContent = "↓";
      btnDown.disabled = idx === draftDriveItems.length - 1;
      btnDown.addEventListener("click", () => {
        [draftDriveItems[idx + 1], draftDriveItems[idx]] = [draftDriveItems[idx], draftDriveItems[idx + 1]];
        renderEditorDriveItems();
      });

      const btnDel = document.createElement("button");
      btnDel.type = "button";
      btnDel.className = "mini-btn del";
      btnDel.textContent = "Xóa";
      btnDel.addEventListener("click", () => {
        draftDriveItems.splice(idx, 1);
        renderEditorDriveItems();
      });

      controls.appendChild(btnUp);
      controls.appendChild(btnDown);
      controls.appendChild(btnDel);
      top.appendChild(select);
      top.appendChild(controls);

      const grid = document.createElement("div");
      grid.className = "field-grid-2";
      grid.appendChild(
        createFieldInput("Tên tài liệu / Thư mục", "text", doc.title, "Ví dụ: Đề cương Kinh tế vi mô", (v) => {
          draftDriveItems[idx].title = v;
        })
      );
      grid.appendChild(
        createFieldInput("Môn học / Nhãn", "text", doc.subject, "Ví dụ: Toán cao cấp", (v) => {
          draftDriveItems[idx].subject = v;
        })
      );

      card.appendChild(top);
      card.appendChild(grid);
      card.appendChild(
        createFieldInput("Mô tả ngắn", "text", doc.description, "Slide + bài tập có đáp án...", (v) => {
          draftDriveItems[idx].description = v;
        })
      );
      card.appendChild(
        createFieldInput("Link Google Drive", "url", doc.url, "https://drive.google.com/...", (v) => {
          draftDriveItems[idx].url = v;
        })
      );
      container.appendChild(card);
    });
  }

  function renderEditorLinks() {
    const container = $("ed-links-container");
    container.replaceChildren();

    draftLinks.forEach((lnk, idx) => {
      const card = document.createElement("div");
      card.className = "ed-link-item";

      const top = document.createElement("div");
      top.className = "ed-link-top";

      const select = document.createElement("select");
      Object.entries(PLATFORM_LABELS).forEach(([key, label]) => {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = label;
        if (lnk.platform === key) opt.selected = true;
        select.appendChild(opt);
      });
      select.addEventListener("change", () => {
        draftLinks[idx].platform = select.value;
      });

      const controls = document.createElement("div");
      controls.className = "ed-link-controls";

      const hlLabel = document.createElement("label");
      hlLabel.className = "checkbox-field";
      const hlCheck = document.createElement("input");
      hlCheck.type = "checkbox";
      hlCheck.checked = Boolean(lnk.highlight);
      hlCheck.addEventListener("change", () => {
        draftLinks[idx].highlight = hlCheck.checked;
      });
      hlLabel.appendChild(hlCheck);
      hlLabel.appendChild(document.createTextNode("Nổi bật"));

      const btnUp = document.createElement("button");
      btnUp.type = "button";
      btnUp.className = "mini-btn";
      btnUp.textContent = "↑";
      btnUp.disabled = idx === 0;
      btnUp.addEventListener("click", () => {
        [draftLinks[idx - 1], draftLinks[idx]] = [draftLinks[idx], draftLinks[idx - 1]];
        renderEditorLinks();
      });

      const btnDown = document.createElement("button");
      btnDown.type = "button";
      btnDown.className = "mini-btn";
      btnDown.textContent = "↓";
      btnDown.disabled = idx === draftLinks.length - 1;
      btnDown.addEventListener("click", () => {
        [draftLinks[idx + 1], draftLinks[idx]] = [draftLinks[idx], draftLinks[idx + 1]];
        renderEditorLinks();
      });

      const btnDel = document.createElement("button");
      btnDel.type = "button";
      btnDel.className = "mini-btn del";
      btnDel.textContent = "Xóa";
      btnDel.addEventListener("click", () => {
        draftLinks.splice(idx, 1);
        renderEditorLinks();
      });

      controls.appendChild(hlLabel);
      controls.appendChild(btnUp);
      controls.appendChild(btnDown);
      controls.appendChild(btnDel);

      top.appendChild(select);
      top.appendChild(controls);

      const grid = document.createElement("div");
      grid.className = "field-grid-2";
      grid.appendChild(
        createFieldInput("Tiêu đề nút", "text", lnk.title, "Ví dụ: Kênh TikTok của mình", (v) => {
          draftLinks[idx].title = v;
        })
      );
      grid.appendChild(
        createFieldInput("Mô tả ngắn", "text", lnk.subtitle, "Xem video & follow mình nhé", (v) => {
          draftLinks[idx].subtitle = v;
        })
      );

      card.appendChild(top);
      card.appendChild(grid);
      card.appendChild(
        createFieldInput("Đường dẫn (URL)", "url", lnk.url, "https://...", (v) => {
          draftLinks[idx].url = v;
        })
      );
      container.appendChild(card);
    });
  }

  function collectEditorConfig() {
    const tags = $("ed-about-tags")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const selectedTheme = $("ed-theme").value;
    const customStyle = cloneData(activeConfig.customStyle || {});
    if (selectedTheme !== activeConfig.theme) {
      customStyle.useCustomColors = false;
    }

    const cats = $("ed-categories")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const newPin = $("ed-owner-pin").value.trim();
    const clearPin = $("ed-clear-owner-pin").checked;
    let nextOwnerPinHash = String(activeConfig.ownerPinHash || "");
    if (clearPin) {
      nextOwnerPinHash = "";
    } else if (newPin) {
      nextOwnerPinHash = sha256Hex(newPin);
    }

    return {
      theme: selectedTheme,
      customStyle,
      showEditButton: $("ed-show-edit").checked,
      ownerPinHash: nextOwnerPinHash,
      githubSync: cloneData((activeConfig && activeConfig.githubSync) || (DEFAULT_CONFIG && DEFAULT_CONFIG.githubSync) || {}),
      profile: {
        name: $("ed-name").value.trim() || "Tên Của Bạn",
        handle: $("ed-handle").value.trim(),
        verified: $("ed-verified").checked,
        categories: cats,
        badge: $("ed-badge").value.trim(),
        bio: $("ed-bio").value.trim(),
        location: $("ed-location").value.trim(),
        avatar: $("ed-avatar").value.trim(),
      },
      quickContacts: {
        phone: $("ed-phone").value.trim(),
        zaloPhone: $("ed-zalo").value.trim(),
        messengerUrl: $("ed-messenger").value.trim(),
        email: $("ed-email").value.trim(),
      },
      driveLibrary: {
        enabled: $("ed-drive-enabled").checked,
        title: $("ed-drive-title").value.trim() || "Kho Tài Liệu Học Tập (Google Drive)",
        description: $("ed-drive-desc").value.trim(),
        mainFolderUrl: $("ed-drive-main-url").value.trim(),
        mainButtonText: $("ed-drive-btn-text").value.trim() || "Mở Toàn Bộ Kho Drive",
        items: cloneData(draftDriveItems),
      },
      music: cloneData(activeConfig.music || {}),
      showcase: cloneData(activeConfig.showcase || { enabled: true, title: "Sản phẩm & Gợi ý nổi bật", items: [] }),
      links: cloneData(draftLinks),
      about: {
        enabled: $("ed-about-enabled").checked,
        title: $("ed-about-title").value.trim() || "Về mình",
        tags,
        note: $("ed-about-note").value.trim(),
      },
    };
  }

  function applyEditorToPreview() {
    if (!requireOwnerMode()) return;
    activeConfig = collectEditorConfig();
    persistPreviewConfig({ immediateSync: true });
    renderAll();
    if (!hasActiveGitHubSync()) {
      notifyLocalSave("Đã cập nhật thông tin!");
    }
  }

  function serializeConfigFile(cfg) {
    const cleanCfg = cloneData(cfg);
    if (cleanCfg && cleanCfg.music && typeof cleanCfg.music.src === "string" && cleanCfg.music.src.startsWith(IDB_SRC_PREFIX)) {
      cleanCfg.music.src = cleanCfg.music.src.slice(IDB_SRC_PREFIX.length);
    }
    return (
      "/**\n" +
      " * CẤU HÌNH TRANG BIO LINK CÁ NHÂN & KHO TÀI LIỆU DRIVE (DỰ ÁN 3)\n" +
      " * Chép đè file này vào thư mục DU_AN_3 rồi đẩy lên GitHub Pages.\n" +
      " */\n" +
      "window.PROFILE_CONFIG = " +
      JSON.stringify(cleanCfg, null, 2) +
      ";\n"
    );
  }

  function exportConfigBlobFile(cfgOverride = null) {
    const content = serializeConfigFile(cfgOverride || activeConfig);
    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "profile-config.js";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    const cfg = cfgOverride || activeConfig;
    const mu = cfg && cfg.music;
    if (mu && mu.enabled && localTempAudioName && mu.src === localTempAudioName) {
      showToast(`Đã tải profile-config.js! Nhớ chép thêm file "${localTempAudioName}" vào thư mục DU_AN_3 khi đẩy GitHub.`);
    } else {
      showToast("Đã tải file profile-config.js mới!");
    }
  }

  function downloadConfigFile() {
    if (!requireOwnerMode()) return;
    exportConfigBlobFile(activeConfig);
  }

  function resizeImageToDataUrl(file, maxSize, cropSquare, quality, callback) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (cropSquare) {
          canvas.width = maxSize;
          canvas.height = maxSize;
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, maxSize, maxSize);
        } else {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
        callback(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function handleAvatarFileSelect(file) {
    resizeImageToDataUrl(file, 320, true, 0.86, (dataUrl) => {
      $("ed-avatar").value = dataUrl;
      showToast("Đã nạp ảnh đại diện (tự cắt vuông & nén nhẹ)!");
    });
  }

  // -------------------------------------------------------------------
  // Hộp thoại Chèn Ảnh Đại Diện & Ảnh Nền Nhanh
  // -------------------------------------------------------------------
  function refreshMediaDialogPreview() {
    const avUrl = (activeConfig.profile && activeConfig.profile.avatar) || "";
    const avImg = $("md-avatar-preview");
    const avEmpty = $("md-avatar-empty");
    avEmpty.textContent = getInitials(activeConfig.profile && activeConfig.profile.name);
    if (avUrl.trim()) {
      avImg.src = avUrl.trim();
      avImg.classList.remove("hidden");
      avEmpty.classList.add("hidden");
    } else {
      avImg.classList.add("hidden");
      avEmpty.classList.remove("hidden");
    }
  }

  function openMediaDialog() {
    if (!requireOwnerMode()) return;
    const p = activeConfig.profile || {};
    const cs = activeConfig.customStyle || {};
    $("md-avatar-url").value = p.avatar || "";
    if ($("md-cover-url")) $("md-cover-url").value = cs.heroCoverImage || "";
    $("md-bg-url").value = cs.bgImage || "";
    $("md-bg-overlay-color").value = cs.bgOverlayColor || "#080c16";
    $("md-bg-overlay-color-hex").textContent = cs.bgOverlayColor || "#080c16";
    $("md-bg-overlay").value = String(cs.bgOverlay ?? 55);
    $("md-bg-overlay-val").textContent = String(cs.bgOverlay ?? 55);
    $("md-bg-blur").value = String(cs.bgBlur ?? 2);
    $("md-bg-blur-val").textContent = String(cs.bgBlur ?? 2);
    refreshMediaDialogPreview();
    $("media-dialog").showModal();
  }

  function syncMediaDialogToConfig() {
    if (!activeConfig.profile) activeConfig.profile = {};
    if (!activeConfig.customStyle) activeConfig.customStyle = {};
    activeConfig.profile.avatar = $("md-avatar-url").value.trim();
    if ($("md-cover-url")) activeConfig.customStyle.heroCoverImage = $("md-cover-url").value.trim();
    activeConfig.customStyle.bgImage = $("md-bg-url").value.trim();
    activeConfig.customStyle.bgOverlayColor = $("md-bg-overlay-color").value || "#080c16";
    $("md-bg-overlay-color-hex").textContent = activeConfig.customStyle.bgOverlayColor;
    activeConfig.customStyle.bgOverlay = Number($("md-bg-overlay").value);
    activeConfig.customStyle.bgBlur = Number($("md-bg-blur").value);
    $("md-bg-overlay-val").textContent = $("md-bg-overlay").value;
    $("md-bg-blur-val").textContent = $("md-bg-blur").value;
    refreshMediaDialogPreview();
    persistPreviewConfig();
    renderAll();
  }

  // -------------------------------------------------------------------
  // Hộp thoại Cài Bài Hát (MP3 từ máy hoặc Link nhạc)
  // -------------------------------------------------------------------
  function floatToInt16(floatArr) {
    const out = new Int16Array(floatArr.length);
    for (let i = 0; i < floatArr.length; i += 1) {
      const s = Math.max(-1, Math.min(1, floatArr[i]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return out;
  }

  async function convertArrayBufferToMp3Blob(arrayBuffer, targetMaxBytes = 0) {
    if (typeof window.lamejs === "undefined" || !window.lamejs.Mp3Encoder) {
      throw new Error("Bộ chuyển MP3 chưa tải xong hoặc đang offline. Bạn vẫn có thể phát trực tiếp file .mp4 nhé!");
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      throw new Error("Trình duyệt không hỗ trợ giải mã âm thanh Web Audio.");
    }
    const ctx = new AudioCtx();
    let decoded;
    try {
      decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    } finally {
      if (ctx.close) ctx.close().catch(() => {});
    }

    let bitrateKbps = 128;
    let channels = Math.min(2, Math.max(1, decoded.numberOfChannels));
    let targetSampleRate = [32000, 44100, 48000].includes(decoded.sampleRate) ? decoded.sampleRate : 44100;

    if (targetMaxBytes > 0) {
      const durationSec = Math.max(1, decoded.duration || 180);
      const maxKbps = Math.floor((targetMaxBytes * 0.92 * 8) / durationSec / 1000);
      const validRates = [128, 112, 96, 80, 64, 48, 32];
      bitrateKbps = validRates.find((r) => r <= maxKbps) || 32;
      if (bitrateKbps < 64) {
        channels = 1;
        targetSampleRate = 32000;
      }
    }

    let bufferToEncode = decoded;
    if (decoded.sampleRate !== targetSampleRate || decoded.numberOfChannels !== channels) {
      const offline = new OfflineAudioContext(channels, Math.ceil(decoded.duration * targetSampleRate), targetSampleRate);
      const srcNode = offline.createBufferSource();
      srcNode.buffer = decoded;
      srcNode.connect(offline.destination);
      srcNode.start(0);
      bufferToEncode = await offline.startRendering();
    }

    const enc = new window.lamejs.Mp3Encoder(channels, bufferToEncode.sampleRate, bitrateKbps);
    const left = floatToInt16(bufferToEncode.getChannelData(0));
    const right = channels === 2 ? floatToInt16(bufferToEncode.getChannelData(1)) : null;

    const chunks = [];
    const blockSize = 1152;
    for (let i = 0; i < left.length; i += blockSize) {
      const lChunk = left.subarray(i, i + blockSize);
      const buf = right
        ? enc.encodeBuffer(lChunk, right.subarray(i, i + blockSize))
        : enc.encodeBuffer(lChunk);
      if (buf.length > 0) chunks.push(new Uint8Array(buf));
    }
    const tail = enc.flush();
    if (tail.length > 0) chunks.push(new Uint8Array(tail));

    return new Blob(chunks, { type: "audio/mpeg" });
  }

  function setDialogMusicPreview(audioUrl) {
    const box = $("mu-preview-box");
    const audio = $("mu-preview-audio");
    if (!audioUrl) {
      audio.pause();
      audio.removeAttribute("src");
      box.classList.add("hidden");
      return;
    }
    audio.src = audioUrl;
    box.classList.remove("hidden");
  }

  function updateMusicSourceHint() {
    const val = $("mu-src").value.trim();
    const hint = $("mu-source-hint");
    if (!val) {
      hint.textContent = "Khuyên dùng cho bài 50MB+: up bài hát lên Google Drive (chế độ Ai có liên kết đều xem được) rồi dán link /file/d/... vào đây! Hoặc chọn file từ máy (tối đa 50MB).";
      return;
    }
    const useTemp = localTempAudioUrl && localTempAudioName && val === localTempAudioName;
    const parsed = parseMusicSource(useTemp ? localTempAudioUrl : val);
    if (parsed.mode === "embed") {
      if (parsed.provider === "Google Drive") {
        hint.textContent = "✓ Link Google Drive hợp lệ (phát được file 50MB+ trên mọi thiết bị & lưu web siêu nhẹ). Nhớ bật quyền 'Bất kỳ ai có đường liên kết' trên Drive rồi bấm '✔ Lưu & Phát nhạc'!";
      } else {
        hint.textContent = `ℹ Link ${parsed.provider} phát qua khung ${parsed.provider} nhúng (YouTube/Spotify chặn trình duyệt tách thẳng sang .MP3). Muốn phát file 50MB dùng link Google Drive hoặc chọn file từ máy.`;
      }
    } else if (parsed.mode === "unsupported") {
      hint.textContent = `⚠ ${parsed.message}`;
    } else if (parsed.mode === "audio") {
      if (val.startsWith("data:") || useTemp) {
        hint.textContent = "✓ File nhạc <= 5MB lưu & đồng bộ trực tiếp lên web (tự tối ưu nhẹ khi cần để mọi người vào trang nghe ngay); bài > 5MB–50MB nên dùng link Google Drive!";
      } else if (/\.mp4(\?|$)/i.test(val)) {
        hint.textContent = "ℹ Link MP4 trực tiếp — bấm '🔄 Chuyển MP3 & Phát luôn' để đổi sang MP3 và lưu phát ngay!";
      } else {
        hint.textContent = "✓ Nguồn âm thanh trực tiếp — sẵn sàng lưu và phát trên Bio.";
      }
    } else {
      hint.textContent = "⚠ Đường dẫn chưa hợp lệ — hãy dán link Google Drive (/file/d/...), YouTube, Spotify hoặc link .mp3/.mp4.";
    }
  }

  function openMusicDialog(addNew = false) {
    if (!requireOwnerMode()) return;
    musicDialogAddMode = Boolean(addNew);
    const mu = normalizeMusicConfig(activeConfig.music || {});
    if ($("btn-mu-open-drive")) {
      const drvUrl = sanitizeUrl(activeConfig.driveLibrary && activeConfig.driveLibrary.mainFolderUrl);
      if (drvUrl) $("btn-mu-open-drive").href = drvUrl;
    }
    if (musicDialogAddMode) {
      $("mu-enabled").checked = true;
      $("mu-title").value = "";
      $("mu-artist").value = "";
      $("mu-src").value = "";
      $("mu-loop").checked = mu.loop !== false;
      $("mu-autoplay").checked = mu.autoplayOnInteract !== false;
      setDialogMusicPreview("");
    } else {
      const initialSrc = String(mu.src || "");
      $("mu-enabled").checked = initialSrc ? mu.enabled !== false : true;
      $("mu-title").value = mu.title || "";
      $("mu-artist").value = mu.artist || "";
      $("mu-src").value = initialSrc.startsWith(IDB_SRC_PREFIX) ? initialSrc.slice(IDB_SRC_PREFIX.length) : initialSrc;
      $("mu-loop").checked = mu.loop !== false;
      $("mu-autoplay").checked = mu.autoplayOnInteract !== false;

      const previewUrl = localTempAudioUrl && localTempAudioName && ($("mu-src").value === localTempAudioName || initialSrc.startsWith(IDB_SRC_PREFIX))
        ? localTempAudioUrl
        : sanitizeAudioSrc($("mu-src").value);
      const parsed = parseMusicSource(previewUrl);
      if (parsed.mode === "audio") {
        setDialogMusicPreview(parsed.audioUrl);
      } else {
        setDialogMusicPreview("");
      }
    }
    updateMusicSourceHint();
    $("music-dialog").showModal();
  }

  function pushConvertedMp3IntoPlayer(srcValueToSave) {
    autoplayUserPaused = false;
    activeConfig.music = {
      enabled: true,
      title: $("mu-title").value.trim() || "Nhạc nền MP3",
      artist: $("mu-artist").value.trim(),
      src: srcValueToSave,
      loop: $("mu-loop").checked,
      autoplayOnInteract: $("mu-autoplay").checked,
    };
    persistPreviewConfig({ immediateSync: true });
    renderAll();
    $("music-dialog").close();

    const audioEl = $("bio-audio-el");
    if (audioEl && audioEl.src) {
      audioEl.currentTime = 0;
      audioEl.play().catch(() => {});
    }
    showToast("Đã chuyển sang MP3 và lưu cố định vào máy phát nhạc!");
  }

  async function applyMp3BlobToMusicDialog(mp3Blob, mp3Name) {
    const newBlobUrl = URL.createObjectURL(mp3Blob);
    if (previewMp3BlobUrl && previewMp3BlobUrl !== localTempAudioUrl) {
      URL.revokeObjectURL(previewMp3BlobUrl);
    }
    if (localTempAudioUrl && localTempAudioUrl !== previewMp3BlobUrl) {
      URL.revokeObjectURL(localTempAudioUrl);
    }
    previewMp3BlobUrl = newBlobUrl;
    localTempAudioUrl = newBlobUrl;
    localTempAudioName = mp3Name;

    let srcValueToSave = mp3Name;
    let dataUrlOpt = "";
    if (mp3Blob.size <= MAX_EMBED_AUDIO_BYTES) {
      try {
        dataUrlOpt = await blobToDataUrl(mp3Blob);
        srcValueToSave = dataUrlOpt;
      } catch (_err) {
        srcValueToSave = mp3Name;
      }
    }

    await saveAudioBlobToIdb(mp3Blob, mp3Name, dataUrlOpt);
    $("mu-src").value = srcValueToSave;
    setDialogMusicPreview(dataUrlOpt || newBlobUrl);
    updateMusicSourceHint();
    pushConvertedMp3IntoPlayer(srcValueToSave);
  }

  async function handleMusicFileSelect(file) {
    if (!file) return;
    if (file.size > MAX_LOCAL_AUDIO_BYTES) {
      showToast(`⚠ File ${(file.size / 1048576).toFixed(1)}MB vượt giới hạn 50MB trên máy — hãy up lên Google Drive rồi dán link /file/d/... vào ô nhạc!`);
      return;
    }
    lastPickedMediaFile = file;
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const curTitle = $("mu-title").value.trim();
    if (!curTitle || (curTitle === "Bài hát yêu thích" && !$("mu-src").value.trim())) {
      $("mu-title").value = baseName;
    }
    $("mu-enabled").checked = true;

    const newBlobUrl = URL.createObjectURL(file);
    if (localTempAudioUrl && localTempAudioUrl !== previewMp3BlobUrl) {
      URL.revokeObjectURL(localTempAudioUrl);
    }
    localTempAudioUrl = newBlobUrl;
    localTempAudioName = file.name;

    const isMp4OrVideo = /\.(mp4|webm|mov|m4a|wav)$/i.test(file.name) || (file.type || "").startsWith("video/");
    $("mu-src").value = file.name;
    setDialogMusicPreview(localTempAudioUrl);
    updateMusicSourceHint();

    if (!isMp4OrVideo && file.size <= MAX_EMBED_AUDIO_BYTES) {
      try {
        const dataUrl = await blobToDataUrl(file);
        await saveAudioBlobToIdb(file, file.name, dataUrl);
        if (localTempAudioName === file.name) {
          $("mu-src").value = dataUrl;
          setDialogMusicPreview(dataUrl);
          updateMusicSourceHint();
        }
        showToast(`Đã nạp file "${file.name}"!`);
        return;
      } catch (_err) {
        // Tiếp tục lưu dưới dạng Blob trong IndexedDB
      }
    }

    await saveAudioBlobToIdb(file, file.name, "");
    if (isMp4OrVideo) {
      showToast(`Đã nạp "${file.name}". Bấm '🔄 Chuyển MP3 & Phát luôn' để đổi sang MP3 và lưu phát ngay!`);
    } else {
      showToast(`Đã nạp "${file.name}" (${(file.size / 1048576).toFixed(1)} MB) — bấm '✔ Lưu & Phát nhạc' để lưu lại.`);
    }
  }

  async function convertCurrentSourceToMp3() {
    if (!requireOwnerMode()) return;
    const btn = $("btn-mu-convert-mp3");
    const srcVal = $("mu-src").value.trim();
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "⏳ Đang chuyển MP3...";

    try {
      let ab = null;
      let outBaseName = ($("mu-title").value.trim() || "nhac_chuyen_doi").replace(/[^\w\s-]/g, "").trim() || "nhac_chuyen_doi";

      if (lastPickedMediaFile && (!srcVal || srcVal === localTempAudioName || srcVal === lastPickedMediaFile.name)) {
        ab = await lastPickedMediaFile.arrayBuffer();
        outBaseName = (lastPickedMediaFile.name || outBaseName).replace(/\.[^.]+$/, "") || outBaseName;
      } else if (/^https?:\/\//i.test(srcVal)) {
        const parsed = parseMusicSource(srcVal);
        if (parsed.mode === "embed") {
          clearAudioBlobFromIdb();
          activeConfig.music = {
            enabled: true,
            title: $("mu-title").value.trim() || `Nhạc ${parsed.provider}`,
            artist: $("mu-artist").value.trim(),
            src: srcVal,
            loop: $("mu-loop").checked,
            autoplayOnInteract: $("mu-autoplay").checked,
          };
          persistPreviewConfig({ immediateSync: true });
          renderAll();
          $("music-dialog").close();
          notifyLocalSave(
            parsed.provider === "Google Drive"
              ? "Đã gắn nhạc Google Drive (hỗ trợ 50MB+)!"
              : `${parsed.provider} phát qua khung nhúng!`
          );
          return;
        }
        if (parsed.mode === "unsupported") {
          throw new Error(
            "Link TikTok bị chặn tải trực tiếp trên trình duyệt (CORS). Hãy tải video .mp4 về máy rồi chọn vào ô bên dưới để đổi sang MP3!"
          );
        }
        const resp = await fetch(srcVal);
        if (!resp.ok) throw new Error(`Không tải được link (${resp.status}).`);
        ab = await resp.arrayBuffer();
      } else {
        throw new Error("Hãy dán link .mp4 trực tiếp (hoặc chọn file MP4) trước khi chuyển MP3.");
      }

      const mp3Blob = await convertArrayBufferToMp3Blob(ab);
      await applyMp3BlobToMusicDialog(mp3Blob, `${outBaseName}.mp3`);
    } catch (err) {
      showToast(err && err.message ? err.message : "Link này chặn CORS từ trình duyệt — hãy thử link .mp4 trực tiếp hoặc chọn file từ máy.");
    } finally {
      btn.disabled = false;
      btn.textContent = origText;
    }
  }

  // -------------------------------------------------------------------
  // Thêm / Sửa / Xóa Nhanh trực tiếp ngoài màn hình
  // -------------------------------------------------------------------
  function openQuickLinkDialog(index = -1) {
    if (!requireOwnerMode()) return;
    editingLinkIndex = index;
    const isEdit = index >= 0 && Array.isArray(activeConfig.links) && activeConfig.links[index];
    const item = isEdit
      ? activeConfig.links[index]
      : { platform: "tiktok", title: "", subtitle: "", url: "https://", highlight: false };

    $("quick-link-title").textContent = isEdit ? "✏️ Sửa liên kết" : "➕ Thêm liên kết mới";
    $("ql-platform").value = PLATFORM_LABELS[item.platform] ? item.platform : "website";
    $("ql-title").value = item.title || "";
    $("ql-subtitle").value = item.subtitle || "";
    $("ql-url").value = item.url || "https://";
    if ($("ql-img")) $("ql-img").value = item.img || "";
    $("ql-highlight").checked = Boolean(item.highlight);
    $("quick-link-dialog").showModal();
  }

  function openQuickDriveDialog(index = -1) {
    if (!requireOwnerMode()) return;
    editingDriveIndex = index;
    const items = (activeConfig.driveLibrary && activeConfig.driveLibrary.items) || [];
    const isEdit = index >= 0 && items[index];
    const item = isEdit
      ? items[index]
      : { type: "folder", subject: "", title: "", description: "", url: "https://drive.google.com/" };

    $("quick-drive-title").textContent = isEdit ? "✏️ Sửa tài liệu Drive" : "➕ Thêm tài liệu Drive mới";
    $("qd-type").value = DOC_TYPES[item.type] ? item.type : "folder";
    $("qd-subject").value = item.subject || "";
    $("qd-title").value = item.title || "";
    $("qd-desc").value = item.description || "";
    $("qd-url").value = item.url || "https://drive.google.com/";
    $("quick-drive-dialog").showModal();
  }

  function openQuickShowcaseDialog(index = -1) {
    if (!requireOwnerMode()) return;
    editingShowcaseIndex = index;
    const items = (activeConfig.showcase && activeConfig.showcase.items) || [];
    const isEdit = index >= 0 && items[index];
    const item = isEdit
      ? items[index]
      : { platform: "tiktok", img: "", badge: "TikTok Shop", price: "", title: "", url: "https://", video: "", hot: false };

    const detectedPlat = getShowcaseItemPlatform(item);
    $("quick-showcase-title").textContent = isEdit ? "✏️ Sửa sản phẩm tiếp thị liên kết" : "🛍️ Thêm sản phẩm tiếp thị liên kết";
    if ($("qs-platform")) $("qs-platform").value = isEdit ? detectedPlat : "tiktok";
    $("qs-img").value = item.img || "";
    $("qs-badge").value = item.badge || (isEdit && detectedPlat !== "other" ? getAffiliatePlatformLabel(detectedPlat) : "");
    $("qs-price").value = item.price || "";
    $("qs-title").value = item.title || "";
    $("qs-url").value = item.url || "https://";
    $("qs-video").value = item.video || "";
    $("qs-hot").checked = Boolean(item.hot);
    $("quick-showcase-dialog").showModal();
  }

  function openConfirmDelete(itemLabel, onConfirm) {
    if (!requireOwnerMode()) return;
    $("confirm-delete-message").textContent = `Bạn có chắc muốn xóa "${itemLabel}" không?`;
    pendingDeleteAction = onConfirm;
    $("confirm-delete-dialog").showModal();
  }

  function bindEvents() {
    $("btn-share-top").addEventListener("click", openShareModal);

    $("btn-open-theme").addEventListener("click", openThemeDialog);
    $("btn-open-music").addEventListener("click", openMusicDialog);
    $("btn-edit-avatar").addEventListener("click", openMediaDialog);
    if ($("btn-edit-cover")) $("btn-edit-cover").addEventListener("click", openMediaDialog);
    if ($("btn-links-layout-cycle")) {
      $("btn-links-layout-cycle").addEventListener("click", () => {
        if (!requireOwnerMode()) return;
        if (!activeConfig.customStyle) activeConfig.customStyle = {};
        const cur = activeConfig.customStyle.linksLayout || "list";
        const idx = LINKS_LAYOUTS.findIndex((l) => l.id === cur);
        const next = LINKS_LAYOUTS[(idx + 1) % LINKS_LAYOUTS.length];
        activeConfig.customStyle.linksLayout = next.id;
        persistPreviewConfig({ immediateSync: true });
        renderAll();
        notifyLocalSave(`Đã đổi ${next.label}!`);
      });
    }
    $("btn-music-edit-inline").addEventListener("click", () => openMusicDialog(false));
    $("btn-music-edit-embed").addEventListener("click", () => openMusicDialog(false));
    $("btn-music-empty-add").addEventListener("click", () => openMusicDialog(false));
    if ($("btn-music-add-inline")) $("btn-music-add-inline").addEventListener("click", () => openMusicDialog(true));
    if ($("btn-music-add-embed")) $("btn-music-add-embed").addEventListener("click", () => openMusicDialog(true));
    if ($("btn-music-prev")) {
      $("btn-music-prev").addEventListener("click", () => {
        const mu = normalizeMusicConfig(activeConfig.music || {});
        switchMusicTrack(mu.activeTrackIndex - 1, true);
      });
    }
    if ($("btn-music-next")) {
      $("btn-music-next").addEventListener("click", () => {
        const mu = normalizeMusicConfig(activeConfig.music || {});
        switchMusicTrack(mu.activeTrackIndex + 1, true);
      });
    }
    $("btn-save-top").addEventListener("click", openGitHubSyncDialog);
    $("btn-open-editor").addEventListener("click", openEditor);
    $("btn-quick-add-link").addEventListener("click", () => openQuickLinkDialog(-1));
    $("btn-quick-add-drive").addEventListener("click", () => openQuickDriveDialog(-1));
    $("btn-quick-add-showcase").addEventListener("click", () => openQuickShowcaseDialog(-1));
    if ($("btn-showcase-empty-add")) {
      $("btn-showcase-empty-add").addEventListener("click", () => openQuickShowcaseDialog(-1));
    }

    // Chuyển tab phân mục Giới thiệu / Kho Drive / Sản phẩm
    document.querySelectorAll(".bio-seg-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeBioTab = btn.dataset.bioTab || "all";
        if (activeBioTab === "shop") {
          renderShowcase(activeConfig.showcase || {});
        }
        applyBioTabState();
      });
    });

    document.querySelectorAll(".sticky-jump-pills .jump-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        if (activeBioTab !== "all") {
          activeBioTab = "all";
          applyBioTabState();
        }
      });
    });

    // Tự nhận diện sàn tiếp thị liên kết khi dán link sản phẩm
    const defaultAffBadges = new Set(["", "tiktok", "tiktok shop", "shopee", "lazada", "tiki"]);
    if ($("qs-url")) {
      $("qs-url").addEventListener("input", () => {
        const detected = detectAffiliatePlatform($("qs-url").value);
        if (!detected) return;
        if ($("qs-platform")) $("qs-platform").value = detected;
        const curBadge = ($("qs-badge").value || "").trim().toLowerCase();
        if (defaultAffBadges.has(curBadge)) {
          $("qs-badge").value = getAffiliatePlatformLabel(detected);
        }
      });
    }
    if ($("qs-platform")) {
      $("qs-platform").addEventListener("change", () => {
        const val = $("qs-platform").value;
        const curBadge = ($("qs-badge").value || "").trim().toLowerCase();
        if (defaultAffBadges.has(curBadge)) {
          $("qs-badge").value = val === "other" ? "" : getAffiliatePlatformLabel(val);
        }
      });
    }

    // Sticky mini bar khi cuộn trang
    window.addEventListener("scroll", () => {
      const bar = $("sticky-bio-bar");
      if (bar) bar.classList.toggle("stuck", window.scrollY > 230);
    }, { passive: true });

    $("qs-img-file").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      resizeImageToDataUrl(file, 480, true, 0.84, (dataUrl) => {
        $("qs-img").value = dataUrl;
        showToast("Đã nạp ảnh thẻ!");
      });
    });

    if ($("qs-qr-file")) {
      $("qs-qr-file").addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = "";
        if (!file) return;
        try {
          const decoded = await decodeQrFromImageFile(file);
          const clean = sanitizeUrl(decoded) || decoded;
          $("qs-url").value = clean;
          $("qs-url").dispatchEvent(new Event("input"));
          showToast("✅ Đã chuyển ảnh QR sang link sản phẩm!");
        } catch (err) {
          showToast("⚠ " + (err.message || "Không giải mã được ảnh QR."));
        }
      });
    }

    function saveQuickShowcase(alsoDownloadFile) {
      if (!requireOwnerMode()) return;
      const titleVal = $("qs-title").value.trim();
      const urlVal = $("qs-url").value.trim();
      if (!titleVal || !urlVal) {
        showToast("Vui lòng nhập Tên sản phẩm và Link tiếp thị.");
        return;
      }
      if (!activeConfig.showcase) {
        activeConfig.showcase = { enabled: true, title: "Sản phẩm & Gợi ý nổi bật", items: [] };
      }
      activeConfig.showcase.enabled = true;
      if (!Array.isArray(activeConfig.showcase.items)) {
        activeConfig.showcase.items = [];
      }
      const existing = activeConfig.showcase.items[editingShowcaseIndex];
      const badgeVal = $("qs-badge").value.trim();
      const platVal = ($("qs-platform") && $("qs-platform").value) || detectAffiliatePlatform(urlVal, badgeVal) || "other";
      const entry = {
        id: editingShowcaseIndex >= 0 && existing ? existing.id : "sc-" + Date.now(),
        platform: platVal,
        img: $("qs-img").value.trim(),
        badge: badgeVal,
        price: $("qs-price").value.trim(),
        title: titleVal,
        url: urlVal,
        video: $("qs-video").value.trim(),
        hot: $("qs-hot").checked,
      };
      if (editingShowcaseIndex >= 0 && existing) {
        activeConfig.showcase.items[editingShowcaseIndex] = entry;
      } else {
        activeConfig.showcase.items.push(entry);
      }
      if (activeBioTab === "drive") activeBioTab = "shop";
      persistPreviewConfig({ immediateSync: true });
      renderAll();
      $("quick-showcase-dialog").close();
      if (alsoDownloadFile) {
        downloadConfigFile();
      } else {
        showToast(editingShowcaseIndex >= 0 ? "Đã cập nhật sản phẩm!" : "Đã thêm sản phẩm tiếp thị liên kết!");
      }
    }

    $("quick-showcase-form").addEventListener("submit", (e) => {
      e.preventDefault();
      saveQuickShowcase(false);
    });
    $("btn-qs-save-download").addEventListener("click", () => saveQuickShowcase(true));

    // Trình phát MP3
    const audioEl = $("bio-audio-el");
    const playerCard = $("music-player-card");
    const playBtn = $("btn-music-play");
    const seekEl = $("music-seek");
    const timeEl = $("music-time-display");

    const toggleBioAudio = () => {
      if (!audioEl.src) return;
      if (audioEl.paused) {
        autoplayUserPaused = false;
        const p = audioEl.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => showToast("Không phát được file nhạc — hãy kiểm tra lại link hoặc file MP3."));
        }
      } else {
        autoplayUserPaused = true;
        audioEl.pause();
      }
    };

    playBtn.addEventListener("click", toggleBioAudio);
    $("floating-music-disc").addEventListener("click", toggleBioAudio);
    $("btn-music-replay").addEventListener("click", () => {
      if (!audioEl.src) return;
      autoplayUserPaused = false;
      audioEl.currentTime = 0;
      const p = audioEl.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => showToast("Không phát được file nhạc."));
      }
      showToast("Đang phát lại từ đầu!");
    });
    audioEl.addEventListener("play", () => {
      playBtn.textContent = "⏸";
      playerCard.classList.add("is-playing");
      $("floating-music-disc").classList.add("is-playing");
    });
    audioEl.addEventListener("pause", () => {
      playBtn.textContent = "▶";
      playerCard.classList.remove("is-playing");
      $("floating-music-disc").classList.remove("is-playing");
    });
    audioEl.addEventListener("ended", () => {
      playBtn.textContent = "▶";
      playerCard.classList.remove("is-playing");
      $("floating-music-disc").classList.remove("is-playing");
      const mu = normalizeMusicConfig(activeConfig.music || {});
      if (mu.loop !== false) {
        if (mu.tracks.length >= 2) {
          switchMusicTrack(mu.activeTrackIndex + 1, true);
        } else if (audioEl.src) {
          audioEl.currentTime = 0;
          const p = audioEl.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        }
      }
    });
    audioEl.addEventListener("loadedmetadata", () => {
      timeEl.textContent = `${formatAudioTime(0)} / ${formatAudioTime(audioEl.duration)}`;
    });
    audioEl.addEventListener("timeupdate", () => {
      if (audioEl.duration > 0) {
        seekEl.value = String(Math.round((audioEl.currentTime / audioEl.duration) * 100));
        timeEl.textContent = `${formatAudioTime(audioEl.currentTime)} / ${formatAudioTime(audioEl.duration)}`;
      }
    });
    audioEl.addEventListener("error", () => {
      if (activeConfig.music && activeConfig.music.enabled) {
        showToast("Không tải được file nhạc — hãy kiểm tra lại đường dẫn MP3 hoặc chọn lại file.");
      }
    });
    seekEl.addEventListener("input", () => {
      if (audioEl.duration > 0) {
        audioEl.currentTime = (Number(seekEl.value) / 100) * audioEl.duration;
      }
    });

    // Hộp thoại Chèn Ảnh Đại Diện & Ảnh Nền
    $("md-avatar-file").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      resizeImageToDataUrl(file, 320, true, 0.86, (dataUrl) => {
        $("md-avatar-url").value = dataUrl;
        syncMediaDialogToConfig();
        showToast("Đã cập nhật ảnh đại diện!");
      });
    });
    $("md-bg-file").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      resizeImageToDataUrl(file, 960, false, 0.74, (dataUrl) => {
        $("md-bg-url").value = dataUrl;
        syncMediaDialogToConfig();
        showToast("Đã cập nhật ảnh nền!");
      });
    });
    $("btn-md-clear-avatar").addEventListener("click", () => {
      $("md-avatar-url").value = "";
      syncMediaDialogToConfig();
      showToast("Đã xóa ảnh đại diện!");
    });
    $("btn-md-clear-bg").addEventListener("click", () => {
      $("md-bg-url").value = "";
      syncMediaDialogToConfig();
      showToast("Đã bỏ ảnh nền!");
    });
    ["md-avatar-url", "md-cover-url", "md-bg-url", "md-bg-overlay-color", "md-bg-overlay", "md-bg-blur"].forEach((id) => {
      if (!$(id)) return;
      $(id).addEventListener("input", syncMediaDialogToConfig);
      $(id).addEventListener("change", syncMediaDialogToConfig);
    });
    if ($("md-cover-file")) {
      $("md-cover-file").addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = "";
        resizeImageToDataUrl(file, 960, false, 0.78, (dataUrl) => {
          $("md-cover-url").value = dataUrl;
          syncMediaDialogToConfig();
          showToast("Đã cập nhật ảnh bìa khung trên!");
        });
      });
    }
    if ($("btn-md-clear-cover")) {
      $("btn-md-clear-cover").addEventListener("click", () => {
        $("md-cover-url").value = "";
        syncMediaDialogToConfig();
        showToast("Đã bỏ ảnh bìa — dùng lại dải màu gradient!");
      });
    }
    $("btn-md-save-live").addEventListener("click", () => {
      if (!requireOwnerMode()) return;
      syncMediaDialogToConfig();
      persistPreviewConfig({ immediateSync: true });
      $("media-dialog").close();
      notifyLocalSave("Đã lưu ảnh!");
    });
    $("btn-md-save-config").addEventListener("click", downloadConfigFile);

    // Hộp thoại Cài Bài Hát
    $("mu-file").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      handleMusicFileSelect(file);
    });
    $("btn-mu-convert-mp3").addEventListener("click", convertCurrentSourceToMp3);
    $("btn-mu-replay-preview").addEventListener("click", () => {
      const pa = $("mu-preview-audio");
      if (!pa.src) return;
      pa.currentTime = 0;
      pa.play().catch(() => {});
    });
    const previewAudioEl = $("mu-preview-audio");
    previewAudioEl.addEventListener("play", () => $("mu-preview-box").classList.add("is-playing"));
    previewAudioEl.addEventListener("pause", () => $("mu-preview-box").classList.remove("is-playing"));
    previewAudioEl.addEventListener("ended", () => $("mu-preview-box").classList.remove("is-playing"));
    let prevMuSrcEmpty = false;
    $("mu-src").addEventListener("input", () => {
      const val = $("mu-src").value.trim();
      if (localTempAudioName && val !== localTempAudioName) {
        localTempAudioName = "";
      }
      if (!val) {
        setDialogMusicPreview("");
        prevMuSrcEmpty = true;
      } else if (prevMuSrcEmpty || /^(https?:|data:audio\/|data:video\/mp4)/i.test(val)) {
        $("mu-enabled").checked = true;
        prevMuSrcEmpty = false;
      }
      updateMusicSourceHint();
    });
    $("btn-mu-clear").addEventListener("click", () => {
      $("mu-src").value = "";
      $("mu-enabled").checked = false;
      prevMuSrcEmpty = true;
      lastPickedMediaFile = null;
      localTempAudioName = "";
      setDialogMusicPreview("");
      updateMusicSourceHint();
    });

    async function saveMusicFromDialog(alsoDownloadFile, forceAppend = false) {
      if (!requireOwnerMode()) return;
      const srcVal = $("mu-src").value.trim();
      if (localTempAudioUrl && localTempAudioName && srcVal === localTempAudioName && !idbConfirmedSaved) {
        await idbPendingWritePromise;
      }
      const parsed = parseMusicSource(
        localTempAudioUrl && localTempAudioName && srcVal === localTempAudioName ? localTempAudioUrl : srcVal
      );
      if ($("mu-enabled").checked && parsed.mode === "unsupported") {
        showToast(parsed.message);
        return;
      }
      const appendMode = Boolean(forceAppend || musicDialogAddMode);
      musicDialogAddMode = false;
      const nextEnabled = $("mu-enabled").checked && Boolean(srcVal);

      if (!nextEnabled && !appendMode) {
        if (localTempAudioUrl && localTempAudioUrl !== previewMp3BlobUrl) {
          URL.revokeObjectURL(localTempAudioUrl);
        }
        localTempAudioUrl = null;
        localTempAudioName = "";
        clearAudioBlobFromIdb();
      } else if (srcVal.startsWith("data:") && srcVal !== idbAudioDataUrl) {
        const blob = dataUrlToBlob(srcVal);
        if (blob) {
          const cleanName = (($("mu-title").value.trim() || "nhac_nen").replace(/[^\w.-]+/g, "_") || "nhac_nen") + ".mp3";
          saveAudioBlobToIdb(blob, cleanName, srcVal);
        }
      }

      const prevMu = normalizeMusicConfig(activeConfig.music || {});
      const tracks = cloneData(prevMu.tracks || []);
      let nextIdx = prevMu.activeTrackIndex || 0;
      const entryTitle = $("mu-title").value.trim() || "Bài hát yêu thích";
      const entryArtist = $("mu-artist").value.trim();

      if (srcVal) {
        if (appendMode || tracks.length === 0) {
          const newTrack = {
            id: "trk-" + Date.now(),
            title: entryTitle,
            artist: entryArtist,
            src: srcVal,
          };
          if (localTempAudioUrl && idbAudioBlob && (srcVal === localTempAudioName || srcVal.startsWith(IDB_SRC_PREFIX))) {
            idbTrackBlobs[newTrack.id] = { url: localTempAudioUrl, name: localTempAudioName, blob: idbAudioBlob };
            saveRecordToIdb("track_" + newTrack.id, { name: localTempAudioName, blob: idbAudioBlob });
          }
          tracks.push(newTrack);
          nextIdx = tracks.length - 1;
        } else {
          const curId = (tracks[nextIdx] && tracks[nextIdx].id) || "trk-main";
          tracks[nextIdx] = {
            id: curId,
            title: entryTitle,
            artist: entryArtist,
            src: srcVal,
          };
          if (localTempAudioUrl && idbAudioBlob && (srcVal === localTempAudioName || srcVal.startsWith(IDB_SRC_PREFIX))) {
            idbTrackBlobs[curId] = { url: localTempAudioUrl, name: localTempAudioName, blob: idbAudioBlob };
          }
        }
      }

      autoplayUserPaused = false;
      activeConfig.music = {
        enabled: nextEnabled,
        title: entryTitle,
        artist: entryArtist,
        src: srcVal,
        tracks,
        activeTrackIndex: nextIdx,
        loop: $("mu-loop").checked,
        autoplayOnInteract: $("mu-autoplay").checked,
      };
      persistPreviewConfig({ immediateSync: true });
      renderAll();
      $("music-dialog").close();
      if (alsoDownloadFile) {
        downloadConfigFile();
      } else {
        if (activeConfig.music.enabled && parsed.mode === "audio") {
          const audioEl = $("bio-audio-el");
          if (audioEl && audioEl.src) {
            audioEl.currentTime = 0;
            const p = audioEl.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          }
        }
        if (activeConfig.music.enabled) {
          notifyLocalSave(appendMode ? `Đã thêm bài mới (${tracks.length} bài)!` : "Đã lưu bài hát!");
        } else {
          notifyLocalSave("Đã tắt nhạc nền!");
        }
      }
    }

    $("music-form").addEventListener("submit", (e) => {
      e.preventDefault();
      saveMusicFromDialog(false, false);
    });
    if ($("btn-mu-add-to-list")) {
      $("btn-mu-add-to-list").addEventListener("click", () => saveMusicFromDialog(false, true));
    }
    $("btn-mu-save-download").addEventListener("click", () => saveMusicFromDialog(true, false));

    function saveQuickLink(alsoDownloadFile) {
      if (!requireOwnerMode()) return;
      const titleVal = $("ql-title").value.trim();
      const urlVal = $("ql-url").value.trim();
      if (!titleVal || !urlVal) {
        showToast("Vui lòng nhập Tiêu đề và Đường dẫn (URL).");
        return;
      }
      const entry = {
        id: editingLinkIndex >= 0 && activeConfig.links[editingLinkIndex]
          ? activeConfig.links[editingLinkIndex].id
          : "link-" + Date.now(),
        platform: $("ql-platform").value,
        title: titleVal,
        subtitle: $("ql-subtitle").value.trim(),
        url: urlVal,
        img: $("ql-img") ? $("ql-img").value.trim() : "",
        highlight: $("ql-highlight").checked,
      };
      if (!Array.isArray(activeConfig.links)) activeConfig.links = [];
      if (editingLinkIndex >= 0) {
        activeConfig.links[editingLinkIndex] = entry;
      } else {
        activeConfig.links.push(entry);
      }
      persistPreviewConfig({ immediateSync: true });
      renderAll();
      $("quick-link-dialog").close();
      if (alsoDownloadFile) {
        downloadConfigFile();
      } else {
        notifyLocalSave(editingLinkIndex >= 0 ? "Đã cập nhật liên kết!" : "Đã thêm liên kết mới!");
      }
    }

    if ($("ql-qr-file")) {
      $("ql-qr-file").addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = "";
        if (!file) return;
        try {
          const decoded = await decodeQrFromImageFile(file);
          const clean = sanitizeUrl(decoded) || decoded;
          $("ql-url").value = clean;
          const plat = detectLinkPlatformFromUrl(clean);
          if ($("ql-platform")) $("ql-platform").value = plat;
          if (!$("ql-title").value.trim() && plat !== "website") {
            $("ql-title").value = `${PLATFORM_LABELS[plat] || "Liên kết"} Cá Nhân`;
          }
          showToast("✅ Đã chuyển ảnh QR sang link!");
        } catch (err) {
          showToast("⚠ " + (err.message || "Không đọc được mã QR từ ảnh."));
        }
      });
    }
    if ($("ql-img-file")) {
      $("ql-img-file").addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = "";
        resizeImageToDataUrl(file, 320, true, 0.84, (dataUrl) => {
          $("ql-img").value = dataUrl;
          showToast("Đã nạp ảnh cho thẻ!");
        });
      });
    }
    if ($("btn-ql-clear-img")) {
      $("btn-ql-clear-img").addEventListener("click", () => {
        $("ql-img").value = "";
        showToast("Đã bỏ ảnh riêng — dùng lại icon mặc định!");
      });
    }
    $("quick-link-form").addEventListener("submit", (e) => {
      e.preventDefault();
      saveQuickLink(false);
    });
    $("btn-ql-save-download").addEventListener("click", () => saveQuickLink(true));

    function saveQuickDrive(alsoDownloadFile) {
      if (!requireOwnerMode()) return;
      const titleVal = $("qd-title").value.trim();
      const urlVal = $("qd-url").value.trim();
      if (!titleVal || !urlVal) {
        showToast("Vui lòng nhập Tên tài liệu và Link Google Drive.");
        return;
      }
      if (!activeConfig.driveLibrary) {
        activeConfig.driveLibrary = { enabled: true, items: [] };
      }
      if (!Array.isArray(activeConfig.driveLibrary.items)) {
        activeConfig.driveLibrary.items = [];
      }
      const existing = activeConfig.driveLibrary.items[editingDriveIndex];
      const entry = {
        id: editingDriveIndex >= 0 && existing ? existing.id : "doc-" + Date.now(),
        type: $("qd-type").value,
        subject: $("qd-subject").value.trim(),
        title: titleVal,
        description: $("qd-desc").value.trim(),
        url: urlVal,
      };
      if (editingDriveIndex >= 0 && existing) {
        activeConfig.driveLibrary.items[editingDriveIndex] = entry;
      } else {
        activeConfig.driveLibrary.items.push(entry);
      }
      persistPreviewConfig({ immediateSync: true });
      renderAll();
      $("quick-drive-dialog").close();
      if (alsoDownloadFile) {
        downloadConfigFile();
      } else {
        showToast(editingDriveIndex >= 0 ? "Đã cập nhật tài liệu!" : "Đã thêm tài liệu Drive mới!");
      }
    }

    $("quick-drive-form").addEventListener("submit", (e) => {
      e.preventDefault();
      saveQuickDrive(false);
    });
    $("btn-qd-save-download").addEventListener("click", () => saveQuickDrive(true));

    $("btn-confirm-delete").addEventListener("click", () => {
      if (!requireOwnerMode()) return;
      const fn = pendingDeleteAction;
      pendingDeleteAction = null;
      $("confirm-delete-dialog").close();
      if (typeof fn === "function") fn();
    });

    $("btn-copy-drive-main").addEventListener("click", () => {
      const url = sanitizeUrl(activeConfig.driveLibrary && activeConfig.driveLibrary.mainFolderUrl);
      if (url) copyText(url, "Đã copy link kho tài liệu Google Drive!");
    });

    $("drive-search-input").addEventListener("input", (e) => {
      driveSearchQuery = e.target.value || "";
      renderDriveItems((activeConfig.driveLibrary && activeConfig.driveLibrary.items) || []);
    });

    [
      "th-accent-1",
      "th-accent-2",
      "th-custom-bg",
      "th-custom-card",
      "th-custom-text",
    ].forEach((id) => {
      const enablePick = () => {
        $("th-use-custom").checked = true;
        if (id === "th-custom-bg") $("th-bg-mode").value = "custom";
        if (id === "th-custom-card") $("th-use-custom-card").checked = true;
        if (id === "th-custom-text") $("th-use-custom-text").checked = true;
        syncThemeDialogToConfig();
      };
      $(id).addEventListener("input", enablePick);
      $(id).addEventListener("change", enablePick);
    });

    [
      "th-use-custom",
      "th-bg-mode",
      "th-use-custom-card",
      "th-use-custom-text",
      "th-radius",
      "th-surface",
      "th-font",
      "th-links-layout",
      "th-bg-image",
      "th-bg-overlay-color",
      "th-bg-overlay",
      "th-bg-blur",
    ].forEach((id) => {
      $(id).addEventListener("input", syncThemeDialogToConfig);
      $(id).addEventListener("change", syncThemeDialogToConfig);
    });

    $("th-bg-image-file").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      resizeImageToDataUrl(file, 960, false, 0.74, (dataUrl) => {
        $("th-bg-image").value = dataUrl;
        syncThemeDialogToConfig();
        showToast("Đã chèn ảnh nền trang Bio!");
      });
    });

    $("btn-clear-bg-image").addEventListener("click", () => {
      $("th-bg-image").value = "";
      syncThemeDialogToConfig();
      showToast("Đã bỏ ảnh nền!");
    });

    if ($("th-color-target-tabs")) {
      $("th-color-target-tabs").querySelectorAll("[data-color-target]").forEach((tabBtn) => {
        tabBtn.addEventListener("click", () => {
          activeColorTarget = tabBtn.getAttribute("data-color-target") || "accent1";
          $("th-color-target-tabs").querySelectorAll("[data-color-target]").forEach((b) => {
            const isActive = b === tabBtn;
            b.classList.toggle("active", isActive);
            b.setAttribute("aria-selected", isActive ? "true" : "false");
          });
          renderColorPalette50();
        });
      });
    }

    if ($("btn-th-random-palette")) {
      $("btn-th-random-palette").addEventListener("click", () => {
        const vibrant = PALETTE_50_COLORS.slice(0, 40);
        const c1 = vibrant[Math.floor(Math.random() * vibrant.length)];
        let c2 = vibrant[Math.floor(Math.random() * vibrant.length)];
        if (c2 === c1) c2 = vibrant[(vibrant.indexOf(c1) + 7) % vibrant.length];
        $("th-use-custom").checked = true;
        $("th-accent-1").value = c1;
        $("th-accent-2").value = c2;
        syncThemeDialogToConfig();
        showToast("🎲 Đã phối thử 1 cặp màu mới!");
      });
    }

    if ($("btn-th-reset-colors")) {
      $("btn-th-reset-colors").addEventListener("click", () => {
        $("th-use-custom").checked = true;
        $("th-accent-1").value = "#2563eb";
        $("th-accent-2").value = "#06b6d4";
        $("th-bg-mode").value = "light";
        $("th-custom-bg").value = "#f5f7fb";
        $("th-use-custom-card").checked = false;
        $("th-custom-card").value = "#ffffff";
        $("th-use-custom-text").checked = false;
        $("th-custom-text").value = "#0b1221";
        syncThemeDialogToConfig();
        showToast("Đã đặt lại về bộ màu sáng chuẩn!");
      });
    }

    $("btn-theme-save-live").addEventListener("click", () => {
      if (!requireOwnerMode()) return;
      syncThemeDialogToConfig();
      persistPreviewConfig({ immediateSync: true });
      $("theme-dialog").close();
      notifyLocalSave("Đã lưu màu & nền!");
    });

    $("btn-theme-save-config").addEventListener("click", downloadConfigFile);

    $("btn-copy-share-url").addEventListener("click", () => {
      copyText(window.location.href.split(/[?#]/)[0], "Đã copy link để gắn lên TikTok / FB / Zalo!");
    });

    $("btn-native-share").addEventListener("click", async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: activeConfig.profile.name || "Trang Bio Cá Nhân",
            url: window.location.href.split(/[?#]/)[0],
          });
        } catch (_err) {
          // Người dùng hủy chia sẻ
        }
      }
    });

    if ($("btn-share-owner-unlock")) {
      $("btn-share-owner-unlock").addEventListener("click", () => {
        $("share-dialog").close();
        if (canEditMode() && !isLocalOwnerEnvironment()) {
          sessionOwnerUnlocked = false;
          sessionOwnerPin = "";
          try {
            if (typeof sessionStorage !== "undefined") {
              sessionStorage.removeItem(OWNER_SESSION_KEY);
              sessionStorage.removeItem(OWNER_PIN_SESSION_KEY);
            }
            if (typeof localStorage !== "undefined") {
              localStorage.removeItem(OWNER_LOCAL_HASH_KEY);
              localStorage.removeItem(OWNER_LOCAL_PIN_KEY);
            }
          } catch (_err) {
            // Bỏ qua lỗi storage
          }
          renderAll();
          showToast("Đã khóa về chế độ Khách xem!");
          return;
        }
        openOwnerAuthDialog();
      });
    }

    document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = $(btn.getAttribute("data-close-dialog"));
        if (target && target.open) target.close();
      });
    });

    $("btn-add-drive-item").addEventListener("click", () => {
      draftDriveItems.push({
        id: "doc-" + Date.now(),
        type: "folder",
        title: "Thư mục tài liệu mới",
        subject: "",
        description: "",
        url: "https://drive.google.com/",
      });
      renderEditorDriveItems();
    });

    $("btn-add-link").addEventListener("click", () => {
      draftLinks.push({
        id: "link-" + Date.now(),
        platform: "website",
        title: "Liên kết mới",
        subtitle: "",
        url: "https://",
        highlight: false,
      });
      renderEditorLinks();
    });

    $("ed-avatar-file").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = "";
      handleAvatarFileSelect(file);
    });

    $("btn-apply-preview").addEventListener("click", () => {
      if (!requireOwnerMode()) return;
      applyEditorToPreview();
      $("editor-dialog").close();
    });

    $("btn-copy-config").addEventListener("click", () => {
      if (!requireOwnerMode()) return;
      applyEditorToPreview();
      copyText(serializeConfigFile(activeConfig), "Đã copy toàn bộ mã profile-config.js!");
    });

    $("btn-download-config").addEventListener("click", () => {
      if (!requireOwnerMode()) return;
      applyEditorToPreview();
      downloadConfigFile();
    });

    $("btn-reset-default").addEventListener("click", () => {
      if (!requireOwnerMode()) return;
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(GH_LAST_SHA_KEY);
      if (localTempAudioUrl && localTempAudioUrl !== previewMp3BlobUrl) {
        URL.revokeObjectURL(localTempAudioUrl);
      }
      localTempAudioUrl = null;
      localTempAudioName = "";
      lastPickedMediaFile = null;
      clearAudioBlobFromIdb();
      activeConfig = cloneData(DEFAULT_CONFIG);
      persistPreviewConfig({ immediateSync: true });
      renderAll();
      openEditor();
      showToast("Đã khôi phục về mặc định!");
    });

    $("owner-auth-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const pin = $("owner-pin-input").value.trim();
      const expectedHash = String((DEFAULT_CONFIG && DEFAULT_CONFIG.ownerPinHash) || "").trim();
      if (!expectedHash) {
        $("owner-auth-dialog").close();
        return;
      }

      if (sha256Hex(pin) === expectedHash) {
        sessionOwnerUnlocked = true;
        sessionOwnerPin = pin;
        const rememberDevice = !$("owner-remember-device") || $("owner-remember-device").checked;
        try {
          if (typeof sessionStorage !== "undefined") {
            sessionStorage.setItem(OWNER_SESSION_KEY, expectedHash);
            sessionStorage.setItem(OWNER_PIN_SESSION_KEY, pin);
          }
          if (typeof localStorage !== "undefined") {
            if (rememberDevice) {
              localStorage.setItem(OWNER_LOCAL_HASH_KEY, expectedHash);
              localStorage.setItem(OWNER_LOCAL_PIN_KEY, pin);
            } else {
              localStorage.removeItem(OWNER_LOCAL_HASH_KEY);
              localStorage.removeItem(OWNER_LOCAL_PIN_KEY);
            }
          }
        } catch (_err) {
          // Bỏ qua lỗi storage
        }
        $("owner-pin-input").value = "";
        $("owner-auth-error").classList.add("hidden");
        $("owner-auth-dialog").close();
        await probeVercelSyncStatus();
        renderAll();
        if (pendingGitHubPushAfterAuth) {
          pendingGitHubPushAfterAuth = false;
          pushToGitHubRepo({ showToastOnSuccess: true });
        } else if (vercelServerSyncReady) {
          await pullFromVercelApi(false);
          showToast("Đã mở quyền Chủ trang — tự động đồng bộ Vercel ↔ GitHub!");
        } else if (getGitHubToken()) {
          await pullFromGitHubRepo(false);
          showToast("Đã mở quyền Chủ trang & đồng bộ GitHub!");
        } else {
          showToast("Đã mở quyền Chủ trang! Bấm '☁️ Đồng bộ' trên góc để kết nối GitHub.");
        }
      } else {
        $("owner-auth-error").textContent = "Mật khẩu chưa đúng — khách xem chỉ được truy cập liên kết và mua hàng.";
        $("owner-auth-error").classList.remove("hidden");
      }
    });

    $("github-sync-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!requireOwnerMode()) return;
      const rawToken = $("gh-token-input").value.trim();
      if (!rawToken) {
        showToast("Hãy dán mã GitHub Token vào ô trước.");
        return;
      }
      const meta = getGitHubSyncMeta();
      if (!meta) return;

      const btn = $("btn-gh-save-token");
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = "⏳ Đang kiểm tra...";
      try {
        const resp = await githubGetFileInfo(meta, rawToken);
        if (!resp.ok && resp.status !== 404) {
          showToast(resp.status === 401 || resp.status === 403
            ? "⚠ Token không hợp lệ hoặc thiếu quyền Contents (Read and write) cho repo du_an_3!"
            : `⚠ Không kết nối được GitHub (${resp.status}).`);
          return;
        }
        localStorage.setItem(GH_TOKEN_KEY, rawToken);
        $("gh-token-input").value = "";
        refreshGitHubDialogStatus();
        renderAll();
        if (hasUnsavedDiff()) {
          showToast("✅ Đã lưu Token — đang tự động đẩy thay đổi của bạn lên GitHub...");
          await pushToGitHubRepo({ showToastOnSuccess: true });
        } else {
          showToast("✅ Đã lưu Token & kết nối GitHub thành công!");
          await pullFromGitHubRepo(false);
        }
      } catch (_err) {
        showToast("⚠ Lỗi mạng khi kiểm tra GitHub Token.");
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    });

    $("btn-gh-push-now").addEventListener("click", () => {
      if (!requireOwnerMode()) return;
      pushToGitHubRepo({ showToastOnSuccess: true });
    });

    $("btn-gh-pull-now").addEventListener("click", async () => {
      if (!requireOwnerMode()) return;
      if (getGitHubToken()) {
        await pullFromGitHubRepo(true);
      } else if (vercelServerSyncReady) {
        await pullFromVercelApi(true);
      }
    });

    $("btn-gh-download-backup").addEventListener("click", downloadConfigFile);

    $("btn-gh-clear-token").addEventListener("click", () => {
      if (!requireOwnerMode()) return;
      localStorage.removeItem(GH_TOKEN_KEY);
      localStorage.removeItem(GH_LAST_SHA_KEY);
      $("gh-token-input").value = "";
      refreshGitHubDialogStatus();
      renderAll();
      showToast("Đã xóa GitHub Token khỏi thiết bị này.");
    });

    $("btn-export-sync-download").addEventListener("click", () => {
      const cfg = cloneData(activeConfig);
      cfg.showEditButton = false;
      exportConfigBlobFile(cfg);
    });

    $("btn-export-sync-copy").addEventListener("click", () => {
      const cfg = cloneData(activeConfig);
      cfg.showEditButton = false;
      copyText(serializeConfigFile(cfg), "Đã copy toàn bộ mã profile-config.js!");
    });

    $("btn-export-sync-discard").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      if (localTempAudioUrl && localTempAudioUrl !== previewMp3BlobUrl) {
        URL.revokeObjectURL(localTempAudioUrl);
      }
      localTempAudioUrl = null;
      localTempAudioName = "";
      lastPickedMediaFile = null;
      clearAudioBlobFromIdb();
      activeConfig = cloneData(DEFAULT_CONFIG);
      renderAll();
      $("export-sync-dialog").close();
      showToast("Đã bỏ bản lưu tạm — giờ màn hình của bạn giống hệt 100% người ngoài xem!");
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "e") {
        e.preventDefault();
        if (!requireOwnerMode()) return;
        openEditor();
      }
    });
  }

  function promptExportSyncIfRequested() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("export") !== "1") return false;
    const hasLocalSaved = Boolean(localStorage.getItem(STORAGE_KEY));
    const linkCount = Array.isArray(activeConfig.links) ? activeConfig.links.length : 0;
    const itemCount = activeConfig.showcase && Array.isArray(activeConfig.showcase.items) ? activeConfig.showcase.items.length : 0;
    const hasMusic = Boolean(activeConfig.music && activeConfig.music.enabled && activeConfig.music.src);
    $("export-sync-summary").textContent = hasLocalSaved
      ? `Đang có dữ liệu lưu trên trình duyệt này (Tên: "${(activeConfig.profile && activeConfig.profile.name) || ""}", ${linkCount} link, ${itemCount} thẻ bán hàng${hasMusic ? ", có nhạc nền" : ""}). Tải file profile-config.js về để cập nhật lên GitHub cho mọi người thấy giống bạn!`
      : "Trình duyệt này chưa có chỉnh sửa riêng nào (đang hiển thị giống 100% bản công khai). Bạn vẫn có thể tải file profile-config.js hiện tại về nếu muốn.";
    $("export-sync-dialog").showModal();
    return true;
  }

  function openOwnerAuthDialog(errorMsg = "") {
    if (canEditMode()) return;
    const expectedHash = String((DEFAULT_CONFIG && DEFAULT_CONFIG.ownerPinHash) || "").trim();
    if (expectedHash) {
      $("owner-pin-input").value = "";
      if (errorMsg) {
        $("owner-auth-error").textContent = errorMsg;
        $("owner-auth-error").classList.remove("hidden");
      } else {
        $("owner-auth-error").classList.add("hidden");
      }
      $("owner-auth-dialog").showModal();
    } else {
      showToast("Trang đang khóa Chỉ Xem công khai. Hãy mở file index.html trên máy chủ trang (hoặc cài Mật khẩu Chủ trang).");
    }
  }

  function promptOwnerUnlockIfRequested() {
    if (canEditMode()) return;
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("edit") !== "1" && window.location.hash !== "#edit") return;
    openOwnerAuthDialog();
  }

  document.addEventListener("DOMContentLoaded", async () => {
    restoreOwnerSession();
    const rawMusicSrc =
      activeConfig && activeConfig.music && typeof activeConfig.music.src === "string"
        ? activeConfig.music.src.trim()
        : "";
    idbPendingRestore = rawMusicSrc.startsWith(IDB_SRC_PREFIX);
    renderAll();
    bindEvents();
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("export") !== "1") {
      promptOwnerUnlockIfRequested();
    }
    await restoreAudioFromIdb();
    if (urlParams.get("export") === "1") {
      promptExportSyncIfRequested();
    } else {
      await syncPublicProfileConfig();
    }

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        pullLatestSilent();
      }
    });
    window.addEventListener("focus", () => {
      pullLatestSilent();
    });
  });
})();
