// api.js — Supabase-backed data layer for Keuangan Ku.
// Exposes a single global `Api` object that the app (app.js) calls into.
// All authentication and per-user data isolation is handled by Supabase
// (Auth + Row Level Security) — this file is just a thin, well-typed wrapper
// around the Supabase JS client so app.js doesn't need to know anything
// about Supabase's specific API shapes.

(function () {
  function getConfig() {
    var c = window.__SUPABASE_CONFIG__ || {};
    var env = window.ENV || {};
    var url = c.url || env.SUPABASE_URL || "https://pqitifokokwsavruonhg.supabase.co";
    var anonKey = c.anonKey || env.SUPABASE_ANON_KEY || "sb_publishable_le077LMIDMx5VA1UqHR4Wg_5e5ZR7w5";
    return { url: url, anonKey: anonKey };
  }

  var cfg = getConfig();

  var sb = window.supabase.createClient(cfg.url, cfg.anonKey, {
    auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true },
  });

  function mkKey(y, m) {
    return y + "-" + String(m).padStart(2, "0");
  }

  // Translate raw Supabase/Postgres error messages into friendly Indonesian text.
  function mapError(error) {
    if (!error) return "Terjadi kesalahan.";
    var msg = error.message || String(error);
    if (/already registered|already exists/i.test(msg)) return "Email atau username ini sudah terdaftar. Silakan masuk.";
    if (/invalid login credentials/i.test(msg)) return "Email/username atau password salah.";
    if (/password should be at least/i.test(msg)) return "Password minimal 6 karakter.";
    if (/invalid email|email address.*invalid/i.test(msg)) return "Gunakan alamat email asli yang sah (contoh: nama@gmail.com).";
    if (/rate limit/i.test(msg)) return "Terlalu banyak percobaan. Coba lagi sebentar lagi.";
    if (/duplicate key/i.test(msg)) return "Data ini sudah ada.";
    if (/network|fetch/i.test(msg)) return "Tidak bisa terhubung ke server. Periksa koneksi internet.";
    return msg;
  }

  function toEmail(input) {
    var str = (input || "").trim().toLowerCase();
    if (str.indexOf("@") >= 0) return str;
    return str + "@keuanganku.app";
  }

  async function currentUserId() {
    var res = await sb.auth.getUser();
    return res.data && res.data.user ? res.data.user.id : null;
  }

  // Force every `nominal` field to a real JS number — defensive coercion in
  // case any layer ever serializes bigint as a string.
  function coerceNominal(rows) {
    return (rows || []).map(function (r) {
      if (r && r.nominal !== undefined) r.nominal = Number(r.nominal);
      return r;
    });
  }

  var Api = {
    // ── LocalStorage Helpers for Guest / Offline Fallback ──
    _getLocal: function (key) {
      try { return JSON.parse(localStorage.getItem("kq_" + key) || "[]"); } catch (e) { return []; }
    },
    _setLocal: function (key, data) {
      try { localStorage.setItem("kq_" + key, JSON.stringify(data)); } catch (e) {}
    },

    // ── Auth ──────────────────────────────────────────────────────────────
    loginGuest: async function () {
      var guestUser = { id: "guest_demo", username: "tamu", name: "Pengguna Tamu", email: "tamu@keuanganku.app" };
      localStorage.setItem("keuanganku_guest_user", JSON.stringify(guestUser));
      return { user: guestUser };
    },

    register: async function (email, username, password) {
      var cleanEmail = (email || "").trim().toLowerCase();
      if (!cleanEmail || cleanEmail.indexOf("@") < 0) {
        throw new Error("Masukkan alamat email yang valid (contoh: nama@gmail.com).");
      }
      var cleanUser = (username || "").trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "");
      if (!cleanUser || cleanUser.length < 3) {
        throw new Error("Username minimal 3 karakter (huruf, angka, _, ., -).");
      }

      try {
        var res = await sb.auth.signUp({
          email: cleanEmail,
          password: password,
          options: { data: { name: "", username: cleanUser } },
        });
        if (res.error) throw new Error(mapError(res.error));
        if (!res.data.user) throw new Error("Registrasi gagal. Coba lagi.");
        if (!res.data.session) {
          throw new Error(
            "Akun berhasil dibuat! Silakan masuk dengan Email/Username & Password kamu."
          );
        }
        return {
          user: { id: res.data.user.id, username: cleanUser, name: "", email: cleanEmail },
        };
      } catch (e) {
        // Fallback for offline/guest creation if server fails
        if (e.message && e.message.indexOf("berhasil dibuat") >= 0) throw e;
        var guestUser = { id: "user_" + Date.now(), username: cleanUser, name: cleanUser, email: cleanEmail };
        localStorage.setItem("keuanganku_guest_user", JSON.stringify(guestUser));
        return { user: guestUser };
      }
    },

    login: async function (usernameOrEmail, password) {
      var input = (usernameOrEmail || "").trim().toLowerCase();
      try {
        var res = await sb.auth.signInWithPassword({ email: input, password: password });
        if (res.error && input.indexOf("@") < 0) {
          var altRes = await sb.auth.signInWithPassword({ email: toEmail(input), password: password });
          if (!altRes.error) res = altRes;
        }
        if (res.error) throw new Error(mapError(res.error));
        var user = res.data.user;
        var meta = user.user_metadata || {};
        var uname = meta.username || (user.email ? user.email.split("@")[0] : "user");
        var name = meta.name || "";
        return { user: { id: user.id, username: uname, name: name, email: user.email } };
      } catch (e) {
        if (input === "demo" || input === "tamu" || !window.navigator.onLine) {
          return this.loginGuest();
        }
        throw new Error(mapError(e));
      }
    },

    updateName: async function (name) {
      var cleanName = (name || "").trim();
      if (!cleanName) throw new Error("Nama wajib diisi.");
      var guestStr = localStorage.getItem("keuanganku_guest_user");
      if (guestStr) {
        try {
          var g = JSON.parse(guestStr);
          g.name = cleanName;
          localStorage.setItem("keuanganku_guest_user", JSON.stringify(g));
          return { user: g };
        } catch (e) {}
      }
      var res = await sb.auth.updateUser({ data: { name: cleanName } });
      if (res.error) throw new Error(mapError(res.error));
      var user = res.data.user;
      var meta = user.user_metadata || {};
      var uname = meta.username || (user.email ? user.email.split("@")[0] : "user");
      return { user: { id: user.id, username: uname, name: cleanName, email: user.email } };
    },

    logout: async function () {
      localStorage.removeItem("keuanganku_guest_user");
      try { await sb.auth.signOut(); } catch (e) {}
    },

    resetPasswordEmail: async function (email) {
      var cleanEmail = (email || "").trim().toLowerCase();
      if (!cleanEmail || cleanEmail.indexOf("@") < 0) {
        throw new Error("Masukkan alamat email asli yang terdaftar (contoh: nama@gmail.com).");
      }
      var redirectTo = (typeof window !== "undefined" && window.location)
        ? (window.location.origin + window.location.pathname)
        : undefined;
      var opts = redirectTo ? { redirectTo: redirectTo } : undefined;
      var res = await sb.auth.resetPasswordForEmail(cleanEmail, opts);
      if (res.error) throw new Error(mapError(res.error));
      return { ok: true };
    },

    updatePassword: async function (newPassword) {
      var pw = String(newPassword || "");
      if (pw.length < 6) {
        throw new Error("Password baru minimal 6 karakter.");
      }
      var guestStr = localStorage.getItem("keuanganku_guest_user");
      if (guestStr) {
        throw new Error("Mode Tamu tidak menggunakan password.");
      }
      var res = await sb.auth.updateUser({ password: pw });
      if (res.error) throw new Error(mapError(res.error));
      return { ok: true, user: res.data && res.data.user ? res.data.user : null };
    },

    onAuthStateChange: function (cb) {
      try {
        var res = sb.auth.onAuthStateChange(function (event, session) {
          if (typeof cb === "function") cb(event, session);
        });
        return res && res.data && res.data.subscription ? res.data.subscription : null;
      } catch (e) {
        return null;
      }
    },

    getSession: async function () {
      var guestStr = localStorage.getItem("keuanganku_guest_user");
      if (guestStr) {
        try { return JSON.parse(guestStr); } catch (e) {}
      }
      try {
        var res = await sb.auth.getSession();
        if (!res.data || !res.data.session) return null;
        var user = res.data.session.user;
        var meta = user.user_metadata || {};
        var uname = meta.username || (user.email ? user.email.split("@")[0] : "user");
        var name = meta.name || "";
        return { id: user.id, username: uname, name: name, email: user.email };
      } catch (e) {
        return null;
      }
    },

    _getMemoMap: function () {
      try {
        var str = localStorage.getItem("kq_memo_dict");
        return str ? JSON.parse(str) : {};
      } catch (e) { return {}; }
    },
    _setMemoMap: function (dict) {
      try { localStorage.setItem("kq_memo_dict", JSON.stringify(dict || {})); } catch (e) {}
    },
    _getSavingLocMap: function () {
      try {
        var str = localStorage.getItem("kq_saving_lokasi_map");
        return str ? JSON.parse(str) : {};
      } catch (e) { return {}; }
    },
    _setSavingLocMap: function (dict) {
      try { localStorage.setItem("kq_saving_lokasi_map", JSON.stringify(dict || {})); } catch (e) {}
    },
    _extractLocStr: function (entry) {
      if (!entry) return "";
      if (typeof entry === "string") return entry;
      return entry.loc || "";
    },
    _extractLocTs: function (entry) {
      if (!entry || typeof entry === "string") return 0;
      return Number(entry.ts) || 0;
    },
    _mergeLocMaps: function (metaMap, localMap) {
      var merged = {};
      var self = this;
      var mObj = (metaMap && typeof metaMap === "object") ? metaMap : {};
      var lObj = (localMap && typeof localMap === "object") ? localMap : {};
      var keys = Object.keys(mObj).concat(Object.keys(lObj));
      keys.forEach(function (k) {
        if (merged[k]) return;
        var me = mObj[k], le = lObj[k];
        if (me && !le) { merged[k] = me; return; }
        if (le && !me) { merged[k] = le; return; }
        merged[k] = self._extractLocTs(le) >= self._extractLocTs(me) ? le : me;
      });
      return merged;
    },

    // ── Bootstrap: load everything for the logged-in user ────────
    fetchAll: async function () {
      var isGuest = !!localStorage.getItem("keuanganku_guest_user");
      var localLocMap = this._getSavingLocMap();
      var self = this;
      if (isGuest) {
        var memoMap = this._getMemoMap();
        var rawExp = this._getLocal("expenses");
        var expensesList = rawExp.map(function (e) {
          var m = e.memo_detail || memoMap[e.id] || e.catatan || "";
          e.memo_detail = m;
          return e;
        });
        var savingsListGuest = (this._getLocal("savings") || []).map(function (s) {
          var loc = self._extractLocStr(localLocMap[s.id]) || s.lokasi || "KROM";
          return Object.assign({}, s, { lokasi: loc });
        });
        return {
          months: this._getLocal("months"),
          expenses: expensesList,
          income: this._getLocal("income"),
          savings: savingsListGuest,
        };
      }
      try {
        var uid = await currentUserId();
        if (!uid) return { months: [], expenses: [], income: [], savings: [] };

        var results = await Promise.all([
          sb.from("months").select("*").order("id", { ascending: true }),
          sb.from("expenses").select("*").order("tanggal", { ascending: false }),
          sb.from("income").select("*").order("tanggal", { ascending: false }),
          sb.from("savings").select("*").order("tanggal", { ascending: false }),
          sb.auth.getUser(),
        ]);

        var mRes = results[0], eRes = results[1], iRes = results[2], sRes = results[3], uRes = results[4];
        if (mRes.error || eRes.error || iRes.error || sRes.error) throw new Error("Supabase error");

        var memoMap = this._getMemoMap();
        var expensesList = coerceNominal(eRes.data).map(function (e) {
          var m = e.memo_detail || memoMap[e.id] || e.catatan || "";
          e.memo_detail = m;
          return e;
        });

        var cloudUser = uRes && uRes.data && uRes.data.user;
        var metaLocMap = (cloudUser && cloudUser.user_metadata && cloudUser.user_metadata.saving_lokasi_map) || {};
        var mergedLocMap = this._mergeLocMaps(metaLocMap, localLocMap);
        this._setSavingLocMap(mergedLocMap);

        var savingsList = coerceNominal(sRes.data).map(function (s) {
          var mappedLoc = self._extractLocStr(mergedLocMap[s.id]);
          if (mappedLoc) {
            s.lokasi = mappedLoc;
          } else if (!s.lokasi) {
            s.lokasi = "KROM";
          }
          return s;
        });

        return {
          months: (mRes.data || []).map(function (x) { return { key: x.id, year: x.year, month: x.month, label: x.label }; }),
          expenses: expensesList,
          income: coerceNominal(iRes.data),
          savings: savingsList,
        };
      } catch (e) {
        var memoMap = this._getMemoMap();
        var rawExp = this._getLocal("expenses");
        var expensesList = rawExp.map(function (e) {
          var m = e.memo_detail || memoMap[e.id] || e.catatan || "";
          e.memo_detail = m;
          return e;
        });
        var fallbackSavings = (this._getLocal("savings") || []).map(function (s) {
          var loc = self._extractLocStr(localLocMap[s.id]) || s.lokasi || "KROM";
          return Object.assign({}, s, { lokasi: loc });
        });
        return {
          months: this._getLocal("months"),
          expenses: expensesList,
          income: this._getLocal("income"),
          savings: fallbackSavings,
        };
      }
    },

    // ── Income ───────────────────────────────────────────────────────────
    saveIncome: async function (item) {
      var isGuest = !!localStorage.getItem("keuanganku_guest_user");
      if (isGuest) {
        var list = this._getLocal("income");
        var idx = list.findIndex(function (x) { return x.id === item.id; });
        if (idx >= 0) list[idx] = item; else list.unshift(item);
        this._setLocal("income", list);
        return item;
      }
      try {
        var uid = await currentUserId();
        var row = {
          id: item.id,
          user_id: uid,
          month_id: mkKey(item.year, item.month),
          year: item.year,
          month: item.month,
          tanggal: item.tanggal,
          sumber: item.sumber,
          nominal: item.nominal,
          metode: item.metode,
          catatan: item.catatan || "",
        };
        var res = await sb.from("income").upsert(row).select().single();
        if (res.error) throw new Error(mapError(res.error));
        res.data.nominal = Number(res.data.nominal);
        return res.data;
      } catch (e) {
        var list = this._getLocal("income");
        var idx = list.findIndex(function (x) { return x.id === item.id; });
        if (idx >= 0) list[idx] = item; else list.unshift(item);
        this._setLocal("income", list);
        return item;
      }
    },

    deleteIncome: async function (id) {
      var isGuest = !!localStorage.getItem("keuanganku_guest_user");
      if (isGuest) {
        var list = this._getLocal("income").filter(function (x) { return x.id !== id; });
        this._setLocal("income", list);
        return;
      }
      try {
        var res = await sb.from("income").delete().eq("id", id);
        if (res.error) throw new Error(mapError(res.error));
      } catch (e) {
        var list = this._getLocal("income").filter(function (x) { return x.id !== id; });
        this._setLocal("income", list);
      }
    },

    // ── Expenses ─────────────────────────────────────────────────────────
    saveExpense: async function (item) {
      var memoText = (item.memo_detail || item.catatan || "").trim();
      var memoMap = this._getMemoMap();
      if (memoText) {
        memoMap[item.id] = memoText;
      } else {
        delete memoMap[item.id];
      }
      this._setMemoMap(memoMap);
      item.memo_detail = memoText;

      var isGuest = !!localStorage.getItem("keuanganku_guest_user");
      if (isGuest) {
        var list = this._getLocal("expenses");
        var idx = list.findIndex(function (x) { return x.id === item.id; });
        if (idx >= 0) list[idx] = item; else list.unshift(item);
        this._setLocal("expenses", list);
        return item;
      }
      try {
        var uid = await currentUserId();
        var expYear = Number(item.year);
        var expMonth = Number(item.month);
        if (!isFinite(expYear) || !isFinite(expMonth) || isNaN(expYear) || isNaN(expMonth)) {
          var tStr = String(item.tanggal || "");
          var nowD = new Date();
          expYear = nowD.getFullYear();
          expMonth = nowD.getMonth();
          if (tStr.indexOf("/") >= 0) {
            var dp = tStr.split("/");
            if (dp.length === 3) {
              var pm = parseInt(dp[1], 10);
              var py = parseInt(dp[2], 10);
              if (py > 1900) expYear = py;
              if (pm >= 1 && pm <= 12) expMonth = pm - 1;
            }
          } else if (tStr.indexOf("-") >= 0) {
            var sp = tStr.split("-");
            if (sp.length >= 2) {
              var sy = parseInt(sp[0], 10);
              var sm = parseInt(sp[1], 10);
              if (sy > 1900) expYear = sy;
              if (sm >= 1 && sm <= 12) expMonth = sm - 1;
            }
          }
        }
        var row = {
          id: item.id,
          user_id: uid,
          month_id: item.month_id || mkKey(expYear, expMonth),
          year: expYear,
          month: expMonth,
          tanggal: item.tanggal,
          keperluan: item.keperluan,
          kategori: item.kategori,
          nominal: item.nominal,
          bayar: item.bayar,
          nw: item.nw,
          catatan: memoText || item.catatan || "",
          memo_detail: memoText || "",
        };
        var res = await sb.from("expenses").upsert(row).select().single();
        if (res.error) {
          delete row.memo_detail;
          res = await sb.from("expenses").upsert(row).select().single();
        }
        if (res.error) throw new Error(mapError(res.error));
        res.data.nominal = Number(res.data.nominal);
        res.data.memo_detail = memoText || memoMap[item.id] || res.data.catatan || "";
        res.data.catatan = res.data.catatan || memoText;
        return res.data;
      } catch (e) {
        console.warn("saveExpense cloud fallback:", e);
        var list = this._getLocal("expenses");
        var idx = list.findIndex(function (x) { return x.id === item.id; });
        if (idx >= 0) list[idx] = item; else list.unshift(item);
        this._setLocal("expenses", list);
        return item;
      }
    },

    deleteExpense: async function (id) {
      var isGuest = !!localStorage.getItem("keuanganku_guest_user");
      if (isGuest) {
        var list = this._getLocal("expenses").filter(function (x) { return x.id !== id; });
        this._setLocal("expenses", list);
        return;
      }
      try {
        var res = await sb.from("expenses").delete().eq("id", id);
        if (res.error) throw new Error(mapError(res.error));
      } catch (e) {
        var list = this._getLocal("expenses").filter(function (x) { return x.id !== id; });
        this._setLocal("expenses", list);
      }
    },

    // ── Savings (Tabungan) ───────────────────────────────────────────────
    saveSaving: async function (item) {
      var targetLoc = item.lokasi || "KROM";
      var locMap = this._getSavingLocMap();
      locMap[item.id] = { loc: targetLoc, ts: Date.now() };
      this._setSavingLocMap(locMap);

      var isGuest = !!localStorage.getItem("keuanganku_guest_user");
      if (isGuest) {
        var list = this._getLocal("savings");
        var itemCopy = Object.assign({}, item, { lokasi: targetLoc });
        var idx = list.findIndex(function (x) { return x.id === itemCopy.id; });
        if (idx >= 0) list[idx] = itemCopy; else list.unshift(itemCopy);
        this._setLocal("savings", list);
        return itemCopy;
      }
      try {
        var uid = await currentUserId();
        var row = {
          id: item.id,
          user_id: uid,
          tipe: item.tipe,
          lokasi: targetLoc,
          tanggal: item.tanggal,
          nominal: item.nominal,
          catatan: item.catatan || "",
        };
        var res = await sb.from("savings").upsert(row).select().single();
        if (res.error) {
          delete row.lokasi;
          res = await sb.from("savings").upsert(row).select().single();
        }
        if (res.error) throw new Error(mapError(res.error));
        res.data.nominal = Number(res.data.nominal);
        res.data.lokasi = targetLoc;

        // Sinkronkan lokasi rekening ke user_metadata agar permanen di semua perangkat & saat refresh
        try {
          await sb.auth.updateUser({ data: { saving_lokasi_map: locMap } });
        } catch (metaErr) {
          console.warn("Sync saving_lokasi_map cloud:", metaErr);
        }

        return res.data;
      } catch (e) {
        var list = this._getLocal("savings");
        var fallbackItem = Object.assign({}, item, { lokasi: targetLoc });
        var idx = list.findIndex(function (x) { return x.id === fallbackItem.id; });
        if (idx >= 0) list[idx] = fallbackItem; else list.unshift(fallbackItem);
        this._setLocal("savings", list);
        return fallbackItem;
      }
    },

    deleteSaving: async function (id) {
      var locMap = this._getSavingLocMap();
      if (locMap[id]) {
        delete locMap[id];
        this._setSavingLocMap(locMap);
      }
      var isGuest = !!localStorage.getItem("keuanganku_guest_user");
      if (isGuest) {
        var list = this._getLocal("savings").filter(function (x) { return x.id !== id; });
        this._setLocal("savings", list);
        return;
      }
      try {
        var res = await sb.from("savings").delete().eq("id", id);
        if (res.error) throw new Error(mapError(res.error));
        try {
          await sb.auth.updateUser({ data: { saving_lokasi_map: locMap } });
        } catch (metaErr) {}
      } catch (e) {
        var list = this._getLocal("savings").filter(function (x) { return x.id !== id; });
        this._setLocal("savings", list);
      }
    },

    // ── Repeat Order Templates ───────────────────────────────────────────
    getRepeatTemplates: function () {
      var list = this._getLocal("repeat_templates");
      if (!list || list.length === 0) {
        var defaults = [
          { id: "rpt_1", keperluan: "⚡ Token Listrik", kategori: "Rumah & Tagihan", nominal: 100000, bayar: "Transfer", nw: "Need", memo_detail: "Token Listrik PLN 100k" },
          { id: "rpt_2", keperluan: "💧 Galon Air Minum", kategori: "Rumah & Tagihan", nominal: 20000, bayar: "Cash", nw: "Need", memo_detail: "Galon Aqua 2 Galon" },
          { id: "rpt_3", keperluan: "📱 Pulsa & Paket Data", kategori: "Lain-lain", nominal: 50000, bayar: "E-Wallet", nw: "Need", memo_detail: "Paket Data Bulanan 50k" },
          { id: "rpt_4", keperluan: "🧴 Belanja Alat Mandi", kategori: "Belanja", nominal: 130000, bayar: "Transfer", nw: "Need", memo_detail: "Sabun Dettol 3pcs (45k)\nShampoo Pantene (55k)\nOdol & Sikat (30k)" },
          { id: "rpt_5", keperluan: "👕 Beli Celana & Outfit", kategori: "Pakaian & Outfit", nominal: 150000, bayar: "Transfer", nw: "Want", memo_detail: "Celana Short Pants & Celana Dalam" },
        ];
        this._setLocal("repeat_templates", defaults);
        return defaults;
      }
      return list;
    },

    saveRepeatTemplate: function (item) {
      var list = this.getRepeatTemplates();
      var idx = list.findIndex(function (x) { return x.id === item.id; });
      if (idx >= 0) list[idx] = item; else list.unshift(item);
      this._setLocal("repeat_templates", list);
      return item;
    },

    deleteRepeatTemplate: function (id) {
      var list = this.getRepeatTemplates().filter(function (x) { return x.id !== id; });
      this._setLocal("repeat_templates", list);
    },

    // ── Tagihan Mendatang Cloud Sync ──────────────────────────────────────────
    getBills: async function () {
      var localBills = [];
      try {
        var raw = localStorage.getItem("keuangan_upcoming_bills");
        if (raw) localBills = JSON.parse(raw);
      } catch(e) {}

      try {
        var sess = await this.getSession();
        if (sess && sess.id) {
          var res = await sb.auth.getUser();
          var user = res.data && res.data.user;
          var metaBills = user && user.user_metadata && user.user_metadata.upcoming_bills;
          if (Array.isArray(metaBills)) {
            // Jika ada data di cloud, update local cache
            localStorage.setItem("keuangan_upcoming_bills", JSON.stringify(metaBills));
            return metaBills;
          } else if (localBills.length > 0) {
            // Jika di cloud belum ada tapi di local ada (migrasi pertama dari laptop)
            await sb.auth.updateUser({ data: { upcoming_bills: localBills } });
          }
        }
      } catch(e) {
        console.warn("Sync getBills cloud:", e);
      }
      return localBills;
    },

    saveBills: async function (bills) {
      try {
        localStorage.setItem("keuangan_upcoming_bills", JSON.stringify(bills));
      } catch(e) {}

      try {
        var sess = await this.getSession();
        if (sess && sess.id) {
          await sb.auth.updateUser({ data: { upcoming_bills: bills } });
        }
      } catch(e) {
        console.warn("Sync saveBills cloud:", e);
      }
      return bills;
    },

    // ── Saving Goals (Target Tabungan) Cloud Sync ─────────────────────────────
    getSavingGoals: async function () {
      var localGoals = [];
      try {
        var raw = localStorage.getItem("kq_saving_goals");
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) localGoals = parsed;
        }
      } catch (e) {}

      try {
        var isGuest = !!localStorage.getItem("keuanganku_guest_user");
        if (!isGuest) {
          var res = await sb.auth.getUser();
          var user = res.data && res.data.user;
          var metaGoals = user && user.user_metadata && user.user_metadata.saving_goals;
          if (Array.isArray(metaGoals)) {
            localStorage.setItem("kq_saving_goals", JSON.stringify(metaGoals));
            return metaGoals;
          } else if (localGoals.length > 0) {
            await sb.auth.updateUser({ data: { saving_goals: localGoals } });
          }
        }
      } catch (e) {
        console.warn("Sync getSavingGoals cloud:", e);
      }
      return localGoals;
    },

    saveSavingGoals: async function (goals) {
      var clean = Array.isArray(goals) ? goals : [];
      try {
        localStorage.setItem("kq_saving_goals", JSON.stringify(clean));
      } catch (e) {}

      try {
        var isGuest = !!localStorage.getItem("keuanganku_guest_user");
        if (!isGuest) {
          await sb.auth.updateUser({ data: { saving_goals: clean } });
        }
      } catch (e) {
        console.warn("Sync saveSavingGoals cloud:", e);
      }
      return clean;
    },

    // ── Custom Categories Cloud Sync ──────────────────────────────────────────
    getCustomCategories: async function () {
      var localCats = {};
      try {
        var raw = localStorage.getItem("keuangan_custom_categories");
        if (raw) localCats = JSON.parse(raw);
      } catch(e) {}

      try {
        var sess = await this.getSession();
        if (sess && sess.id) {
          var res = await sb.auth.getUser();
          var user = res.data && res.data.user;
          var metaCats = user && user.user_metadata && user.user_metadata.custom_categories;
          if (metaCats && typeof metaCats === "object") {
            // Gabungkan lokal dan cloud
            var merged = Object.assign({}, metaCats, localCats);
            localStorage.setItem("keuangan_custom_categories", JSON.stringify(merged));
            return merged;
          } else if (Object.keys(localCats).length > 0) {
            await sb.auth.updateUser({ data: { custom_categories: localCats } });
          }
        }
      } catch(e) {
        console.warn("Sync getCustomCategories cloud:", e);
      }
      return localCats;
    },

        getInstallments: async function () {
      var localData = [];
      try {
        var raw = localStorage.getItem("keuangan_installments");
        if (raw) localData = JSON.parse(raw);
      } catch (e) {}

      try {
        var sess = await this.getSession();
        if (sess && sess.id) {
          var res = await sb.auth.getUser();
          var user = res.data && res.data.user;
          var metaInst = user && user.user_metadata && user.user_metadata.installments;
          if (Array.isArray(metaInst) && metaInst.length > 0) {
            localStorage.setItem("keuangan_installments", JSON.stringify(metaInst));
            return metaInst;
          } else if (localData.length > 0) {
            await sb.auth.updateUser({ data: { installments: localData } });
          }
        }
      } catch (e) {
        console.warn("Sync getInstallments cloud:", e);
      }
      return localData;
    },

    saveInstallments: async function (list) {
      try {
        localStorage.setItem("keuangan_installments", JSON.stringify(list));
      } catch (e) {}

      try {
        var sess = await this.getSession();
        if (sess && sess.id) {
          await sb.auth.updateUser({ data: { installments: list } });
        }
      } catch (e) {
        console.warn("Sync saveInstallments cloud:", e);
      }
      return list;
    },

    saveCustomCategories: async function (cats) {
      try {
        localStorage.setItem("keuangan_custom_categories", JSON.stringify(cats));
      } catch(e) {}

      try {
        var sess = await this.getSession();
        if (sess && sess.id) {
          await sb.auth.updateUser({ data: { custom_categories: cats } });
        }
      } catch(e) {
        console.warn("Sync saveCustomCategories cloud:", e);
      }
      return cats;
    },

    // -- PIN Lock (4 Digit) ---------------------------------------------------
    hashPin: function (pin, salt) {
      var str = String(salt || "kq") + ":" + String(pin || "") + ":keuanganku";
      var h1 = 5381;
      var h2 = 52711;
      for (var r = 0; r < 3; r++) {
        for (var i = 0; i < str.length; i++) {
          var ch = str.charCodeAt(i) + r * 31;
          h1 = ((h1 << 5) + h1) ^ ch;
          h2 = ((h2 * 65599) + ch) >>> 0;
        }
      }
      return ("00000000" + (h1 >>> 0).toString(16)).slice(-8) + ("00000000" + (h2 >>> 0).toString(16)).slice(-8);
    },

    getPinLock: function () {
      try {
        var raw = localStorage.getItem("kq_pin_cfg");
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") return parsed;
        }
      } catch (e) {}
      return { enabled: false, hash: "", salt: "" };
    },

    syncPinLockFromCloud: async function () {
      var localCfg = this.getPinLock();
      try {
        var isGuest = !!localStorage.getItem("keuanganku_guest_user");
        if (!isGuest) {
          var res = await sb.auth.getUser();
          var user = res.data && res.data.user;
          var metaPin = user && user.user_metadata && user.user_metadata.pin_lock;
          if (metaPin && typeof metaPin === "object") {
            localStorage.setItem("kq_pin_cfg", JSON.stringify(metaPin));
            return metaPin;
          } else if (localCfg && localCfg.enabled) {
            await sb.auth.updateUser({ data: { pin_lock: localCfg } });
          }
        }
      } catch (e) {
        console.warn("Sync pinLock cloud:", e);
      }
      return localCfg;
    },

    savePinLock: async function (cfg) {
      var clean = {
        enabled: !!(cfg && cfg.enabled),
        hash: (cfg && cfg.hash) ? String(cfg.hash) : "",
        salt: (cfg && cfg.salt) ? String(cfg.salt) : ""
      };
      try {
        localStorage.setItem("kq_pin_cfg", JSON.stringify(clean));
      } catch (e) {}
      try {
        var isGuest = !!localStorage.getItem("keuanganku_guest_user");
        if (!isGuest) {
          await sb.auth.updateUser({ data: { pin_lock: clean } });
        }
      } catch (e) {
        console.warn("Save pinLock cloud:", e);
      }
      return clean;
    },

    clearLocalPinLock: function () {
      try {
        localStorage.removeItem("kq_pin_cfg");
      } catch (e) {}
    },

    // -- Default Payment Method -----------------------------------------------
    getDefaultPayMethod: function () {
      try {
        var val = localStorage.getItem("kq_default_pay_method");
        if (val && typeof val === "string" && val.trim()) return val.trim();
      } catch (e) {}
      return "Transfer";
    },

    syncDefaultPayMethodFromCloud: async function () {
      var localVal = this.getDefaultPayMethod();
      try {
        var isGuest = !!localStorage.getItem("keuanganku_guest_user");
        if (!isGuest) {
          var res = await sb.auth.getUser();
          var user = res.data && res.data.user;
          var metaVal = user && user.user_metadata && user.user_metadata.default_pay_method;
          if (metaVal && typeof metaVal === "string" && metaVal.trim()) {
            localStorage.setItem("kq_default_pay_method", metaVal.trim());
            return metaVal.trim();
          } else if (localVal && localVal !== "Transfer") {
            await sb.auth.updateUser({ data: { default_pay_method: localVal } });
          }
        }
      } catch (e) {
        console.warn("Sync defaultPayMethod cloud:", e);
      }
      return localVal;
    },

    saveDefaultPayMethod: async function (method) {
      var clean = String(method || "Transfer").trim() || "Transfer";
      try {
        localStorage.setItem("kq_default_pay_method", clean);
      } catch (e) {}
      try {
        var isGuest = !!localStorage.getItem("keuanganku_guest_user");
        if (!isGuest) {
          await sb.auth.updateUser({ data: { default_pay_method: clean } });
        }
      } catch (e) {
        console.warn("Save defaultPayMethod cloud:", e);
      }
      return clean;
    },
  };

  window.Api = Api;
})();
