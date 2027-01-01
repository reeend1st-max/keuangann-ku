/* ==========================================================================
   Keuangan Ku - Main React Application (Pure JS / UMD / React 18)
   ========================================================================== */

var useState = React.useState;
var useEffect = React.useEffect;
var useCallback = React.useCallback;

// -- Theme Design Tokens (Morning Mist Soft Gradient Light & Dark Palette) ---
var LIGHT_THEME = {
  bg: "#EEF4FA",
  surface: "#F8FBFF",
  card: "#FFFFFF",
  panel: "#EBF1F8",
  border: "#CBD6E2",
  ink: "#24303C",
  sidebar: "#F8FBFF",
  sidebarText: "#24303C",
  sidebarSub: "#5A6B7C",
  teal: "#2B5B84",
  tealDim: "#CFE4F7",
  sage: "#1E4631",
  sageDim: "#CBEAD9",
  coral: "#6B2626",
  coralDim: "#F5D2D3",
  amber: "#24303C",
  amberDim: "#D4E6F6",
  sky: "#243B53",
  skyDim: "#CFE4F7",
  violet: "#3C4663",
  violetDim: "#DCE4F2",
  text: "#1E293B",
  textSub: "#4E5D6C",
  textDim: "#6E7F91",
  inputBg: "#FFFFFF"
};

var DARK_THEME = {
  bg: "#191919",
  surface: "#202020",
  card: "#202020",
  panel: "#252525",
  border: "#2E2E2E",
  sidebar: "#202020",
  sidebarText: "#EDEDED",
  sidebarSub: "#9B9B9B",
  teal: "#38BDF8",
  tealDim: "rgba(56, 189, 248, 0.15)",
  sage: "#34D399",
  sageDim: "rgba(52, 211, 153, 0.15)",
  coral: "#F87171",
  coralDim: "rgba(248, 113, 113, 0.15)",
  amber: "#FBBF24",
  amberDim: "rgba(251, 191, 36, 0.15)",
  sky: "#38BDF8",
  skyDim: "rgba(56, 189, 248, 0.15)",
  violet: "#C084FC",
  violetDim: "rgba(192, 132, 252, 0.15)",
  text: "#EDEDED",
  textSub: "#9B9B9B",
  textDim: "#64748B",
  inputBg: "#252525"
};

var initialDarkMode = false;
try {
  initialDarkMode = localStorage.getItem("keuangan_dark_mode") === "true";
} catch (e) {}
window.darkMode = initialDarkMode;

var T = Object.assign({}, initialDarkMode ? DARK_THEME : LIGHT_THEME);

function applyTheme(isDark) {
  window.darkMode = !!isDark;
  try {
    localStorage.setItem("keuangan_dark_mode", String(isDark));
  } catch (e) {}
  Object.assign(T, isDark ? DARK_THEME : LIGHT_THEME);
  if (typeof document !== "undefined" && document.body) {
    document.body.style.background = T.bg;
    document.body.style.color = T.text;
    if (isDark) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
  }
}

// -- Custom Dedicated Logo: The Smart Wallet (Notion Edition) -------------------
function SmartWalletLogo(props) {
  var sz = props.size || 30;
  return React.createElement(
    "svg",
    {
      width: sz,
      height: sz,
      viewBox: "0 0 100 100",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      style: Object.assign({
        borderRadius: Math.round(sz * 0.26),
        flexShrink: 0,
        display: "block"
      }, props.style || {})
    },
    React.createElement("rect", { width: 100, height: 100, rx: 26, fill: "#202020" }),
    // Card peek inside wallet
    React.createElement("path", { d: "M30 30V24C30 21.8 31.8 20 34 20H66C68.2 20 70 20.8 70 23V30", stroke: "#7DD3FC", strokeWidth: 5, strokeLinecap: "round" }),
    // Wallet main body
    React.createElement("rect", { x: 20, y: 30, width: 60, height: 46, rx: 10, stroke: "#FFFFFF", strokeWidth: 6, fill: "none" }),
    // Wallet flap with latch
    React.createElement("path", { d: "M54 44H78C79.1 44 80 44.9 80 46V56C80 57.1 79.1 58 78 58H54C50.7 58 48 55.3 48 52V50C48 46.7 50.7 44 54 44Z", fill: "#202020", stroke: "#FFFFFF", strokeWidth: 4 }),
    // Golden coin snap
    React.createElement("circle", { cx: 56, cy: 51, r: 3.5, fill: "#FBBF24" })
  );
}

// -- Categories configuration --------------------------------------------------
var CATS = {
  "Makan & Minum": { emoji: "", color: T.amber },
  "Belanja Bulanan": { emoji: "", color: "#3B82F6" },
  "Skincare": { emoji: "", color: T.violet },
  "Pakaian & Outfit": { emoji: "", color: "#EC4899" },
  "Tagihan": { emoji: "", color: T.coral },
  "Transportasi": { emoji: "", color: T.sky },
  "Hiburan": { emoji: "", color: "#6366F1" },
  "Darurat": { emoji: "", color: "#EF4444" },
  "Tabungan": { emoji: "", color: T.teal },
  "Donasi & Zakat": { emoji: "", color: "#10B981" },
  "Kouta Internet": { emoji: "", color: "#0284C7" },
  "Tarik Tunai": { emoji: "", color: "#10B981" },
  "Lain-lain": { emoji: "", color: T.textSub },
};

var customCatsState = {};
try {
  var storedCC = localStorage.getItem("keuangan_custom_categories");
  if (storedCC) customCatsState = JSON.parse(storedCC);
} catch (e) {}
window.customCats = customCatsState || {};

function getCat(name) {
  var key = name;
  if (key === "Fashion") key = "Pakaian & Outfit";
  if (window.customCats && window.customCats[key]) {
    return window.customCats[key];
  }
  return CATS[key] || { emoji: "", color: T.textSub };
}

// Privacy Mode Global State & Helpers
var privacyModeState = false;
try {
  privacyModeState = localStorage.getItem("keuangan_privacy_mode") === "true";
} catch (e) {}
window.privacyMode = privacyModeState;

function fmt(num, forceShow) {
  if (window.privacyMode && !forceShow) {
    return "Rp ********";
  }
  return "Rp " + new Intl.NumberFormat("id-ID").format(num || 0);
}

function formatRupiahInput(val) {
  if (val === null || val === undefined || val === "") return "";
  var raw = String(val).replace(/\D/g, "");
  if (!raw) return "";
  return new Intl.NumberFormat("id-ID").format(parseInt(raw, 10));
}

function parseRupiahInput(val) {
  if (!val) return 0;
  var raw = String(val).replace(/\D/g, "");
  return parseInt(raw, 10) || 0;
}

function fmtS(num, forceShow) {
  if (window.privacyMode && !forceShow) {
    return "Rp ********";
  }
  var n = num || 0;
  return "Rp " + new Intl.NumberFormat("id-ID").format(n);
}

function mkKey(year, month) {
  return year + "-" + String(month).padStart(2, "0");
}

function parseD(str) {
  if (!str) return 0;
  var parts = String(str).split("/");
  if (parts.length === 3) {
    return new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10)).getTime();
  }
  var d = new Date(str);
  return isNaN(d.getTime()) ? 0 : d.getTime();
}

function sortNewestFirst(items) {
  return [].concat(items || []).sort(function (a, b) {
    var da = parseD(a ? a.tanggal : "");
    var db = parseD(b ? b.tanggal : "");
    if (db !== da) return db - da;
    return String((b && b.id) || "").localeCompare(String((a && a.id) || ""));
  });
}

function todayStr() {
  var d = new Date();
  return (
    String(d.getDate()).padStart(2, "0") +
    "/" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "/" +
    d.getFullYear()
  );
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Hitung selisih hari antara tanggal jatuh tempo (DD/MM/YYYY) dan hari ini
function daysUntilDue(tanggalStr) {
  if (!tanggalStr) return null;
  var parts = String(tanggalStr).split("/");
  if (parts.length !== 3) return null;
  var due = new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
  var now = new Date();
  var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

// Geser tanggal format DD/MM/YYYY sebanyak deltaMonths bulan (menjaga tanggal valid di akhir bulan)
function shiftMonthDateStr(dateStr, deltaMonths) {
  if (!dateStr) return todayStr();
  var parts = String(dateStr).split("/");
  if (parts.length !== 3) return dateStr;
  var d = parseInt(parts[0], 10) || 1;
  var m = parseInt(parts[1], 10) || 1;
  var y = parseInt(parts[2], 10) || new Date().getFullYear();
  var totalM = (y * 12 + (m - 1)) + (deltaMonths || 0);
  var newY = Math.floor(totalM / 12);
  var newM = (((totalM % 12) + 12) % 12) + 1;
  var maxD = new Date(newY, newM, 0).getDate();
  var clampedD = Math.min(Math.max(1, d), maxD);
  return String(clampedD).padStart(2, "0") + "/" + String(newM).padStart(2, "0") + "/" + newY;
}

// Tentukan status label & warna pill untuk tabel Tagihan Mendatang (Opsi B)
function getBillStatusInfo(bill, days) {
  if (days === null || days === undefined) {
    return { text: "-", tagClass: "notion-tag-gray", needsCheck: false };
  }
  if (days > 0) {
    return {
      text: days + " hari lagi",
      tagClass: days <= 3 ? "notion-tag-yellow" : "notion-tag-gray",
      needsCheck: false
    };
  }
  if (days === 0) {
    return { text: "Hari ini", tagClass: "notion-tag-yellow", needsCheck: false };
  }
  // Jatuh tempo < hari ini
  var today = todayStr();
  var isCreatedToday = !!(bill && bill.tanggal_input === today);
  var isConfirmedOverdue = !!(bill && bill.confirmed_overdue);
  if (isCreatedToday && !isConfirmedOverdue) {
    return { text: "Cek jatuh tempo", tagClass: "notion-tag-yellow", needsCheck: true };
  }
  return { text: "Telat " + Math.abs(days) + " hari", tagClass: "notion-tag-red", needsCheck: false };
}

function getBills() {
  try {
    var raw = localStorage.getItem("keuangan_upcoming_bills");
    return raw ? JSON.parse(raw) : [];
  } catch(e) { return []; }
}
function saveBills(bills) {
  try { localStorage.setItem("keuangan_upcoming_bills", JSON.stringify(bills)); } catch(e) {}
  if (window.Api && window.Api.saveBills) {
    window.Api.saveBills(bills);
  }
  try { window.dispatchEvent(new Event("bills_updated")); } catch(e) {}
}

var MONTH_NAMES = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];

// -- Financial Period Helpers (Siklus Gajian Dinamis) -------------------------
function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

function getEffectivePayday(year, month, targetDay) {
  var maxDays = getDaysInMonth(year, month);
  return Math.min(Math.max(1, targetDay || 28), maxDays);
}

function parseDateParts(raw, fallbackYear, fallbackMonth) {
  if (!raw) {
    if (fallbackYear && fallbackMonth !== undefined) {
      return { year: parseInt(fallbackYear, 10), month: parseInt(fallbackMonth, 10) + 1, day: 1 };
    }
    var now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  }
  if (raw instanceof Date) {
    return { year: raw.getFullYear(), month: raw.getMonth() + 1, day: raw.getDate() };
  }
  if (typeof raw === "string") {
    if (raw.indexOf("/") !== -1) {
      var p = raw.split("/");
      if (p.length === 3) {
        return { day: parseInt(p[0], 10), month: parseInt(p[1], 10), year: parseInt(p[2], 10) };
      }
    }
    if (raw.indexOf("-") !== -1) {
      var s = raw.split("T")[0].split("-");
      if (s.length === 3) {
        if (s[0].length === 4) {
          return { year: parseInt(s[0], 10), month: parseInt(s[1], 10), day: parseInt(s[2], 10) };
        } else {
          return { day: parseInt(s[0], 10), month: parseInt(s[1], 10), year: parseInt(s[2], 10) };
        }
      }
    }
  }
  var d = new Date(raw);
  if (!isNaN(d.getTime())) {
    return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
  }
  var def = new Date();
  return { year: def.getFullYear(), month: def.getMonth() + 1, day: def.getDate() };
}

function getFinancialPeriod(transactionDate, paydayDate) {
  var payday = typeof paydayDate === "number" ? paydayDate : parseInt(paydayDate, 10) || 28;
  payday = Math.min(31, Math.max(1, payday));

  var parts = parseDateParts(transactionDate);
  var tYear = parts.year;
  var tMonth = parts.month;
  var tDay = parts.day;

  // Kasus 1: paydayDate == 1 (Siklus Kalender Reguler)
  if (payday === 1) {
    var maxD = getDaysInMonth(tYear, tMonth);
    var cKey = tYear + "-" + String(tMonth).padStart(2, "0");
    var mName = MONTH_NAMES[tMonth - 1] || "Bulan " + tMonth;

    return {
      cycleKey: cKey,
      cycleYear: tYear,
      cycleMonth: tMonth,
      cycleName: mName + " " + tYear,
      monthName: mName,
      startDate: new Date(tYear, tMonth - 1, 1),
      endDate: new Date(tYear, tMonth - 1, maxD, 23, 59, 59),
      startDateStr: "01/" + String(tMonth).padStart(2, "0") + "/" + tYear,
      endDateStr: String(maxD).padStart(2, "0") + "/" + String(tMonth).padStart(2, "0") + "/" + tYear,
      label: "Siklus " + mName + " " + tYear + " (1 - " + maxD + " " + mName.slice(0, 3) + ")"
    };
  }

  // Kasus 2: paydayDate > 1 (Siklus Gajian Dinamis)
  var effPaydayThisMonth = getEffectivePayday(tYear, tMonth, payday);

  var cycleYear, cycleMonth;
  var startYear, startMonth, startDay;
  var endYear, endMonth, endDay;

  if (tDay >= effPaydayThisMonth) {
    cycleYear = tYear;
    cycleMonth = tMonth;

    startYear = tYear;
    startMonth = tMonth;
    startDay = effPaydayThisMonth;

    if (tMonth === 12) {
      endYear = tYear + 1;
      endMonth = 1;
    } else {
      endYear = tYear;
      endMonth = tMonth + 1;
    }
    var effPaydayNext = getEffectivePayday(endYear, endMonth, payday);
    endDay = effPaydayNext - 1;
  } else {
    if (tMonth === 1) {
      cycleYear = tYear - 1;
      cycleMonth = 12;
    } else {
      cycleYear = tYear;
      cycleMonth = tMonth - 1;
    }

    startYear = cycleYear;
    startMonth = cycleMonth;
    startDay = getEffectivePayday(startYear, startMonth, payday);

    endYear = tYear;
    endMonth = tMonth;
    endDay = effPaydayThisMonth - 1;
  }

  var cMonthName = MONTH_NAMES[cycleMonth - 1] || "Bulan " + cycleMonth;
  var sMonthName = (MONTH_NAMES[startMonth - 1] || "").slice(0, 3);
  var eMonthName = (MONTH_NAMES[endMonth - 1] || "").slice(0, 3);
  var cycleKey = cycleYear + "-" + String(cycleMonth).padStart(2, "0");

  var startStr = String(startDay).padStart(2, "0") + "/" + String(startMonth).padStart(2, "0") + "/" + startYear;
  var endStr = String(endDay).padStart(2, "0") + "/" + String(endMonth).padStart(2, "0") + "/" + endYear;

  return {
    cycleKey: cycleKey,
    cycleYear: cycleYear,
    cycleMonth: cycleMonth,
    cycleName: cMonthName + " " + cycleYear,
    monthName: cMonthName,
    startDate: new Date(startYear, startMonth - 1, startDay),
    endDate: new Date(endYear, endMonth - 1, endDay, 23, 59, 59),
    startDateStr: startStr,
    endDateStr: endStr,
    label: "Siklus " + cMonthName + " " + cycleYear + " (" + startDay + " " + sMonthName + " - " + endDay + " " + eMonthName + ")"
  };
}

function groupByMonth(items, paydayDate) {
  var groups = {};
  var pDate = paydayDate || 1;
  items.forEach(function (item) {
    var rawDate = item.tanggal || item.date;
    var period = getFinancialPeriod(rawDate, pDate);
    var key = period.cycleKey;
    if (!groups[key]) {
      groups[key] = {
        key: key,
        year: period.cycleYear,
        month: period.cycleMonth - 1,
        cycleName: period.cycleName,
        label: period.label,
        period: period,
        items: []
      };
    }
    groups[key].items.push(item);
  });

  return Object.values(groups).sort(function (a, b) {
    return b.key.localeCompare(a.key);
  });
}

// -- Toast Hook (Auto-dismiss in 2s) ------------------------------------------
function useToast() {
  var _t = useState(null), toast = _t[0], setToast = _t[1];
  var show = useCallback(function (msg, type) {
    setToast({ msg: msg, type: type || "info", id: uid() });
  }, []);

  useEffect(function () {
    if (!toast) return;
    var timer = setTimeout(function () {
      setToast(null);
    }, 2000);
    return function () {
      clearTimeout(timer);
    };
  }, [toast]);

  return { toast: toast, show: show };
}

function Toast(p) {
  if (!p.toast) return null;
  var bg = p.toast.type === "error" ? T.coral : p.toast.type === "success" ? T.sage : T.sky;
  return React.createElement(
    "div",
    {
      className: "anim-toast-in",
      style: {
        position: "fixed", bottom: 24, right: 24, background: bg, color: "#fff",
        padding: "10px 18px", borderRadius: 10, fontWeight: 700, fontSize: 13,
        boxShadow: "0 10px 30px rgba(0,0,0,0.35)", zIndex: 9999, display: "flex", alignItems: "center", gap: 10,
        pointerEvents: "none", userSelect: "none", transition: "opacity 0.2s ease"
      },
    },
    React.createElement("span", null, p.toast.msg)
  );
}

// -- Reusable UI Components ----------------------------------------------------
function Chip(p) {
  var col = p.color || T.teal;
  var displayLabel = p.label;
  if (displayLabel === "Need") displayLabel = "Kebutuhan";
  if (displayLabel === "Want") displayLabel = "Keinginan";
  return React.createElement(
    "span",
    { style: { background: col + "20", color: col, border: "1px solid " + col + "40", padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 700 } },
    displayLabel
  );
}

function Btn(p) {
  var bg = p.outline ? "transparent" : p.color || T.teal;
  var color = p.outline ? p.color || T.teal : "#0A0E17";
  var border = p.outline ? "1.5px solid " + (p.color || T.teal) : "none";
  return React.createElement(
    "button",
    {
      onClick: p.onClick, disabled: p.disabled,
      style: {
        background: bg, color: color, border: border, padding: p.small ? "6px 12px" : "9px 18px",
        borderRadius: 9, fontSize: p.small ? 12 : 13, fontWeight: 700,
        cursor: p.disabled ? "not-allowed" : "pointer", opacity: p.disabled ? 0.5 : 1,
        transition: "all .15s ease", display: "inline-flex", alignItems: "center", gap: 6,
      },
    },
    p.children
  );
}

function DInput(p) {
  return React.createElement(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 5 } },
    p.label && React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase" } }, p.label),
    React.createElement("input", {
      type: p.type || "text", value: p.value, onChange: function (e) { p.onChange(e.target.value); },
      placeholder: p.placeholder, autoFocus: p.autoFocus,
      style: { background: T.panel, border: "1.5px solid " + T.border, borderRadius: 9, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", fontFamily: "inherit" },
    })
  );
}

// -- Interactive Date Picker with Month & Year Selectors -----------------------
function DDatePicker(p) {
  var _open = useState(false), isOpen = _open[0], setIsOpen = _open[1];

  var raw = p.value || todayStr();
  var parts = String(raw).split("/");
  var initD = parseInt(parts[0], 10) || new Date().getDate();
  var initM = parseInt(parts[1], 10) || (new Date().getMonth() + 1);
  var initY = parseInt(parts[2], 10) || new Date().getFullYear();

  var _vm = useState(initM), viewMonth = _vm[0], setViewMonth = _vm[1];
  var _vy = useState(initY), viewYear = _vy[0], setViewYear = _vy[1];

  var monthsList = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  var daysHeader = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

  function handleToggleOpen() {
    if (!isOpen) {
      var pParts = String(p.value || todayStr()).split("/");
      var pM = parseInt(pParts[1], 10) || (new Date().getMonth() + 1);
      var pY = parseInt(pParts[2], 10) || new Date().getFullYear();
      setViewMonth(pM);
      setViewYear(pY);
    }
    setIsOpen(!isOpen);
  }

  function handleSelectDay(d) {
    var formatted = String(d).padStart(2, "0") + "/" + String(viewMonth).padStart(2, "0") + "/" + viewYear;
    p.onChange(formatted);
    setIsOpen(false);
  }

  function handleSetToday() {
    var now = new Date();
    var formatted = String(now.getDate()).padStart(2, "0") + "/" + String(now.getMonth() + 1).padStart(2, "0") + "/" + now.getFullYear();
    p.onChange(formatted);
    setIsOpen(false);
  }

  function handleSetYesterday() {
    var now = new Date();
    now.setDate(now.getDate() - 1);
    var formatted = String(now.getDate()).padStart(2, "0") + "/" + String(now.getMonth() + 1).padStart(2, "0") + "/" + now.getFullYear();
    p.onChange(formatted);
    setIsOpen(false);
  }

  function prevMonth() {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  }

  var daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
  var firstDayIndex = new Date(viewYear, viewMonth - 1, 1).getDay();

  var displayMonthName = monthsList[initM - 1] || "";
  var displayFormatted = initD + "" + displayMonthName + "" + initY;
  var isToday = (raw === todayStr());

  var yearOptions = [];
  for (var y = 2020; y <= 2035; y++) {
    yearOptions.push(y);
  }

  return React.createElement(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 5, position: "relative" } },
    p.label && React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase" } }, p.label),
    
    // Trigger Input Button
    React.createElement(
      "div",
      {
        onClick: handleToggleOpen,
        style: {
          background: T.panel,
          border: isOpen ? "1.5px solid " + T.teal : "1.5px solid " + T.border,
          borderRadius: 9,
          padding: "9px 12px",
          color: T.text,
          fontSize: 13,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          userSelect: "none",
          transition: "all 0.15s ease",
          boxShadow: isOpen ? "0 0 0 3px " + T.tealDim : "none"
        }
      },
      React.createElement(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 8 } },
        React.createElement("span", { style: { fontSize: 15 } }, ""),
        React.createElement("span", { style: { fontWeight: 800 } }, displayFormatted),
        isToday && React.createElement("span", { style: { fontSize: 10, fontWeight: 800, background: T.tealDim, color: T.teal, padding: "2px 6px", borderRadius: 6 } }, "Hari Ini")
      ),
      React.createElement("span", { style: { fontSize: 11, color: T.textSub } }, isOpen ? "^" : "v")
    ),

    // Popover Calendar
    isOpen && React.createElement(
      React.Fragment,
      null,
      // Backdrop to close when clicking outside
      React.createElement("div", {
        onClick: function () { setIsOpen(false); },
        style: { position: "fixed", inset: 0, zIndex: 9998 }
      }),
      // Calendar Popover Box
      React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: "calc(100% + 6px)",
            left: 0,
            zIndex: 9999,
            background: T.card,
            border: "1.5px solid " + T.border,
            borderRadius: 8,
            padding: "14px 16px",
            boxShadow: "0 12px 36px rgba(0,0,0,0.25)",
            width: 310,
            maxWidth: "92vw",
            color: T.text
          }
        },
        // Month & Year Selector Header
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 12 } },
          React.createElement(
            "button",
            {
              type: "button",
              onClick: prevMonth,
              style: { background: T.panel, border: "1px solid " + T.border, color: T.text, width: 28, height: 28, borderRadius: 8, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }
            },
            "<"
          ),
          React.createElement(
            "div",
            { style: { display: "flex", gap: 6, flex: 1, justifyContent: "center" } },
            // Month Dropdown
            React.createElement(
              "select",
              {
                value: viewMonth,
                onChange: function (e) { setViewMonth(parseInt(e.target.value, 10)); },
                style: { background: T.panel, border: "1px solid " + T.border, color: T.text, padding: "4px 8px", borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: "pointer", outline: "none" }
              },
              monthsList.map(function (mName, idx) {
                return React.createElement("option", { key: idx + 1, value: idx + 1 }, mName);
              })
            ),
            // Year Dropdown
            React.createElement(
              "select",
              {
                value: viewYear,
                onChange: function (e) { setViewYear(parseInt(e.target.value, 10)); },
                style: { background: T.panel, border: "1px solid " + T.border, color: T.text, padding: "4px 8px", borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: "pointer", outline: "none" }
              },
              yearOptions.map(function (yr) {
                return React.createElement("option", { key: yr, value: yr }, yr);
              })
            )
          ),
          React.createElement(
            "button",
            {
              type: "button",
              onClick: nextMonth,
              style: { background: T.panel, border: "1px solid " + T.border, color: T.text, width: 28, height: 28, borderRadius: 8, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }
            },
            ">"
          )
        ),

        // Day of week labels
        React.createElement(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", textAlign: "center", fontSize: 10.5, fontWeight: 800, color: T.textSub, marginBottom: 8 } },
          daysHeader.map(function (dh, dIdx) {
            return React.createElement("div", { key: dh, style: { color: dIdx === 0 ? T.coral : T.textSub } }, dh);
          })
        ),

        // Days Grid
        React.createElement(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 12 } },
          Array.from({ length: firstDayIndex }).map(function (_, eIdx) {
            return React.createElement("div", { key: "emp-" + eIdx, style: { height: 32 } });
          }),
          Array.from({ length: daysInMonth }).map(function (_, dayIdx) {
            var dayNum = dayIdx + 1;
            var isSelected = (dayNum === initD && viewMonth === initM && viewYear === initY);
            var isSunday = (new Date(viewYear, viewMonth - 1, dayNum).getDay() === 0);

            return React.createElement(
              "button",
              {
                key: "day-" + dayNum,
                type: "button",
                onClick: function () { handleSelectDay(dayNum); },
                style: {
                  height: 32,
                  borderRadius: 8,
                  border: isSelected ? "1.5px solid " + T.teal : "1px solid transparent",
                  background: isSelected ? T.teal : "transparent",
                  color: isSelected ? "#FFFFFF" : isSunday ? T.coral : T.text,
                  fontWeight: isSelected ? 900 : 700,
                  fontSize: 12,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.12s ease"
                }
              },
              dayNum
            );
          })
        ),

        // Quick Shortcut Buttons Footer
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, paddingTop: 10, borderTop: "1px solid " + T.border } },
          React.createElement(
            "div",
            { style: { display: "flex", gap: 4 } },
            React.createElement(
              "button",
              {
                type: "button",
                onClick: handleSetToday,
                style: { background: T.panel, border: "1px solid " + T.border, color: T.text, fontSize: 11, fontWeight: 700, padding: "4px 8px", borderRadius: 6, cursor: "pointer" }
              },
              " Hari Ini"
            ),
            React.createElement(
              "button",
              {
                type: "button",
                onClick: handleSetYesterday,
                style: { background: T.panel, border: "1px solid " + T.border, color: T.text, fontSize: 11, fontWeight: 700, padding: "4px 8px", borderRadius: 6, cursor: "pointer" }
              },
              "  Kemarin"
            )
          ),
          React.createElement(
            "button",
            {
              type: "button",
              onClick: function () { setIsOpen(false); },
              style: { background: "transparent", border: "none", color: T.textSub, fontSize: 11, fontWeight: 700, cursor: "pointer", padding: "4px 6px" }
            },
            "Tutup"
          )
        )
      )
    )
  );
}

function DSelect(p) {
  return React.createElement(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 5 } },
    p.label && React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase" } }, p.label),
    React.createElement(
      "select",
      {
        value: p.value, onChange: function (e) { p.onChange(e.target.value); },
        style: { background: T.panel, border: "1.5px solid " + T.border, borderRadius: 9, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", fontFamily: "inherit", cursor: "pointer" },
      },
      p.options.map(function (opt) {
        var val = typeof opt === "string" ? opt : opt.value;
        var lbl = typeof opt === "string" ? opt : opt.label;
        return React.createElement("option", { key: val, value: val }, lbl);
      })
    )
  );
}

function DToggle(p) {
  return React.createElement(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 5 } },
    p.label && React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase" } }, p.label),
    React.createElement(
      "div",
      { style: { display: "flex", background: T.panel, borderRadius: 9, padding: 3, border: "1.5px solid " + T.border } },
      p.options.map(function (opt, idx) {
        var val = typeof opt === "string" ? opt : opt.value;
        var lbl = typeof opt === "string" ? opt : opt.label;
        var active = p.value === val;
        var activeColor = p.colors ? p.colors[idx] : T.teal;
        return React.createElement(
          "button",
          {
            key: val, type: "button", onClick: function () { p.onChange(val); },
            style: { flex: 1, padding: "7px 10px", borderRadius: 7, border: "none", background: active ? activeColor : "transparent", color: active ? "#0A0E17" : T.textSub, fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all .12s ease" },
          },
          lbl
        );
      })
    )
  );
}

function Modal(p) {
  if (!p.open) return null;
  var el = React.createElement(
    "div",
    {
      className: "anim-modal-backdrop",
      style: {
        position: "fixed",
        inset: 0,
        background: "rgba(24,24,27,0.55)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: 16,
        overflowY: "auto",
        boxSizing: "border-box"
      }
    },
    React.createElement(
      "div",
      {
        className: "anim-modal-card nb-modal-card",
        style: {
          background: T.card,
          border: "2px solid " + (window.darkMode ? "#3F3F46" : "#27272A"),
          borderRadius: 14,
          width: p.width || 440,
          maxWidth: "100%",
          maxHeight: "90vh",
          overflowY: "auto",
          boxSizing: "border-box",
          padding: 24,
          margin: "auto",
          boxShadow: window.darkMode ? "0 20px 40px rgba(0,0,0,0.6)" : "6px 6px 0px #27272A"
        }
      },
      React.createElement(
        "div",
        { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid " + T.border } },
        React.createElement("h3", { style: { margin: 0, fontSize: 16, fontWeight: 800, color: T.text } }, p.title),
        React.createElement("button", { onClick: p.onClose, style: { background: "none", border: "none", color: T.textSub, fontSize: 18, cursor: "pointer" } }, "X")
      ),
      p.children
    )
  );
  if (typeof ReactDOM !== "undefined" && ReactDOM && typeof ReactDOM.createPortal === "function" && typeof document !== "undefined" && document.body) {
    return ReactDOM.createPortal(el, document.body);
  }
  return el;
}

function ConfirmModal(p) {
  if (!p.open) return null;
  return React.createElement(
    Modal,
    { open: p.open, onClose: p.onCancel, title: "Konfirmasi Hapus", width: 400 },
    React.createElement(
      "div",
      { style: { fontSize: 13, color: T.text, lineHeight: 1.6 } },
      p.label
        ? React.createElement("div", null, "Yakin ingin menghapus ", React.createElement("strong", { style: { color: T.coral } }, p.label), "? Data tidak dapat dikembalikan.")
        : (p.message || "Yakin ingin menghapus transaksi ini?")
    ),
    React.createElement(
      "div",
      { style: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 } },
      React.createElement(Btn, { outline: true, color: T.textSub, onClick: p.onCancel }, "Batal"),
      React.createElement(Btn, { color: T.coral, onClick: p.onConfirm }, "Ya, Hapus")
    )
  );
}

// -- Auth Screen ---------------------------------------------------------------
function AuthScreen(p) {
  var _m = useState("login"), mode = _m[0], setMode = _m[1];
  var _e = useState(""), email = _e[0], setEmail = _e[1];
  var _u = useState(""), username = _u[0], setUsername = _u[1];
  var _pw = useState(""), password = _pw[0], setPassword = _pw[1];
  var _err = useState(""), err = _err[0], setErr = _err[1];
  var _msg = useState(""), msg = _msg[0], setMsg = _msg[1];
  var _ld = useState(false), loading = _ld[0], setLoading = _ld[1];

  function submit(e) {
    if (e) e.preventDefault();
    setErr("");
    setMsg("");
    setLoading(true);

    if (mode === "forgot") {
      window.Api.resetPasswordEmail(email)
        .then(function () {
          setLoading(false);
          setMsg("Tautan reset password sudah dikirim ke " + email.trim().toLowerCase() + ". Silakan cek kotak masuk atau folder Spam.");
        })
        .catch(function (error) {
          setLoading(false);
          setErr(error.message);
        });
      return;
    }

    if (mode === "signup") {
      window.Api.register(email, username, password)
        .then(function (res) {
          setLoading(false);
          p.onAuth(res.user);
        })
        .catch(function (error) {
          setLoading(false);
          setErr(error.message);
        });
    } else {
      window.Api.login(username, password)
        .then(function (res) {
          setLoading(false);
          p.onAuth(res.user);
        })
        .catch(function (error) {
          setLoading(false);
          setErr(error.message);
        });
    }
  }

  var isUp = mode === "signup";
  var isForgot = mode === "forgot";

  return React.createElement(
    "div",
    { className: "nb-auth-bg", style: { background: T.bg, width: "100vw", height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" } },
    React.createElement(
      "div",
      { className: "nb-auth-card", style: { width: 400, maxWidth: "90vw", background: T.card, borderRadius: 14, padding: "36px 32px", border: "2px solid " + (window.darkMode ? "#3F3F46" : "#27272A"), boxShadow: window.darkMode ? "6px 6px 0px #09090B" : "6px 6px 0px #27272A" } },
      React.createElement(
        "div",
        { style: { textAlign: "center", marginBottom: 24 } },
        React.createElement("div", { style: { display: "flex", justifyContent: "center", marginBottom: 12 } }, React.createElement(SmartWalletLogo, { size: 48 })),
        React.createElement("h1", { style: { margin: 0, fontSize: 24, fontWeight: 900, color: T.text } }, "KeuanganKu"),
        React.createElement("p", { style: { margin: "4px 0 0", fontSize: 13, color: T.textSub } }, isForgot ? "Reset Password Akun" : "Personal Finance Tracker")
      ),
      !isForgot && React.createElement(
        "div",
        { style: { display: "flex", background: T.panel, borderRadius: 10, padding: 4, marginBottom: 20, border: "1.5px solid " + (window.darkMode ? "#3F3F46" : "#27272A"), gap: 4 } },
        React.createElement("button", { onClick: function () { setMode("login"); setErr(""); setMsg(""); }, style: { flex: 1, padding: "8px", borderRadius: 7, border: !isUp ? ("1.5px solid " + (window.darkMode ? "#52525B" : "#27272A")) : "1.5px solid transparent", background: !isUp ? (window.darkMode ? "#2E2E35" : "#F5E1A4") : "transparent", color: !isUp ? T.text : T.textSub, fontSize: 13, fontWeight: 700, cursor: "pointer" } }, "Masuk"),
        React.createElement("button", { onClick: function () { setMode("signup"); setErr(""); setMsg(""); }, style: { flex: 1, padding: "8px", borderRadius: 7, border: isUp ? ("1.5px solid " + (window.darkMode ? "#52525B" : "#27272A")) : "1.5px solid transparent", background: isUp ? (window.darkMode ? "#2E2E35" : "#F5E1A4") : "transparent", color: isUp ? T.text : T.textSub, fontSize: 13, fontWeight: 700, cursor: "pointer" } }, "Daftar")
      ),
      React.createElement(
        "form",
        { onSubmit: submit, style: { display: "flex", flexDirection: "column", gap: 14 } },
        isForgot && React.createElement("p", { style: { margin: 0, fontSize: 13, color: T.textSub, lineHeight: 1.55 } }, "Masukkan alamat email asli yang terdaftar. Kami akan mengirim tautan untuk membuat password baru."),
        (isUp || isForgot) && React.createElement(DInput, { label: isForgot ? "Email Terdaftar" : "Email", value: email, onChange: setEmail, placeholder: "contoh@gmail.com", type: "email", autoFocus: true }),
        !isForgot && React.createElement(DInput, { label: isUp ? "Username" : "Email atau Username", value: username, onChange: setUsername, placeholder: isUp ? "Pilih username kamu" : "Masukkan Email atau Username", autoFocus: !isUp }),
        !isForgot && React.createElement(DInput, { label: "Password", value: password, onChange: setPassword, type: "password", placeholder: "Minimal 6 karakter" }),
        !isUp && !isForgot && React.createElement(
          "div",
          { style: { display: "flex", justifyContent: "flex-end", marginTop: -6 } },
          React.createElement(
            "button",
            {
              type: "button",
              onClick: function () { setMode("forgot"); setErr(""); setMsg(""); },
              style: { background: "transparent", border: "none", color: T.textSub, fontSize: 12, fontWeight: 600, cursor: "pointer", padding: 0, textDecoration: "underline" }
            },
            "Lupa password?"
          )
        ),
        err && React.createElement("div", { style: { color: T.coral, fontSize: 12, fontWeight: 600, lineHeight: 1.45 } }, err),
        msg && React.createElement("div", { style: { color: "#166534", background: "#DCFCE7", border: "1px solid #86EFAC", borderRadius: 8, padding: "10px 12px", fontSize: 12, fontWeight: 600, lineHeight: 1.5 } }, msg),
        React.createElement("button", { type: "submit", disabled: loading, className: "nb-btn", style: { marginTop: 6, background: "#F5E1A4", color: "#18181B", border: "2px solid #27272A", boxShadow: "3px 3px 0px #27272A", padding: 12, borderRadius: 10, fontSize: 14, fontWeight: 800, cursor: loading ? "wait" : "pointer" } }, loading ? "Memproses..." : isForgot ? "Kirim Tautan Reset" : isUp ? "Buat Akun  " : "Masuk  "),
        isForgot
          ? React.createElement(
              "button",
              {
                type: "button",
                onClick: function () { setMode("login"); setErr(""); setMsg(""); },
                style: { background: "transparent", border: "1.5px solid " + (window.darkMode ? "#3F3F46" : "#27272A"), color: T.textSub, padding: "10px", borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: "pointer", marginTop: 4 }
              },
              "Kembali ke Masuk"
            )
          : React.createElement(
              "button",
              {
                type: "button",
                onClick: function () {
                  setLoading(true);
                  window.Api.loginGuest().then(function (res) {
                    setLoading(false);
                    p.onAuth(res.user);
                  });
                },
                style: { background: "transparent", border: "1.5px solid " + (window.darkMode ? "#3F3F46" : "#27272A"), color: T.textSub, padding: "10px", borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: "pointer", marginTop: 4 }
              },
              "Masuk Tanpa Akun (Mode Tamu / Offline)"
            )
      )
    )
  );
}

// -- Onboarding Name Modal -----------------------------------------------------
function NameOnboardingModal(p) {
  var _n = useState(""), name = _n[0], setName = _n[1];
  var _err = useState(""), err = _err[0], setErr = _err[1];
  var _ld = useState(false), loading = _ld[0], setLoading = _ld[1];

  if (!p.open) return null;

  function submit() {
    if (!name.trim()) return setErr("Nama akun wajib diisi.");
    setLoading(true);
    window.Api.updateName(name)
      .then(function (res) {
        setLoading(false);
        p.onSave(res.user);
      })
      .catch(function (e) {
        setLoading(false);
        setErr(e.message);
      });
  }

  return React.createElement(
    Modal,
    { open: p.open, title: "Selamat Datang di KeuanganKu!", width: 420 },
    React.createElement("p", { style: { fontSize: 13, color: T.textSub, lineHeight: 1.6, marginBottom: 16 } }, "Silakan isi nama akun Anda (misalnya Nama Lengkap Anda) untuk personalisasi dashboard."),
    React.createElement(DInput, { label: "Nama Lengkap / Nama Akun", value: name, onChange: setName, placeholder: "Contoh: Rendi / Rendi Prasetyo", autoFocus: true }),
      err && React.createElement("div", { style: { color: T.coral, fontSize: 12, fontWeight: 600 } }, err),
    React.createElement("div", { style: { display: "flex", justifyContent: "flex-end", marginTop: 20 } }, React.createElement(Btn, { color: T.teal, onClick: submit, disabled: loading }, loading ? "Menyimpan..." : "Simpan & Lanjutkan  "))
  );
}

// -- Change / Recovery Password Modal -----------------------------------------
function ChangePasswordModal(p) {
  var _pw = useState(""), newPw = _pw[0], setNewPw = _pw[1];
  var _cpw = useState(""), confirmPw = _cpw[0], setConfirmPw = _cpw[1];
  var _err = useState(""), err = _err[0], setErr = _err[1];
  var _ld = useState(false), loading = _ld[0], setLoading = _ld[1];

  useEffect(function () {
    if (p.open) {
      setNewPw("");
      setConfirmPw("");
      setErr("");
    }
  }, [p.open]);

  if (!p.open) return null;

  function submit(e) {
    if (e && e.preventDefault) e.preventDefault();
    setErr("");
    if (String(newPw || "").length < 6) {
      return setErr("Password baru minimal 6 karakter.");
    }
    if (newPw !== confirmPw) {
      return setErr("Konfirmasi password tidak sama.");
    }
    setLoading(true);
    window.Api.updatePassword(newPw)
      .then(function () {
        setLoading(false);
        setNewPw("");
        setConfirmPw("");
        if (p.onSuccess) p.onSuccess();
      })
      .catch(function (error) {
        setLoading(false);
        setErr(error.message || "Gagal memperbarui password.");
      });
  }

  return React.createElement(
    Modal,
    { open: p.open, onClose: p.isRecovery ? undefined : p.onClose, title: p.isRecovery ? "Buat Password Baru" : "Ganti Password", width: 420 },
    React.createElement(
      "form",
      { onSubmit: submit, style: { display: "flex", flexDirection: "column", gap: 14 } },
      React.createElement("p", { style: { fontSize: 13, color: T.textSub, lineHeight: 1.55, margin: 0 } }, p.isRecovery ? "Tautan pemulihan terverifikasi. Silakan masukkan password baru untuk akun Anda." : "Masukkan password baru minimal 6 karakter untuk memperbarui keamanan akun Anda."),
      React.createElement(DInput, { label: "Password Baru", value: newPw, onChange: setNewPw, type: "password", placeholder: "Minimal 6 karakter", autoFocus: true }),
      React.createElement(DInput, { label: "Konfirmasi Password Baru", value: confirmPw, onChange: setConfirmPw, type: "password", placeholder: "Ulangi password baru" }),
      err && React.createElement("div", { style: { color: T.coral, fontSize: 12, fontWeight: 600 } }, err),
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 } },
        !p.isRecovery && React.createElement(Btn, { onClick: p.onClose, ghost: true }, "Batal"),
        React.createElement(Btn, { color: T.teal, onClick: submit, disabled: loading }, loading ? "Menyimpan..." : "Simpan Password")
      )
    )
  );
}

// -- 4-Digit PIN Lock Screen --------------------------------------------------
function PinLockScreen(p) {
  var _pin = useState(""), pin = _pin[0], setPin = _pin[1];
  var _err = useState(""), err = _err[0], setErr = _err[1];

  function tryVerify(val) {
    if (!window.Api || !window.Api.hashPin || !p.pinCfg) return;
    var checkHash = window.Api.hashPin(val, p.pinCfg.salt);
    if (checkHash === p.pinCfg.hash) {
      setErr("");
      setPin("");
      p.onUnlock();
    } else {
      setErr("PIN salah. Coba lagi.");
      setTimeout(function () { setPin(""); }, 180);
    }
  }

  function pressDigit(d) {
    if (pin.length >= 4) return;
    var next = pin + String(d);
    setErr("");
    setPin(next);
    if (next.length === 4) {
      setTimeout(function () { tryVerify(next); }, 60);
    }
  }

  function pressBack() {
    setErr("");
    setPin(function (prev) { return prev.slice(0, -1); });
  }

  useEffect(function () {
    function onKey(e) {
      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        pressDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        pressBack();
      } else if (e.key === "Escape") {
        setErr("");
        setPin("");
      }
    }
    window.addEventListener("keydown", onKey);
    return function () { window.removeEventListener("keydown", onKey); };
  });

  var displayName = p.user ? (p.user.name || p.user.username || p.user.email || "Pengguna") : "Pengguna";
  var digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

  return React.createElement(
    "div",
    {
      className: "nb-auth-bg",
      style: {
        background: T.bg,
        width: "100vw",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        boxSizing: "border-box",
        fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
      }
    },
    React.createElement(
      "div",
      {
        className: "nb-auth-card",
        style: {
          width: 360,
          maxWidth: "94vw",
          background: T.card,
          borderRadius: 14,
          padding: "32px 28px",
          border: "2px solid " + (window.darkMode ? "#3F3F46" : "#27272A"),
          boxShadow: window.darkMode ? "6px 6px 0px #09090B" : "6px 6px 0px #27272A",
          textAlign: "center",
          boxSizing: "border-box"
        }
      },
      React.createElement("div", { style: { display: "flex", justifyContent: "center", marginBottom: 12 } }, React.createElement(SmartWalletLogo, { size: 44 })),
      React.createElement("h1", { style: { margin: 0, fontSize: 22, fontWeight: 900, color: T.text } }, "Masukkan PIN"),
      React.createElement("p", { style: { margin: "6px 0 20px", fontSize: 13, color: T.textSub } }, "Hai, " + displayName + ". Masukkan 4 angka PIN Anda."),

      // 4 PIN Dots
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "center", gap: 16, marginBottom: 12 } },
        [0, 1, 2, 3].map(function (idx) {
          var filled = idx < pin.length;
          return React.createElement("div", {
            key: idx,
            style: {
              width: 18,
              height: 18,
              borderRadius: "50%",
              border: "2px solid " + (err ? T.coral : (window.darkMode ? "#A1A1AA" : "#27272A")),
              background: filled ? (err ? T.coral : "#F5E1A4") : "transparent",
              transition: "background 0.12s ease, transform 0.12s ease",
              transform: filled ? "scale(1.1)" : "scale(1)"
            }
          });
        })
      ),

      React.createElement("div", { style: { minHeight: 20, fontSize: 12, fontWeight: 700, color: T.coral, marginBottom: 12 } }, err || " "),

      // Keypad Grid
      React.createElement(
        "div",
        { style: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, maxWidth: 260, margin: "0 auto" } },
        digits.map(function (d) {
          return React.createElement(
            "button",
            {
              key: d,
              type: "button",
              onClick: function () { pressDigit(d); },
              className: "nb-btn",
              style: {
                height: 54,
                borderRadius: 10,
                border: "2px solid " + (window.darkMode ? "#3F3F46" : "#27272A"),
                background: T.panel,
                color: T.text,
                fontSize: 20,
                fontWeight: 800,
                cursor: "pointer",
                boxShadow: window.darkMode ? "2px 2px 0px #09090B" : "2px 2px 0px #27272A"
              }
            },
            d
          );
        }),
        React.createElement(
          "button",
          {
            type: "button",
            onClick: function () { setPin(""); setErr(""); },
            style: {
              height: 54,
              borderRadius: 10,
              border: "1.5px solid " + (window.darkMode ? "#3F3F46" : "#D4D4D8"),
              background: "transparent",
              color: T.textSub,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer"
            }
          },
          "Hapus"
        ),
        React.createElement(
          "button",
          {
            type: "button",
            onClick: function () { pressDigit("0"); },
            className: "nb-btn",
            style: {
              height: 54,
              borderRadius: 10,
              border: "2px solid " + (window.darkMode ? "#3F3F46" : "#27272A"),
              background: T.panel,
              color: T.text,
              fontSize: 20,
              fontWeight: 800,
              cursor: "pointer",
              boxShadow: window.darkMode ? "2px 2px 0px #09090B" : "2px 2px 0px #27272A"
            }
          },
          "0"
        ),
        React.createElement(
          "button",
          {
            type: "button",
            onClick: pressBack,
            style: {
              height: 54,
              borderRadius: 10,
              border: "1.5px solid " + (window.darkMode ? "#3F3F46" : "#D4D4D8"),
              background: "transparent",
              color: T.textSub,
              fontSize: 14,
              fontWeight: 800,
              cursor: "pointer"
            }
          },
          "<-"
        )
      ),

      React.createElement(
        "button",
        {
          type: "button",
          onClick: p.onForgotPinLogout,
          style: {
            marginTop: 22,
            background: "transparent",
            border: "none",
            color: T.textSub,
            fontSize: 12,
            fontWeight: 600,
            textDecoration: "underline",
            cursor: "pointer"
          }
        },
        "Lupa PIN? Keluar & login ulang"
      )
    )
  );
}

// -- PIN Settings Modal -------------------------------------------------------
function PinSettingsModal(p) {
  var _cur = useState(""), curPin = _cur[0], setCurPin = _cur[1];
  var _np = useState(""), newPin = _np[0], setNewPin = _np[1];
  var _cp = useState(""), confPin = _cp[0], setConfPin = _cp[1];
  var _mode = useState("menu"), mode = _mode[0], setMode = _mode[1];
  var _err = useState(""), err = _err[0], setErr = _err[1];
  var _ld = useState(false), loading = _ld[0], setLoading = _ld[1];

  var isEnabled = !!(p.pinCfg && p.pinCfg.enabled);

  useEffect(function () {
    if (p.open) {
      setCurPin("");
      setNewPin("");
      setConfPin("");
      setErr("");
      setMode(isEnabled ? "menu" : "setup");
    }
  }, [p.open, isEnabled]);

  if (!p.open) return null;

  function only4(v) {
    return String(v || "").replace(/[^0-9]/g, "").slice(0, 4);
  }

  function handleSaveNew(e) {
    if (e && e.preventDefault) e.preventDefault();
    setErr("");
    if (isEnabled && mode === "change") {
      if (curPin.length !== 4 || window.Api.hashPin(curPin, p.pinCfg.salt) !== p.pinCfg.hash) {
        return setErr("PIN lama tidak sesuai.");
      }
    }
    if (newPin.length !== 4) return setErr("PIN baru harus tepat 4 angka.");
    if (newPin !== confPin) return setErr("Konfirmasi PIN tidak sama.");

    setLoading(true);
    var salt = "kq_" + Date.now();
    var nextCfg = { enabled: true, salt: salt, hash: window.Api.hashPin(newPin, salt) };
    window.Api.savePinLock(nextCfg).then(function (saved) {
      setLoading(false);
      p.onChangeCfg(saved, mode === "change" ? "PIN 4 angka berhasil diubah!" : "Kunci PIN 4 angka diaktifkan!");
      p.onClose();
    }).catch(function () {
      setLoading(false);
      setErr("Gagal menyimpan PIN.");
    });
  }

  function handleDisable(e) {
    if (e && e.preventDefault) e.preventDefault();
    setErr("");
    if (curPin.length !== 4 || window.Api.hashPin(curPin, p.pinCfg.salt) !== p.pinCfg.hash) {
      return setErr("PIN saat ini salah.");
    }
    setLoading(true);
    var nextCfg = { enabled: false, salt: "", hash: "" };
    window.Api.savePinLock(nextCfg).then(function (saved) {
      setLoading(false);
      p.onChangeCfg(saved, "Kunci PIN dinonaktifkan.");
      p.onClose();
    }).catch(function () {
      setLoading(false);
      setErr("Gagal menonaktifkan PIN.");
    });
  }

  return React.createElement(
    Modal,
    { open: p.open, onClose: p.onClose, title: "Kunci PIN (4 Angka)", width: 420 },
    mode === "menu" && React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 10 } },
      React.createElement(
        "p",
        { style: { margin: "0 0 6px", fontSize: 13, color: T.textSub, lineHeight: 1.55 } },
        "Status: ",
        React.createElement("strong", { style: { color: "#1E4631" } }, "Aktif"),
        ". Setiap kali aplikasi dibuka atau di-refresh saat sudah login, Anda cukup memasukkan 4 angka PIN."
      ),
      React.createElement(
        "button",
        {
          type: "button",
          className: "nb-btn nb-btn-butter",
          onClick: function () { p.onClose(); p.onLockNow(); },
          style: { padding: "10px 12px", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer" }
        },
        "Kunci Aplikasi Sekarang"
      ),
      React.createElement(
        "button",
        {
          type: "button",
          className: "notion-action-btn",
          onClick: function () { setMode("change"); setCurPin(""); setNewPin(""); setConfPin(""); setErr(""); },
          style: { padding: "10px 12px", borderRadius: 8, fontSize: 13, fontWeight: 700, border: "1px solid #EDECE9", justifyContent: "center", cursor: "pointer" }
        },
        "Ubah PIN"
      ),
      React.createElement(
        "button",
        {
          type: "button",
          className: "notion-action-btn",
          onClick: function () { setMode("disable"); setCurPin(""); setErr(""); },
          style: { padding: "10px 12px", borderRadius: 8, fontSize: 13, fontWeight: 700, border: "1px solid #EDECE9", color: "#E03E3E", justifyContent: "center", cursor: "pointer" }
        },
        "Nonaktifkan PIN"
      )
    ),
    (mode === "setup" || mode === "change") && React.createElement(
      "form",
      { onSubmit: handleSaveNew, style: { display: "flex", flexDirection: "column", gap: 12 } },
      React.createElement("p", { style: { margin: 0, fontSize: 13, color: T.textSub, lineHeight: 1.55 } }, mode === "change" ? "Masukkan PIN lama dan buat PIN 4 angka yang baru." : "Buat 4 angka PIN. Setelah ini, setiap kali membuka web saat sudah login Anda cukup memasukkan PIN."),
      mode === "change" && React.createElement(DInput, { label: "PIN Lama (4 Angka)", value: curPin, onChange: function (v) { setCurPin(only4(v)); }, type: "password", placeholder: "****", autoFocus: true }),
      React.createElement(DInput, { label: "PIN Baru (4 Angka)", value: newPin, onChange: function (v) { setNewPin(only4(v)); }, type: "password", placeholder: "****", autoFocus: mode !== "change" }),
      React.createElement(DInput, { label: "Konfirmasi PIN Baru", value: confPin, onChange: function (v) { setConfPin(only4(v)); }, type: "password", placeholder: "****" }),
      err && React.createElement("div", { style: { color: T.coral, fontSize: 12, fontWeight: 600 } }, err),
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 } },
        React.createElement(Btn, { outline: true, color: T.textSub, onClick: isEnabled ? function () { setMode("menu"); setErr(""); } : p.onClose }, "Batal"),
        React.createElement(Btn, { color: T.teal, onClick: handleSaveNew, disabled: loading }, loading ? "Menyimpan..." : (mode === "change" ? "Simpan PIN Baru" : "Aktifkan PIN"))
      )
    ),
    mode === "disable" && React.createElement(
      "form",
      { onSubmit: handleDisable, style: { display: "flex", flexDirection: "column", gap: 12 } },
      React.createElement("p", { style: { margin: 0, fontSize: 13, color: T.textSub, lineHeight: 1.55 } }, "Masukkan PIN 4 angka saat ini untuk menonaktifkan kunci PIN."),
      React.createElement(DInput, { label: "PIN Saat Ini (4 Angka)", value: curPin, onChange: function (v) { setCurPin(only4(v)); }, type: "password", placeholder: "****", autoFocus: true }),
      err && React.createElement("div", { style: { color: T.coral, fontSize: 12, fontWeight: 600 } }, err),
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 } },
        React.createElement(Btn, { outline: true, color: T.textSub, onClick: function () { setMode("menu"); setErr(""); } }, "Batal"),
        React.createElement(Btn, { color: T.coral, onClick: handleDisable, disabled: loading }, loading ? "Memproses..." : "Nonaktifkan")
      )
    )
  );
}

// -- Add Category Modal --------------------------------------------------------
var EMOJI_CATEGORIES = [
  { id: "populer", label: "Populer", emojis: [] },
  { id: "makanan", label: "Makanan", emojis: [] },
  { id: "hobi", label: "Hobi", emojis: [] },
  { id: "belanja", label: "Belanja", emojis: [] },
  { id: "rumah", label: "Rumah", emojis: [] }
];

function AddCategoryModal(p) {
  var _name = useState(""), name = _name[0], setName = _name[1];
  var _emoji = useState(""), emoji = _emoji[0], setEmoji = _emoji[1];
  var _color = useState("#0284C7"), color = _color[0], setColor = _color[1];
  var _tab = useState("populer"), activeTab = _tab[0], setActiveTab = _tab[1];
  var _customEm = useState(""), customEm = _customEm[0], setCustomEm = _customEm[1];
  var _err = useState(""), err = _err[0], setErr = _err[1];

  if (!p.open) return null;

  var colorOptions = ["#0284C7", "#10B981", "#F59E0B", "#EC4899", "#8B5CF6", "#EF4444", "#3B82F6", "#64748B"];
  var curCategory = EMOJI_CATEGORIES.find(function (c) { return c.id === activeTab; }) || EMOJI_CATEGORIES[0];

  function save() {
    if (!name.trim()) return setErr("Nama kategori wajib diisi.");
    var cleanName = name.trim();
    var selectedEmoji = (customEm && customEm.trim()) ? customEm.trim() : emoji;
    var custom = window.customCats || {};
    custom[cleanName] = { emoji: selectedEmoji, color: color };
    window.customCats = custom;
    try {
      localStorage.setItem("keuangan_custom_categories", JSON.stringify(custom));
    } catch (e) {}
    if (window.Api && window.Api.saveCustomCategories) {
      window.Api.saveCustomCategories(custom);
    }
    p.onSave(cleanName);
    setName(""); setEmoji(""); setCustomEm(""); setColor("#0284C7"); setErr("");
    p.onClose();
  }

  return React.createElement(
    Modal,
    { open: p.open, onClose: p.onClose, title: " Tambah Kategori Baru", width: 440 },
    React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 14 } },
      React.createElement(DInput, { label: "Nama Kategori", value: name, onChange: setName, placeholder: "Contoh: Peliharaan, Hobi, Liburan...", autoFocus: true }),
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 6 } },
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
          React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase" } }, "Pilih Emoji Ikon"),
          React.createElement("span", { style: { fontSize: 13, fontWeight: 800, background: T.tealDim, color: T.teal, padding: "2px 8px", borderRadius: 6 } }, customEm.trim() ? customEm.trim() : emoji)
        ),
        
        // Category Tabs
        React.createElement(
          "div",
          { style: { display: "flex", gap: 4, overflowX: "auto", paddingBottom: 4 } },
          EMOJI_CATEGORIES.map(function (c) {
            var active = activeTab === c.id;
            return React.createElement(
              "button",
              {
                key: c.id, type: "button", onClick: function () { setActiveTab(c.id); },
                style: {
                  padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 700, border: "none",
                  background: active ? T.teal : T.panel, color: active ? "#0A0E17" : T.textSub, cursor: "pointer", whiteSpace: "nowrap"
                }
              },
              c.label
            );
          })
        ),

        // Emoji Grid Box
        React.createElement(
          "div",
          { style: { display: "flex", flexWrap: "wrap", gap: 6, background: T.panel, padding: 10, borderRadius: 10, border: "1.5px solid " + T.border, maxHeight: 110, overflowY: "auto" } },
          curCategory.emojis.map(function (em) {
            var active = !customEm.trim() && emoji === em;
            return React.createElement(
              "button",
              {
                key: em, type: "button",
                onClick: function () { setEmoji(em); setCustomEm(""); },
                style: { fontSize: 20, padding: "4px 8px", borderRadius: 8, border: active ? "2px solid " + T.teal : "1px solid transparent", background: active ? T.tealDim : "transparent", cursor: "pointer" }
              },
              em
            );
          })
        ),

        // Custom Emoji Input Box
        React.createElement(
          "div",
          { style: { marginTop: 4 } },
          React.createElement(DInput, {
            label: "Atau Ketik / Tempel Emoji Sendiri",
            value: customEm,
            onChange: function (v) { setCustomEm(v); },
            placeholder: "Tempel emoji dari HP/Komputer kamu di sini (misal: )..."
          })
        )
      ),

      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 6 } },
        React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase" } }, "Pilih Warna Badge"),
        React.createElement(
          "div",
          { style: { display: "flex", gap: 10, background: T.panel, padding: 10, borderRadius: 10, border: "1.5px solid " + T.border } },
          colorOptions.map(function (col) {
            var active = color === col;
            return React.createElement(
              "button",
              {
                key: col, type: "button", onClick: function () { setColor(col); },
                style: { width: 28, height: 28, borderRadius: "50%", background: col, border: active ? "3px solid #FFFFFF" : "none", boxShadow: active ? "0 0 0 2px " + col : "none", cursor: "pointer" }
              }
            );
          })
        )
      ),

      err && React.createElement("div", { style: { color: T.coral, fontSize: 12, fontWeight: 600 } }, err),
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 10, paddingTop: 14, borderTop: "1px solid " + T.border } },
        React.createElement(Btn, { outline: true, color: T.textSub, onClick: p.onClose }, "Batal"),
        React.createElement(Btn, { color: T.teal, onClick: save }, " Simpan Kategori")
      )
    )
  );
}

// -- Memo Detail Modal --------------------------------------------------------
function MemoDetailModal(p) {
  if (!p.open || !p.item) return null;
  var item = p.item;
  var _memoText = useState(""), memoText = _memoText[0], setMemoText = _memoText[1];
  var _isEditing = useState(false), isEditing = _isEditing[0], setIsEditing = _isEditing[1];

  useEffect(function () {
    if (item) {
      setMemoText(item.memo_detail || item.catatan || "");
    }
  }, [item, p.open]);

  function saveMemo() {
    if (p.onSaveMemo) {
      p.onSaveMemo(item.id, memoText);
    }
    setIsEditing(false);
  }

  var rawText = (memoText || "").trim();
  var lines = rawText ? rawText.split("\n").filter(function (l) { return l.trim().length > 0; }) : [];

  return React.createElement(
    Modal,
    { open: p.open, onClose: p.onClose, title: " Memo Rincian Transaksi", width: 460 },
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 14 } },
      React.createElement(
        "div",
        { style: { background: T.tealDim, border: "1.5px solid " + T.teal + "40", padding: "14px 16px", borderRadius: 6, display: "flex", justifyContent: "space-between", alignItems: "center" } },
        React.createElement(
          "div",
          null,
          React.createElement("div", { style: { fontSize: 11, color: T.textSub, fontWeight: 700 } }, item.tanggal + " - " + item.kategori),
          React.createElement("div", { style: { fontSize: 15, fontWeight: 900, color: T.text, marginTop: 2 } }, item.keperluan)
        ),
        React.createElement("div", { style: { fontSize: 16, fontWeight: 900, color: T.coral } }, "-" + fmt(item.nominal))
      ),

      isEditing ? React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 8 } },
        React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase" } }, "Edit Memo Rincian Barang (1 barang per baris)"),
        React.createElement("textarea", {
          value: memoText,
          onChange: function (e) { setMemoText(e.target.value); },
          rows: 6,
          placeholder: "Contoh:\n- Sabun Dettol 3pcs (Rp 45.000)\n- Shampoo Pantene (Rp 55.000)\n- Odol & Sikat (Rp 30.000)",
          style: {
            width: "100%", background: T.panel, border: "1.5px solid " + T.border, borderRadius: 10, padding: 12,
            color: T.text, fontSize: 13, fontFamily: "inherit", resize: "vertical", outline: "none", boxSizing: "border-box"
          }
        }),
        React.createElement(
          "div",
          { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 } },
          React.createElement(Btn, { outline: true, color: T.textSub, onClick: function () { setIsEditing(false); } }, "Batal"),
          React.createElement(Btn, { color: T.teal, onClick: saveMemo }, " Simpan Memo")
        )
      ) : React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 10 } },
        React.createElement(
          "div",
          { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
          React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase" } }, " Rincian Barang Spesifik"),
          React.createElement("button", { onClick: function () { setIsEditing(true); }, style: { background: "none", border: "none", color: T.teal, fontSize: 12, fontWeight: 800, cursor: "pointer" } }, "  Edit Rincian")
        ),
        lines.length > 0 ? React.createElement(
          "div",
          { style: { background: T.panel, border: "1.5px solid " + T.border, borderRadius: 6, padding: "12px 16px", display: "flex", flexDirection: "column", gap: 8, maxHeight: 220, overflowY: "auto" } },
          lines.map(function (line, idx) {
            return React.createElement(
              "div",
              { key: idx, style: { display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: T.text, padding: "4px 0", borderBottom: idx < lines.length - 1 ? "1px solid " + T.border + "60" : "none" } },
              React.createElement("span", { style: { color: T.teal, fontWeight: 800 } }, "*"),
              React.createElement("span", { style: { flex: 1 } }, line)
            );
          })
        ) : React.createElement(
          "div",
          { style: { background: T.panel, border: "1.5px dashed " + T.border, borderRadius: 6, padding: 24, textAlign: "center", color: T.textSub, fontSize: 13 } },
          "Belum ada rincian barang spesifik.",
          React.createElement("div", { style: { marginTop: 8 } }, React.createElement(Btn, { color: T.teal, onClick: function () { setIsEditing(true); } }, "+ Tambah Rincian Barang"))
        )
      ),

      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "flex-end", marginTop: 10, paddingTop: 14, borderTop: "1px solid " + T.border } },
        React.createElement(Btn, { outline: true, color: T.textSub, onClick: p.onClose }, "Tutup")
      )
    )
  );
}

// -- Expense Form --------------------------------------------------------------
var PAY_METHODS = ["Transfer", "M-Banking", "E-Wallet", "Cash", "QRIS", "Debit", "Kredit"];
function getDefaultPayMethod() {
  if (window.Api && window.Api.getDefaultPayMethod) return window.Api.getDefaultPayMethod();
  try {
    var saved = localStorage.getItem("kq_default_pay_method");
    if (saved && saved.trim()) return saved.trim();
  } catch (e) {}
  return "Transfer";
}

function ExpenseForm(p) {
  var _t = useState(todayStr()), tanggal = _t[0], setTanggal = _t[1];
  var _k = useState("Makan & Minum"), keperluan = _k[0], setKeperluan = _k[1];
  var _cat = useState("Makan & Minum"), kategori = _cat[0], setKategori = _cat[1];
  var _nom = useState(""), nominal = _nom[0], setNominal = _nom[1];
  var _bay = useState(getDefaultPayMethod), bayar = _bay[0], setBayar = _bay[1];
  var _defBay = useState(getDefaultPayMethod), defaultBayar = _defBay[0], setDefaultBayar = _defBay[1];
  var _nw = useState("Need"), nw = _nw[0], setNw = _nw[1];
  var _c = useState(""), catatan = _c[0], setCatatan = _c[1];
  var _md = useState(""), memoDetail = _md[0], setMemoDetail = _md[1];
  var _err = useState(""), err = _err[0], setErr = _err[1];
  var _sac = useState(false), showAddCat = _sac[0], setShowAddCat = _sac[1];
  var _isRpt = useState(false), isRepeatTmpl = _isRpt[0], setIsRepeatTmpl = _isRpt[1];

  useEffect(function () {
    var savedDef = p.defaultPayMethod || getDefaultPayMethod();
    setDefaultBayar(savedDef);
    if (p.initial) {
      setTanggal(p.initial.tanggal || todayStr());
      setKeperluan(p.initial.keperluan || "");
      setKategori(p.initial.kategori || "Makan & Minum");
      setNominal(formatRupiahInput(p.initial.nominal || ""));
      setBayar(p.initial.bayar || savedDef);
      setNw(p.initial.nw || "Need");
      setCatatan(p.initial.catatan || "");
      setMemoDetail(p.initial.memo_detail || p.initial.memo || "");
      setIsRepeatTmpl(false);
    } else {
      setTanggal(todayStr()); setKeperluan(""); setKategori("Makan & Minum");
      setNominal(""); setBayar(savedDef); setNw("Need"); setCatatan(""); setMemoDetail("");
      setIsRepeatTmpl(false);
    }
    setErr("");
  }, [p.initial, p.open, p.defaultPayMethod]);

  if (!p.open) return null;

  var allCatKeys = Object.keys(CATS).concat(Object.keys(window.customCats || {})).filter(function (v, i, a) { return a.indexOf(v) === i; });

  function save() {
    setErr("");
    var nom = parseRupiahInput(nominal);
    if (!keperluan.trim()) return setErr("Keperluan pengeluaran wajib diisi.");
    if (!nom || nom <= 0) return setErr("Nominal pengeluaran harus lebih dari 0.");
    if (!tanggal) return setErr("Tanggal wajib diisi.");

    var parts = tanggal.split("/");
    var d = parseInt(parts[0]) || 1;
    var m = (parseInt(parts[1]) || 1) - 1;
    var y = parseInt(parts[2]) || new Date().getFullYear();

    var item = {
      id: p.initial ? p.initial.id : uid(),
      month_id: mkKey(y, m),
      year: y,
      month: m,
      tanggal: tanggal,
      keperluan: keperluan,
      kategori: kategori,
      nominal: nom,
      bayar: bayar,
      nw: nw,
      catatan: catatan,
      memo_detail: memoDetail,
    };

    if (isRepeatTmpl && window.Api && window.Api.saveRepeatTemplate) {
      window.Api.saveRepeatTemplate({
        id: "rpt_" + Date.now(),
        keperluan: keperluan,
        kategori: kategori,
        nominal: nom,
        bayar: bayar,
        nw: nw,
        memo_detail: memoDetail
      });
      if (p.showToast) p.showToast("Berhasil disimpan sebagai Templat Repeat Order!", "success");
    }

    p.onSave(item);
    p.onClose();
  }

  return React.createElement(
    React.Fragment,
    null,
    React.createElement(
      Modal,
      { open: p.open, onClose: p.onClose, title: p.initial ? "  Edit Pengeluaran" : " Tambah Pengeluaran", width: 500 },
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 } },
        React.createElement(DDatePicker, { label: "Tanggal Pengeluaran", value: tanggal, onChange: setTanggal }),
        React.createElement(DInput, { label: "Nominal (Rp)", value: nominal, onChange: function (v) { setNominal(formatRupiahInput(v)); }, placeholder: "0" })
      ),
      React.createElement("div", { style: { marginBottom: 14 } }, React.createElement(DInput, { label: "Keperluan / Deskripsi", value: keperluan, onChange: setKeperluan, placeholder: "Contoh: Makan siang, Beli baju...", autoFocus: true })),
      React.createElement(
        "div",
        { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 } },
        React.createElement(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 5 } },
          React.createElement(
            "div",
            { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
            React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase" } }, "Kategori"),
            React.createElement(
              "button",
              {
                type: "button", onClick: function () { setShowAddCat(true); },
                style: { background: "none", border: "none", color: T.teal, fontSize: 11, fontWeight: 800, cursor: "pointer", padding: 0 }
              },
              "+ Kategori Baru"
            )
          ),
          React.createElement(DSelect, {
            value: kategori,
            onChange: function (val) {
              if (val === " Tambah Kategori Baru...") {
                setShowAddCat(true);
              } else {
                setKategori(val);
              }
            },
            options: allCatKeys.concat([" Tambah Kategori Baru..."])
          })
        ),
        React.createElement(DToggle, {
          label: "Kebutuhan / Keinginan",
          value: nw,
          onChange: setNw,
          options: [
            { label: "Kebutuhan", value: "Need" },
            { label: "Keinginan", value: "Want" }
          ],
          colors: [T.sky, T.violet]
        })
      ),
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 5, marginBottom: 14 } },
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 } },
          React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase" } }, "Metode Pembayaran"),
          bayar === defaultBayar
            ? React.createElement(
                "span",
                {
                  style: {
                    fontSize: 10,
                    fontWeight: 800,
                    color: window.darkMode ? "#93C5FD" : "#1E4631",
                    background: window.darkMode ? "rgba(56,189,248,0.16)" : "#D8EDE0",
                    border: "1px solid " + (window.darkMode ? "#38BDF8" : "#24303C"),
                    borderRadius: 6,
                    padding: "2px 7px"
                  }
                },
                "Default Aktif"
              )
            : React.createElement(
                "button",
                {
                  type: "button",
                  onClick: function () {
                    setDefaultBayar(bayar);
                    if (p.onChangeDefaultPayMethod) {
                      p.onChangeDefaultPayMethod(bayar);
                    } else if (window.Api && window.Api.saveDefaultPayMethod) {
                      window.Api.saveDefaultPayMethod(bayar);
                      if (p.showToast) p.showToast("Default metode pembayaran diubah ke " + bayar + "!", "success");
                    } else {
                      try { localStorage.setItem("kq_default_pay_method", bayar); } catch (e) {}
                      if (p.showToast) p.showToast("Default metode pembayaran diubah ke " + bayar + "!", "success");
                    }
                  },
                  style: {
                    background: "none",
                    border: "none",
                    color: T.teal,
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: "pointer",
                    padding: 0,
                    textDecoration: "underline"
                  }
                },
                "Jadikan Default"
              )
        ),
        React.createElement(DSelect, {
          value: bayar,
          onChange: setBayar,
          options: PAY_METHODS.map(function (m) {
            return { value: m, label: m === defaultBayar ? (m + " (Default)") : m };
          })
        })
      ),
      React.createElement("div", { style: { marginBottom: 14 } }, React.createElement(DInput, { label: "Catatan Ringkas (opsional)", value: catatan, onChange: setCatatan, placeholder: "Keterangan singkat..." })),
      
      // Memo Detail Text Area
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 5, marginBottom: 10 } },
        React.createElement("label", { style: { fontSize: 11, color: T.teal, fontWeight: 800, textTransform: "uppercase", display: "flex", alignItems: "center", gap: 4 } }, " Memo / Rincian Barang Spesifik (opsional)"),
        React.createElement("textarea", {
          value: memoDetail,
          onChange: function (e) { setMemoDetail(e.target.value); },
          rows: 3,
          placeholder: "Tulis rincian barang di sini (misal: Sabun Dettol 45k, Shampoo 55k, Odol 30k...)",
          style: {
            width: "100%", background: T.panel, border: "1.5px solid " + T.border, borderRadius: 10, padding: 10,
            color: T.text, fontSize: 12, fontFamily: "inherit", resize: "vertical", outline: "none", boxSizing: "border-box"
          }
        })
      ),

      React.createElement(
        "label",
        { style: { fontSize: 11, color: T.teal, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, marginTop: 10 } },
        React.createElement("input", { type: "checkbox", checked: isRepeatTmpl, onChange: function (e) { setIsRepeatTmpl(e.target.checked); } }),
        " Simpan transaksi ini sebagai Templat Repeat Order (Belanja Berulang)"
      ),

      err && React.createElement("div", { style: { color: T.coral, fontSize: 12, fontWeight: 600 } }, err),
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16, paddingTop: 14, borderTop: "1px solid " + T.border } },
        React.createElement(Btn, { outline: true, color: T.textSub, onClick: p.onClose }, "Batal"),
        React.createElement(Btn, { color: T.coral, onClick: save }, "", p.initial ? "Simpan Perubahan" : "Tambah Pengeluaran")
      )
    ),
    React.createElement(AddCategoryModal, {
      open: showAddCat,
      onClose: function () { setShowAddCat(false); },
      onSave: function (newCatName) {
        setKategori(newCatName);
        if (p.showToast) p.showToast("Kategori '" + newCatName + "' berhasil ditambahkan!", "success");
      }
    })
  );
}

// -- Income Form ---------------------------------------------------------------
function IncomeForm(p) {
  var _t = useState(todayStr()), tanggal = _t[0], setTanggal = _t[1];
  var _s = useState("Gajian"), sumber = _s[0], setSumber = _s[1];
  var _nom = useState(""), nominal = _nom[0], setNominal = _nom[1];
  var _m = useState("Transfer"), metode = _m[0], setMetode = _m[1];
  var _c = useState(""), catatan = _c[0], setCatatan = _c[1];
  var _err = useState(""), err = _err[0], setErr = _err[1];

  useEffect(function () {
    if (p.initial) {
      setTanggal(p.initial.tanggal || todayStr());
      setSumber(p.initial.sumber || "Gajian");
      setNominal(formatRupiahInput(p.initial.nominal || ""));
      setMetode(p.initial.metode || "Transfer");
      setCatatan(p.initial.catatan || "");
    } else {
      setTanggal(todayStr()); setSumber("Gajian"); setNominal(""); setMetode("Transfer"); setCatatan("");
    }
    setErr("");
  }, [p.initial, p.open]);

  if (!p.open) return null;

  function save() {
    setErr("");
    var nom = parseRupiahInput(nominal);
    if (!sumber.trim()) return setErr("Sumber pemasukan wajib diisi.");
    if (!nom || nom <= 0) return setErr("Nominal pemasukan harus lebih dari 0.");
    if (!tanggal) return setErr("Tanggal wajib diisi.");

    var parts = tanggal.split("/");
    var d = parseInt(parts[0]) || 1;
    var m = (parseInt(parts[1]) || 1) - 1;
    var y = parseInt(parts[2]) || new Date().getFullYear();

    var item = {
      id: p.initial ? p.initial.id : uid(),
      month_id: mkKey(y, m),
      year: y,
      month: m,
      tanggal: tanggal,
      sumber: sumber,
      nominal: nom,
      metode: metode,
      catatan: catatan,
    };
    p.onSave(item);
    p.onClose();
  }

  return React.createElement(
    Modal,
    { open: p.open, onClose: p.onClose, title: p.initial ? "  Edit Pemasukan" : " Tambah Pemasukan", width: 480 },
    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 } },
      React.createElement(DDatePicker, { label: "Tanggal Pemasukan", value: tanggal, onChange: setTanggal }),
      React.createElement(DInput, { label: "Nominal (Rp)", value: nominal, onChange: function (v) { setNominal(formatRupiahInput(v)); }, placeholder: "0" })
    ),
    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 } },
      React.createElement(DInput, { label: "Sumber Pemasukan", value: sumber, onChange: setSumber, placeholder: "Gajian, Lemburan, Bonus...", autoFocus: true }),
      React.createElement(DSelect, { label: "Metode Penerimaan", value: metode, onChange: setMetode, options: ["Transfer", "M-Banking", "E-Wallet", "Cash", "QRIS", "Debit", "Kredit"] })
    ),
    React.createElement(DInput, { label: "Catatan Tambahan (opsional)", value: catatan, onChange: setCatatan, placeholder: "Keterangan..." }),
      err && React.createElement("div", { style: { color: T.coral, fontSize: 12, fontWeight: 600 } }, err),
    React.createElement(
      "div",
      { style: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20, paddingTop: 16, borderTop: "1px solid " + T.border } },
      React.createElement(Btn, { outline: true, color: T.textSub, onClick: p.onClose }, "Batal"),
      React.createElement(Btn, { color: T.sage, onClick: save }, "", p.initial ? "Simpan Perubahan" : "Tambah Pemasukan")
    )
  );
}

// -- Saving Form Modal (Setoran & Penarikan Tabungan) -----------------------
// Transfer Antar Rekening Tabungan Modal
function TransferModal(p) {
  if (!p.open) return null;

  var ALL_LOCS = ["KROM", "JAGO", "BIBIT", "BCA", "SEABANK", "Lainnya"];
  var _from = useState("BCA"), fromLoc = _from[0], setFromLoc = _from[1];
  var _to = useState("KROM"), toLoc = _to[0], setToLoc = _to[1];
  var _nom = useState(""), nominal = _nom[0], setNominal = _nom[1];
  var _dt = useState(todayStr()), tanggal = _dt[0], setTanggal = _dt[1];
  var _cat = useState(""), catatan = _cat[0], setCatatan = _cat[1];
  var _err = useState(""), err = _err[0], setErr = _err[1];

  function handleTransfer() {
    var num = parseRupiahInput(nominal);
    if (!num || num <= 0) return setErr("Masukkan nominal transfer yang valid!");
    if (fromLoc === toLoc) return setErr("Rekening asal dan tujuan tidak boleh sama!");
    if (!tanggal.trim()) return setErr("Masukkan tanggal transfer!");

    var timeNow = Date.now();
    var noteStr = catatan.trim() ? (" (" + catatan.trim() + ")") : "";

    // 1. Catat penarikan dari rekening asal
    var itemOut = {
      id: "trf_out_" + timeNow,
      tipe: "penarikan",
      lokasi: fromLoc,
      nominal: num,
      tanggal: tanggal.trim(),
      catatan: "Transfer ke " + toLoc + noteStr
    };

    // 2. Catat setoran ke rekening tujuan
    var itemIn = {
      id: "trf_in_" + timeNow,
      tipe: "setoran",
      lokasi: toLoc,
      nominal: num,
      tanggal: tanggal.trim(),
      catatan: "Transfer dari " + fromLoc + noteStr
    };

    if (p.onTransfer) {
      p.onTransfer(itemOut, itemIn);
    }
    p.onClose();
  }

  return React.createElement(
    Modal,
    { title: "Transfer Antar Rekening Tabungan", open: p.open, onClose: p.onClose, width: 440 },
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 14 } },
      React.createElement(
        "div",
        { style: { display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 10, alignItems: "center" } },
        React.createElement(
          "div",
          null,
          React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase", display: "block", marginBottom: 4 } }, "Dari Rekening"),
          React.createElement(
            "select",
            {
              value: fromLoc,
              onChange: function (e) { setFromLoc(e.target.value); },
              style: { width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid " + T.border, background: T.panel, color: T.text, fontSize: 13, fontWeight: 600, outline: "none" }
            },
            ALL_LOCS.map(function (l) { return React.createElement("option", { key: l, value: l }, l); })
          )
        ),
        React.createElement("div", { style: { fontSize: 18, color: T.teal, paddingTop: 18, fontWeight: 900 } }, "->"),
        React.createElement(
          "div",
          null,
          React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase", display: "block", marginBottom: 4 } }, "Ke Rekening"),
          React.createElement(
            "select",
            {
              value: toLoc,
              onChange: function (e) { setToLoc(e.target.value); },
              style: { width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid " + T.border, background: T.panel, color: T.text, fontSize: 13, fontWeight: 600, outline: "none" }
            },
            ALL_LOCS.map(function (l) { return React.createElement("option", { key: l, value: l }, l); })
          )
        )
      ),
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 5 } },
        React.createElement("label", { style: { fontSize: 11, color: T.teal, fontWeight: 800, textTransform: "uppercase" } }, "Nominal Transfer (Rp)"),
        React.createElement("input", {
          value: nominal,
          onChange: function (e) { setNominal(formatRupiahInput(e.target.value)); },
          placeholder: "0",
          style: { width: "100%", background: T.panel, border: "1.5px solid " + T.border, borderRadius: 8, padding: "9px 12px", fontSize: 18, fontWeight: 800, color: T.teal, outline: "none", boxSizing: "border-box" }
        })
      ),
      React.createElement(DDatePicker, { label: "Tanggal Transfer", value: tanggal, onChange: setTanggal }),
      React.createElement(DInput, { label: "Catatan (Opsional)", value: catatan, onChange: setCatatan, placeholder: "Contoh: Pindah alokasi dividen..." }),
      err && React.createElement("div", { style: { color: T.coral, fontSize: 12, fontWeight: 600 } }, err),
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 14, borderTop: "1px solid " + T.border } },
        React.createElement(Btn, { outline: true, color: T.textSub, onClick: p.onClose }, "Batal"),
        React.createElement(Btn, { color: T.teal, onClick: handleTransfer }, "Pindahkan Saldo")
      )
    )
  );
}
function SavingForm(p) {
  if (!p.open) return null;

  var _t = useState(p.initial ? p.initial.tipe : (p.defaultTipe || "setoran")), tipe = _t[0], setTipe = _t[1];
  var _lok = useState(p.initial ? (p.initial.lokasi || "KROM") : "KROM"), lokasi = _lok[0], setLokasi = _lok[1];
  var _n = useState(p.initial ? formatRupiahInput(p.initial.nominal) : ""), nominal = _n[0], setNominal = _n[1];
  var _dt = useState(p.initial ? p.initial.tanggal : todayStr()), tanggal = _dt[0], setTanggal = _dt[1];
  var _c = useState(p.initial ? p.initial.catatan : ""), catatan = _c[0], setCatatan = _c[1];
  var _e = useState(""), err = _e[0], setErr = _e[1];

  useEffect(function () {
    if (p.open) {
      setTipe(p.initial ? p.initial.tipe : (p.defaultTipe || "setoran"));
      setLokasi(p.initial ? (p.initial.lokasi || "KROM") : "KROM");
      setNominal(p.initial ? formatRupiahInput(p.initial.nominal) : "");
      setTanggal(p.initial ? p.initial.tanggal : todayStr());
      setCatatan(p.initial ? p.initial.catatan : "");
      setErr("");
    }
  }, [p.open, p.initial, p.defaultTipe]);

  var save = function () {
    var num = parseRupiahInput(nominal);
    if (!num || num <= 0) return setErr("Masukkan nominal tabungan yang valid!");
    if (!tanggal.trim()) return setErr("Masukkan tanggal!");

    p.onSave({
      id: p.initial ? p.initial.id : String(Date.now()),
      tipe: tipe,
      lokasi: lokasi,
      nominal: num,
      tanggal: tanggal.trim(),
      catatan: catatan.trim(),
    });

    p.showToast(p.initial ? "Mutasi tabungan diperbarui!" : (tipe === "setoran" ? "Setoran tabungan berhasil ditambahkan!" : "Penarikan tabungan berhasil dicatat & menambah Sisa Saldo!"), "success");
    p.onClose();
  };

  var isStor = tipe === "setoran";

  return React.createElement(
    Modal,
    { title: p.initial ? "Edit Mutasi Tabungan" : (isStor ? " Setor Tabungan" : " Tarik Tabungan"), open: p.open, onClose: p.onClose },
    React.createElement(
      "div",
      { style: { display: "flex", gap: 10, marginBottom: 16 } },
      React.createElement(
        "button",
        {
          onClick: function () { setTipe("setoran"); },
          style: {
            flex: 1, padding: "10px", borderRadius: 10, fontSize: 13, fontWeight: 800, cursor: "pointer",
            border: isStor ? "2px solid " + T.sage : "1px solid " + T.border,
            background: isStor ? T.sageDim : T.panel, color: isStor ? T.sage : T.textSub,
          },
        },
        " Setoran Tabungan"
      ),
      React.createElement(
        "button",
        {
          onClick: function () { setTipe("penarikan"); },
          style: {
            flex: 1, padding: "10px", borderRadius: 10, fontSize: 13, fontWeight: 800, cursor: "pointer",
            border: !isStor ? "2px solid " + T.amber : "1px solid " + T.border,
            background: !isStor ? T.amberDim : T.panel, color: !isStor ? T.amber : T.textSub,
          },
        },
        " Penarikan Tabungan"
      )
    ),
    React.createElement(
      "div",
      { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 } },
      React.createElement(DSelect, { label: "Lokasi / Platform Tabungan", value: lokasi, onChange: setLokasi, options: ["KROM", "JAGO", "BIBIT", "BCA", "SEABANK", "Lainnya"] }),
      React.createElement(DDatePicker, { label: "Tanggal Tabungan", value: tanggal, onChange: setTanggal })
    ),
    React.createElement(
      "div",
      { style: { marginBottom: 12 } },
      React.createElement(DInput, { label: "Nominal (Rp)", value: nominal, onChange: function (v) { setNominal(formatRupiahInput(v)); }, placeholder: "0", autoFocus: true })
    ),
    React.createElement(DInput, { label: "Catatan / Keterangan", value: catatan, onChange: setCatatan, placeholder: "Contoh: Tabungan Nikah, Dana Darurat..." }),
      err && React.createElement("div", { style: { color: T.coral, fontSize: 12, fontWeight: 600 } }, err),
    React.createElement(
      "div",
      { style: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20, paddingTop: 16, borderTop: "1px solid " + T.border } },
      React.createElement(Btn, { outline: true, color: T.textSub, onClick: p.onClose }, "Batal"),
      React.createElement(Btn, { color: isStor ? T.sage : T.amber, onClick: save }, "", p.initial ? "Simpan Perubahan" : (isStor ? "Simpan Setoran" : "Simpan Penarikan"))
    )
  );
}

// -- Saving Goal Modal ---------------------------------------------------------
function SavingGoalModal(p) {
  var _nm = useState(""), nama = _nm[0], setNama = _nm[1];
  var _tg = useState(""), target = _tg[0], setTarget = _tg[1];
  var _md = useState("rekening"), mode = _md[0], setMode = _md[1];
  var _lc = useState("KROM"), lokasi = _lc[0], setLokasi = _lc[1];
  var _tk = useState(""), terkumpul = _tk[0], setTerkumpul = _tk[1];
  var _dl = useState(""), deadline = _dl[0], setDeadline = _dl[1];
  var _err = useState(""), err = _err[0], setErr = _err[1];

  useEffect(function () {
    if (p.open) {
      var init = p.initial;
      setNama(init ? (init.nama || "") : "");
      setTarget(init && init.target ? formatRupiahInput(String(init.target)) : "");
      setMode(init && init.mode ? init.mode : "rekening");
      setLokasi(init && init.lokasi ? init.lokasi : "KROM");
      setTerkumpul(init && init.terkumpul ? formatRupiahInput(String(init.terkumpul)) : "");
      setDeadline(init ? (init.deadline || "") : "");
      setErr("");
    }
  }, [p.open, p.initial]);

  if (!p.open) return null;

  function save() {
    var cleanName = (nama || "").trim();
    var targetNum = parseRupiahInput(target);
    var savedNum = parseRupiahInput(terkumpul);
    if (!cleanName) return setErr("Nama target wajib diisi.");
    if (!targetNum || targetNum <= 0) return setErr("Nominal target harus lebih dari 0.");
    setErr("");
    var goal = {
      id: p.initial && p.initial.id ? p.initial.id : ("goal_" + Date.now()),
      nama: cleanName,
      target: targetNum,
      mode: mode,
      lokasi: lokasi,
      terkumpul: mode === "manual" ? Math.max(0, savedNum || 0) : 0,
      deadline: deadline || "",
      createdAt: p.initial && p.initial.createdAt ? p.initial.createdAt : new Date().toISOString()
    };
    p.onSave(goal);
  }

  return React.createElement(
    Modal,
    { open: p.open, onClose: p.onClose, title: p.initial ? "Edit Target Tabungan" : "Target Tabungan Baru", width: 460 },
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 12 } },
      React.createElement(DInput, { label: "Nama Target", value: nama, onChange: setNama, placeholder: "Contoh: Dana Darurat, Liburan, Servis Motor...", autoFocus: true }),
      React.createElement(DInput, { label: "Nominal Target (Rp)", value: target, onChange: function (v) { setTarget(formatRupiahInput(v)); }, placeholder: "0" }),
      React.createElement(
        "div",
        null,
        React.createElement("div", { style: { fontSize: 11, fontWeight: 700, color: T.textSub, textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 6 } }, "Sumber Progres"),
        React.createElement(
          "div",
          { style: { display: "flex", gap: 8 } },
          React.createElement(
            "button",
            {
              type: "button",
              onClick: function () { setMode("rekening"); },
              className: mode === "rekening" ? "nb-btn nb-btn-butter" : "notion-action-btn",
              style: { flex: 1, padding: "8px 10px", fontSize: 12, fontWeight: 700, borderRadius: 8, border: mode === "rekening" ? "1.5px solid #27272A" : "1px solid #EDECE9", cursor: "pointer" }
            },
            "Ikuti Saldo Rekening"
          ),
          React.createElement(
            "button",
            {
              type: "button",
              onClick: function () { setMode("manual"); },
              className: mode === "manual" ? "nb-btn nb-btn-butter" : "notion-action-btn",
              style: { flex: 1, padding: "8px 10px", fontSize: 12, fontWeight: 700, borderRadius: 8, border: mode === "manual" ? "1.5px solid #27272A" : "1px solid #EDECE9", cursor: "pointer" }
            },
            "Input Manual"
          )
        )
      ),
      mode === "rekening"
        ? React.createElement(DSelect, { label: "Hubungkan ke Rekening", value: lokasi, onChange: setLokasi, options: ["SEMUA", "KROM", "JAGO", "BIBIT", "BCA", "SEABANK", "Lainnya"] })
        : React.createElement(DInput, { label: "Sudah Terkumpul Saat Ini (Rp)", value: terkumpul, onChange: function (v) { setTerkumpul(formatRupiahInput(v)); }, placeholder: "0" }),
      React.createElement(DDatePicker, { label: "Tanggal Target (Opsional)", value: deadline, onChange: setDeadline }),
      err && React.createElement("div", { style: { color: T.coral, fontSize: 12, fontWeight: 600 } }, err),
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8, paddingTop: 14, borderTop: "1px solid " + T.border } },
        React.createElement(Btn, { outline: true, color: T.textSub, onClick: p.onClose }, "Batal"),
        React.createElement(Btn, { color: T.teal, onClick: save }, p.initial ? "Simpan Perubahan" : "Simpan Target")
      )
    )
  );
}

// -- Tabungan View -------------------------------------------------------------
function TabunganView(p) {
  var setoran = (p.savings || []).filter(function (s) { return s.tipe === "setoran"; });
  var penarikan = (p.savings || []).filter(function (s) { return s.tipe === "penarikan"; });
  var tSetor = setoran.reduce(function (a, s) { return a + (s.nominal || 0); }, 0);
  var tTarik = penarikan.reduce(function (a, s) { return a + (s.nominal || 0); }, 0);
  var saldo = tSetor - tTarik;

  var _fTipe = useState("Semua"), fTipe = _fTipe[0], setFTipe = _fTipe[1];
  var _fLoc = useState("Semua"), fLoc = _fLoc[0], setFLoc = _fLoc[1];
  var _search = useState(""), search = _search[0], setSearch = _search[1];
  var _goals = useState([]), goals = _goals[0], setGoals = _goals[1];
  var _sgm = useState(false), showGoalModal = _sgm[0], setShowGoalModal = _sgm[1];
  var _eg = useState(null), editingGoal = _eg[0], setEditingGoal = _eg[1];

  useEffect(function () {
    if (window.Api && window.Api.getSavingGoals) {
      window.Api.getSavingGoals().then(function (list) {
        if (Array.isArray(list)) setGoals(list);
      }).catch(function () {});
    }
  }, []);

  function persistGoals(next) {
    setGoals(next);
    if (window.Api && window.Api.saveSavingGoals) {
      window.Api.saveSavingGoals(next).catch(function () {});
    }
  }

  function handleSaveGoal(goal) {
    var exists = goals.some(function (g) { return g.id === goal.id; });
    var next = exists
      ? goals.map(function (g) { return g.id === goal.id ? goal : g; })
      : [goal].concat(goals);
    persistGoals(next);
    setShowGoalModal(false);
    setEditingGoal(null);
    if (p.showToast) p.showToast(exists ? "Target tabungan diperbarui!" : "Target tabungan ditambahkan!", "success");
  }

  function handleDeleteGoal(goal) {
    if (!window.confirm("Hapus target tabungan \"" + goal.nama + "\"?")) return;
    var next = goals.filter(function (g) { return g.id !== goal.id; });
    persistGoals(next);
    if (p.showToast) p.showToast("Target tabungan dihapus.", "info");
  }

  function handleQuickAddGoal(goal) {
    var raw = prompt("Tambah saldo ke target \"" + goal.nama + "\" (Rp):", "");
    if (raw === null) return;
    var addAmt = parseRupiahInput(raw);
    if (!addAmt || addAmt <= 0) {
      if (p.showToast) p.showToast("Nominal tidak valid.", "error");
      return;
    }
    var next = goals.map(function (g) {
      if (g.id !== goal.id) return g;
      return Object.assign({}, g, { terkumpul: (Number(g.terkumpul) || 0) + addAmt });
    });
    persistGoals(next);
    if (p.showToast) p.showToast("Ditambahkan +" + fmt(addAmt) + " ke " + goal.nama + "!", "success");
  }

  var ALL_LOCS = ["KROM", "JAGO", "BIBIT", "BCA", "SEABANK", "Lainnya"];
  var LOC_ICONS = { KROM: "", JAGO: "", BIBIT: "", BCA: "", SEABANK: "", Lainnya: "" };

  var locAlloc = ALL_LOCS.map(function (loc) {
    var s = (p.savings || []).filter(function (x) { return (x.lokasi || "KROM") === loc && x.tipe === "setoran"; }).reduce(function (a, x) { return a + (x.nominal || 0); }, 0);
    var t = (p.savings || []).filter(function (x) { return (x.lokasi || "KROM") === loc && x.tipe === "penarikan"; }).reduce(function (a, x) { return a + (x.nominal || 0); }, 0);
    return { name: loc, net: s - t };
  });

  var totalAllocNet = locAlloc.reduce(function (a, d) { return a + Math.max(0, d.net); }, 0);

  var filteredSavings = (p.savings || []).filter(function (item) {
    if (fTipe !== "Semua" && item.tipe !== fTipe) return false;
    if (fLoc !== "Semua" && (item.lokasi || "KROM") !== fLoc) return false;
    if (search) {
      var q = search.toLowerCase();
      var matchCatatan = (item.catatan || "").toLowerCase().indexOf(q) >= 0;
      var matchLokasi = (item.lokasi || "KROM").toLowerCase().indexOf(q) >= 0;
      var matchTanggal = (item.tanggal || "").indexOf(q) >= 0;
      if (!matchCatatan && !matchLokasi && !matchTanggal) return false;
    }
    return true;
  });

  var sortedSavings = sortNewestFirst(filteredSavings);

  return React.createElement(
    "div",
    { className: "notion-page-canvas" },
    // 1. Page Icon & Title
    // Page Icon removed
    React.createElement("h1", { className: "notion-h1" }, "Tabungan"),

    // 2. Notion Properties Block
    React.createElement(
      "div",
      { className: "notion-props-grid" },
      React.createElement(
        "div",
        { className: "notion-prop-row" },
        React.createElement("div", { className: "notion-prop-label" }, "Total tabungan"),
        React.createElement(
          "div",
          { className: "notion-prop-value" },
          React.createElement("span", { className: "notion-tag notion-tag-blue" }, fmt(saldo))
        )
      ),
      React.createElement(
        "div",
        { className: "notion-prop-row" },
        React.createElement("div", { className: "notion-prop-label" }, "Target"),
        React.createElement(
          "div",
          { className: "notion-prop-value" },
          React.createElement("span", { className: "notion-tag notion-tag-gray" }, "Dana Darurat & Investasi (" + sortedSavings.length + " transaksi)")
        )
      )
    ),

    // 3. Notion Gallery Cards for Accounts / Allocations
    React.createElement(
      "div",
      { style: { marginTop: 20, marginBottom: 28 } },
      React.createElement("div", { className: "notion-h2", style: { marginBottom: 12 } }, "Alokasi Rekening & Portofolio"),
      React.createElement(
        "div",
        { className: "notion-gallery-grid" },
        locAlloc.map(function (acc) {
          var pct = totalAllocNet > 0 ? Math.min(100, Math.round((Math.max(0, acc.net) / totalAllocNet) * 100)) : 0;
          return React.createElement(
            "div",
            {
              key: acc.name,
              className: "notion-gallery-card",
              onClick: function () { setFLoc(fLoc === acc.name ? "Semua" : acc.name); }
            },
            React.createElement(
              "div",
              { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 } },
              React.createElement(
                "div",
                { style: { display: "flex", alignItems: "center", gap: 6, fontWeight: 600, fontSize: 13 } },
                // React.createElement("span", null, ""),
                React.createElement("span", null, acc.name)
              ),
              React.createElement("span", { style: { fontSize: 11, color: "#787774" } }, pct + "%")
            ),
            React.createElement(
              "div",
              { style: { fontSize: 18, fontWeight: 700, color: "#37352F", marginBottom: 8 } },
              fmt(Math.max(0, acc.net))
            ),
            React.createElement(
              "div",
              { style: { width: "100%", height: 8, background: "#ECE8DF", border: "1.5px solid #27272A", borderRadius: 6, overflow: "hidden" } },
              React.createElement("div", { className: "anim-progress-fill", style: { height: "100%", width: pct + "%", background: "#A8C4E0", borderRadius: 4 } })
            )
          );
        })
      )
    ),

    // 3b. Target Tabungan (Saving Goals)
    React.createElement(
      "div",
      { style: { marginTop: 8, marginBottom: 28 } },
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 10 } },
        React.createElement("div", { className: "notion-h2" }, "Target Tabungan"),
        React.createElement(
          "button",
          {
            className: "nb-btn nb-btn-butter",
            onClick: function () { setEditingGoal(null); setShowGoalModal(true); },
            style: { padding: "6px 12px", fontSize: 12, fontWeight: 700, borderRadius: 8, cursor: "pointer" }
          },
          "+ Target Baru"
        )
      ),
      goals.length === 0
        ? React.createElement(
            "div",
            {
              className: "notion-gallery-card",
              style: { padding: "18px 20px", color: "#787774", fontSize: 13, cursor: "default" }
            },
            "Belum ada target tabungan. Klik \"+ Target Baru\" untuk mulai memantau progres Dana Darurat, Liburan, atau target lainnya."
          )
        : React.createElement(
            "div",
            { className: "notion-gallery-grid" },
            goals.map(function (goal) {
              var currentAmt = 0;
              if (goal.mode === "manual") {
                currentAmt = Math.max(0, Number(goal.terkumpul) || 0);
              } else if (goal.lokasi === "SEMUA") {
                currentAmt = Math.max(0, saldo);
              } else {
                var matchedLoc = locAlloc.find(function (a) { return a.name === (goal.lokasi || "KROM"); });
                currentAmt = matchedLoc ? Math.max(0, matchedLoc.net) : 0;
              }
              var targetAmt = Math.max(1, Number(goal.target) || 1);
              var pctGoal = Math.min(100, Math.round((currentAmt / targetAmt) * 100));
              var sisaGoal = Math.max(0, targetAmt - currentAmt);
              var isDone = currentAmt >= targetAmt;

              var deadlineText = "";
              if (goal.deadline) {
                var todayStart = new Date();
                todayStart.setHours(0, 0, 0, 0);
                var dObj = new Date(goal.deadline + "T00:00:00");
                if (!isNaN(dObj.getTime())) {
                  var diffDays = Math.round((dObj.getTime() - todayStart.getTime()) / 86400000);
                  deadlineText = diffDays > 0 ? (diffDays + " hari lagi") : (diffDays === 0 ? "Hari ini" : ("Lewat " + Math.abs(diffDays) + " hari"));
                }
              }

              return React.createElement(
                "div",
                {
                  key: goal.id,
                  className: "notion-gallery-card",
                  style: { cursor: "default", display: "flex", flexDirection: "column", gap: 8 }
                },
                React.createElement(
                  "div",
                  { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 } },
                  React.createElement(
                    "div",
                    { style: { minWidth: 0 } },
                    React.createElement("div", { style: { fontWeight: 700, fontSize: 14, color: "#37352F", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, goal.nama),
                    React.createElement(
                      "div",
                      { style: { fontSize: 11, color: "#787774", marginTop: 2 } },
                      goal.mode === "manual" ? "Progres manual" : ("Rekening: " + (goal.lokasi === "SEMUA" ? "Semua" : (goal.lokasi || "KROM"))),
                      deadlineText ? ("  |  " + deadlineText) : ""
                    )
                  ),
                  React.createElement(
                    "span",
                    {
                      className: isDone ? "notion-tag notion-tag-green" : "notion-tag notion-tag-blue",
                      style: { fontSize: 11, fontWeight: 700, flexShrink: 0 }
                    },
                    isDone ? "Tercapai!" : (pctGoal + "%")
                  )
                ),
                React.createElement(
                  "div",
                  { style: { fontSize: 16, fontWeight: 800, color: "#37352F" } },
                  fmt(currentAmt),
                  React.createElement("span", { style: { fontSize: 12, fontWeight: 500, color: "#787774" } }, " / " + fmt(targetAmt))
                ),
                React.createElement(
                  "div",
                  { style: { width: "100%", height: 10, background: "#ECE8DF", border: "1.5px solid #27272A", borderRadius: 6, overflow: "hidden" } },
                  React.createElement("div", {
                    className: "anim-progress-fill",
                    style: { height: "100%", width: pctGoal + "%", background: isDone ? "#A3D2B1" : "#F5E1A4", borderRadius: 4, transition: "width 0.25s ease" }
                  })
                ),
                React.createElement(
                  "div",
                  { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, marginTop: 2, flexWrap: "wrap" } },
                  React.createElement(
                    "span",
                    { style: { fontSize: 11, color: isDone ? "#1E4631" : "#787774", fontWeight: isDone ? 700 : 500 } },
                    isDone ? "Target sudah tercapai" : ("Kurang " + fmt(sisaGoal))
                  ),
                  React.createElement(
                    "div",
                    { style: { display: "flex", gap: 4 } },
                    goal.mode === "manual"
                      ? React.createElement(
                          "button",
                          {
                            onClick: function () { handleQuickAddGoal(goal); },
                            style: { background: "#D7ECE0", color: "#1E4631", border: "1px solid #27272A", borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 700, cursor: "pointer" }
                          },
                          "+ Tambah"
                        )
                      : React.createElement(
                          "button",
                          {
                            onClick: function () { p.onAdd("setoran"); },
                            style: { background: "#D7ECE0", color: "#1E4631", border: "1px solid #27272A", borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 700, cursor: "pointer" }
                          },
                          "+ Setor"
                        ),
                    React.createElement(
                      "button",
                      {
                        onClick: function () { setEditingGoal(goal); setShowGoalModal(true); },
                        style: { background: "transparent", color: "#37352F", border: "1px solid #EDECE9", borderRadius: 6, padding: "2px 7px", fontSize: 11, fontWeight: 600, cursor: "pointer" }
                      },
                      "Edit"
                    ),
                    React.createElement(
                      "button",
                      {
                        onClick: function () { handleDeleteGoal(goal); },
                        style: { background: "transparent", color: "#E03E3E", border: "1px solid #EDECE9", borderRadius: 6, padding: "2px 7px", fontSize: 11, fontWeight: 600, cursor: "pointer" }
                      },
                      "Hapus"
                    )
                  )
                )
              );
            })
          ),
      React.createElement(SavingGoalModal, {
        open: showGoalModal,
        initial: editingGoal,
        onClose: function () { setShowGoalModal(false); setEditingGoal(null); },
        onSave: handleSaveGoal
      })
    ),

    // 4. Riwayat Setoran & Penarikan Section
    React.createElement(
      "div",
      { style: { marginTop: 28, marginBottom: 8 } },
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12, flexWrap: "wrap", gap: 10 } },
        React.createElement("div", { className: "notion-h2" }, "Riwayat Simpanan"),
        React.createElement(
          "div",
          { style: { display: "flex", gap: 8 } },
          React.createElement(
            "button",
            { className: "notion-primary-btn", onClick: function () { p.onAdd("setoran"); } },
            "+ Setor"
          ),
          React.createElement(
            "button",
            { className: "notion-action-btn", style: { border: "1px solid #EDECE9" }, onClick: function () { p.onAdd("penarikan"); } },
            "- Tarik"
          ),
          React.createElement(
            "button",
            { className: "notion-action-btn", style: { border: "1px solid #EDECE9", color: "#2383E2" }, onClick: p.onOpenTransfer },
            "Transfer"
          )
        )
      ),

      // Toolbar filters
      React.createElement(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 12 } },
        React.createElement(
          "button",
          { className: "notion-tab-btn " + (fTipe === "Semua" ? "active" : ""), onClick: function () { setFTipe("Semua"); } },
          "Semua"
        ),
        React.createElement(
          "button",
          { className: "notion-tab-btn " + (fTipe === "setoran" ? "active" : ""), onClick: function () { setFTipe("setoran"); } },
          "Setoran"
        ),
        React.createElement(
          "button",
          { className: "notion-tab-btn " + (fTipe === "penarikan" ? "active" : ""), onClick: function () { setFTipe("penarikan"); } },
          "Penarikan"
        ),
        React.createElement(
          "select",
          {
            value: fLoc,
            onChange: function (e) { setFLoc(e.target.value); },
            style: { fontSize: 12, padding: "5px 10px", border: "1px solid #EDECE9", borderRadius: 4, outline: "none", marginLeft: 8 }
          },
          React.createElement("option", { value: "Semua" }, "Semua Lokasi"),
          ALL_LOCS.map(function (loc) { return React.createElement("option", { key: loc, value: loc }, loc); })
        ),
        React.createElement("input", {
          value: search,
          onChange: function (e) { setSearch(e.target.value); },
          placeholder: "Cari catatan...",
          style: { fontSize: 12, padding: "5px 10px", border: "1px solid #EDECE9", borderRadius: 4, outline: "none", width: 160 }
        })
      ),

      // 5. Database Table
      sortedSavings.length === 0
        ? React.createElement("div", { style: { padding: "24px 0", color: "#787774", fontSize: 13 } }, "Tidak ada riwayat tabungan.")
        : React.createElement(
            "div",
            { className: "notion-table-container" },
            React.createElement(
              "table",
              { className: "notion-table" },
              React.createElement(
                "thead",
                null,
                React.createElement(
                  "tr",
                  null,
                  React.createElement("th", null, "Tanggal"),
                  React.createElement("th", null, "Tipe"),
                  React.createElement("th", null, "Nominal"),
                  React.createElement("th", null, "Lokasi / Akun"),
                  React.createElement("th", null, "Catatan"),
                  React.createElement("th", { style: { textAlign: "right" } }, "Aksi")
                )
              ),
              React.createElement(
                "tbody",
                null,
                sortedSavings.map(function (item) {
                  var isSetor = item.tipe === "setoran";
                  return React.createElement(
                    "tr",
                    { key: item.id, className: p.highlightId === item.id ? "anim-row-flash is-butter" : undefined },
                    React.createElement("td", null, item.tanggal || "-"),
                    React.createElement(
                      "td",
                      null,
                      React.createElement(
                        "span",
                        { className: isSetor ? "notion-tag notion-tag-green" : "notion-tag notion-tag-red" },
                        isSetor ? "Setoran" : "Penarikan"
                      )
                    ),
                    React.createElement(
                      "td",
                      { style: { fontWeight: 600, color: isSetor ? "#1C3829" : "#5D1715" } },
                      (isSetor ? "+ " : "- ") + fmt(item.nominal)
                    ),
                    React.createElement(
                      "td",
                      null,
                      p.onQuickChangeLoc
                        ? React.createElement(
                            "select",
                            {
                              value: item.lokasi || "KROM",
                              onChange: function (e) {
                                var nextLoc = e.target.value;
                                if (nextLoc && nextLoc !== (item.lokasi || "KROM")) {
                                  p.onQuickChangeLoc(item, nextLoc);
                                }
                              },
                              title: "Ubah lokasi rekening secara permanen",
                              style: {
                                fontSize: 12,
                                fontWeight: 700,
                                padding: "3px 8px",
                                borderRadius: 7,
                                border: "1.5px solid #27272A",
                                background: window.darkMode ? "#233245" : "#DCE6F2",
                                color: window.darkMode ? "#93C5FD" : "#243B53",
                                cursor: "pointer"
                              }
                            },
                            ALL_LOCS.map(function (loc) {
                              return React.createElement("option", { key: loc, value: loc }, loc);
                            })
                          )
                        : React.createElement("span", { className: "notion-tag notion-tag-blue" }, item.lokasi || "KROM")
                    ),
                    React.createElement("td", { style: { color: "#787774" } }, item.catatan || "-"),
                    React.createElement(
                      "td",
                      { style: { textAlign: "right", whiteSpace: "nowrap" } },
                      React.createElement(
                        "button",
                        {
                          className: "notion-action-btn",
                          style: { padding: "2px 6px", fontSize: 12 },
                          onClick: function () { p.onEdit(item); }
                        },
                        "Edit"
                      ),
                      React.createElement(
                        "button",
                        {
                          className: "notion-action-btn",
                          style: { padding: "2px 6px", fontSize: 12, color: "#E03E3E" },
                          onClick: function () { p.onDelete(item.id); }
                        },
                        "X"
                      )
                    )
                  );
                })
              )
            )
          )
    )
  );
}



// -- Tagihan Mendatang - Form Modal --------------------------------------------
function TagihanForm(p) {
  var initial = p.initial || {};
  var _nama = useState(initial.nama || ""), nama = _nama[0], setNama = _nama[1];
  var _nom = useState(initial.nominal ? formatRupiahInput(initial.nominal) : ""), nominal = _nom[0], setNominal = _nom[1];
  var _tgl = useState(initial.tanggal || todayStr()), tanggal = _tgl[0], setTanggal = _tgl[1];
  var _kat = useState(initial.kategori || "Tagihan"), kategori = _kat[0], setKategori = _kat[1];
  var _met = useState(initial.metode || getDefaultPayMethod()), metode = _met[0], setMetode = _met[1];
  var _rep = useState(initial.repeat || "monthly"), repeat = _rep[0], setRepeat = _rep[1];
  var _cat = useState(initial.catatan || ""), catatan = _cat[0], setCatatan = _cat[1];
  var _err = useState(""), err = _err[0], setErr = _err[1];

  // Opsi B state: toggle bulan depan, mode manual tanggal lewat, dan konfirmasi telat
  var _nextMo = useState(false), isNextMonth = _nextMo[0], setIsNextMonth = _nextMo[1];
  var _manualPast = useState(false), manualPast = _manualPast[0], setManualPast = _manualPast[1];
  var _confOver = useState(!!initial.confirmed_overdue), confirmedOverdue = _confOver[0], setConfirmedOverdue = _confOver[1];
  var _shifted = useState(null), shiftedFrom = _shifted[0], setShiftedFrom = _shifted[1];

  useEffect(function () {
    if (p.open && initial && initial.id) {
      var initTgl = initial.tanggal || todayStr();
      setNama(initial.nama || "");
      setNominal(initial.nominal ? formatRupiahInput(initial.nominal) : "");
      setTanggal(initTgl);
      setKategori(initial.kategori || "Tagihan");
      setMetode(initial.metode || getDefaultPayMethod());
      setRepeat(initial.repeat || "monthly");
      setCatatan(initial.catatan || "");
      setIsNextMonth(false);
      setManualPast(daysUntilDue(initTgl) < 0);
      setConfirmedOverdue(!!initial.confirmed_overdue);
      setShiftedFrom(null);
      setErr("");
    } else if (p.open && !initial.id) {
      setNama(""); setNominal(""); setTanggal(todayStr()); setKategori("Tagihan");
      setMetode(getDefaultPayMethod()); setRepeat("monthly"); setCatatan("");
      setIsNextMonth(false); setManualPast(false); setConfirmedOverdue(false); setShiftedFrom(null);
      setErr("");
    }
  }, [p.open]);

  function handleDateChange(pickedStr) {
    setErr("");
    var now = new Date();
    var pParts = parseDateParts(pickedStr);
    var isCurrentMonth = (pParts.year === now.getFullYear() && pParts.month === (now.getMonth() + 1));
    var diff = daysUntilDue(pickedStr);

    // Aturan Opsi B: Jika memilih tanggal yang sudah lewat pada bulan berjalan dan tidak dalam mode manual lewat -> otomatis arahkan ke bulan depan
    if (!manualPast && diff !== null && diff < 0 && isCurrentMonth) {
      var nextStr = shiftMonthDateStr(pickedStr, 1);
      setTanggal(nextStr);
      setShiftedFrom(pickedStr);
      setIsNextMonth(true);
      setConfirmedOverdue(false);
      return;
    }

    setTanggal(pickedStr);
    setShiftedFrom(null);
    setIsNextMonth(false);
    if (diff !== null && diff >= 0) {
      setConfirmedOverdue(false);
    }
  }

  function handleToggleNextMonth(checked) {
    setErr("");
    if (checked) {
      if (shiftedFrom) {
        setTanggal(shiftMonthDateStr(shiftedFrom, 1));
      } else {
        setShiftedFrom(tanggal);
        setTanggal(shiftMonthDateStr(tanggal, 1));
      }
      setManualPast(false);
      setIsNextMonth(true);
      setConfirmedOverdue(false);
    } else {
      if (shiftedFrom) {
        setTanggal(shiftedFrom);
        setManualPast(daysUntilDue(shiftedFrom) < 0);
        setShiftedFrom(null);
      } else {
        var backStr = shiftMonthDateStr(tanggal, -1);
        setTanggal(backStr);
        setManualPast(daysUntilDue(backStr) < 0);
      }
      setIsNextMonth(false);
    }
  }

  function handleUseManualCurrentMonth() {
    var targetStr = shiftedFrom || tanggal;
    setTanggal(targetStr);
    setShiftedFrom(null);
    setIsNextMonth(false);
    setManualPast(true);
    setConfirmedOverdue(false);
  }

  function save() {
    if (!nama.trim()) return setErr("Nama tagihan wajib diisi.");
    var nom = parseRupiahInput(nominal);
    if (!nom || nom <= 0) return setErr("Nominal harus diisi dan lebih dari 0.");
    if (!tanggal || !tanggal.match(/^\d{2}\/\d{2}\/\d{4}$/)) return setErr("Tanggal format DD/MM/YYYY wajib diisi.");
    var dueDiff = daysUntilDue(tanggal);
    var bill = {
      id: initial.id || uid(),
      nama: nama.trim(),
      nominal: nom,
      tanggal: tanggal,
      tanggal_input: initial.id ? (initial.tanggal_input || "") : todayStr(),
      confirmed_overdue: (dueDiff !== null && dueDiff < 0) ? !!confirmedOverdue : false,
      kategori: kategori,
      metode: metode,
      repeat: repeat,
      catatan: catatan.trim(),
      status: "pending",
    };
    if (p.onSave) p.onSave(bill);
    if (p.onClose) p.onClose();
  }

  var curDueDiff = daysUntilDue(tanggal);
  var isPastDueSelected = curDueDiff !== null && curDueDiff < 0;
  var allCatKeys = Object.keys(CATS).concat(Object.keys(window.customCats || {})).filter(function (v, i, a) { return a.indexOf(v) === i; });

  return React.createElement(
    Modal,
    { open: p.open, onClose: p.onClose, title: p.initial && p.initial.id ? "Edit Tagihan" : "Tambah Tagihan Mendatang", width: 470 },
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 14 } },
      React.createElement(DInput, { label: "Nama Tagihan", value: nama, onChange: setNama, placeholder: "Contoh: Tagihan Listrik, Cicilan Motor...", autoFocus: true }),
      React.createElement(
        "div",
        { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 } },
        React.createElement(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 5 } },
          React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase" } }, "Nominal (Rp)"),
          React.createElement("input", {
            value: nominal,
            onChange: function (e) { setNominal(formatRupiahInput(e.target.value)); },
            placeholder: "0",
            style: { background: T.panel, border: "1.5px solid " + T.border, borderRadius: 9, padding: "9px 12px", color: T.coral, fontSize: 15, fontWeight: 800, outline: "none", fontFamily: "inherit" }
          })
        ),
        React.createElement(DDatePicker, { label: "Tanggal Jatuh Tempo", value: tanggal, onChange: handleDateChange })
      ),

      // Panel Kontrol Opsi B: Toggle Bulan Depan & Opsi Manual Tanggal Lewat
      React.createElement(
        "div",
        {
          style: {
            background: T.panel,
            border: "1.5px solid " + T.border,
            borderRadius: 10,
            padding: "10px 12px",
            display: "flex",
            flexDirection: "column",
            gap: 8
          }
        },
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" } },
          React.createElement(
            "label",
            { style: { display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 700, color: T.text, cursor: "pointer" } },
            React.createElement("input", {
              type: "checkbox",
              checked: isNextMonth,
              onChange: function (e) { handleToggleNextMonth(e.target.checked); },
              style: { width: 15, height: 15, cursor: "pointer", margin: 0 }
            }),
            "Tagihan bulan depan (+1 bulan)"
          ),
          React.createElement(
            "span",
            { style: { fontSize: 11, fontWeight: 700, color: curDueDiff > 0 ? T.sage : curDueDiff === 0 ? T.amber : T.coral } },
            curDueDiff === null ? "" : curDueDiff > 0 ? (curDueDiff + " hari lagi") : curDueDiff === 0 ? "Jatuh tempo hari ini" : ("Lewat " + Math.abs(curDueDiff) + " hari")
          )
        ),
        shiftedFrom && React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap", fontSize: 11, color: T.textSub, background: T.sageDim, padding: "6px 8px", borderRadius: 7 } },
          React.createElement("span", null, "Tanggal " + shiftedFrom + " sudah lewat di bulan ini, otomatis diarahkan ke " + tanggal + "."),
          React.createElement(
            "button",
            {
              type: "button",
              onClick: handleUseManualCurrentMonth,
              style: { background: "#FFFFFF", border: "1px solid #27272A", borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 700, color: "#18181B", cursor: "pointer" }
            },
            "Pakai " + shiftedFrom + " (Manual)"
          )
        ),
        !shiftedFrom && !isPastDueSelected && React.createElement(
          "label",
          { style: { display: "inline-flex", alignItems: "center", gap: 7, fontSize: 11, color: T.textSub, cursor: "pointer" } },
          React.createElement("input", {
            type: "checkbox",
            checked: manualPast,
            onChange: function (e) { setManualPast(e.target.checked); },
            style: { width: 13, height: 13, cursor: "pointer", margin: 0 }
          }),
          "Izinkan input tanggal yang sudah lewat di bulan ini (manual)"
        ),
        isPastDueSelected && React.createElement(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 6, background: T.amberDim, padding: "8px 10px", borderRadius: 8, border: "1px solid " + T.amber + "40" } },
          React.createElement(
            "div",
            { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap", fontSize: 11, color: T.amber, fontWeight: 700 } },
            React.createElement("span", null, "Jatuh tempo (" + tanggal + ") lebih awal dari hari ini."),
            React.createElement(
              "button",
              {
                type: "button",
                onClick: function () { handleToggleNextMonth(true); },
                style: { background: "#FFFFFF", border: "1.5px solid #27272A", borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 700, color: "#18181B", cursor: "pointer" }
              },
              "Geser +1 Bulan"
            )
          ),
          React.createElement(
            "label",
            { style: { display: "inline-flex", alignItems: "center", gap: 7, fontSize: 11, color: T.text, fontWeight: 600, cursor: "pointer" } },
            React.createElement("input", {
              type: "checkbox",
              checked: confirmedOverdue,
              onChange: function (e) { setConfirmedOverdue(e.target.checked); },
              style: { width: 14, height: 14, cursor: "pointer", margin: 0 }
            }),
            "Konfirmasi memang telat bulan ini (tampilkan status Telat)"
          ),
          !confirmedOverdue && React.createElement(
            "div",
            { style: { fontSize: 10, color: T.textSub } },
            "Jika tidak dicentang, tabel menampilkan status \"Cek jatuh tempo\"."
          )
        )
      ),

      React.createElement(
        "div",
        { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 } },
        React.createElement(DSelect, { label: "Kategori", value: kategori, onChange: setKategori, options: allCatKeys }),
        React.createElement(DSelect, { label: "Metode Pembayaran", value: metode, onChange: setMetode, options: ["Transfer", "M-Banking", "E-Wallet", "Cash", "QRIS", "Debit", "Kredit"] })
      ),
      React.createElement(DSelect, {
        label: "Pengulangan",
        value: repeat,
        onChange: setRepeat,
        options: [
          { value: "none", label: "Tidak Berulang (Sekali Saja)" },
          { value: "monthly", label: "Berulang Setiap Bulan" },
          { value: "yearly", label: "Berulang Setiap Tahun" }
        ]
      }),
      React.createElement(DInput, { label: "Catatan (opsional)", value: catatan, onChange: setCatatan, placeholder: "Keterangan tambahan..." }),
      err && React.createElement("div", { style: { color: T.coral, fontSize: 12, fontWeight: 600 } }, err),
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 16, borderTop: "1px solid " + T.border } },
        React.createElement(Btn, { outline: true, color: T.textSub, onClick: p.onClose }, "Batal"),
        React.createElement(Btn, { color: T.amber, onClick: save }, "", p.initial && p.initial.id ? "Simpan Perubahan" : "Tambah Tagihan")
      )
    )
  );
}

// -- Tagihan Mendatang - Dialog Konfirmasi Bayar -------------------------------
function BayarTagihanModal(p) {
  var bill = p.bill || {};
  var _nom = useState(bill.nominal ? formatRupiahInput(bill.nominal) : ""), nominal = _nom[0], setNominal = _nom[1];
  var _met = useState(bill.metode || "Transfer"), metode = _met[0], setMetode = _met[1];
  var _tgl = useState(todayStr()), tanggal = _tgl[0], setTanggal = _tgl[1];

  useEffect(function () {
    if (p.open && bill.id) {
      setNominal(bill.nominal ? formatRupiahInput(bill.nominal) : "");
      setMetode(bill.metode || "Transfer");
      setTanggal(todayStr());
    }
  }, [p.open, bill.id]);

  function confirm() {
    var nom = parseRupiahInput(nominal);
    if (!nom || nom <= 0) return;
    if (p.onConfirm) p.onConfirm(nom, metode, tanggal);
  }

  var catInfo = getCat(bill.kategori || "Tagihan");

  return React.createElement(
    Modal,
    { open: p.open, onClose: p.onClose, title: " Konfirmasi Pembayaran", width: 440 },
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 14 } },
      React.createElement(
        "div",
        { style: { background: T.amberDim, border: "1.5px solid " + T.amber + "60", borderRadius: 6, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 } },
        React.createElement("span", { style: { fontSize: 28 } }, catInfo.emoji),
        React.createElement(
          "div",
          null,
          React.createElement("div", { style: { fontSize: 16, fontWeight: 900, color: T.text } }, bill.nama),
          React.createElement("div", { style: { fontSize: 11, color: T.textSub, marginTop: 2 } }, (bill.kategori || "Tagihan") + " - Jatuh Tempo " + (bill.tanggal || "-"))
        )
      ),
      React.createElement(
        "div",
        { style: { background: T.surface, border: "1.5px solid " + T.border, padding: 14, borderRadius: 6, display: "flex", flexDirection: "column", gap: 6 } },
        React.createElement("label", { style: { fontSize: 11, color: T.teal, fontWeight: 800, textTransform: "uppercase" } }, " Nominal Pembayaran (Bisa Diubah):"),
        React.createElement("input", {
          value: nominal,
          onChange: function (e) { setNominal(formatRupiahInput(e.target.value)); },
          style: { width: "100%", background: T.panel, border: "1.5px solid " + T.border, borderRadius: 8, padding: "8px 12px", fontSize: 20, fontWeight: 800, color: T.coral, outline: "none", boxSizing: "border-box" }
        }),
        React.createElement("div", { style: { fontSize: 10, color: T.textSub, fontStyle: "italic" } }, " Ubah nominal jika ada perbedaan harga dari biasanya.")
      ),
      React.createElement(
        "div",
        { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 } },
        React.createElement(DSelect, { label: "Metode Pembayaran", value: metode, onChange: setMetode, options: ["Transfer", "M-Banking", "E-Wallet", "Cash", "QRIS", "Debit", "Kredit"] }),
        React.createElement(DDatePicker, { label: "Tanggal Pembayaran", value: tanggal, onChange: setTanggal })
      ),
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 16, borderTop: "1px solid " + T.border } },
        React.createElement(Btn, { outline: true, color: T.textSub, onClick: p.onClose }, "Batal"),
        React.createElement(Btn, { color: T.sage, onClick: confirm }, " Bayar & Catat Pengeluaran")
      )
    )
  );
}

// -- Tagihan Mendatang - Widget untuk Dashboard --------------------------------
function getInstallmentDueDate(inst) {
  if (inst && inst.override_due_date) {
    return inst.override_due_date;
  }
  var now = new Date();
  var curY = now.getFullYear();
  var curM = now.getMonth();
  var curMonthKey = curY + "-" + String(curM + 1).padStart(2, "0");

  var targetDay = parseInt(inst.tanggal_jatuh_tempo, 10) || 1;
  var dueM = curM;
  var dueY = curY;

  if (inst.last_paid_month === curMonthKey) {
    dueM += 1;
    if (dueM > 11) {
      dueM = 0;
      dueY += 1;
    }
  }

  var maxDays = new Date(dueY, dueM + 1, 0).getDate();
  var actualDay = Math.min(Math.max(1, targetDay), maxDays);

  return String(actualDay).padStart(2, "0") + "/" + String(dueM + 1).padStart(2, "0") + "/" + dueY;
}

function TagihanMendatangWidget(p) {
  var _bills = useState(function () { return getBills(); }), bills = _bills[0], setBills = _bills[1];
  var _insts = useState(function () { return getInstallments(); }), insts = _insts[0], setInsts = _insts[1];
  var _showForm = useState(false), showForm = _showForm[0], setShowForm = _showForm[1];
  var _editBill = useState(null), editBill = _editBill[0], setEditBill = _editBill[1];
  var _bayarBill = useState(null), bayarBill = _bayarBill[0], setBayarBill = _bayarBill[1];
  var _delBill = useState(null), delBill = _delBill[0], setDelBill = _delBill[1];

  function reload() {
    setBills(getBills());
    setInsts(getInstallments());
  }

  useEffect(function () {
    if (window.Api && window.Api.getBills) {
      window.Api.getBills().then(function (cloudBills) {
        if (Array.isArray(cloudBills)) {
          setBills(cloudBills);
        }
      }).catch(function () {});
    }
    if (window.Api && window.Api.getInstallments) {
      window.Api.getInstallments().then(function (cloudInsts) {
        if (Array.isArray(cloudInsts)) {
          setInsts(cloudInsts);
        }
      }).catch(function () {});
    }

    function handleSync() {
      setBills(getBills());
      setInsts(getInstallments());
    }
    window.addEventListener("bills_updated", handleSync);
    window.addEventListener("installments_updated", handleSync);
    window.addEventListener("storage", handleSync);
    return function () {
      window.removeEventListener("bills_updated", handleSync);
      window.removeEventListener("installments_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  function handleSaveBill(bill) {
    var existing = getBills();
    var idx = existing.findIndex(function (b) { return b.id === bill.id; });
    var updated;
    if (idx >= 0) {
      updated = existing.map(function (b) { return b.id === bill.id ? bill : b; });
    } else {
      updated = existing.concat([bill]);
    }
    saveBills(updated);
    reload();
    if (p.showToast) p.showToast("Tagihan " + bill.nama + " disimpan!", "success");
  }

  function handleDeleteBill(id) {
    var existing = getBills();
    saveBills(existing.filter(function (b) { return b.id !== id; }));
    reload();
    setDelBill(null);
    if (p.showToast) p.showToast("Tagihan dihapus.", "info");
  }

  function handleShiftNextMonth(bill) {
    if (!bill) return;
    var newTgl = shiftMonthDateStr(bill.tanggal || todayStr(), 1);
    if (bill.is_installment && bill.installment_id) {
      var existingInst = getInstallments();
      var updatedInst = existingInst.map(function (x) {
        if (x.id === bill.installment_id) {
          return Object.assign({}, x, {
            override_due_date: newTgl,
            confirmed_overdue: false,
            updated_at: Date.now()
          });
        }
        return x;
      });
      saveInstallments(updatedInst);
      setInsts(updatedInst);
      if (p.showToast) p.showToast("Jatuh tempo " + bill.nama + " digeser ke " + newTgl + " (+1 bulan)", "success");
      return;
    }
    var existingBills = getBills();
    var updatedBills = existingBills.map(function (b) {
      if (b.id === bill.id) {
        return Object.assign({}, b, {
          tanggal: newTgl,
          confirmed_overdue: false
        });
      }
      return b;
    });
    saveBills(updatedBills);
    reload();
    if (p.showToast) p.showToast("Jatuh tempo " + bill.nama + " digeser ke " + newTgl + " (+1 bulan)", "success");
  }

  function handleBayar(nom, metode, tanggal) {
    var bill = bayarBill;
    if (!bill) return;

    var parts = (tanggal || todayStr()).split("/");
    var d = parseInt(parts[0], 10) || 1;
    var m = (parseInt(parts[1], 10) || 1) - 1;
    var y = parseInt(parts[2], 10) || new Date().getFullYear();

    var expItem = {
      id: uid(),
      month_id: mkKey(y, m + 1),
      year: y,
      month: m,
      tanggal: tanggal || todayStr(),
      keperluan: bill.is_installment
        ? ("Cicilan " + bill.nama + " (" + (bill.penyedia || "") + " bln " + bill.blnKe + "/" + bill.tenor + ")")
        : bill.nama,
      kategori: bill.kategori || (bill.is_installment ? "Cicilan / Pinjaman" : "Tagihan"),
      nominal: nom,
      bayar: metode || "Transfer",
      nw: "Need",
      catatan: bill.catatan || (bill.is_installment ? ("Pembayaran angsuran ke-" + bill.blnKe + " dari " + bill.tenor + " bulan") : ""),
      memo_detail: ""
    };
    if (p.onSaveExpense) p.onSaveExpense(expItem);

    if (bill.is_installment && bill.raw_installment) {
      var instItem = bill.raw_installment;
      var cur = instItem.cicilan_berjalan || 0;
      var nextCount = cur + 1;
      var isLunas = nextCount >= instItem.tenor_bulan;
      var now = new Date();
      var curMonthKey = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");

      var updatedJadwal = (instItem.jadwal_per_bulan || []).map(function (j) {
        return j.bulan === nextCount ? { bulan: j.bulan, nominal: nom } : j;
      });

      var existingInst = getInstallments();
      var updatedInst = existingInst.map(function (x) {
        if (x.id === instItem.id) {
          return Object.assign({}, x, {
            cicilan_berjalan: nextCount,
            jadwal_per_bulan: updatedJadwal.length > 0 ? updatedJadwal : x.jadwal_per_bulan,
            status: isLunas ? "lunas" : "aktif",
            last_paid_at: Date.now(),
            last_paid_month: curMonthKey,
            override_due_date: x.override_due_date ? shiftMonthDateStr(x.override_due_date, 1) : null,
            updated_at: Date.now()
          });
        }
        return x;
      });
      saveInstallments(updatedInst);
      setInsts(updatedInst);
      if (p.showToast) {
        p.showToast(isLunas ? ("Selamat! Cicilan " + bill.nama + " telah LUNAS & dicatat ke pengeluaran!") : ("Tagihan " + bill.nama + " bln ke-" + bill.blnKe + " (" + fmt(nom) + ") lunas! Otomatis lanjut ke bln berikutnya."), "success");
      }
    } else {
      var existingBills = getBills();
      var updatedBills;
      if (bill.repeat === "monthly" || bill.repeat === "yearly") {
        var tParts = bill.tanggal.split("/");
        var tD = parseInt(tParts[0], 10);
        var tM = parseInt(tParts[1], 10);
        var tY = parseInt(tParts[2], 10);
        if (bill.repeat === "monthly") {
          tM += 1;
          if (tM > 12) { tM = 1; tY += 1; }
        } else {
          tY += 1;
        }
        var newTgl = String(tD).padStart(2, "0") + "/" + String(tM).padStart(2, "0") + "/" + tY;
        var nextCount = (bill.cicilan_berjalan || 0) + 1;
        var nextNominal = bill.nominal_per_bulan || bill.nominal || 0;
        if (bill.jadwal_per_bulan && Array.isArray(bill.jadwal_per_bulan)) {
          var scheduleEntry = bill.jadwal_per_bulan.find(function (j) { return j.bulan === nextCount; });
          if (scheduleEntry && scheduleEntry.nominal) nextNominal = scheduleEntry.nominal;
        }
        var newBill = Object.assign({}, bill, {
          id: uid(),
          tanggal: newTgl,
          tanggal_input: todayStr(),
          confirmed_overdue: false,
          status: "pending",
          cicilan_berjalan: nextCount,
          nominal: nextNominal,
          nominal_per_bulan: nextNominal
        });
        updatedBills = existingBills.filter(function (b) { return b.id !== bill.id; }).concat([newBill]);
        if (p.showToast) p.showToast("Tagihan " + bill.nama + " lunas! Tagihan berikutnya: " + newTgl, "success");
      } else {
        updatedBills = existingBills.filter(function (b) { return b.id !== bill.id; });
        if (p.showToast) p.showToast("Tagihan " + bill.nama + " lunas & dicatat ke pengeluaran!", "success");
      }
      saveBills(updatedBills);
    }
    reload();
    setBayarBill(null);
  }

  // Gabungkan tagihan biasa dan cicilan aktif
  var regularBills = (bills || []).filter(function (b) { return b.status !== "paid"; }).map(function (b) {
    return Object.assign({}, b, { _days: daysUntilDue(b.tanggal), _type: "bill" });
  });

  var installmentBills = (insts || []).filter(function (x) {
    return x.status !== "lunas" && (x.cicilan_berjalan || 0) < (x.tenor_bulan || 0);
  }).map(function (x) {
    var nextBulan = (x.cicilan_berjalan || 0) + 1;
    var nom = x.nominal_per_bulan || 0;
    if (x.jadwal_per_bulan && Array.isArray(x.jadwal_per_bulan)) {
      var found = x.jadwal_per_bulan.find(function (j) { return j.bulan === nextBulan; });
      if (found && found.nominal) nom = found.nominal;
    }
    var tgl = getInstallmentDueDate(x);
    return {
      id: "inst_bill_" + x.id,
      installment_id: x.id,
      raw_installment: x,
      is_installment: true,
      nama: x.nama,
      sub_label: (x.penyedia || "Cicilan") + " (Bln " + nextBulan + "/" + x.tenor_bulan + ")",
      penyedia: x.penyedia,
      blnKe: nextBulan,
      tenor: x.tenor_bulan,
      kategori: "Cicilan / Pinjaman",
      nominal: nom,
      tanggal: tgl,
      tanggal_input: x.tanggal_input || "",
      confirmed_overdue: !!x.confirmed_overdue,
      _days: daysUntilDue(tgl),
      _type: "installment"
    };
  });

  var pendingBills = regularBills.concat(installmentBills).sort(function (a, b) {
    return (a._days === null ? 9999 : a._days) - (b._days === null ? 9999 : b._days);
  });

  var totalPending = pendingBills.reduce(function (s, b) { return s + (b.nominal || 0); }, 0);

  return React.createElement(
    "div",
    { className: "nb-section-card nb-folder-card", style: { marginTop: 26, marginBottom: 20 } },
    React.createElement("div", { className: "nb-folder-tab nb-tab-stone" }),
    React.createElement(
      "div",
      { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 10 } },
      React.createElement(
        "div",
        { className: "notion-h2" },
        "Tagihan Mendatang",
        React.createElement("span", { style: { fontSize: 13, fontWeight: 500, color: "#E03E3E", marginLeft: 8 } }, "Total: " + fmt(totalPending))
      ),
      React.createElement(
        "button",
        {
          className: "notion-action-btn",
          onClick: function () { setEditBill(null); setShowForm(true); }
        },
        "+ Tambah Tagihan"
      )
    ),
    pendingBills.length === 0
      ? React.createElement("div", { style: { padding: "16px 0", color: "#787774", fontSize: 13 } }, "Tidak ada tagihan mendatang.")
      : React.createElement(
          "div",
          { className: "notion-table-container" },
          React.createElement(
            "table",
            { className: "notion-table" },
            React.createElement(
              "thead",
              null,
              React.createElement(
                "tr",
                null,
                React.createElement("th", null, "Nama"),
                React.createElement("th", null, "Jumlah"),
                React.createElement("th", null, "Jatuh tempo"),
                React.createElement("th", null, "Status"),
                React.createElement("th", { style: { textAlign: "right" } }, "Aksi")
              )
            ),
            React.createElement(
              "tbody",
              null,
              pendingBills.map(function (b) {
                var days = b._days;
                var stInfo = getBillStatusInfo(b, days);
                var statusText = stInfo.text;
                var tagClass = stInfo.tagClass;
                return React.createElement(
                  "tr",
                  { key: b.id },
                  React.createElement(
                    "td",
                    { style: { fontWeight: 500 } },
                    React.createElement(
                      "div",
                      { style: { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" } },
                      React.createElement("span", { style: { fontWeight: 600 } }, b.nama),
                      b.is_installment
                        ? React.createElement("span", { className: "notion-tag notion-tag-blue", style: { fontSize: 10, padding: "1px 6px" } }, b.sub_label || "Cicilan")
                        : (b.repeat ? React.createElement("span", { className: "notion-tag notion-tag-gray", style: { fontSize: 10, padding: "1px 6px" } }, b.repeat === "monthly" ? "Bulanan" : "Tahunan") : null)
                    )
                  ),
                  React.createElement("td", { style: { fontWeight: 600, color: "#37352F" } }, fmt(b.nominal)),
                  React.createElement("td", { style: { color: "#787774" } }, b.tanggal || "-"),
                  React.createElement(
                    "td",
                    null,
                    React.createElement("span", { className: "notion-tag " + tagClass }, statusText)
                  ),
                  React.createElement(
                    "td",
                    { style: { textAlign: "right", whiteSpace: "nowrap" } },
                    React.createElement(
                      "button",
                      {
                        className: "notion-link-btn",
                        onClick: function () { setBayarBill(b); }
                      },
                      "Bayar"
                    ),
                    React.createElement(
                      "button",
                      {
                        className: "notion-action-btn",
                        title: "Geser jatuh tempo +1 bulan ke depan",
                        style: {
                          padding: "2px 7px",
                          fontSize: 11,
                          marginLeft: 6,
                          background: (days !== null && days < 0) ? "#F5E1A4" : undefined
                        },
                        onClick: function () { handleShiftNextMonth(b); }
                      },
                      "+1 Bln"
                    ),
                    !b.is_installment && React.createElement(
                      "button",
                      {
                        className: "notion-action-btn",
                        style: { padding: "2px 6px", fontSize: 12, marginLeft: 6 },
                        onClick: function () { setEditBill(b); setShowForm(true); }
                      },
                      "Edit"
                    ),
                    !b.is_installment && React.createElement(
                      "button",
                      {
                        className: "notion-action-btn",
                        style: { padding: "2px 6px", fontSize: 12, color: "#E03E3E", marginLeft: 4 },
                        onClick: function () { setDelBill(b); }
                      },
                      "X"
                    ),
                    b.is_installment && p.onNavigate && React.createElement(
                      "button",
                      {
                        className: "notion-action-btn",
                        style: { padding: "2px 6px", fontSize: 11, marginLeft: 6, color: "#787774" },
                        onClick: function () { p.onNavigate("cicilan"); }
                      },
                      "Rincian ->"
                    )
                  )
                );
              })
            )
          )
        ),
    React.createElement(TagihanForm, {
      open: showForm,
      initial: editBill || {},
      onClose: function () { setShowForm(false); setEditBill(null); },
      onSave: handleSaveBill
    }),
    React.createElement(BayarTagihanModal, {
      open: !!bayarBill,
      bill: bayarBill || {},
      onClose: function () { setBayarBill(null); },
      onConfirm: handleBayar
    }),
    React.createElement(ConfirmModal, {
      open: !!delBill,
      label: delBill ? delBill.nama : "",
      onConfirm: function () { handleDeleteBill(delBill.id); },
      onCancel: function () { setDelBill(null); }
    })
  );
}

// -- Helper Penarikan Tabungan (kecualikan transfer antar rekening) -----------
function isRealWithdrawal(s) {
  if (!s || s.tipe !== "penarikan") return false;
  if (s.id && String(s.id).indexOf("trf_out_") === 0) return false;
  if (s.catatan && String(s.catatan).indexOf("Transfer ke ") === 0) return false;
  return true;
}

// -- Mini Sparkline SVG Component (lightweight) --------------------------------
function MiniSparkline(p) {
  var values = Array.isArray(p.values) ? p.values : [];
  if (values.length < 2) return null;
  var w = 140;
  var h = 28;
  var padX = 4;
  var padY = 4;
  var maxVal = Math.max.apply(null, values.concat([0]));
  var minVal = Math.min.apply(null, values.concat([0]));
  var range = Math.max(1, maxVal - minVal);
  var stepX = (w - padX * 2) / (values.length - 1);

  var pts = values.map(function (v, idx) {
    var x = padX + idx * stepX;
    var y = (h - padY) - (((v - minVal) / range) * (h - padY * 2));
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), v: v };
  });

  var linePath = pts.map(function (pt, idx) {
    return (idx === 0 ? "M " : "L ") + pt.x + " " + pt.y;
  }).join(" ");

  var areaPath = linePath + " L " + pts[pts.length - 1].x + " " + (h - 1) + " L " + pts[0].x + " " + (h - 1) + " Z";
  var lastPt = pts[pts.length - 1];
  var stroke = p.stroke || "#27272A";
  var fill = p.fill || "rgba(39,39,42,0.12)";

  return React.createElement(
    "svg",
    {
      className: "nb-sparkline",
      viewBox: "0 0 " + w + " " + h,
      preserveAspectRatio: "none",
      role: "img",
      "aria-label": p.label || "Trend 6 siklus"
    },
    React.createElement("path", { d: areaPath, fill: fill }),
    React.createElement("path", {
      d: linePath,
      fill: "none",
      stroke: stroke,
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: "anim-spark-line"
    }),
    React.createElement("circle", { cx: lastPt.x, cy: lastPt.y, r: 2.8, fill: stroke })
  );
}

// -- Dashboard View (Ringkasan) ------------------------------------------------
// -- Dashboard View (Ringkasan - Fintech Wise/Revolut Layout) -----------------
function DashboardView(p) {
  var paydayDate = p.paydayDate || 28;
  var curPeriod = getFinancialPeriod(new Date(), paydayDate);
  var _fmode = useState("cycle");
  var filterMode = _fmode[0], setFilterMode = _fmode[1];

  var isCycle = filterMode === "cycle";
  var activeIncome = isCycle
    ? p.income.filter(function (i) { return getFinancialPeriod(i.tanggal || i.date, paydayDate).cycleKey === curPeriod.cycleKey; })
    : p.income;

  var activeExpenses = isCycle
    ? p.expenses.filter(function (e) { return getFinancialPeriod(e.tanggal || e.date, paydayDate).cycleKey === curPeriod.cycleKey; })
    : p.expenses;

  var activeWithdrawals = isCycle
    ? (p.savings || []).filter(function (s) {
        return isRealWithdrawal(s) && getFinancialPeriod(s.tanggal || s.date, paydayDate).cycleKey === curPeriod.cycleKey;
      })
    : (p.savings || []).filter(function (s) { return isRealWithdrawal(s); });

  var tInc = activeIncome.reduce(function (s, i) { return s + (i.nominal || 0); }, 0);
  var tExp = activeExpenses.reduce(function (s, e) { return s + (e.nominal || 0); }, 0);
  var tPenarikan = activeWithdrawals.reduce(function (s, w) { return s + (w.nominal || 0); }, 0);
  var saldo = tInc - tExp + tPenarikan;
  var pct = tInc > 0 ? Math.min(100, Math.round((tExp / tInc) * 100)) : tExp > 0 ? 100 : 0;

  var totalSetoran = p.savings.filter(function (s) { return s.tipe === "setoran"; }).reduce(function (a, s) { return a + s.nominal; }, 0);
  var totalPenarikan = p.savings.filter(function (s) { return s.tipe === "penarikan"; }).reduce(function (a, s) { return a + s.nominal; }, 0);
  var saldoTab = totalSetoran - totalPenarikan;

  // Sparkline 6 siklus terakhir (termasuk siklus berjalan)
  var sparkCycles = [];
  var spCursor = new Date(curPeriod.startDate.getFullYear(), curPeriod.startDate.getMonth(), curPeriod.startDate.getDate());
  for (var si = 0; si < 6; si++) {
    var spPr = getFinancialPeriod(spCursor, paydayDate);
    sparkCycles.unshift(spPr);
    spCursor.setMonth(spCursor.getMonth() - 1);
  }
  var sparkIncVals = sparkCycles.map(function (cp) {
    return (p.income || []).filter(function (i) {
      return getFinancialPeriod(i.tanggal || i.date, paydayDate).cycleKey === cp.cycleKey;
    }).reduce(function (s, i) { return s + (i.nominal || 0); }, 0);
  });
  var sparkExpVals = sparkCycles.map(function (cp) {
    return (p.expenses || []).filter(function (e) {
      return getFinancialPeriod(e.tanggal || e.date, paydayDate).cycleKey === cp.cycleKey;
    }).reduce(function (s, e) { return s + (e.nominal || 0); }, 0);
  });
  var sparkSavVals = [];
  sparkCycles.forEach(function (cp) {
    var endMs = cp.endDate.getTime();
    var cumSav = (p.savings || []).reduce(function (acc, s) {
      var dp = parseDateParts(s.tanggal || s.date);
      var sMs = new Date(dp.year, dp.month - 1, dp.day).getTime();
      if (sMs > endMs) return acc;
      return acc + (s.tipe === "setoran" ? (s.nominal || 0) : -(s.nominal || 0));
    }, 0);
    sparkSavVals.push(Math.max(0, cumSav));
  });

  // Recent transactions feed (combined income & expense)
  var allRecent = sortNewestFirst([].concat(
    activeIncome.map(function (i) { return Object.assign({}, i, { _type: "income" }); }),
    activeExpenses.map(function (e) { return Object.assign({}, e, { _type: "expense" }); })
  )).slice(0, 8);

  return React.createElement(
    "div",
    { className: "notion-page-canvas" },
    // 1. Header & Quick Action Strip (Soft Neo-Brutalism)
    React.createElement(
      "div",
      { className: "nb-dash-header" },
      React.createElement(
        "div",
        null,
        React.createElement("h1", { className: "notion-h1" }, "Ringkasan " + curPeriod.monthName + "."),
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 8 } },
          React.createElement("span", { className: "nb-cycle-badge" }, "Siklus " + curPeriod.monthName + " (Gajian Tgl " + paydayDate + ")"),
          React.createElement(
            "div",
            { className: "nb-tab-group" },
            React.createElement(
              "button",
              {
                className: "notion-tab-btn " + (isCycle ? "active" : ""),
                onClick: function () { setFilterMode("cycle"); }
              },
              "Siklus Ini"
            ),
            React.createElement(
              "button",
              {
                className: "notion-tab-btn " + (!isCycle ? "active" : ""),
                onClick: function () { setFilterMode("all"); }
              },
              "Semua"
            )
          )
        )
      ),
      React.createElement(
        "div",
        { className: "nb-quick-actions" },
        React.createElement(
          "button",
          { className: "nb-btn nb-btn-rose", onClick: p.onAddExpense },
          "+ Catat Keluar"
        ),
        React.createElement(
          "button",
          { className: "nb-btn nb-btn-sage", onClick: p.onAddIncome },
          "+ Masuk"
        ),
        React.createElement(
          "button",
          {
            className: "nb-btn nb-btn-butter",
            onClick: function () { if (p.onAddSaving) p.onAddSaving("setoran"); }
          },
          "+ Nabung"
        )
      )
    ),

    // 2. Soft Folder-Tab Bento Grid (4 Key Metrics)
    React.createElement(
      "div",
      { className: "nb-bento-grid" },
      // Card 1: Sisa Saldo Bersih
      React.createElement(
        "div",
        { className: "nb-folder-card nb-metric-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-butter" }),
        React.createElement(
          "div",
          { className: "nb-card-row" },
          React.createElement("div", { className: "nb-icon-box nb-tab-butter" }, "Rp"),
          React.createElement(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            React.createElement("div", { className: "nb-card-label" }, "Sisa saldo bersih"),
            React.createElement(
              "div",
              { className: "nb-card-val-lg" },
              (saldo < 0 ? "-" : "") + fmt(Math.abs(saldo))
            ),
            tPenarikan > 0 && React.createElement(
              "div",
              { style: { fontSize: 11, color: "#1E4631", fontWeight: 600, marginTop: 3 } },
              "Termasuk penarikan +" + fmt(tPenarikan)
            )
          )
        )
      ),
      // Card 2: Pemasukan
      React.createElement(
        "div",
        { className: "nb-folder-card nb-metric-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-sage" }),
        React.createElement(
          "div",
          { className: "nb-card-row" },
          React.createElement("div", { className: "nb-icon-box nb-tab-sage" }, "+"),
          React.createElement(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            React.createElement("div", { className: "nb-card-label" }, "Pemasukan"),
            React.createElement(
              "div",
              { className: "nb-card-val", style: { color: window.darkMode ? "#6EE7B7" : "#1E4631" } },
              "+" + fmt(tInc)
            ),
            React.createElement(MiniSparkline, {
              values: sparkIncVals,
              stroke: window.darkMode ? "#6EE7B7" : "#2F855A",
              fill: window.darkMode ? "rgba(110,231,183,0.16)" : "rgba(47,133,90,0.14)",
              label: "Tren pemasukan 6 siklus"
            })
          )
        )
      ),
      // Card 3: Pengeluaran
      React.createElement(
        "div",
        { className: "nb-folder-card nb-metric-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-rose" }),
        React.createElement(
          "div",
          { className: "nb-card-row" },
          React.createElement("div", { className: "nb-icon-box nb-tab-rose" }, "-"),
          React.createElement(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            React.createElement(
              "div",
              { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 } },
              React.createElement("span", { className: "nb-card-label" }, "Pengeluaran"),
              React.createElement("span", { className: "notion-tag notion-tag-red", style: { fontSize: 11, padding: "1px 6px" } }, pct + "%")
            ),
            React.createElement(
              "div",
              { className: "nb-card-val", style: { color: window.darkMode ? "#FCA5A5" : "#6B2626" } },
              "-" + fmt(tExp)
            ),
            React.createElement(MiniSparkline, {
              values: sparkExpVals,
              stroke: window.darkMode ? "#FCA5A5" : "#9B2C2C",
              fill: window.darkMode ? "rgba(252,165,165,0.16)" : "rgba(155,44,44,0.14)",
              label: "Tren pengeluaran 6 siklus"
            })
          )
        )
      ),
      // Card 4: Tabungan
      React.createElement(
        "div",
        { className: "nb-folder-card nb-metric-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-mist" }),
        React.createElement(
          "div",
          { className: "nb-card-row" },
          React.createElement("div", { className: "nb-icon-box nb-tab-mist" }, "T"),
          React.createElement(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            React.createElement("div", { className: "nb-card-label" }, "Tabungan"),
            React.createElement(
              "div",
              { className: "nb-card-val", style: { color: window.darkMode ? "#93C5FD" : "#243B53" } },
              fmt(saldoTab)
            ),
            React.createElement(MiniSparkline, {
              values: sparkSavVals,
              stroke: window.darkMode ? "#93C5FD" : "#2B6CB0",
              fill: window.darkMode ? "rgba(147,197,253,0.16)" : "rgba(43,108,176,0.14)",
              label: "Tren tabungan 6 siklus"
            })
          )
        )
      )
    ),

    // 3. Tagihan Mendatang Widget (Database Table)
    React.createElement(TagihanMendatangWidget, {
      onSaveExpense: p.onSaveExpense,
      showToast: p.showToast,
      onNavigate: p.onNavigate
    }),

    // 4. Aktivitas Transaksi Terkini (Database Table)
    React.createElement(
      "div",
      { className: "nb-section-card nb-folder-card", style: { marginTop: 26, marginBottom: 24 } },
      React.createElement("div", { className: "nb-folder-tab nb-tab-mist" }),
      React.createElement(
        "div",
        { className: "notion-h2", style: { marginBottom: 10 } },
        "Aktivitas Transaksi Terkini",
        React.createElement("span", { style: { fontSize: 13, fontWeight: 500, color: "#787774", marginLeft: 8 } }, "(" + allRecent.length + " transaksi)")
      ),
      allRecent.length === 0
        ? React.createElement("div", { style: { padding: "16px 0", color: "#787774", fontSize: 13 } }, "Belum ada transaksi di siklus ini.")
        : React.createElement(
            "div",
            { className: "notion-table-container" },
            React.createElement(
              "table",
              { className: "notion-table" },
              React.createElement(
                "thead",
                null,
                React.createElement(
                  "tr",
                  null,
                  React.createElement("th", null, "Keperluan / Sumber"),
                  React.createElement("th", null, "Jumlah"),
                  React.createElement("th", null, "Tanggal"),
                  React.createElement("th", null, "Kategori"),
                  React.createElement("th", null, "Metode")
                )
              ),
              React.createElement(
                "tbody",
                null,
                allRecent.map(function (tx) {
                  var isInc = tx._type === "income";
                  return React.createElement(
                    "tr",
                    { key: tx.id },
                    React.createElement("td", { style: { fontWeight: 500 } }, tx.keperluan || tx.sumber || "-"),
                    React.createElement(
                      "td",
                      { style: { fontWeight: 600, color: isInc ? "#1C3829" : "#5D1715" } },
                      (isInc ? "+ " : "- ") + fmt(tx.nominal)
                    ),
                    React.createElement("td", null, tx.tanggal || "-"),
                    React.createElement(
                      "td",
                      null,
                      React.createElement("span", { className: isInc ? "notion-tag notion-tag-green" : "notion-tag notion-tag-gray" }, tx.kategori || (isInc ? "Pemasukan" : "Pengeluaran"))
                    ),
                    React.createElement("td", null, tx.bayar || tx.metode || "-")
                  );
                })
              )
            )
          )
    )
  );
}

// -- Pemasukan View ------------------------------------------------------------
function PemasukanView(p) {
  var paydayDate = p.paydayDate || 28;
  var curPeriod = getFinancialPeriod(new Date(), paydayDate);
  var _search = useState(""), search = _search[0], setSearch = _search[1];
  var _fMet = useState("Semua"), fMet = _fMet[0], setFMet = _fMet[1];
  var _fCycle = useState("cycle"), fCycle = _fCycle[0], setFCycle = _fCycle[1];
  var _selCycle = useState(curPeriod.cycleKey), selCycle = _selCycle[0], setSelCycle = _selCycle[1];

  // Kumpulkan daftar siklus untuk dropdown filter
  var cycleMap = {};
  cycleMap[curPeriod.cycleKey] = curPeriod;
  (p.income || []).forEach(function (tx) {
    var pr = getFinancialPeriod(tx.tanggal || tx.date, paydayDate);
    cycleMap[pr.cycleKey] = pr;
  });
  var sortedCycles = Object.keys(cycleMap).sort(function (a, b) { return b.localeCompare(a); });

  var allIncome = p.income || [];
  var totalAll = allIncome.reduce(function (s, i) { return s + (i.nominal || 0); }, 0);

  var cycleIncome = allIncome.filter(function (i) {
    return getFinancialPeriod(i.tanggal || i.date, paydayDate).cycleKey === selCycle;
  });
  var totalCycle = cycleIncome.reduce(function (s, i) { return s + (i.nominal || 0); }, 0);

  var filtered = allIncome.filter(function (item) {
    var itemPeriod = getFinancialPeriod(item.tanggal || item.date, paydayDate);
    if (fCycle === "cycle") {
      if (itemPeriod.cycleKey !== selCycle) return false;
    }
    if (fMet !== "Semua" && item.metode !== fMet) return false;
    if (search) {
      var q = search.toLowerCase();
      var matchSumber = (item.sumber || "").toLowerCase().indexOf(q) >= 0;
      var matchCatatan = (item.catatan || "").toLowerCase().indexOf(q) >= 0;
      var matchTanggal = (item.tanggal || "").indexOf(q) >= 0;
      if (!matchSumber && !matchCatatan && !matchTanggal) return false;
    }
    return true;
  });

  var rows = sortNewestFirst(filtered);
  var currentTotal = fCycle === "cycle" ? totalCycle : totalAll;

  return React.createElement(
    "div",
    { className: "notion-page-canvas" },
    // 1. Page Icon & Title
    React.createElement("div", { className: "notion-page-icon" }, ""),
    React.createElement("h1", { className: "notion-h1" }, "Pemasukan"),

    // 2. Notion Properties Block
    React.createElement(
      "div",
      { className: "notion-props-grid" },
      React.createElement(
        "div",
        { className: "notion-prop-row" },
        React.createElement("div", { className: "notion-prop-label" }, fCycle === "cycle" ? "Total masuk siklus" : "Total masuk"),
        React.createElement(
          "div",
          { className: "notion-prop-value" },
          React.createElement("span", { className: "notion-tag notion-tag-green" }, "+" + fmt(currentTotal)),
          fCycle === "cycle" && cycleMap[selCycle] && React.createElement("span", { style: { fontSize: 12, color: "#787774", marginLeft: 8 } }, cycleMap[selCycle].label)
        )
      ),
      React.createElement(
        "div",
        { className: "notion-prop-row" },
        React.createElement("div", { className: "notion-prop-label" }, "Jumlah transaksi"),
        React.createElement(
          "div",
          { className: "notion-prop-value" },
          React.createElement("span", { className: "notion-tag notion-tag-gray" }, rows.length + " transaksi")
        )
      )
    ),

    // 3. Tab Filter & Top Action Bar
    React.createElement(
      "div",
      { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginTop: 12, marginBottom: 8 } },
      React.createElement(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 8 } },
        React.createElement(
          "button",
          {
            className: "notion-tab-btn " + (fCycle === "cycle" && selCycle === curPeriod.cycleKey ? "active" : ""),
            onClick: function () { setFCycle("cycle"); setSelCycle(curPeriod.cycleKey); }
          },
          "Siklus Ini"
        ),
        React.createElement(
          "button",
          {
            className: "notion-tab-btn " + (fCycle === "all" ? "active" : ""),
            onClick: function () { setFCycle("all"); }
          },
          "Semua"
        ),
        fCycle === "cycle" && React.createElement(
          "select",
          {
            value: selCycle,
            onChange: function (e) { setSelCycle(e.target.value); },
            style: { fontSize: 12, padding: "5px 10px", border: "1px solid #EDECE9", borderRadius: 4, outline: "none", marginLeft: 4, background: "#FFFFFF", cursor: "pointer" }
          },
          sortedCycles.map(function (k) {
            var info = cycleMap[k];
            return React.createElement("option", { key: k, value: k }, info ? info.label : k);
          })
        ),
        React.createElement("input", {
          value: search,
          onChange: function (e) { setSearch(e.target.value); },
          placeholder: " Cari sumber / catatan...",
          style: {
            fontSize: 12,
            padding: "5px 10px",
            border: "1px solid #EDECE9",
            borderRadius: 4,
            outline: "none",
            width: 180,
            marginLeft: 8
          }
        })
      ),
      React.createElement(
        "button",
        {
          className: "notion-primary-btn",
          onClick: p.onAdd
        },
        "+ Pemasukan baru"
      )
    ),

    // 4. Notion Database Table
    rows.length === 0
      ? React.createElement("div", { style: { padding: "24px 0", color: "#787774", fontSize: 13 } }, "Tidak ada data pemasukan.")
      : React.createElement(
          "div",
          { className: "notion-table-container" },
          React.createElement(
            "table",
            { className: "notion-table" },
            React.createElement(
              "thead",
              null,
              React.createElement(
                "tr",
                null,
                React.createElement("th", null, "Sumber"),
                React.createElement("th", null, "Jumlah"),
                React.createElement("th", null, "Tanggal"),
                React.createElement("th", null, "Kategori"),
                React.createElement("th", null, "Metode"),
                React.createElement("th", { style: { textAlign: "right" } }, "Aksi")
              )
            ),
            React.createElement(
              "tbody",
              null,
              rows.map(function (item) {
                return React.createElement(
                  "tr",
                  { key: item.id, className: p.highlightId === item.id ? "anim-row-flash is-sage" : undefined },
                  React.createElement(
                    "td",
                    { style: { fontWeight: 500 } },
                    item.sumber,
                    item.catatan && React.createElement("span", { style: { fontSize: 11, color: "#787774", marginLeft: 6 } }, " - " + item.catatan)
                  ),
                  React.createElement(
                    "td",
                    { style: { color: "#1C3829", fontWeight: 600 } },
                    "+" + fmt(item.nominal)
                  ),
                  React.createElement("td", null, item.tanggal || "-"),
                  React.createElement(
                    "td",
                    null,
                    React.createElement("span", { className: "notion-tag notion-tag-green" }, item.kategori || "Pemasukan")
                  ),
                  React.createElement(
                    "td",
                    null,
                    React.createElement("span", { className: "notion-tag notion-tag-gray" }, item.metode || "Transfer")
                  ),
                  React.createElement(
                    "td",
                    { style: { textAlign: "right", whiteSpace: "nowrap" } },
                    React.createElement(
                      "button",
                      {
                        className: "notion-action-btn",
                        style: { padding: "2px 6px", fontSize: 12 },
                        onClick: function () { p.onEdit(item); }
                      },
                      ""
                    ),
                    React.createElement(
                      "button",
                      {
                        className: "notion-action-btn",
                        style: { padding: "2px 6px", fontSize: 12, color: "#E03E3E" },
                        onClick: function () { p.onDelete(item.id); }
                      },
                      "X"
                    )
                  )
                );
              })
            )
          )
        )
  );
}

// -- Pengeluaran View ----------------------------------------------------------
function PengeluaranView(p) {
  var paydayDate = p.paydayDate || 28;
  var curPeriod = getFinancialPeriod(new Date(), paydayDate);

  var _fc = useState("Semua"), fCat = _fc[0], sFCat = _fc[1];
  var _fs = useState(""), search = _fs[0], sSearch = _fs[1];
  var _fCycle = useState("cycle"), fCycle = _fCycle[0], setFCycle = _fCycle[1];
  var _selCycle = useState(curPeriod.cycleKey), selCycle = _selCycle[0], setSelCycle = _selCycle[1];
  var _mmi = useState(null), memoModalItem = _mmi[0], setMemoModalItem = _mmi[1];

  var cycleMap = {};
  cycleMap[curPeriod.cycleKey] = curPeriod;
  (p.expenses || []).forEach(function (tx) {
    var pr = getFinancialPeriod(tx.tanggal || tx.date, paydayDate);
    cycleMap[pr.cycleKey] = pr;
  });
  var sortedCycles = Object.keys(cycleMap).sort(function (a, b) { return b.localeCompare(a); });

  var all = p.expenses || [];
  var total = all.reduce(function (s, e) { return s + (e.nominal || 0); }, 0);

  var thisCycleExpList = all.filter(function (e) {
    return getFinancialPeriod(e.tanggal || e.date, paydayDate).cycleKey === selCycle;
  });
  var thisCycleExp = thisCycleExpList.reduce(function (s, e) { return s + (e.nominal || 0); }, 0);

  var totalIncomeThisCycle = (p.income || []).filter(function (i) {
    return getFinancialPeriod(i.tanggal || i.date, paydayDate).cycleKey === selCycle;
  }).reduce(function (s, i) { return s + (i.nominal || 0); }, 0);

  var totalIncomeAll = (p.income || []).reduce(function (s, i) { return s + (i.nominal || 0); }, 0);

  var activeExpTotal = fCycle === "cycle" ? thisCycleExp : total;
  var activeIncTotal = fCycle === "cycle" ? totalIncomeThisCycle : totalIncomeAll;
  var expPct = activeIncTotal > 0 ? Math.round((activeExpTotal / activeIncTotal) * 100) : (activeExpTotal > 0 ? 100 : 0);

  var usedCats = [].concat([], all.map(function (e) { return e.kategori; })).filter(function (v, i, a) { return a.indexOf(v) === i; });

  var filtered = [].concat(all).filter(function (e) {
    var itemPeriod = getFinancialPeriod(e.tanggal || e.date, paydayDate);
    if (fCycle === "cycle") {
      if (itemPeriod.cycleKey !== selCycle) return false;
    }
    if (fCat !== "Semua" && e.kategori !== fCat) return false;
    if (search) {
      var q = search.toLowerCase();
      var matchKeperluan = (e.keperluan || "").toLowerCase().indexOf(q) >= 0;
      var matchCatatan = (e.catatan || "").toLowerCase().indexOf(q) >= 0;
      var matchTanggal = (e.tanggal || "").indexOf(q) >= 0;
      if (!matchKeperluan && !matchCatatan && !matchTanggal) return false;
    }
    return true;
  });

  var rows = sortNewestFirst(filtered);
  var rowsTotal = rows.reduce(function (s, e) { return s + (e.nominal || 0); }, 0);
  var isSubFiltered = fCat !== "Semua" || !!search;

  return React.createElement(
    "div",
    { className: "notion-page-canvas" },
    // 1. Page Icon & Title
    // Page Icon removed
    React.createElement("h1", { className: "notion-h1" }, "Pengeluaran"),

    // 2. Notion Properties Block
    React.createElement(
      "div",
      { className: "notion-props-grid" },
      React.createElement(
        "div",
        { className: "notion-prop-row" },
        React.createElement("div", { className: "notion-prop-label" }, fCycle === "cycle" ? "Total keluar siklus" : "Total keluar"),
        React.createElement(
          "div",
          { className: "notion-prop-value" },
          React.createElement("span", { className: "notion-tag notion-tag-red" }, "-" + fmt(activeExpTotal)),
          fCycle === "cycle" && cycleMap[selCycle] && React.createElement("span", { style: { fontSize: 12, color: "#787774", marginLeft: 8 } }, cycleMap[selCycle].label),
          isSubFiltered && React.createElement("span", { className: "notion-tag notion-tag-gray", style: { marginLeft: 8 } }, "Hasil filter: -" + fmt(rowsTotal))
        )
      ),
      React.createElement(
        "div",
        { className: "notion-prop-row" },
        React.createElement("div", { className: "notion-prop-label" }, "Persentase"),
        React.createElement(
          "div",
          { className: "notion-prop-value" },
          React.createElement("span", { className: "notion-tag notion-tag-gray" }, expPct + "% dari pemasukan (" + rows.length + " transaksi)")
        )
      )
    ),

    // 3. Thin Horizontal Progress Bar (Soft Neo-Brutalism)
    React.createElement(
      "div",
      {
        style: {
          width: "100%",
          height: 10,
          background: "#ECE8DF",
          border: "1.5px solid #27272A",
          borderRadius: 6,
          overflow: "hidden",
          marginTop: 6,
          marginBottom: 20
        }
      },
      React.createElement("div", {
        className: "anim-progress-fill",
        style: {
          height: "100%",
          width: Math.min(100, expPct) + "%",
          background: "#E8B4B4",
          borderRadius: 4,
          transition: "width 0.25s ease"
        }
      })
    ),

    // 4. Tab Filter & Top Action Bar
    React.createElement(
      "div",
      { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 8 } },
      React.createElement(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" } },
        React.createElement(
          "button",
          {
            className: "notion-tab-btn " + (fCycle === "cycle" && selCycle === curPeriod.cycleKey ? "active" : ""),
            onClick: function () { setFCycle("cycle"); setSelCycle(curPeriod.cycleKey); }
          },
          "Siklus Ini"
        ),
        React.createElement(
          "button",
          {
            className: "notion-tab-btn " + (fCycle === "all" ? "active" : ""),
            onClick: function () { setFCycle("all"); }
          },
          "Semua"
        ),
        fCycle === "cycle" && React.createElement(
          "select",
          {
            value: selCycle,
            onChange: function (e) { setSelCycle(e.target.value); },
            style: { fontSize: 12, padding: "5px 10px", border: "1px solid #EDECE9", borderRadius: 4, outline: "none", marginLeft: 4, background: "#FFFFFF", cursor: "pointer" }
          },
          sortedCycles.map(function (k) {
            var info = cycleMap[k];
            return React.createElement("option", { key: k, value: k }, info ? info.label : k);
          })
        ),
        React.createElement(
          "select",
          {
            value: fCat,
            onChange: function (e) { sFCat(e.target.value); },
            style: { fontSize: 12, padding: "5px 10px", border: "1px solid #EDECE9", borderRadius: 4, outline: "none", marginLeft: 8 }
          },
          React.createElement("option", { value: "Semua" }, "Semua Kategori"),
          usedCats.map(function (c) { return React.createElement("option", { key: c, value: c }, c); })
        ),
        React.createElement("input", {
          value: search,
          onChange: function (e) { sSearch(e.target.value); },
          placeholder: "Cari keperluan...",
          style: {
            fontSize: 12,
            padding: "5px 10px",
            border: "1px solid #EDECE9",
            borderRadius: 4,
            outline: "none",
            width: 160
          }
        })
      ),
      React.createElement(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" } },
        React.createElement(
          "button",
          {
            className: "nb-btn nb-btn-butter",
            onClick: p.onOpenRepeat,
            title: "Catat cepat dari templat Repeat Order",
            style: { padding: "6px 12px", fontSize: 12, fontWeight: 700, borderRadius: 8, cursor: "pointer" }
          },
          "Repeat Order"
        ),
        React.createElement(
          "button",
          {
            className: "notion-primary-btn",
            onClick: p.onAdd
          },
          "+ Pengeluaran baru"
        )
      )
    ),

    // 5. Notion Database Table
    rows.length === 0
      ? React.createElement("div", { style: { padding: "24px 0", color: "#787774", fontSize: 13 } }, "Tidak ada data pengeluaran.")
      : React.createElement(
          "div",
          { className: "notion-table-container" },
          React.createElement(
            "table",
            { className: "notion-table" },
            React.createElement(
              "thead",
              null,
              React.createElement(
                "tr",
                null,
                React.createElement("th", null, "Keterangan"),
                React.createElement("th", null, "Jumlah"),
                React.createElement("th", null, "Tanggal"),
                React.createElement("th", null, "Kategori"),
                React.createElement("th", null, "Metode"),
                React.createElement("th", { style: { textAlign: "right" } }, "Aksi")
              )
            ),
            React.createElement(
              "tbody",
              null,
              rows.map(function (item) {
                var isWant = item.nw === "Want";
                return React.createElement(
                  "tr",
                  { key: item.id, className: p.highlightId === item.id ? "anim-row-flash is-rose" : undefined },
                  React.createElement(
                    "td",
                    { style: { fontWeight: 500 } },
                    item.keperluan,
                    item.catatan && React.createElement("span", { style: { fontSize: 11, color: "#787774", marginLeft: 6 } }, " - " + item.catatan),
                    item.memo_detail && React.createElement(
                      "button",
                      {
                        className: "notion-link-btn",
                        style: { marginLeft: 6, fontSize: 11 },
                        onClick: function () { setMemoModalItem(item); }
                      },
                      "Memo"
                    )
                  ),
                  React.createElement(
                    "td",
                    { style: { color: "#5D1715", fontWeight: 600 } },
                    "-" + fmt(item.nominal)
                  ),
                  React.createElement("td", null, item.tanggal || "-"),
                  React.createElement(
                    "td",
                    null,
                    React.createElement(
                      "span",
                      { className: isWant ? "notion-tag notion-tag-yellow" : "notion-tag notion-tag-gray" },
                      item.kategori || "Pengeluaran"
                    )
                  ),
                  React.createElement(
                    "td",
                    null,
                    React.createElement("span", { className: "notion-tag notion-tag-gray" }, item.bayar || "Transfer")
                  ),
                  React.createElement(
                    "td",
                    { style: { textAlign: "right", whiteSpace: "nowrap" } },
                    React.createElement(
                      "button",
                      {
                        className: "notion-action-btn",
                        style: { padding: "2px 6px", fontSize: 12 },
                        onClick: function () { p.onEdit(item); }
                      },
                      "Edit"
                    ),
                    React.createElement(
                      "button",
                      {
                        className: "notion-action-btn",
                        style: { padding: "2px 6px", fontSize: 12, color: "#E03E3E" },
                        onClick: function () { p.onDelete(item.id, item); }
                      },
                      "X"
                    )
                  )
                );
              })
            )
          )
        ),

    // Modal memo support
    React.createElement(MemoDetailModal, {
      open: !!memoModalItem,
      item: memoModalItem,
      onClose: function () { setMemoModalItem(null); },
      onSaveMemo: function (id, text) {
        if (memoModalItem) {
          var updated = Object.assign({}, memoModalItem, { memo_detail: text });
          if (p.onSave) p.onSave(updated);
          else if (p.onEdit) p.onEdit(updated);
        }
        setMemoModalItem(null);
      }
    })
  );
}



function fmtShortRp(n) {
  var abs = Math.abs(n || 0);
  if (abs === 0) return "0";
  if (abs >= 1000000) {
    var jt = abs / 1000000;
    return (jt % 1 === 0 ? jt.toFixed(0) : jt.toFixed(1).replace(".", ",")) + "jt";
  }
  if (abs >= 1000) return Math.round(abs / 1000) + "rb";
  return String(abs);
}

// -- Analisis Bulanan View (Khusus Periode Berjalan Setelah Gajian) ------------
function AnalisisBulananView(p) {
  var paydayDate = p.paydayDate || 28;
  var curP = getFinancialPeriod(new Date(), paydayDate);

  // Fokus hanya pada periode setelah gajian yang sedang berjalan saat ini
  var mInc = (p.income || []).filter(function (i) {
    return getFinancialPeriod(i.tanggal || i.date, paydayDate).cycleKey === curP.cycleKey;
  });
  var mExp = (p.expenses || []).filter(function (e) {
    return getFinancialPeriod(e.tanggal || e.date, paydayDate).cycleKey === curP.cycleKey;
  });

  var mWithdrawals = (p.savings || []).filter(function (s) {
    return isRealWithdrawal(s) && getFinancialPeriod(s.tanggal || s.date, paydayDate).cycleKey === curP.cycleKey;
  });

  var tInc = mInc.reduce(function (s, i) { return s + (i.nominal || 0); }, 0);
  var tExp = mExp.reduce(function (s, e) { return s + (e.nominal || 0); }, 0);
  var tPenarikan = mWithdrawals.reduce(function (s, w) { return s + (w.nominal || 0); }, 0);
  var net = tInc - tExp + tPenarikan;
  var pctSpent = tInc > 0 ? Math.min(100, Math.round((tExp / tInc) * 100)) : (tExp > 0 ? 100 : 0);

  var tSav = (p.savings || []).filter(function (s) {
    return s.tipe === "setoran" && getFinancialPeriod(s.tanggal || s.date, paydayDate).cycleKey === curP.cycleKey;
  }).reduce(function (a, s) { return a + (s.nominal || 0); }, 0);

  // Rincian kategori siklus berjalan
  var catTotals = {};
  mExp.forEach(function (e) {
    var c = e.kategori || "Lainnya";
    catTotals[c] = (catTotals[c] || 0) + (e.nominal || 0);
  });
  var catList = Object.keys(catTotals).map(function (c) {
    return { name: c, total: catTotals[c], pct: tExp > 0 ? Math.round((catTotals[c] / tExp) * 100) : 0 };
  }).sort(function (a, b) { return b.total - a.total; });

  // Deret pengeluaran harian sepanjang periode gajian berjalan (startDate -> endDate)
  var dailyExpMap = {};
  mExp.forEach(function (e) {
    var dp = parseDateParts(e.tanggal || e.date);
    var dk = dp.year + "-" + String(dp.month).padStart(2, "0") + "-" + String(dp.day).padStart(2, "0");
    dailyExpMap[dk] = (dailyExpMap[dk] || 0) + (e.nominal || 0);
  });

  var dailySeries = [];
  var cursor = new Date(curP.startDate.getFullYear(), curP.startDate.getMonth(), curP.startDate.getDate());
  var endDayDate = new Date(curP.endDate.getFullYear(), curP.endDate.getMonth(), curP.endDate.getDate());
  var nowObj = new Date();
  var todayMid = new Date(nowObj.getFullYear(), nowObj.getMonth(), nowObj.getDate());
  var elapsedDays = 0;
  var totalCycleDays = 0;
  var maxDailyExp = 0;

  while (cursor.getTime() <= endDayDate.getTime()) {
    var dKey = cursor.getFullYear() + "-" + String(cursor.getMonth() + 1).padStart(2, "0") + "-" + String(cursor.getDate()).padStart(2, "0");
    var amt = dailyExpMap[dKey] || 0;
    if (amt > maxDailyExp) maxDailyExp = amt;
    var isPastOrToday = cursor.getTime() <= todayMid.getTime();
    if (isPastOrToday) elapsedDays += 1;
    totalCycleDays += 1;
    dailySeries.push({
      key: dKey,
      day: cursor.getDate(),
      monthShort: (MONTH_NAMES[cursor.getMonth()] || "").slice(0, 3),
      amount: amt,
      isToday: cursor.getTime() === todayMid.getTime(),
      isFuture: cursor.getTime() > todayMid.getTime()
    });
    cursor.setDate(cursor.getDate() + 1);
  }

  var remainingDays = Math.max(0, totalCycleDays - elapsedDays);
  var avgDailyExp = elapsedDays > 0 ? Math.round(tExp / elapsedDays) : 0;

  // Data burn-down saldo kumulatif (startDate -> endDate)
  var dailyIncMap = {};
  mInc.forEach(function (i) {
    var dp = parseDateParts(i.tanggal || i.date);
    var dk = dp.year + "-" + String(dp.month).padStart(2, "0") + "-" + String(dp.day).padStart(2, "0");
    dailyIncMap[dk] = (dailyIncMap[dk] || 0) + (i.nominal || 0);
  });
  mWithdrawals.forEach(function (w) {
    var dp = parseDateParts(w.tanggal || w.date);
    var dk = dp.year + "-" + String(dp.month).padStart(2, "0") + "-" + String(dp.day).padStart(2, "0");
    dailyIncMap[dk] = (dailyIncMap[dk] || 0) + (w.nominal || 0);
  });

  var burnBudgetBase = tInc + tPenarikan;
  var cumExp = 0;
  var burnSeries = [];
  dailySeries.forEach(function (d, idx) {
    cumExp += d.amount;
    var actualBal = burnBudgetBase - cumExp;
    var idealBal = totalCycleDays > 1
      ? Math.round(burnBudgetBase * (1 - idx / (totalCycleDays - 1)))
      : burnBudgetBase;
    burnSeries.push({
      key: d.key,
      day: d.day,
      monthShort: d.monthShort,
      actual: actualBal,
      ideal: idealBal,
      isToday: d.isToday,
      isFuture: d.isFuture
    });
  });

  var burnW = 420;
  var burnH = 180;
  var burnPadL = 12;
  var burnPadR = 12;
  var burnPadT = 16;
  var burnPadB = 26;
  var burnPlotW = burnW - burnPadL - burnPadR;
  var burnPlotH = burnH - burnPadT - burnPadB;
  var burnAllVals = [0, burnBudgetBase].concat(burnSeries.filter(function (b) { return !b.isFuture; }).map(function (b) { return b.actual; }));
  var burnMax = Math.max(1, Math.max.apply(null, burnAllVals));
  var burnMin = Math.min(0, Math.min.apply(null, burnAllVals));
  var burnRange = Math.max(1, burnMax - burnMin);

  function burnX(idx) {
    if (burnSeries.length <= 1) return burnPadL;
    return burnPadL + (idx / (burnSeries.length - 1)) * burnPlotW;
  }
  function burnY(val) {
    return burnPadT + (1 - (val - burnMin) / burnRange) * burnPlotH;
  }

  var actualBurnPts = burnSeries.map(function (b, idx) {
    return { x: Number(burnX(idx).toFixed(1)), y: Number(burnY(b.actual).toFixed(1)), isFuture: b.isFuture, isToday: b.isToday, actual: b.actual, day: b.day, monthShort: b.monthShort };
  }).filter(function (pt) { return !pt.isFuture; });
  var zeroY = Number(burnY(0).toFixed(1));
  var burnActualLine = actualBurnPts.map(function (pt, idx) { return (idx === 0 ? "M " : "L ") + pt.x + " " + pt.y; }).join(" ");
  var burnActualArea = actualBurnPts.length > 0
    ? (burnActualLine + " L " + actualBurnPts[actualBurnPts.length - 1].x + " " + zeroY + " L " + actualBurnPts[0].x + " " + zeroY + " Z")
    : "";
  var burnIdealLine = burnSeries.length > 1
    ? ("M " + Number(burnX(0).toFixed(1)) + " " + Number(burnY(burnBudgetBase).toFixed(1)) + " L " + Number(burnX(burnSeries.length - 1).toFixed(1)) + " " + zeroY)
    : "";
  var burnLastPt = actualBurnPts.length > 0 ? actualBurnPts[actualBurnPts.length - 1] : null;
  var burnNegative = burnLastPt && burnLastPt.actual < 0;

  // Data 4 batang keseimbangan periode ini
  var balanceBars = [
    { key: "inc", label: "Pemasukan", val: tInc, fill: "#CBE5D4", textCol: "#1E4631" },
    { key: "exp", label: "Pengeluaran", val: tExp, fill: "#F4D4D4", textCol: "#6B2626" },
    { key: "sav", label: "Tabungan", val: tSav, fill: "#D8E3F0", textCol: "#243B53" },
    { key: "net", label: "Sisa Saldo", val: Math.max(0, net), rawVal: net, fill: "#F5E1A4", textCol: "#4A3810" }
  ];
  var maxBalanceVal = balanceBars.reduce(function (m, b) { return Math.max(m, b.val || 0); }, 0);

  var balanceStatus = tInc === 0 && tExp === 0
    ? { label: "Belum Ada Transaksi", cls: "notion-tag-gray" }
    : net >= 0 && pctSpent <= 80
    ? { label: "Seimbang & Aman", cls: "notion-tag-green" }
    : net >= 0
    ? { label: "Mendekati Batas", cls: "notion-tag-yellow" }
    : { label: "Defisit Periode", cls: "notion-tag-red" };

  return React.createElement(
    "div",
    { className: "notion-page-canvas" },
    // 1. Header khusus periode berjalan setelah gajian
    React.createElement(
      "div",
      { className: "nb-dash-header" },
      React.createElement(
        "div",
        null,
        React.createElement("h1", { className: "notion-h1" }, "Analisis Bulanan."),
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 8 } },
          React.createElement("span", { className: "nb-cycle-badge" }, curP.label),
          React.createElement("span", { className: "notion-tag " + balanceStatus.cls }, balanceStatus.label)
        )
      ),
      p.onUpdatePayday && React.createElement(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 8 } },
        React.createElement("span", { style: { fontSize: 12, fontWeight: 700, color: "#52525B" } }, "Tanggal Gajian:"),
        React.createElement(
          "select",
          {
            value: paydayDate,
            onChange: function (e) { p.onUpdatePayday(parseInt(e.target.value, 10)); },
            style: { fontSize: 13, fontWeight: 600, padding: "6px 10px" }
          },
          Array.from({ length: 31 }, function (_, i) { return i + 1; }).map(function (d) {
            return React.createElement("option", { key: d, value: d }, d === 1 ? "Tgl 1 (Kalender)" : "Tgl " + d);
          })
        )
      )
    ),

    // 2. 4 Kartu Metrik Soft Neo-Brutalism Folder-Tab
    React.createElement(
      "div",
      { className: "nb-bento-grid" },
      React.createElement(
        "div",
        { className: "nb-folder-card nb-metric-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-sage" }),
        React.createElement(
          "div",
          { className: "nb-card-row" },
          React.createElement("div", { className: "nb-icon-box nb-tab-sage" }, "+"),
          React.createElement(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            React.createElement("div", { className: "nb-card-label" }, "Pemasukan Periode Ini"),
            React.createElement("div", { className: "nb-card-val", style: { color: window.darkMode ? "#6EE7B7" : "#1E4631" } }, "+" + fmt(tInc))
          )
        )
      ),
      React.createElement(
        "div",
        { className: "nb-folder-card nb-metric-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-rose" }),
        React.createElement(
          "div",
          { className: "nb-card-row" },
          React.createElement("div", { className: "nb-icon-box nb-tab-rose" }, "-"),
          React.createElement(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            React.createElement(
              "div",
              { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 } },
              React.createElement("span", { className: "nb-card-label" }, "Pengeluaran Periode Ini"),
              React.createElement("span", { className: "notion-tag notion-tag-red", style: { fontSize: 11, padding: "1px 6px" } }, pctSpent + "%")
            ),
            React.createElement("div", { className: "nb-card-val", style: { color: window.darkMode ? "#FCA5A5" : "#6B2626" } }, "-" + fmt(tExp))
          )
        )
      ),
      React.createElement(
        "div",
        { className: "nb-folder-card nb-metric-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-butter" }),
        React.createElement(
          "div",
          { className: "nb-card-row" },
          React.createElement("div", { className: "nb-icon-box nb-tab-butter" }, "Rp"),
          React.createElement(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            React.createElement("div", { className: "nb-card-label" }, "Sisa Saldo Periode"),
            React.createElement(
              "div",
              { className: "nb-card-val", style: { color: net >= 0 ? (window.darkMode ? "#FDE68A" : "#18181B") : (window.darkMode ? "#FCA5A5" : "#6B2626") } },
              (net < 0 ? "-" : "") + fmt(Math.abs(net))
            ),
            tPenarikan > 0 && React.createElement(
              "div",
              { style: { fontSize: 11, color: "#1E4631", fontWeight: 600, marginTop: 2 } },
              "Termasuk penarikan +" + fmt(tPenarikan)
            )
          )
        )
      ),
      React.createElement(
        "div",
        { className: "nb-folder-card nb-metric-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-mist" }),
        React.createElement(
          "div",
          { className: "nb-card-row" },
          React.createElement("div", { className: "nb-icon-box nb-tab-mist" }, "T"),
          React.createElement(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            React.createElement("div", { className: "nb-card-label" }, "Setoran Tabungan Periode"),
            React.createElement("div", { className: "nb-card-val", style: { color: window.darkMode ? "#93C5FD" : "#243B53" } }, fmt(tSav))
          )
        )
      )
    ),

    // 3. Dua Grafik Periode Berjalan (Soft Neo-Brutalism)
    React.createElement(
      "div",
      { className: "nb-charts-grid" },
      // Grafik Kiri: Keseimbangan Periode Ini
      React.createElement(
        "div",
        { className: "nb-folder-card nb-section-card", style: { marginTop: 18 } },
        React.createElement("div", { className: "nb-folder-tab nb-tab-butter" }),
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 14 } },
          React.createElement("div", { className: "notion-h2", style: { borderBottom: "none", paddingBottom: 0, margin: 0 } }, "Keseimbangan Periode Ini"),
          React.createElement("span", { className: "notion-tag notion-tag-yellow" }, curP.startDateStr + " - " + curP.endDateStr)
        ),
        React.createElement(
          "div",
          { className: "nb-chart-stage" },
          balanceBars.map(function (b) {
            var h = maxBalanceVal > 0 ? Math.max(b.val > 0 ? 14 : 4, Math.round((b.val / maxBalanceVal) * 126)) : 4;
            var displayVal = b.rawVal !== undefined ? ((b.rawVal < 0 ? "-" : "") + fmtShortRp(b.rawVal)) : fmtShortRp(b.val);
            return React.createElement(
              "div",
              { key: b.key, className: "nb-bar-col", title: b.label + ": " + fmt(b.rawVal !== undefined ? b.rawVal : b.val) },
              React.createElement("div", { className: "nb-bar-val", style: { color: window.darkMode ? "#E4E4E7" : b.textCol } }, displayVal),
              React.createElement("div", {
                className: "nb-bar-rect anim-bar-rise",
                style: { height: h, width: "100%", maxWidth: 46, background: b.fill }
              }),
              React.createElement("div", { className: "nb-bar-lbl" }, b.label)
            );
          })
        ),
        // Rasio Pemakaian Pemasukan
        React.createElement(
          "div",
          { style: { marginTop: 14, paddingTop: 12, borderTop: "1.5px dashed #D6D1C7" } },
          React.createElement(
            "div",
            { style: { display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 700, marginBottom: 6 } },
            React.createElement("span", null, "Pemakaian dari Pemasukan"),
            React.createElement("span", null, pctSpent + "% terpakai")
          ),
          React.createElement(
            "div",
            { style: { width: "100%", height: 12, background: "#ECE8DF", border: "1.5px solid #27272A", borderRadius: 7, overflow: "hidden" } },
            React.createElement("div", {
              className: "anim-progress-fill",
              style: {
                height: "100%",
                width: Math.min(100, pctSpent) + "%",
                background: pctSpent > 85 ? "#F4D4D4" : pctSpent > 65 ? "#F5E1A4" : "#CBE5D4",
                borderRadius: 5
              }
            })
          )
        )
      ),

      // Grafik Kanan: Pengeluaran Harian Periode Gajian Ini
      React.createElement(
        "div",
        { className: "nb-folder-card nb-section-card", style: { marginTop: 18 } },
        React.createElement("div", { className: "nb-folder-tab nb-tab-rose" }),
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 14 } },
          React.createElement("div", { className: "notion-h2", style: { borderBottom: "none", paddingBottom: 0, margin: 0 } }, "Pengeluaran Harian Periode"),
          React.createElement(
            "div",
            { style: { display: "flex", gap: 6, flexWrap: "wrap" } },
            React.createElement("span", { className: "notion-tag notion-tag-gray" }, "Rata-rata " + fmt(avgDailyExp) + "/hr"),
            React.createElement("span", { className: "notion-tag notion-tag-blue" }, remainingDays + " hr lagi gajian")
          )
        ),
        React.createElement(
          "div",
          { className: "nb-daily-stage" },
          dailySeries.map(function (d, idx) {
            var h = maxDailyExp > 0 ? (d.amount > 0 ? Math.max(8, Math.round((d.amount / maxDailyExp) * 124)) : 3) : 3;
            var showLabel = d.isToday || idx === 0 || idx === dailySeries.length - 1 || d.day === 1 || (idx % 5 === 0);
            return React.createElement(
              "div",
              {
                key: d.key,
                className: "nb-daily-col",
                title: d.day + " " + d.monthShort + ": " + fmt(d.amount)
              },
              React.createElement("div", {
                className: "nb-daily-bar" + (d.amount > 0 ? " has-val" : "") + (d.isToday ? " is-today" : ""),
                style: {
                  height: h,
                  opacity: d.isFuture && d.amount === 0 ? 0.35 : 1
                }
              }),
              React.createElement(
                "div",
                { className: "nb-daily-lbl" + (d.isToday ? " is-today" : "") },
                showLabel ? d.day : ""
              )
            );
          })
        ),
        React.createElement(
          "div",
          { style: { display: "flex", justifyContent: "space-between", fontSize: 11, color: "#71717A", fontWeight: 600, marginTop: 8 } },
          React.createElement("span", null, "Mulai: " + curP.startDateStr),
          React.createElement("span", null, "Hari ke-" + elapsedDays + " dari " + totalCycleDays + " hari"),
          React.createElement("span", null, "Akhir: " + curP.endDateStr)
        )
      )
    ),

    // 3b. Visual Baru: Heatmap Pengeluaran Harian & Burn-Down Sisa Saldo
    React.createElement(
      "div",
      { className: "nb-charts-grid", style: { marginTop: 24 } },
      // Heatmap ala GitHub Contribution
      React.createElement(
        "div",
        { className: "nb-folder-card nb-section-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-rose" }),
        React.createElement(
          "div",
          { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" } },
          React.createElement("div", { className: "notion-h2", style: { borderBottom: "none", paddingBottom: 0, margin: 0 } }, "Heatmap Pengeluaran"),
          React.createElement("span", { className: "notion-tag notion-tag-gray" }, "Ala GitHub")
        ),
        React.createElement(
          "div",
          { className: "nb-heatmap-grid" },
          dailySeries.map(function (d) {
            var ratio = maxDailyExp > 0 ? (d.amount / maxDailyExp) : 0;
            var lvl = 0;
            if (d.amount > 0) {
              if (ratio > 0.8) lvl = 4;
              else if (ratio > 0.55) lvl = 3;
              else if (ratio > 0.25) lvl = 2;
              else lvl = 1;
            }
            var tip = d.day + " " + d.monthShort + ": " + (d.amount > 0 ? ("-" + fmt(d.amount)) : "Rp 0") + (d.isToday ? " (Hari Ini)" : "");
            return React.createElement(
              "div",
              {
                key: "hm-" + d.key,
                className: "nb-heatmap-cell is-lvl-" + lvl + (d.isToday ? " is-today" : "") + (d.isFuture ? " is-future" : ""),
                title: tip
              },
              React.createElement("span", { className: "nb-heatmap-day" }, d.day)
            );
          })
        ),
        React.createElement(
          "div",
          { className: "nb-heatmap-legend" },
          React.createElement("span", null, "Rp 0"),
          React.createElement("span", { className: "nb-hm-swatch is-lvl-0" }),
          React.createElement("span", { className: "nb-hm-swatch is-lvl-1" }),
          React.createElement("span", { className: "nb-hm-swatch is-lvl-2" }),
          React.createElement("span", { className: "nb-hm-swatch is-lvl-3" }),
          React.createElement("span", { className: "nb-hm-swatch is-lvl-4" }),
          React.createElement("span", null, "Tertinggi")
        )
      ),

      // Grafik Area Kumulatif (Burn-Down Sisa Saldo)
      React.createElement(
        "div",
        { className: "nb-folder-card nb-section-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-butter" }),
        React.createElement(
          "div",
          { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" } },
          React.createElement("div", { className: "notion-h2", style: { borderBottom: "none", paddingBottom: 0, margin: 0 } }, "Burn-Down Sisa Saldo"),
          React.createElement(
            "span",
            { className: "notion-tag " + (burnNegative ? "notion-tag-red" : "notion-tag-green") },
            burnLastPt ? ((burnLastPt.actual < 0 ? "-" : "") + fmt(Math.abs(burnLastPt.actual))) : "Rp 0"
          )
        ),
        React.createElement(
          "div",
          { className: "nb-burndown-wrap" },
          React.createElement(
            "svg",
            { viewBox: "0 0 " + burnW + " " + burnH, className: "nb-burndown-svg", role: "img", "aria-label": "Grafik burn-down sisa saldo siklus berjalan" },
            React.createElement("line", {
              x1: burnPadL,
              y1: zeroY,
              x2: burnW - burnPadR,
              y2: zeroY,
              stroke: window.darkMode ? "#52525B" : "#A1A1AA",
              strokeWidth: 1.2
            }),
            burnIdealLine && React.createElement("path", {
              d: burnIdealLine,
              fill: "none",
              stroke: window.darkMode ? "#71717A" : "#A1A1AA",
              strokeWidth: 1.5,
              strokeDasharray: "5 4"
            }),
            burnActualArea && React.createElement("path", {
              d: burnActualArea,
              fill: burnNegative ? "rgba(232,180,180,0.45)" : "rgba(245,225,164,0.55)",
              className: "anim-burn-fade"
            }),
            burnActualLine && React.createElement("path", {
              d: burnActualLine,
              fill: "none",
              stroke: burnNegative ? "#9B2C2C" : "#27272A",
              strokeWidth: 2.5,
              strokeLinecap: "round",
              strokeLinejoin: "round",
              className: "anim-spark-line"
            }),
            burnLastPt && React.createElement("circle", {
              cx: burnLastPt.x,
              cy: burnLastPt.y,
              r: 4.5,
              fill: burnNegative ? "#E03E3E" : "#F5E1A4",
              stroke: "#27272A",
              strokeWidth: 2
            }),
            React.createElement("text", { x: burnPadL, y: burnH - 8, fontSize: 10, fontWeight: 700, fill: "#71717A" }, curP.startDateStr.slice(0, 5)),
            React.createElement("text", { x: burnW - burnPadR, y: burnH - 8, fontSize: 10, fontWeight: 700, fill: "#71717A", textAnchor: "end" }, curP.endDateStr.slice(0, 5))
          ),
          React.createElement(
            "div",
            { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 11, color: "#71717A", fontWeight: 600, marginTop: 6, flexWrap: "wrap" } },
            React.createElement("span", null, "Garis solid: Saldo aktual"),
            React.createElement("span", null, "Garis putus: Laju ideal menuju Rp 0")
          )
        )
      )
    ),

    // 4. Rincian per Kategori Periode Ini
    React.createElement(
      "div",
      { className: "nb-folder-card nb-section-card", style: { marginTop: 24, marginBottom: 24 } },
      React.createElement("div", { className: "nb-folder-tab nb-tab-stone" }),
      React.createElement(
        "div",
        { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 8 } },
        React.createElement("div", { className: "notion-h2", style: { borderBottom: "none", paddingBottom: 0, margin: 0 } }, "Rincian per Kategori"),
        React.createElement("span", { className: "notion-tag notion-tag-gray" }, catList.length + " kategori aktif")
      ),
      catList.length > 0
        ? React.createElement(
            "div",
            { className: "notion-table-container" },
            React.createElement(
              "table",
              { className: "notion-table" },
              React.createElement(
                "thead",
                null,
                React.createElement(
                  "tr",
                  null,
                  React.createElement("th", null, "Kategori"),
                  React.createElement("th", { style: { textAlign: "right" } }, "Jumlah"),
                  React.createElement("th", { style: { textAlign: "right" } }, "Persentase"),
                  React.createElement("th", { style: { width: 170 } }, "Proporsi")
                )
              ),
              React.createElement(
                "tbody",
                null,
                catList.map(function (c) {
                  var cfg = getCat(c.name);
                  return React.createElement(
                    "tr",
                    { key: c.name },
                    React.createElement("td", null,
                      React.createElement("span", { style: { display: "flex", alignItems: "center", gap: 6, fontWeight: 600 } },
                        React.createElement("span", null, cfg.emoji),
                        c.name === "Fashion" ? "Pakaian" : c.name
                      )
                    ),
                    React.createElement("td", { style: { textAlign: "right", fontWeight: 700, color: window.darkMode ? "#FCA5A5" : "#6B2626" } }, fmt(c.total)),
                    React.createElement("td", { style: { textAlign: "right", fontWeight: 600 } }, c.pct + "%"),
                    React.createElement("td", null,
                      React.createElement(
                        "div",
                        { style: { display: "flex", alignItems: "center", gap: 8 } },
                        React.createElement(
                          "div",
                          { style: { flex: 1, height: 9, background: "#ECE8DF", border: "1.5px solid #27272A", borderRadius: 6, overflow: "hidden" } },
                          React.createElement("div", { className: "anim-progress-fill", style: { height: "100%", width: c.pct + "%", background: "#E8B4B4", borderRadius: 4 } })
                        ),
                        React.createElement("span", { style: { fontSize: 11, fontWeight: 700, minWidth: 32, textAlign: "right" } }, c.pct + "%")
                      )
                    )
                  );
                })
              )
            )
          )
        : React.createElement(
            "div",
            { style: { textAlign: "center", padding: 28, color: "#71717A", fontSize: 13 } },
            "Belum ada data pengeluaran pada periode siklus saat ini."
          )
    )
  );
}
function AnalisisTahunanView(p) {
  var paydayDate = p.paydayDate || 28;
  var curP = getFinancialPeriod(new Date(), paydayDate);
  var _sy = useState(curP.cycleYear);
  var selYear = _sy[0], setSelYear = _sy[1];

  var thisCalYear = new Date().getFullYear();
  var availYears = [];
  for (var yOffset = 0; yOffset <= 10; yOffset++) {
    availYears.push(thisCalYear + yOffset);
  }
  for (var yPast = 1; yPast <= 3; yPast++) {
    availYears.push(thisCalYear - yPast);
  }
  availYears.sort(function (a, b) { return a - b; });

  var yInc = (p.income || []).filter(function (i) {
    return getFinancialPeriod(i.tanggal || i.date, paydayDate).cycleYear === selYear;
  });
  var yExp = (p.expenses || []).filter(function (e) {
    return getFinancialPeriod(e.tanggal || e.date, paydayDate).cycleYear === selYear;
  });

  var tInc = yInc.reduce(function (s, i) { return s + (i.nominal || 0); }, 0);
  var tExp = yExp.reduce(function (s, e) { return s + (e.nominal || 0); }, 0);
  var net = tInc - tExp;

  var MONTH_NAMES = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  var cycleBreakdown = [];
  var maxVal = 0;
  var activeMonthsCount = 0;
  for (var m = 1; m <= 12; m++) {
    var cKey = selYear + "-" + String(m).padStart(2, "0");
    var mInc = yInc.filter(function (i) { return getFinancialPeriod(i.tanggal || i.date, paydayDate).cycleKey === cKey; });
    var mExp = yExp.filter(function (e) { return getFinancialPeriod(e.tanggal || e.date, paydayDate).cycleKey === cKey; });
    var totI = mInc.reduce(function (s, i) { return s + (i.nominal || 0); }, 0);
    var totE = mExp.reduce(function (s, e) { return s + (e.nominal || 0); }, 0);
    var diff = totI - totE;
    if (totI > 0 || totE > 0) activeMonthsCount += 1;
    if (totI > maxVal) maxVal = totI;
    if (totE > maxVal) maxVal = totE;
    cycleBreakdown.push({
      month: m,
      monthName: MONTH_NAMES[m - 1],
      key: cKey,
      inc: totI,
      exp: totE,
      net: diff,
      txCount: mInc.length + mExp.length
    });
  }

  var avgMonthlyExp = activeMonthsCount > 0 ? Math.round(tExp / activeMonthsCount) : 0;

  return React.createElement(
    "div",
    { className: "notion-page-canvas" },
    React.createElement(
      "div",
      { className: "nb-dash-header" },
      React.createElement(
        "div",
        null,
        React.createElement("h1", { className: "notion-h1" }, "Analisis Tahunan."),
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 8, marginTop: 8, flexWrap: "wrap" } },
          React.createElement("span", { className: "nb-cycle-badge" }, "Rekap 12 Siklus Gajian Tgl " + paydayDate),
          React.createElement("span", { className: "notion-tag notion-tag-gray" }, activeMonthsCount + " siklus terisi")
        )
      ),
      React.createElement(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 8 } },
        React.createElement("span", { style: { fontSize: 12, fontWeight: 700, color: "#52525B" } }, "Tahun:"),
        React.createElement(
          "select",
          {
            value: selYear,
            onChange: function (e) { setSelYear(parseInt(e.target.value, 10)); },
            style: { fontSize: 13, fontWeight: 700, padding: "6px 12px" }
          },
          availYears.map(function (y) {
            return React.createElement("option", { key: y, value: y }, "Tahun " + y);
          })
        )
      )
    ),

    // 4 Folder-Tab Cards
    React.createElement(
      "div",
      { className: "nb-bento-grid" },
      React.createElement(
        "div",
        { className: "nb-folder-card nb-metric-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-sage" }),
        React.createElement(
          "div",
          { className: "nb-card-row" },
          React.createElement("div", { className: "nb-icon-box nb-tab-sage" }, "+"),
          React.createElement(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            React.createElement("div", { className: "nb-card-label" }, "Total Pemasukan " + selYear),
            React.createElement("div", { className: "nb-card-val", style: { color: window.darkMode ? "#6EE7B7" : "#1E4631" } }, "+" + fmt(tInc))
          )
        )
      ),
      React.createElement(
        "div",
        { className: "nb-folder-card nb-metric-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-rose" }),
        React.createElement(
          "div",
          { className: "nb-card-row" },
          React.createElement("div", { className: "nb-icon-box nb-tab-rose" }, "-"),
          React.createElement(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            React.createElement("div", { className: "nb-card-label" }, "Total Pengeluaran " + selYear),
            React.createElement("div", { className: "nb-card-val", style: { color: window.darkMode ? "#FCA5A5" : "#6B2626" } }, "-" + fmt(tExp))
          )
        )
      ),
      React.createElement(
        "div",
        { className: "nb-folder-card nb-metric-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-butter" }),
        React.createElement(
          "div",
          { className: "nb-card-row" },
          React.createElement("div", { className: "nb-icon-box nb-tab-butter" }, "Rp"),
          React.createElement(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            React.createElement("div", { className: "nb-card-label" }, "Selisih Bersih"),
            React.createElement(
              "div",
              { className: "nb-card-val", style: { color: net >= 0 ? (window.darkMode ? "#6EE7B7" : "#1E4631") : (window.darkMode ? "#FCA5A5" : "#6B2626") } },
              (net >= 0 ? "+" : "-") + fmt(Math.abs(net))
            )
          )
        )
      ),
      React.createElement(
        "div",
        { className: "nb-folder-card nb-metric-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-mist" }),
        React.createElement(
          "div",
          { className: "nb-card-row" },
          React.createElement("div", { className: "nb-icon-box nb-tab-mist" }, "~"),
          React.createElement(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            React.createElement("div", { className: "nb-card-label" }, "Rata-rata Keluar / Siklus"),
            React.createElement("div", { className: "nb-card-val", style: { color: window.darkMode ? "#93C5FD" : "#243B53" } }, fmt(avgMonthlyExp))
          )
        )
      )
    ),

    // Grafik 12 Siklus Bulanan (Soft Neo-Brutalism)
    React.createElement(
      "div",
      { className: "nb-folder-card nb-section-card", style: { marginTop: 24, marginBottom: 24 } },
      React.createElement("div", { className: "nb-folder-tab nb-tab-mist" }),
      React.createElement(
        "div",
        { style: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 14 } },
        React.createElement("div", { className: "notion-h2", style: { borderBottom: "none", paddingBottom: 0, margin: 0 } }, "Grafik 12 Siklus Bulanan"),
        React.createElement(
          "div",
          { style: { display: "flex", gap: 12, fontSize: 12, fontWeight: 600 } },
          React.createElement("span", { style: { display: "inline-flex", alignItems: "center", gap: 6 } },
            React.createElement("span", { style: { width: 12, height: 12, borderRadius: 3, background: "#CBE5D4", border: "1.5px solid #27272A", display: "inline-block" } }),
            "Pemasukan"
          ),
          React.createElement("span", { style: { display: "inline-flex", alignItems: "center", gap: 6 } },
            React.createElement("span", { style: { width: 12, height: 12, borderRadius: 3, background: "#F4D4D4", border: "1.5px solid #27272A", display: "inline-block" } }),
            "Pengeluaran"
          )
        )
      ),
      maxVal > 0
        ? React.createElement(
            "div",
            { className: "nb-annual-stage" },
            cycleBreakdown.map(function (c) {
              var hInc = c.inc > 0 ? Math.max(8, Math.round((c.inc / maxVal) * 140)) : 3;
              var hExp = c.exp > 0 ? Math.max(8, Math.round((c.exp / maxVal) * 140)) : 3;
              var shortName = c.monthName.substring(0, 3);
              var isCur = c.key === curP.cycleKey;
              return React.createElement(
                "div",
                {
                  key: c.month,
                  className: "nb-annual-col",
                  title: c.monthName + " " + selYear + " | Masuk: " + fmt(c.inc) + " | Keluar: " + fmt(c.exp)
                },
                React.createElement(
                  "div",
                  { className: "nb-annual-bars" },
                  React.createElement("div", {
                    className: "nb-bar-rect anim-bar-rise",
                    style: { width: 15, height: hInc, background: "#CBE5D4", opacity: c.inc > 0 ? 1 : 0.35 }
                  }),
                  React.createElement("div", {
                    className: "nb-bar-rect anim-bar-rise",
                    style: { width: 15, height: hExp, background: "#F4D4D4", opacity: c.exp > 0 ? 1 : 0.35 }
                  })
                ),
                React.createElement(
                  "div",
                  { className: "nb-annual-lbl" + (isCur ? " is-cur" : "") },
                  shortName
                )
              );
            })
          )
        : React.createElement(
            "div",
            { style: { textAlign: "center", padding: 28, color: "#71717A", fontSize: 13 } },
            "Belum ada transaksi di Tahun " + selYear + " untuk ditampilkan pada grafik."
          )
    ),

    // Rincian 12 Bulan Table
    React.createElement(
      "div",
      { className: "nb-folder-card nb-section-card", style: { marginTop: 24, marginBottom: 24 } },
      React.createElement("div", { className: "nb-folder-tab nb-tab-stone" }),
      React.createElement("div", { className: "notion-h2", style: { borderBottom: "none", paddingBottom: 0, marginBottom: 12 } }, "Rincian 12 Bulan"),
      React.createElement(
        "div",
        { className: "notion-table-container" },
        React.createElement(
          "table",
          { className: "notion-table" },
          React.createElement(
            "thead",
            null,
            React.createElement(
              "tr",
              null,
              React.createElement("th", null, "Bulan"),
              React.createElement("th", { style: { textAlign: "right" } }, "Pemasukan"),
              React.createElement("th", { style: { textAlign: "right" } }, "Pengeluaran"),
              React.createElement("th", { style: { textAlign: "right" } }, "Selisih")
            )
          ),
          React.createElement(
            "tbody",
            null,
            cycleBreakdown.map(function (c) {
              var isCur = c.key === curP.cycleKey;
              return React.createElement(
                "tr",
                { key: c.month, style: isCur ? { background: window.darkMode ? "rgba(253,230,138,0.08)" : "#FAF5E4" } : undefined },
                React.createElement("td", { style: { fontWeight: isCur ? 700 : 500 } },
                  c.monthName,
                  isCur && React.createElement("span", { className: "notion-tag notion-tag-yellow", style: { marginLeft: 8, fontSize: 10, padding: "1px 6px" } }, "Saat ini")
                ),
                React.createElement("td", { style: { textAlign: "right", fontWeight: 600, color: c.inc > 0 ? (window.darkMode ? "#6EE7B7" : "#1E4631") : "#71717A" } }, c.inc > 0 ? fmt(c.inc) : "-"),
                React.createElement("td", { style: { textAlign: "right", fontWeight: 600, color: c.exp > 0 ? (window.darkMode ? "#FCA5A5" : "#6B2626") : "#71717A" } }, c.exp > 0 ? fmt(c.exp) : "-"),
                React.createElement(
                  "td",
                  { style: { textAlign: "right", fontWeight: 700, color: c.net > 0 ? (window.darkMode ? "#6EE7B7" : "#1E4631") : c.net < 0 ? (window.darkMode ? "#FCA5A5" : "#6B2626") : "#71717A" } },
                  (c.net > 0 ? "+" : "") + (c.inc === 0 && c.exp === 0 ? "-" : fmt(c.net))
                )
              );
            }),
            React.createElement(
              "tr",
              { style: { borderTop: "2px solid #27272A", fontWeight: 800, background: window.darkMode ? "#27272A" : "#F4F0E6" } },
              React.createElement("td", null, "Total"),
              React.createElement("td", { style: { textAlign: "right", color: window.darkMode ? "#6EE7B7" : "#1E4631" } }, fmt(tInc)),
              React.createElement("td", { style: { textAlign: "right", color: window.darkMode ? "#FCA5A5" : "#6B2626" } }, fmt(tExp)),
              React.createElement(
                "td",
                { style: { textAlign: "right", color: net >= 0 ? (window.darkMode ? "#6EE7B7" : "#1E4631") : (window.darkMode ? "#FCA5A5" : "#6B2626") } },
                (net >= 0 ? "+" : "") + fmt(net)
              )
            )
          )
        )
      )
    )
  );
}
function KalenderPengeluaranView(p) {
  var now = new Date();
  var initialTodayKey = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  var _sy = useState(now.getFullYear()), selYear = _sy[0], setSelYear = _sy[1];
  var _sm = useState(now.getMonth() + 1), selMonth = _sm[0], setSelMonth = _sm[1];
  var _sd = useState(initialTodayKey), selDateStr = _sd[0], setSelDateStr = _sd[1];

  var monthsList = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  var daysHeader = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

  function toKey(y, m, d) {
    return y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0");
  }

  function parseDateToParts(rawDate) {
    if (!rawDate) return null;
    var d, m, y;
    if (typeof rawDate === "string") {
      if (rawDate.indexOf("/") !== -1) {
        var parts = rawDate.split("/");
        if (parts.length === 3) {
          d = parseInt(parts[0], 10);
          m = parseInt(parts[1], 10);
          y = parseInt(parts[2], 10);
        }
      } else if (rawDate.indexOf("-") !== -1) {
        var parts = rawDate.split("-");
        if (parts.length === 3) {
          if (parts[0].length === 4) {
            y = parseInt(parts[0], 10);
            m = parseInt(parts[1], 10);
            d = parseInt(parts[2], 10);
          } else {
            d = parseInt(parts[0], 10);
            m = parseInt(parts[1], 10);
            y = parseInt(parts[2], 10);
          }
        }
      }
    } else if (rawDate instanceof Date) {
      d = rawDate.getDate();
      m = rawDate.getMonth() + 1;
      y = rawDate.getFullYear();
    }
    return (d && m && y) ? { d: d, m: m, y: y } : null;
  }

  var dailyExpenses = {};
  var dailyIncomes = {};
  var dailyBills = {};
  var monthTotalExpense = 0;
  var monthTotalIncome = 0;

  (p.expenses || []).forEach(function (e) {
    var pDate = parseDateToParts(e.tanggal || e.date);
    if (pDate && pDate.y === selYear && pDate.m === selMonth) {
      var k = toKey(pDate.y, pDate.m, pDate.d);
      if (!dailyExpenses[k]) dailyExpenses[k] = [];
      dailyExpenses[k].push(e);
      monthTotalExpense += (e.nominal || 0);
    }
  });

  (p.income || []).forEach(function (i) {
    var pDate = parseDateToParts(i.tanggal || i.date);
    if (pDate && pDate.y === selYear && pDate.m === selMonth) {
      var k = toKey(pDate.y, pDate.m, pDate.d);
      if (!dailyIncomes[k]) dailyIncomes[k] = [];
      dailyIncomes[k].push(i);
      monthTotalIncome += (i.nominal || 0);
    }
  });

  var bills = getBills();
  bills.forEach(function (b) {
    if (b.status === "paid") return;
    var pDate = parseDateToParts(b.tanggal);
    if (pDate && pDate.y === selYear && pDate.m === selMonth) {
      var k = toKey(pDate.y, pDate.m, pDate.d);
      if (!dailyBills[k]) dailyBills[k] = [];
      dailyBills[k].push(b);
    }
  });

  var insts = getInstallments();
  insts.forEach(function (x) {
    if (x.status === "lunas" || (x.cicilan_berjalan || 0) >= (x.tenor_bulan || 0)) return;
    var dueStr = getInstallmentDueDate(x);
    var pDate = parseDateToParts(dueStr);
    if (pDate && pDate.y === selYear && pDate.m === selMonth) {
      var k = toKey(pDate.y, pDate.m, pDate.d);
      var nextBln = (x.cicilan_berjalan || 0) + 1;
      var nom = x.nominal_per_bulan || 0;
      if (x.jadwal_per_bulan && Array.isArray(x.jadwal_per_bulan)) {
        var found = x.jadwal_per_bulan.find(function (j) { return j.bulan === nextBln; });
        if (found && found.nominal) nom = found.nominal;
      }
      if (!dailyBills[k]) dailyBills[k] = [];
      dailyBills[k].push({ id: "inst_cal_" + x.id, nama: x.nama + " (" + x.penyedia + ")", nominal: nom, is_installment: true });
    }
  });

  var totalDaysInMonth = new Date(selYear, selMonth, 0).getDate();
  var firstDayIndex = new Date(selYear, selMonth - 1, 1).getDay();
  var totalCells = Math.ceil((firstDayIndex + totalDaysInMonth) / 7) * 7;

  function prevMonth() {
    var ny = selMonth === 1 ? selYear - 1 : selYear;
    var nm = selMonth === 1 ? 12 : selMonth - 1;
    setSelYear(ny);
    setSelMonth(nm);
    setSelDateStr(toKey(ny, nm, 1));
  }
  function nextMonth() {
    var ny = selMonth === 12 ? selYear + 1 : selYear;
    var nm = selMonth === 12 ? 1 : selMonth + 1;
    setSelYear(ny);
    setSelMonth(nm);
    setSelDateStr(toKey(ny, nm, 1));
  }
  function goToday() {
    var t = new Date();
    setSelYear(t.getFullYear());
    setSelMonth(t.getMonth() + 1);
    setSelDateStr(toKey(t.getFullYear(), t.getMonth() + 1, t.getDate()));
  }

  var todayKey = toKey(now.getFullYear(), now.getMonth() + 1, now.getDate());
  var monthNet = monthTotalIncome - monthTotalExpense;

  var selectedDateExpenses = selDateStr ? (dailyExpenses[selDateStr] || []) : [];
  var selectedDateIncomes = selDateStr ? (dailyIncomes[selDateStr] || []) : [];
  var selectedDateBills = selDateStr ? (dailyBills[selDateStr] || []) : [];

  var selDayExpTotal = selectedDateExpenses.reduce(function (s, e) { return s + (e.nominal || 0); }, 0);
  var selDayIncTotal = selectedDateIncomes.reduce(function (s, i) { return s + (i.nominal || 0); }, 0);

  function formatReadableKey(k) {
    if (!k) return "Pilih Tanggal";
    var ps = k.split("-");
    if (ps.length !== 3) return k;
    var yy = parseInt(ps[0], 10), mm = parseInt(ps[1], 10), dd = parseInt(ps[2], 10);
    var dt = new Date(yy, mm - 1, dd);
    var dayName = daysHeader[dt.getDay()] || "";
    var mShort = (monthsList[mm - 1] || "").slice(0, 3);
    return dayName + ", " + dd + " " + mShort + " " + yy;
  }

  return React.createElement(
    "div",
    { className: "notion-page-canvas" },
    // 1. Header & Monthly Totals
    React.createElement(
      "div",
      { className: "nb-dash-header" },
      React.createElement(
        "div",
        null,
        React.createElement("h1", { className: "notion-h1" }, "Kalender."),
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 8 } },
          React.createElement("span", { className: "nb-cycle-badge" }, monthsList[selMonth - 1] + " " + selYear),
          React.createElement("span", { className: "notion-tag notion-tag-green" }, "Masuk: +" + fmt(monthTotalIncome)),
          React.createElement("span", { className: "notion-tag notion-tag-red" }, "Keluar: -" + fmt(monthTotalExpense)),
          React.createElement("span", { className: "notion-tag " + (monthNet >= 0 ? "notion-tag-blue" : "notion-tag-yellow") }, "Selisih: " + (monthNet >= 0 ? "+" : "-") + fmt(Math.abs(monthNet)))
        )
      ),
      // Navigation Controls
      React.createElement(
        "div",
        { className: "nb-cal-nav" },
        React.createElement("button", { className: "nb-btn nb-btn-rose", style: { padding: "6px 12px" }, onClick: prevMonth, title: "Bulan sebelumnya" }, "\u2190"),
        React.createElement("button", { className: "nb-btn nb-btn-butter", style: { padding: "6px 14px" }, onClick: goToday }, "Hari Ini"),
        React.createElement("button", { className: "nb-btn nb-btn-rose", style: { padding: "6px 12px" }, onClick: nextMonth, title: "Bulan berikutnya" }, "\u2192")
      )
    ),

    // 2. Side-by-Side Calendar Grid & Activity Detail Panel
    React.createElement(
      "div",
      { className: "nb-cal-layout" },
      // Left: Calendar Card
      React.createElement(
        "div",
        { className: "nb-folder-card nb-cal-card" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-mist" }),
        // Top Bar inside Calendar Card
        React.createElement(
          "div",
          { className: "nb-cal-topbar" },
          React.createElement("div", { style: { fontSize: 16, fontWeight: 800 } }, monthsList[selMonth - 1] + " " + selYear),
          React.createElement(
            "div",
            { className: "nb-cal-legend" },
            React.createElement("span", { className: "nb-cal-leg-item" }, React.createElement("span", { className: "nb-cal-dot nb-tab-sage" }), "Masuk"),
            React.createElement("span", { className: "nb-cal-leg-item" }, React.createElement("span", { className: "nb-cal-dot nb-tab-rose" }), "Keluar"),
            React.createElement("span", { className: "nb-cal-leg-item" }, React.createElement("span", { className: "nb-cal-dot nb-tab-butter" }), "Tagihan")
          )
        ),

        // 7-Column Weekday Headers
        React.createElement(
          "div",
          { className: "nb-cal-weekdays" },
          daysHeader.map(function (d, idx) {
            return React.createElement("div", { key: d, className: "nb-cal-weekday" + (idx === 0 ? " is-sun" : "") }, d);
          })
        ),

        // 7-Column Day Grid
        React.createElement(
          "div",
          { key: "cal-grid-" + selYear + "-" + selMonth, className: "nb-cal-grid anim-cal-month" },
          Array.from({ length: totalCells }).map(function (_, cellIndex) {
            var dayNum = cellIndex - firstDayIndex + 1;
            var colIdx = cellIndex % 7;
            var isWeekend = colIdx === 0 || colIdx === 6;

            if (dayNum < 1 || dayNum > totalDaysInMonth) {
              return React.createElement("div", { key: "empty-" + cellIndex, className: "nb-cal-cell is-empty" });
            }

            var dateKey = toKey(selYear, selMonth, dayNum);
            var isToday = dateKey === todayKey;
            var isSelected = dateKey === selDateStr;
            var dayExp = dailyExpenses[dateKey] || [];
            var dayInc = dailyIncomes[dateKey] || [];
            var dayBill = dailyBills[dateKey] || [];

            var dayTotalExp = dayExp.reduce(function (s, e) { return s + (e.nominal || 0); }, 0);
            var dayTotalInc = dayInc.reduce(function (s, i) { return s + (i.nominal || 0); }, 0);
            var txCount = dayExp.length + dayInc.length;

            return React.createElement(
              "div",
              {
                key: dateKey,
                onClick: function () { setSelDateStr(dateKey); },
                className: "nb-cal-cell" + (isWeekend ? " is-weekend" : "") + (isSelected ? " is-selected" : "") + (isToday ? " is-today" : "")
              },
              React.createElement(
                "div",
                { className: "nb-cal-cell-head" },
                React.createElement("span", { className: "nb-cal-num" + (isToday ? " is-today" : "") + (colIdx === 0 && !isToday ? " is-sun" : "") }, dayNum),
                txCount > 0 && React.createElement("span", { className: "nb-cal-txcount" }, txCount + "x")
              ),
              React.createElement(
                "div",
                { className: "nb-cal-cell-body" },
                dayTotalInc > 0 && React.createElement(
                  "div",
                  { className: "nb-cal-pill nb-cal-pill-inc", title: "Pemasukan: +" + fmt(dayTotalInc) },
                  "+" + fmtShortRp(dayTotalInc)
                ),
                dayTotalExp > 0 && React.createElement(
                  "div",
                  { className: "nb-cal-pill nb-cal-pill-exp", title: "Pengeluaran: -" + fmt(dayTotalExp) },
                  "-" + fmtShortRp(dayTotalExp)
                ),
                dayBill.length > 0 && React.createElement(
                  "div",
                  { className: "nb-cal-pill nb-cal-pill-bill", title: dayBill.map(function (b) { return b.nama; }).join(", ") },
                  dayBill.length === 1 ? dayBill[0].nama : (dayBill.length + " Tagihan")
                )
              )
            );
          })
        )
      ),

      // Right: Sticky Activity Detail Panel
      React.createElement(
        "div",
        { className: "nb-folder-card nb-cal-side" },
        React.createElement("div", { className: "nb-folder-tab nb-tab-butter" }),
        React.createElement(
          "div",
          { key: "cal-side-" + selDateStr, className: "anim-cal-side" },
          React.createElement(
            "div",
            { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10, paddingBottom: 10, borderBottom: "2px solid #27272A" } },
            React.createElement(
              "div",
              null,
              React.createElement("div", { style: { fontSize: 15, fontWeight: 800 } }, formatReadableKey(selDateStr)),
              selDateStr === todayKey && React.createElement("span", { className: "notion-tag notion-tag-yellow", style: { fontSize: 10, padding: "1px 6px", marginTop: 4 } }, "Hari Ini")
            ),
            p.onAddExpense && React.createElement(
              "button",
              {
                className: "notion-action-btn",
                style: { fontSize: 11, padding: "4px 9px", background: "#F5E1A4" },
                onClick: p.onAddExpense
              },
              "+ Catat"
            )
          ),

          // Daily Summary inside Right Panel
          (selDayExpTotal > 0 || selDayIncTotal > 0) && React.createElement(
            "div",
            { style: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 } },
            selDayIncTotal > 0 && React.createElement("span", { className: "notion-tag notion-tag-green", style: { fontSize: 11 } }, "+" + fmt(selDayIncTotal)),
            selDayExpTotal > 0 && React.createElement("span", { className: "notion-tag notion-tag-red", style: { fontSize: 11 } }, "-" + fmt(selDayExpTotal))
          )
        ),

        (selectedDateBills.length === 0 && selectedDateExpenses.length === 0 && selectedDateIncomes.length === 0)
          ? React.createElement(
              "div",
              { style: { padding: "24px 8px", textAlign: "center", color: "#71717A", fontSize: 12, lineHeight: 1.5 } },
              "Tidak ada transaksi atau tagihan jatuh tempo pada tanggal ini."
            )
          : React.createElement(
              "div",
              { className: "nb-cal-list" },
              selectedDateBills.map(function (b) {
                return React.createElement(
                  "div",
                  { key: b.id, className: "nb-cal-item is-bill" },
                  React.createElement(
                    "div",
                    { style: { minWidth: 0, flex: 1 } },
                    React.createElement("div", { style: { fontSize: 12, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, b.nama),
                    React.createElement("div", { style: { fontSize: 11, color: "#52525B" } }, b.is_installment ? "Cicilan Jatuh Tempo" : "Tagihan Jatuh Tempo")
                  ),
                  React.createElement("span", { className: "notion-tag notion-tag-yellow", style: { fontWeight: 700 } }, fmt(b.nominal))
                );
              }),
              selectedDateExpenses.map(function (e) {
                return React.createElement(
                  "div",
                  {
                    key: e.id,
                    className: "nb-cal-item is-exp",
                    onClick: function () { if (p.onEdit) p.onEdit(e); },
                    title: "Klik untuk edit transaksi"
                  },
                  React.createElement(
                    "div",
                    { style: { minWidth: 0, flex: 1 } },
                    React.createElement("div", { style: { fontSize: 12, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, e.keperluan),
                    React.createElement("div", { style: { fontSize: 11, color: "#52525B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, (e.kategori || "Pengeluaran") + (e.bayar ? (" | " + e.bayar) : "") + (e.catatan ? (" - " + e.catatan) : ""))
                  ),
                  React.createElement("span", { style: { color: window.darkMode ? "#FCA5A5" : "#6B2626", fontWeight: 800, fontSize: 12, whiteSpace: "nowrap" } }, "-" + fmt(e.nominal))
                );
              }),
              selectedDateIncomes.map(function (i) {
                return React.createElement(
                  "div",
                  { key: i.id, className: "nb-cal-item is-inc" },
                  React.createElement(
                    "div",
                    { style: { minWidth: 0, flex: 1 } },
                    React.createElement("div", { style: { fontSize: 12, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, i.sumber),
                    React.createElement("div", { style: { fontSize: 11, color: "#52525B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, (i.metode || "Transfer") + (i.catatan ? (" - " + i.catatan) : ""))
                  ),
                  React.createElement("span", { style: { color: window.darkMode ? "#6EE7B7" : "#1E4631", fontWeight: 800, fontSize: 12, whiteSpace: "nowrap" } }, "+" + fmt(i.nominal))
                );
              })
            )
      )
    )
  );
}




// -- Helper Data Cicilan & Paylater --------------------------------------------
function getInstallments() {
  try {
    var raw = localStorage.getItem("keuangan_installments");
    return raw ? JSON.parse(raw) : [];
  } catch (e) { return []; }
}
function saveInstallments(list) {
  try {
    localStorage.setItem("keuangan_installments", JSON.stringify(list));
  } catch (e) {}
  if (window.Api && window.Api.saveInstallments) {
    window.Api.saveInstallments(list);
  }
  try { window.dispatchEvent(new Event("installments_updated")); } catch(e) {}
}

// Modal Form Tambah / Edit Cicilan & Paylater (Custom Tenor & Skema Bertahap per Bulan)
function CicilanModal(p) {
  if (!p.open) return null;
  var init = p.initial || {};

  var PROVIDERS = [
    { id: "SPayLater", label: "SPayLater (Shopee)", color: "#F97316" },
    { id: "GoPayLater", label: "GoPayLater (Gojek / Tokopedia)", color: "#0284C7" },
    { id: "Kredivo", label: "Kredivo", color: "#F59E0B" },
    { id: "Akulaku", label: "Akulaku", color: "#EF4444" },
    { id: "Kartu Kredit", label: "Kartu Kredit (BCA/Mandiri/BRI/dll)", color: "#8B5CF6" },
    { id: "Lainnya", label: "Lainnya / Pinjaman Toko", color: "#6B7280" }
  ];

  var _nm = useState(init.nama || ""), nama = _nm[0], setNama = _nm[1];
  var _prv = useState(init.penyedia || "SPayLater"), penyedia = _prv[0], setPenyedia = _prv[1];
  var _tnr = useState(init.tenor_bulan ? String(init.tenor_bulan) : "6"), tenor = _tnr[0], setTenor = _tnr[1];
  var _sdh = useState(init.cicilan_berjalan !== undefined ? String(init.cicilan_berjalan) : "0"), sudahBayar = _sdh[0], setSudahBayar = _sdh[1];
  var _tgl = useState(init.tanggal_jatuh_tempo ? String(init.tanggal_jatuh_tempo) : "25"), jatuhTempo = _tgl[0], setJatuhTempo = _tgl[1];
  var _cat = useState(init.catatan || ""), catatan = _cat[0], setCatatan = _cat[1];
  var _err = useState(""), err = _err[0], setErr = _err[1];

  // Mode Skema: 'flat' (sama tiap bulan) atau 'custom' (beda-beda per bulan)
  var _mode = useState(init.mode_skema || (init.jadwal_per_bulan && init.jadwal_per_bulan.length > 0 ? "custom" : "flat")), modeSkema = _mode[0], setModeSkema = _mode[1];
  var _ang = useState(init.nominal_per_bulan ? formatRupiahInput(init.nominal_per_bulan) : ""), angsuranFlat = _ang[0], setAngsuranFlat = _ang[1];

  // Jadwal rincian per bulan
  var _sch = useState(function () {
    var numT = parseInt(init.tenor_bulan, 10) || 6;
    if (init.jadwal_per_bulan && Array.isArray(init.jadwal_per_bulan) && init.jadwal_per_bulan.length > 0) {
      return init.jadwal_per_bulan.map(function (item) {
        return { bulan: item.bulan, nominal: formatRupiahInput(item.nominal || 0) };
      });
    }
    var list = [];
    var defaultNom = init.nominal_per_bulan ? formatRupiahInput(init.nominal_per_bulan) : "";
    for (var i = 1; i <= numT; i++) {
      list.push({ bulan: i, nominal: defaultNom });
    }
    return list;
  });
  var schedule = _sch[0], setSchedule = _sch[1];

  // Saat angka tenor diketik berubah, sesuaikan baris jadwal
  function handleTenorChange(val) {
    setTenor(val);
    var tCount = parseInt(val, 10);
    if (!isNaN(tCount) && tCount > 0 && tCount <= 120) {
      var currentNom = angsuranFlat || (schedule[0] ? schedule[0].nominal : "");
      var nextList = [];
      for (var i = 1; i <= tCount; i++) {
        var existing = schedule.find(function (s) { return s.bulan === i; });
        nextList.push({ bulan: i, nominal: existing ? existing.nominal : currentNom });
      }
      setSchedule(nextList);
    }
  }

  function handleScheduleNominalChange(bIdx, val) {
    var formatted = formatRupiahInput(val);
    var updated = schedule.map(function (s, idx) {
      return idx === bIdx ? { bulan: s.bulan, nominal: formatted } : s;
    });
    setSchedule(updated);
  }

  function handleSamakanSemua(baseNom) {
    var updated = schedule.map(function (s) {
      return { bulan: s.bulan, nominal: baseNom };
    });
    setSchedule(updated);
  }

  // Hitung total harga otomatis
  var numTenor = parseInt(tenor, 10) || 0;
  var totalCalc = 0;
  if (modeSkema === "flat") {
    totalCalc = (parseRupiahInput(angsuranFlat) || 0) * numTenor;
  } else {
    totalCalc = schedule.reduce(function (sum, item) {
      return sum + (parseRupiahInput(item.nominal) || 0);
    }, 0);
  }

  function handleSubmit() {
    var numSudah = parseInt(sudahBayar, 10) || 0;
    var numJatuhTempo = parseInt(jatuhTempo, 10) || 25;

    if (!nama.trim()) return setErr("Nama barang atau keperluan cicilan wajib diisi!");
    if (!numTenor || numTenor <= 0) return setErr("Ketik jumlah tenor bulan dengan benar (minimal 1 bulan)!");
    if (numSudah > numTenor) return setErr("Bulan yang sudah terbayar tidak boleh melebihi total tenor!");

    var finalSchedule = [];
    var avgNominal = 0;

    if (modeSkema === "flat") {
      var numAng = parseRupiahInput(angsuranFlat);
      if (!numAng || numAng <= 0) return setErr("Nominal angsuran per bulan wajib diisi!");
      avgNominal = numAng;
      for (var i = 1; i <= numTenor; i++) {
        finalSchedule.push({ bulan: i, nominal: numAng });
      }
    } else {
      // Validasi setiap bulan pada custom schedule
      for (var j = 0; j < schedule.length; j++) {
        var n = parseRupiahInput(schedule[j].nominal);
        if (!n || n <= 0) {
          return setErr("Nominal angsuran Bulan ke-" + (j + 1) + " belum diisi dengan valid!");
        }
        finalSchedule.push({ bulan: j + 1, nominal: n });
      }
      avgNominal = finalSchedule.length > 0 ? (totalCalc / finalSchedule.length) : 0;
    }

    var item = {
      id: init.id || ("inst_" + Date.now()),
      nama: nama.trim(),
      penyedia: penyedia,
      mode_skema: modeSkema,
      total_pinjaman: totalCalc,
      nominal_per_bulan: Math.round(avgNominal),
      jadwal_per_bulan: finalSchedule,
      tenor_bulan: numTenor,
      cicilan_berjalan: numSudah,
      tanggal_jatuh_tempo: numJatuhTempo,
      tanggal_input: init.id ? (init.tanggal_input || "") : todayStr(),
      override_due_date: (init.id && parseInt(init.tanggal_jatuh_tempo, 10) === numJatuhTempo) ? (init.override_due_date || null) : null,
      confirmed_overdue: init.id ? !!init.confirmed_overdue : false,
      catatan: catatan.trim(),
      status: numSudah >= numTenor ? "lunas" : "aktif",
      updated_at: Date.now()
    };

    if (p.onSave) p.onSave(item);
    p.onClose();
  }

  return React.createElement(
    Modal,
    {
      title: init.id ? "Edit Cicilan & Paylater" : "Tambah Cicilan / Paylater Baru",
      open: p.open,
      onClose: p.onClose,
      width: 520
    },
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 14 } },
      React.createElement(DInput, {
        label: "Nama Barang / Keperluan",
        value: nama,
        onChange: setNama,
        placeholder: "Contoh: iPhone 15, Sepatu Lari, Kulkas...",
        autoFocus: true
      }),
      React.createElement(
        "div",
        null,
        React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase", display: "block", marginBottom: 4 } }, "Penyedia Paylater / Cicilan"),
        React.createElement(
          "select",
          {
            value: penyedia,
            onChange: function (e) { setPenyedia(e.target.value); },
            style: { width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid " + T.border, background: T.panel, color: T.text, fontSize: 13, fontWeight: 600, outline: "none" }
          },
          PROVIDERS.map(function (prv) {
            return React.createElement("option", { key: prv.id, value: prv.id }, prv.label);
          })
        )
      ),

      // Baris Input Tenor (Ketik Manual Bebas) & Sudah Bayar & Jatuh Tempo
      React.createElement(
        "div",
        { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 } },
        React.createElement(
          "div",
          null,
          React.createElement("label", { style: { fontSize: 11, color: T.teal, fontWeight: 800, textTransform: "uppercase", display: "block", marginBottom: 4 } }, "Tenor (Bulan)"),
          React.createElement("input", {
            type: "number",
            min: "1",
            max: "120",
            value: tenor,
            onChange: function (e) { handleTenorChange(e.target.value); },
            placeholder: "Ketik angka tenor...",
            style: { width: "100%", padding: "8px 10px", borderRadius: 6, border: "1.5px solid " + T.teal, background: T.panel, color: T.text, fontSize: 14, fontWeight: 700, outline: "none", boxSizing: "border-box" }
          })
        ),
        React.createElement(
          "div",
          null,
          React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase", display: "block", marginBottom: 4 } }, "Sudah Bayar"),
          React.createElement("input", {
            type: "number",
            min: "0",
            max: tenor,
            value: sudahBayar,
            onChange: function (e) { setSudahBayar(e.target.value); },
            style: { width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid " + T.border, background: T.panel, color: T.text, fontSize: 13, fontWeight: 600, outline: "none", boxSizing: "border-box" }
          })
        ),
        React.createElement(
          "div",
          null,
          React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase", display: "block", marginBottom: 4 } }, "Tgl Jatuh Tempo"),
          React.createElement(
            "select",
            {
              value: jatuhTempo,
              onChange: function (e) { setJatuhTempo(e.target.value); },
              style: { width: "100%", padding: "8px 8px", borderRadius: 6, border: "1px solid " + T.border, background: T.panel, color: T.text, fontSize: 13, fontWeight: 600, outline: "none" }
            },
            Array.from({ length: 31 }, function (_, i) { return i + 1; }).map(function (d) {
              return React.createElement("option", { key: d, value: String(d) }, "Tgl " + d);
            })
          )
        )
      ),

      // Pilihan Skema Biaya Angsuran (Flat vs Custom Beda-beda tiap bulan)
      React.createElement(
        "div",
        { style: { background: "#F7F6F3", borderRadius: 8, padding: 12, border: "1px solid #EDECE9" } },
        React.createElement(
          "div",
          { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 } },
          React.createElement("span", { style: { fontSize: 12, fontWeight: 700, color: "#37352F" } }, "Skema Biaya Angsuran:"),
          React.createElement(
            "div",
            { style: { display: "flex", gap: 6 } },
            React.createElement(
              "button",
              {
                type: "button",
                className: "notion-tab-btn " + (modeSkema === "flat" ? "active" : ""),
                style: { fontSize: 11, padding: "3px 8px" },
                onClick: function () { setModeSkema("flat"); }
              },
              "Sama Tiap Bulan"
            ),
            React.createElement(
              "button",
              {
                type: "button",
                className: "notion-tab-btn " + (modeSkema === "custom" ? "active" : ""),
                style: { fontSize: 11, padding: "3px 8px" },
                onClick: function () { setModeSkema("custom"); }
              },
              "Beda-beda per Bulan"
            )
          )
        ),

        modeSkema === "flat"
          ? React.createElement(DInput, {
              label: "Nominal Angsuran per Bulan (Rp)",
              value: angsuranFlat,
              onChange: function (v) { setAngsuranFlat(formatRupiahInput(v)); },
              placeholder: "Contoh: 500.000"
            })
          : React.createElement(
              "div",
              null,
              React.createElement(
                "div",
                { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 } },
                React.createElement("span", { style: { fontSize: 11, color: "#787774" } }, "Ketik manual nominal angsuran untuk masing-masing bulan:"),
                schedule[0] && schedule[0].nominal && React.createElement(
                  "button",
                  {
                    type: "button",
                    className: "notion-action-btn",
                    style: { fontSize: 10, padding: "2px 6px" },
                    onClick: function () { handleSamakanSemua(schedule[0].nominal); }
                  },
                  "Samakan dgn Bln 1"
                )
              ),
              React.createElement(
                "div",
                { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, maxHeight: 180, overflowY: "auto", paddingRight: 4 } },
                schedule.map(function (s, bIdx) {
                  return React.createElement(
                    "div",
                    { key: s.bulan, style: { display: "flex", alignItems: "center", gap: 6, background: "#FFFFFF", padding: "4px 8px", borderRadius: 4, border: "1px solid #EDECE9" } },
                    React.createElement("span", { style: { fontSize: 11, fontWeight: 700, color: "#787774", minWidth: 46 } }, "Bln " + s.bulan + ":"),
                    React.createElement("input", {
                      value: s.nominal,
                      onChange: function (e) { handleScheduleNominalChange(bIdx, e.target.value); },
                      placeholder: "0",
                      style: { width: "100%", border: "none", outline: "none", fontSize: 12, fontWeight: 600, color: "#37352F", background: "transparent" }
                    })
                  );
                })
              )
            ),

        // Total Akumulasi Otomatis
        React.createElement(
          "div",
          { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, paddingTop: 8, borderTop: "1px dashed #EDECE9", fontSize: 12 } },
          React.createElement("span", { style: { color: "#787774" } }, "Total Keseluruhan Pinjaman:"),
          React.createElement("span", { style: { fontWeight: 800, color: "#1C3829", fontSize: 14 } }, fmt(totalCalc))
        )
      ),

      React.createElement(DInput, {
        label: "Catatan (Opsional)",
        value: catatan,
        onChange: setCatatan,
        placeholder: "Contoh: Ada biaya admin di bulan ke-1, bunga 0%..."
      }),
      err && React.createElement("div", { style: { color: T.coral, fontSize: 12, fontWeight: 600 } }, err),
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 10, paddingTop: 14, borderTop: "1px solid " + T.border } },
        React.createElement(Btn, { outline: true, color: T.textSub, onClick: p.onClose }, "Batal"),
        React.createElement(Btn, { color: T.teal, onClick: handleSubmit }, init.id ? "Simpan Perubahan" : "+ Simpan Cicilan")
      )
    )
  );
}

// Komponen Halaman Cicilan & Paylater
function CicilanView(p) {
  var _inst = useState(function () { return getInstallments(); });
  var list = _inst[0], setList = _inst[1];

  var _modal = useState(false), showModal = _modal[0], setShowModal = _modal[1];
  var _editItem = useState(null), editItem = _editItem[0], setEditItem = _editItem[1];
  var _tab = useState("aktif"), tab = _tab[0], setTab = _tab[1];
  var _delId = useState(null), delId = _delId[0], setDelId = _delId[1];
  var _expandedId = useState(null), expandedId = _expandedId[0], setExpandedId = _expandedId[1];

  // Modal konfirmasi pembayaran angsuran bulan ini (bisa custom nominal jika beda)
  var _payConfirm = useState(null), payConfirm = _payConfirm[0], setPayConfirm = _payConfirm[1];
  var _payNom = useState(""), payNom = _payNom[0], setPayNom = _payNom[1];

  useEffect(function () {
    if (window.Api && window.Api.getInstallments) {
      window.Api.getInstallments().then(function (res) {
        if (Array.isArray(res)) setList(res);
      }).catch(function () {});
    }
  }, []);

  function handleSave(item) {
    var existing = getInstallments();
    var idx = existing.findIndex(function (x) { return x.id === item.id; });
    var updated;
    if (idx >= 0) {
      updated = existing.map(function (x) { return x.id === item.id ? item : x; });
    } else {
      updated = [item].concat(existing);
    }
    saveInstallments(updated);
    setList(updated);
    if (p.showToast) p.showToast("Cicilan " + item.nama + " berhasil disimpan!", "success");
  }

  function handleDelete(id) {
    var existing = getInstallments();
    var updated = existing.filter(function (x) { return x.id !== id; });
    saveInstallments(updated);
    setList(updated);
    setDelId(null);
    if (p.showToast) p.showToast("Cicilan dihapus.", "info");
  }

  // Mulai alur bayar angsuran: buka modal konfirmasi nominal
  function openBayarModal(item) {
    var nextBulan = (item.cicilan_berjalan || 0) + 1;
    var defNominal = item.nominal_per_bulan || 0;

    // Jika ada rincian jadwal custom, ambil nominal bulan berjalan tersebut
    if (item.jadwal_per_bulan && Array.isArray(item.jadwal_per_bulan)) {
      var foundBln = item.jadwal_per_bulan.find(function (j) { return j.bulan === nextBulan; });
      if (foundBln && foundBln.nominal) defNominal = foundBln.nominal;
    }

    setPayNom(formatRupiahInput(defNominal));
    setPayConfirm(item);
  }

  function executeBayarAngsuran() {
    var item = payConfirm;
    if (!item) return;

    var numPaid = parseRupiahInput(payNom);
    if (!numPaid || numPaid <= 0) return;

    var cur = item.cicilan_berjalan || 0;
    var nextCount = cur + 1;
    var isLunas = nextCount >= item.tenor_bulan;

    // Perbarui nominal di jadwal jika user mengubah nominal saat bayar
    var updatedJadwal = (item.jadwal_per_bulan || []).map(function (j) {
      return j.bulan === nextCount ? { bulan: j.bulan, nominal: numPaid } : j;
    });

    var curMonthKey = (new Date().getFullYear()) + "-" + String(new Date().getMonth() + 1).padStart(2, "0");
    var updated = list.map(function (x) {
      if (x.id === item.id) {
        return Object.assign({}, x, {
          cicilan_berjalan: nextCount,
          jadwal_per_bulan: updatedJadwal.length > 0 ? updatedJadwal : x.jadwal_per_bulan,
          status: isLunas ? "lunas" : "aktif",
          last_paid_at: Date.now(),
          last_paid_month: curMonthKey,
          override_due_date: x.override_due_date ? shiftMonthDateStr(x.override_due_date, 1) : null,
          updated_at: Date.now()
        });
      }
      return x;
    });

    saveInstallments(updated);
    setList(updated);
    setPayConfirm(null);

    // Otomatis catat ke pengeluaran
    if (p.onSaveExpense) {
      var expItem = {
        id: uid(),
        tanggal: todayStr(),
        keperluan: "Cicilan " + item.nama + " (" + item.penyedia + " bln " + nextCount + "/" + item.tenor_bulan + ")",
        kategori: "Cicilan / Pinjaman",
        nominal: numPaid,
        bayar: "Transfer",
        nw: "Need",
        catatan: "Pembayaran angsuran ke-" + nextCount + " dari " + item.tenor_bulan + " bulan"
      };
      p.onSaveExpense(expItem);
      if (p.showToast) {
        p.showToast(isLunas ? ("Selamat! Cicilan " + item.nama + " telah LUNAS & dicatat ke pengeluaran!") : ("Angsuran ke-" + nextCount + " (" + fmt(numPaid) + ") dicatat ke pengeluaran!"), "success");
      }
    } else {
      if (p.showToast) p.showToast("Angsuran bulan ini berhasil dicatat!", "success");
    }
  }

  function handleToggleLunas(item) {
    var nextStatus = item.status === "lunas" ? "aktif" : "lunas";
    var updated = list.map(function (x) {
      if (x.id === item.id) {
        return Object.assign({}, x, {
          status: nextStatus,
          cicilan_berjalan: nextStatus === "lunas" ? x.tenor_bulan : x.cicilan_berjalan
        });
      }
      return x;
    });
    saveInstallments(updated);
    setList(updated);
    if (p.showToast) p.showToast("Status cicilan diperbarui: " + nextStatus.toUpperCase(), "info");
  }

  // Kalkulasi Ringkasan
  var activeList = list.filter(function (x) { return x.status !== "lunas"; });
  var lunasList = list.filter(function (x) { return x.status === "lunas"; });

  // Beban cicilan bulan ini (ambil tagihan bulan aktif masing-masing)
  var totalAngsuranBulanan = activeList.reduce(function (s, x) {
    var nextBulan = (x.cicilan_berjalan || 0) + 1;
    if (x.jadwal_per_bulan && Array.isArray(x.jadwal_per_bulan)) {
      var foundBln = x.jadwal_per_bulan.find(function (j) { return j.bulan === nextBulan; });
      if (foundBln && foundBln.nominal) return s + foundBln.nominal;
    }
    return s + (x.nominal_per_bulan || 0);
  }, 0);

  // Total sisa hutang (jumlah sisa semua bulan yang belum dibayar)
  var totalSisaHutang = activeList.reduce(function (s, x) {
    var sudah = x.cicilan_berjalan || 0;
    if (x.jadwal_per_bulan && Array.isArray(x.jadwal_per_bulan) && x.jadwal_per_bulan.length > 0) {
      var sisaJadwal = x.jadwal_per_bulan.filter(function (j) { return j.bulan > sudah; });
      return s + sisaJadwal.reduce(function (sub, j) { return sub + (j.nominal || 0); }, 0);
    }
    var sisaBulan = Math.max(0, (x.tenor_bulan || 1) - sudah);
    return s + (sisaBulan * (x.nominal_per_bulan || 0));
  }, 0);

  // Rasio terhadap Pemasukan Siklus Ini
  var paydayDate = p.paydayDate || 28;
  var curP = getFinancialPeriod(new Date(), paydayDate);
  var cycleIncome = (p.income || []).filter(function (i) {
    return getFinancialPeriod(i.tanggal || i.date, paydayDate).cycleKey === curP.cycleKey;
  }).reduce(function (s, i) { return s + (i.nominal || 0); }, 0);

  var debtRatio = cycleIncome > 0 ? Math.round((totalAngsuranBulanan / cycleIncome) * 100) : 0;
  var ratioStatus = debtRatio <= 30 ? "Aman (<30%)" : debtRatio <= 50 ? "Perhatian (>30%)" : "Tinggi (>50%)";
  var ratioTagClass = debtRatio <= 30 ? "notion-tag notion-tag-green" : debtRatio <= 50 ? "notion-tag notion-tag-yellow" : "notion-tag notion-tag-red";

  var filteredList = tab === "aktif" ? activeList : tab === "lunas" ? lunasList : list;

  return React.createElement(
    "div",
    { className: "notion-page-canvas" },
    React.createElement("h1", { className: "notion-h1" }, "Cicilan & Paylater"),

    // Notion Properties Grid
    React.createElement(
      "div",
      { className: "notion-props-grid", style: { marginBottom: 24 } },
      React.createElement(
        "div",
        { className: "notion-prop-row" },
        React.createElement("div", { className: "notion-prop-label" }, "Beban cicilan bulan ini"),
        React.createElement(
          "div",
          { className: "notion-prop-value" },
          React.createElement("span", { className: "notion-tag notion-tag-red", style: { fontWeight: 700 } }, "-" + fmt(totalAngsuranBulanan) + " / bln")
        )
      ),
      React.createElement(
        "div",
        { className: "notion-prop-row" },
        React.createElement("div", { className: "notion-prop-label" }, "Total sisa hutang"),
        React.createElement(
          "div",
          { className: "notion-prop-value" },
          React.createElement("span", { className: "notion-tag notion-tag-gray", style: { fontWeight: 600 } }, fmt(totalSisaHutang))
        )
      ),
      React.createElement(
        "div",
        { className: "notion-prop-row" },
        React.createElement("div", { className: "notion-prop-label" }, "Rasio terhadap pemasukan"),
        React.createElement(
          "div",
          { className: "notion-prop-value" },
          React.createElement("span", { className: ratioTagClass }, debtRatio + "% (" + ratioStatus + ")")
        )
      )
    ),

    // Action Bar & Filter Tabs
    React.createElement(
      "div",
      { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 } },
      React.createElement(
        "div",
        { style: { display: "flex", gap: 8 } },
        React.createElement(
          "button",
          { className: "notion-tab-btn " + (tab === "aktif" ? "active" : ""), onClick: function () { setTab("aktif"); } },
          "Aktif (" + activeList.length + ")"
        ),
        React.createElement(
          "button",
          { className: "notion-tab-btn " + (tab === "lunas" ? "active" : ""), onClick: function () { setTab("lunas"); } },
          "Lunas (" + lunasList.length + ")"
        ),
        React.createElement(
          "button",
          { className: "notion-tab-btn " + (tab === "semua" ? "active" : ""), onClick: function () { setTab("semua"); } },
          "Semua (" + list.length + ")"
        )
      ),
      React.createElement(
        "button",
        {
          className: "notion-primary-btn",
          onClick: function () { setEditItem(null); setShowModal(true); }
        },
        "+ Tambah Cicilan"
      )
    ),

    // Daftar Kartu Cicilan
    filteredList.length === 0
      ? React.createElement(
          "div",
          { style: { padding: "40px 16px", textAlign: "center", color: "#787774", background: "#FAF9F8", borderRadius: 8, border: "1px dashed #EDECE9", marginTop: 12 } },
          React.createElement("div", { style: { fontSize: 14, fontWeight: 600, marginBottom: 4 } }, tab === "aktif" ? "Tidak ada cicilan aktif." : "Belum ada riwayat cicilan."),
          React.createElement("div", { style: { fontSize: 12 } }, "Klik tombol '+ Tambah Cicilan' untuk mencatat paylater atau cicilan baru Anda.")
        )
      : React.createElement(
          "div",
          { className: "notion-cicilan-grid" },
          filteredList.map(function (item) {
            var sudah = item.cicilan_berjalan || 0;
            var tenor = item.tenor_bulan || 1;
            var pct = Math.min(100, Math.round((sudah / tenor) * 100));
            var sisaBulan = Math.max(0, tenor - sudah);
            var isLunas = item.status === "lunas" || sudah >= tenor;
            var nextBulan = sudah + 1;

            // Cari nominal angsuran bulan ini
            var tagihanBulanIni = item.nominal_per_bulan || 0;
            var hasSchedule = item.jadwal_per_bulan && Array.isArray(item.jadwal_per_bulan) && item.jadwal_per_bulan.length > 0;
            if (hasSchedule) {
              var fBln = item.jadwal_per_bulan.find(function (j) { return j.bulan === nextBulan; });
              if (fBln && fBln.nominal) tagihanBulanIni = fBln.nominal;
            }

            // Hitung sisa total nominal yang belum dibayar
            var sisaNominal = 0;
            if (hasSchedule) {
              var remainingItems = item.jadwal_per_bulan.filter(function (j) { return j.bulan > sudah; });
              sisaNominal = remainingItems.reduce(function (tot, j) { return tot + (j.nominal || 0); }, 0);
            } else {
              sisaNominal = sisaBulan * (item.nominal_per_bulan || 0);
            }

            var isExpanded = expandedId === item.id;

            return React.createElement(
              "div",
              { key: item.id, className: "notion-cicilan-card" },
              // Header Kartu
              React.createElement(
                "div",
                null,
                React.createElement(
                  "div",
                  { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 } },
                  React.createElement(
                    "div",
                    { style: { display: "flex", gap: 6, alignItems: "center" } },
                    React.createElement(
                      "span",
                      { className: "notion-tag notion-tag-blue", style: { fontSize: 11, fontWeight: 700 } },
                      item.penyedia
                    ),
                    item.mode_skema === "custom" && React.createElement(
                      "span",
                      { className: "notion-tag notion-tag-gray", style: { fontSize: 10 } },
                      "Bertahap"
                    )
                  ),
                  isLunas
                    ? React.createElement("span", { className: "notion-tag notion-tag-green", style: { fontSize: 10, fontWeight: 700 } }, "LUNAS")
                    : React.createElement("span", { style: { fontSize: 11, color: "#787774", fontWeight: 500 } }, "Jatuh tempo tgl " + item.tanggal_jatuh_tempo)
                ),
                React.createElement("div", { style: { fontSize: 16, fontWeight: 700, color: "#37352F", marginBottom: 4 } }, item.nama),
                React.createElement(
                  "div",
                  { style: { fontSize: 20, fontWeight: 800, color: isLunas ? "#1C3829" : "#5D1715", marginBottom: 12 } },
                  fmt(tagihanBulanIni),
                  React.createElement("span", { style: { fontSize: 12, fontWeight: 500, color: "#787774", marginLeft: 4 } }, isLunas ? " (Lunas)" : (" / bln ke-" + nextBulan))
                ),

                // Progress Bar Tenor
                React.createElement(
                  "div",
                  { style: { marginBottom: 12 } },
                  React.createElement(
                    "div",
                    { style: { display: "flex", justifyContent: "space-between", fontSize: 11, color: "#787774", marginBottom: 4 } },
                    React.createElement("span", { style: { fontWeight: 600, color: "#37352F" } }, "Bulan ke-" + sudah + " dari " + tenor + " bulan"),
                    React.createElement("span", null, pct + "% lunas")
                  ),
                  React.createElement(
                    "div",
                    { style: { width: "100%", height: 8, background: "#ECE8DF", border: "1.5px solid #27272A", borderRadius: 6, overflow: "hidden" } },
                    React.createElement("div", {
                      className: "anim-progress-fill",
                      style: {
                        width: pct + "%",
                        height: "100%",
                        background: isLunas ? "#CBE5D4" : "#B8CDE3",
                        borderRadius: 4,
                        transition: "width 0.25s ease"
                      }
                    })
                  )
                ),

                // Info Rincian Sisa
                React.createElement(
                  "div",
                  { style: { background: "#F7F6F3", borderRadius: 6, padding: "8px 10px", fontSize: 11, display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 } },
                  React.createElement("span", { style: { color: "#787774" } }, "Sisa Tagihan:"),
                  React.createElement("span", { style: { fontWeight: 700, color: isLunas ? "#1C3829" : "#37352F" } }, isLunas ? "Rp 0" : (fmt(sisaNominal) + " (" + sisaBulan + " bln lagi)"))
                ),

                // Tombol Accordion Rincian Jadwal per Bulan
                hasSchedule && React.createElement(
                  "div",
                  { style: { marginBottom: 10 } },
                  React.createElement(
                    "button",
                    {
                      type: "button",
                      className: "notion-action-btn",
                      style: { width: "100%", justifyContent: "space-between", padding: "4px 8px", fontSize: 11 },
                      onClick: function () { setExpandedId(isExpanded ? null : item.id); }
                    },
                    React.createElement("span", null, isExpanded ? "Sembunyikan Rincian per Bulan" : "Lihat Jadwal Tiap Bulan (" + tenor + " bln)"),
                    React.createElement("span", null, isExpanded ? "\u25B2" : "\u25BC")
                  ),
                  isExpanded && React.createElement(
                    "div",
                    { style: { display: "flex", flexDirection: "column", gap: 4, marginTop: 6, background: "#FAFAFA", padding: 8, borderRadius: 6, border: "1px solid #EDECE9", maxHeight: 150, overflowY: "auto" } },
                    item.jadwal_per_bulan.map(function (j) {
                      var isPast = j.bulan <= sudah;
                      var isCurrent = j.bulan === nextBulan && !isLunas;
                      return React.createElement(
                        "div",
                        {
                          key: j.bulan,
                          style: {
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: 11,
                            padding: "3px 6px",
                            borderRadius: 4,
                            background: isCurrent ? "rgba(2, 132, 199, 0.08)" : "transparent",
                            fontWeight: isCurrent ? 700 : 400
                          }
                        },
                        React.createElement(
                          "span",
                          { style: { color: isPast ? "#10B981" : isCurrent ? "#0284C7" : "#787774" } },
                          (isPast ? "\u2713 " : isCurrent ? "\u25B6 " : "") + "Bulan " + j.bulan + ":"
                        ),
                        React.createElement(
                          "span",
                          { style: { color: isPast ? "#787774" : isCurrent ? "#0284C7" : "#37352F" } },
                          fmt(j.nominal)
                        )
                      );
                    })
                  )
                ),

                item.catatan && React.createElement(
                  "div",
                  { style: { fontSize: 11, color: "#787774", fontStyle: "italic", marginBottom: 10 } },
                  item.catatan
                )
              ),

              // Tombol Aksi Bawah
              React.createElement(
                "div",
                { style: { display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #EDECE9", paddingTop: 10, marginTop: 4 } },
                React.createElement(
                  "div",
                  { style: { display: "flex", gap: 6 } },
                  React.createElement(
                    "button",
                    {
                      className: "notion-action-btn",
                      style: { fontSize: 11, padding: "3px 6px" },
                      onClick: function () { setEditItem(item); setShowModal(true); }
                    },
                    "Edit"
                  ),
                  React.createElement(
                    "button",
                    {
                      className: "notion-action-btn",
                      style: { fontSize: 11, padding: "3px 6px", color: "#E03E3E" },
                      onClick: function () { setDelId(item.id); }
                    },
                    "Hapus"
                  )
                ),
                !isLunas
                  ? React.createElement(
                      "button",
                      {
                        className: "notion-primary-btn",
                        style: { fontSize: 11, padding: "5px 10px" },
                        onClick: function () { openBayarModal(item); }
                      },
                      "Bayar Bulan Ini \u2713"
                    )
                  : React.createElement(
                      "button",
                      {
                        className: "notion-action-btn",
                        style: { fontSize: 11, padding: "4px 8px" },
                        onClick: function () { handleToggleLunas(item); }
                      },
                      "Buka Kembali"
                    )
              )
            );
          })
        ),

    // Modal Form Tambah / Edit
    React.createElement(CicilanModal, {
      open: showModal,
      initial: editItem,
      onClose: function () { setShowModal(false); setEditItem(null); },
      onSave: handleSave
    }),

    // Modal Konfirmasi Bayar Bulan Ini (Bisa sesuaikan nominal)
    payConfirm && React.createElement(
      Modal,
      {
        title: "Bayar Angsuran Bulan Ini",
        open: !!payConfirm,
        onClose: function () { setPayConfirm(null); },
        width: 420
      },
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 14 } },
        React.createElement(
          "div",
          { style: { fontSize: 13, color: "#37352F", lineHeight: 1.5 } },
          "Konfirmasi pembayaran untuk ",
          React.createElement("strong", null, payConfirm.nama),
          " (",
          payConfirm.penyedia,
          ") - ",
          React.createElement("strong", { style: { color: "#0284C7" } }, "Bulan ke-" + ((payConfirm.cicilan_berjalan || 0) + 1) + " dari " + payConfirm.tenor_bulan + " bulan")
        ),
        React.createElement(DInput, {
          label: "Nominal yang Dibayar Bulan Ini (Rp)",
          value: payNom,
          onChange: function (v) { setPayNom(formatRupiahInput(v)); },
          placeholder: "0",
          autoFocus: true
        }),
        React.createElement(
          "div",
          { style: { fontSize: 11, color: "#787774", fontStyle: "italic" } },
          "Ubah angka di atas jika tagihan bulan ini berbeda (ada biaya admin, denda, atau potongan promo). Pembayaran ini otomatis dicatat ke Pengeluaran."
        ),
        React.createElement(
          "div",
          { style: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8, paddingTop: 12, borderTop: "1px solid " + T.border } },
          React.createElement(Btn, { outline: true, color: T.textSub, onClick: function () { setPayConfirm(null); } }, "Batal"),
          React.createElement(Btn, { color: T.teal, onClick: executeBayarAngsuran }, "Konfirmasi & Catat Pengeluaran \u2713")
        )
      )
    ),

    // Modal Konfirmasi Hapus
    delId && React.createElement(ConfirmModal, {
      open: !!delId,
      label: "Cicilan ini",
      message: "Yakin ingin menghapus data cicilan ini? Data tidak bisa dikembalikan.",
      onConfirm: function () { handleDelete(delId); },
      onCancel: function () { setDelId(null); }
    })
  );
}

// -- Notion Workspace Sidebar (Opsi 1: Notion Workspace Asli) ----------------
function NotionSidebar(p) {
  var navItems = [
    { id: "dashboard", label: "Ringkasan" },
    { id: "pemasukan", label: "Pemasukan" },
    { id: "pengeluaran", label: "Pengeluaran" },
    { id: "kalender-harian", label: "Kalender" },
    { id: "tabungan", label: "Tabungan" },
    { id: "cicilan", label: "Cicilan & Paylater" },
    { id: "analisis-bulanan", label: "Analisis Bulanan" },
    { id: "analisis-tahunan", label: "Analisis Tahunan" },
    { id: "zakat", label: "Kalkulator Zakat" },
  ];

  var initial = (p.user && p.user.name && p.user.name.trim()) ? p.user.name.trim().charAt(0).toUpperCase() : "U";
  var userName = (p.user && p.user.name && p.user.name.trim()) ? p.user.name.trim() : "Pengguna";
  var isOpen = p.isOpenMobile;

  return React.createElement(
    "aside",
    {
      className: "notion-sidebar-root " + (isOpen ? "sidebar-open" : "sidebar-closed"),
      style: {
        width: 240,
        height: "100%",
        background: "#FFFDF8",
        borderRight: "2px solid #27272A",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        flexShrink: 0,
        userSelect: "none",
        zIndex: 1000
      }
    },
    // Top: Workspace Identity & Navigation List
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", padding: "14px 10px 10px", overflowY: "auto" } },
      // Brand Bar
      React.createElement(
        "div",
        {
          onClick: function () { p.onView("dashboard"); if (p.onCloseMobile) p.onCloseMobile(); },
          style: {
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 8px",
            borderRadius: 4,
            cursor: "pointer",
            marginBottom: 16
          }
        },
        React.createElement(SmartWalletLogo, { size: 22 }),
        React.createElement(
          "div",
          { style: { flex: 1, minWidth: 0 } },
          React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: "#37352F", lineHeight: 1.2 } }, "KeuanganKu"),
          React.createElement(
            "div",
            { style: { display: "inline-flex", alignItems: "center", gap: 5, marginTop: 2 } },
            React.createElement("span", {
              style: {
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: p.syncStatus === "syncing" ? "#F59E0B" : p.syncStatus === "error" ? "#EF4444" : "#10B981",
                boxShadow: p.syncStatus === "syncing" ? "0 0 6px rgba(245, 158, 11, 0.6)" : "0 0 6px rgba(16, 185, 129, 0.6)",
                display: "inline-block"
              }
            }),
            React.createElement("span", { style: { fontSize: 10, color: "#787774", fontWeight: 500 } },
              p.syncStatus === "syncing" ? "Menyinkronkan..." : p.syncStatus === "error" ? "Offline" : "Tersambung Cloud"
            )
          )
        )
      ),

      // Nav Links List
      React.createElement(
        "nav",
        { style: { display: "flex", flexDirection: "column", gap: 2 } },
        navItems.map(function (item) {
          var active = p.view === item.id;
          return React.createElement(
            "button",
            {
              key: item.id,
              onClick: function () {
                p.onView(item.id);
                if (p.onCloseMobile) p.onCloseMobile();
              },
              style: {
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "7px 10px",
                borderRadius: 9,
                border: active ? (p.isDark ? "1.5px solid #52525B" : "2px solid #27272A") : "2px solid transparent",
                background: active ? (p.isDark ? "#2E2E2E" : "#F5E1A4") : "transparent",
                boxShadow: active ? (p.isDark ? "none" : "2.5px 2.5px 0px #27272A") : "none",
                color: active ? (p.isDark ? "#FFFFFF" : "#18181B") : (p.isDark ? "#A3A3A3" : "#52525B"),
                fontSize: 14,
                fontWeight: active ? 700 : 500,
                cursor: "pointer",
                textAlign: "left",
                width: "100%",
                transition: "all .15s ease"
              }
            },
            React.createElement("span", { style: { flex: 1, padding: "2px 0" } }, item.label)
          );
        })
      )
    ),

    // Bottom: Settings & Profile
    React.createElement(
      "div",
      { style: { borderTop: "2px solid #27272A", padding: "10px 12px", display: "flex", flexDirection: "column", gap: 6, background: "transparent" } },
      // Controls Panel (Clean Notion Setting Rows)
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 2 } },
        React.createElement(
          "button",
          {
            className: "notion-action-btn",
            onClick: p.onToggleTheme,
            style: { width: "100%", justifyContent: "space-between", padding: "6px 8px", fontSize: 12 }
          },
          React.createElement("span", null, "Tema Tampilan"),
          React.createElement("span", { style: { fontWeight: 600 } }, p.isDark ? "Gelap" : "Terang")
        ),
        React.createElement(
          "button",
          {
            className: "notion-action-btn",
            onClick: p.onTogglePrivacy,
            style: { width: "100%", justifyContent: "space-between", padding: "6px 8px", fontSize: 12 }
          },
          React.createElement("span", null, "Sensor Saldo"),
          React.createElement("span", { style: { fontWeight: 600 } }, p.privacyMode ? " Sensor" : "  Buka")
        ),
        React.createElement(
          "button",
          {
            className: "notion-action-btn",
            onClick: p.onPromptPayday,
            style: { width: "100%", justifyContent: "space-between", padding: "6px 8px", fontSize: 12 }
          },
          React.createElement("span", null, "Tanggal Gajian"),
          React.createElement("span", { style: { fontWeight: 600 } }, "Tgl " + p.paydayDate)
        ),
        !(p.user && (p.user.id === "guest_demo" || String(p.user.id).indexOf("user_") === 0)) && React.createElement(
          "button",
          {
            className: "notion-action-btn",
            onClick: p.onOpenChangePassword,
            style: { width: "100%", justifyContent: "space-between", padding: "6px 8px", fontSize: 12 }
          },
          React.createElement("span", null, "Ganti Password"),
          React.createElement("span", { style: { fontWeight: 600 } }, " Ubah")
        ),
        React.createElement(
          "button",
          {
            className: "notion-action-btn",
            onClick: p.onOpenPinSettings,
            style: { width: "100%", justifyContent: "space-between", padding: "6px 8px", fontSize: 12 }
          },
          React.createElement("span", null, "Kunci PIN"),
          React.createElement("span", { style: { fontWeight: 600, color: p.pinEnabled ? "#1E4631" : "#787774" } }, p.pinEnabled ? "Aktif" : "Atur")
        ),
        React.createElement(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 6,
              padding: "4px 8px",
              fontSize: 12
            }
          },
          React.createElement("span", { style: { color: window.darkMode ? "#D4D4D8" : "#24303C", fontWeight: 500, whiteSpace: "nowrap" } }, "Metode Default"),
          React.createElement(
            "select",
            {
              value: p.defaultPayMethod || "Transfer",
              onChange: function (e) {
                if (p.onChangeDefaultPayMethod) p.onChangeDefaultPayMethod(e.target.value);
              },
              title: "Pilih metode pembayaran default",
              style: {
                fontSize: 11,
                fontWeight: 700,
                padding: "3px 6px",
                borderRadius: 6,
                border: "1.5px solid " + (window.darkMode ? "#52525B" : "#24303C"),
                background: window.darkMode ? "#27272A" : "#FFFFFF",
                color: window.darkMode ? "#EDEDED" : "#1E293B",
                cursor: "pointer",
                outline: "none",
                maxWidth: 110
              }
            },
            PAY_METHODS.map(function (m) {
              return React.createElement("option", { key: m, value: m }, m);
            })
          )
        )
      ),

      // Profile Row
      React.createElement(
        "div",
        { style: { display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 6, borderTop: "1px solid #EDECE9" } },
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 8, overflow: "hidden" } },
          React.createElement(
            "div",
            {
              style: {
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: "#37352F",
                color: "#FFFFFF",
                fontWeight: 600,
                fontSize: 11,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }
            },
            initial
          ),
          React.createElement("div", { style: { fontSize: 13, fontWeight: 600, color: "#37352F", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, userName)
        ),
        React.createElement(
          "button",
          {
            onClick: p.onLogout,
            title: "Keluar Akun",
            style: {
              background: "transparent",
              border: "none",
              color: "#E03E3E",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 500,
              padding: "2px 4px"
            }
          },
          "Keluar"
        )
      )
    )
  );
}

// -- Mobile Top Header (Shows only on mobile screen widths) -------------------
function MobileHeader(p) {
  var labels = {
    dashboard: "Ringkasan",
    pemasukan: "Pemasukan",
    pengeluaran: "Pengeluaran",
    "kalender-harian": "Kalender",
    tabungan: "Tabungan",
    cicilan: "Cicilan",
    "analisis-bulanan": "Bulanan",
    "analisis-tahunan": "Tahunan",
    zakat: "Zakat"
  };
  var curLabel = labels[p.currentView] || "KeuanganKu";

  return React.createElement(
    "header",
    {
      className: "notion-mobile-header",
      style: {
        height: 48,
        background: T.surface,
        borderBottom: "1px solid " + T.border,
        display: "none",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 14px",
        flexShrink: 0,
        userSelect: "none"
      }
    },
    React.createElement(
      "div",
      { style: { display: "flex", alignItems: "center", gap: 10 } },
      React.createElement(
        "button",
        {
          onClick: p.onToggleSidebar,
          style: {
            background: T.panel,
            border: "1px solid " + T.border,
            color: T.text,
            width: 32,
            height: 32,
            borderRadius: 6,
            fontSize: 16,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }
        },
        ""
      ),
      React.createElement(SmartWalletLogo, { size: 24 }),
      React.createElement("span", { style: { fontSize: 14, fontWeight: 900, color: T.text } }, "KeuanganKu")
    ),
    React.createElement(
      "span",
      { style: { fontSize: 12, fontWeight: 700, color: T.textSub, background: T.panel, padding: "2px 8px", borderRadius: 4, border: "1px solid " + T.border } },
      curLabel
    )
  );
}

// -- Quick Execute Repeat Modal (Adjust price & instant save) ------------------
function QuickExecuteRepeatModal(p) {
  if (!p.open || !p.template) return null;
  var tmpl = p.template;

  var _t = useState(todayStr()), tanggal = _t[0], setTanggal = _t[1];
  var _nom = useState(""), nominal = _nom[0], setNominal = _nom[1];
  var _md = useState(""), memoDetail = _md[0], setMemoDetail = _md[1];

  useEffect(function () {
    if (tmpl) {
      setTanggal(todayStr());
      setNominal(formatRupiahInput(tmpl.nominal || 0));
      setMemoDetail(tmpl.memo_detail || "");
    }
  }, [tmpl, p.open]);

  function handleSave() {
    var nom = parseRupiahInput(nominal);
    if (!nom || nom <= 0) return;
    var parts = tanggal.split("/");
    var d = parseInt(parts[0]) || 1;
    var m = (parseInt(parts[1]) || 1) - 1;
    var y = parseInt(parts[2]) || new Date().getFullYear();

    var item = {
      id: uid(),
      month_id: mkKey(y, m),
      year: y,
      month: m,
      tanggal: tanggal,
      keperluan: tmpl.keperluan,
      kategori: tmpl.kategori,
      nominal: nom,
      bayar: tmpl.bayar || "Transfer",
      nw: tmpl.nw || "Need",
      catatan: memoDetail || "",
      memo_detail: memoDetail || "",
    };

    if (p.onSave) p.onSave(item);
    if (p.onClose) p.onClose();
  }

  var catInfo = getCat(tmpl.kategori);

  return React.createElement(
    Modal,
    { open: p.open, onClose: p.onClose, title: " Catat Repeat Order Instan", width: 440 },
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 14 } },

      React.createElement(
        "div",
        { style: { background: T.tealDim, border: "1.5px solid " + T.teal + "40", padding: "14px 16px", borderRadius: 6, display: "flex", alignItems: "center", gap: 12 } },
        React.createElement("span", { style: { fontSize: 26 } }, catInfo.emoji),
        React.createElement(
          "div",
          null,
          React.createElement("div", { style: { fontSize: 16, fontWeight: 900, color: T.text } }, tmpl.keperluan),
          React.createElement("div", { style: { fontSize: 11, color: T.textSub, marginTop: 2 } }, tmpl.kategori + " - " + (tmpl.bayar || "Transfer"))
        )
      ),

      React.createElement(
        "div",
        { style: { background: T.surface, border: "1.5px solid " + T.border, padding: 14, borderRadius: 6, display: "flex", flexDirection: "column", gap: 6 } },
        React.createElement("label", { style: { fontSize: 11, color: T.teal, fontWeight: 800, textTransform: "uppercase" } }, " Nominal Harga (Dapat Diubah Jika Ada Perubahan Harga):"),
        React.createElement("input", {
          value: nominal,
          onChange: function (e) { setNominal(formatRupiahInput(e.target.value)); },
          style: { width: "100%", background: T.panel, border: "1.5px solid " + T.border, borderRadius: 8, padding: "8px 12px", fontSize: 18, fontWeight: 800, color: T.coral, outline: "none", boxSizing: "border-box" }
        }),
        React.createElement("div", { style: { fontSize: 10, color: T.textSub, fontStyle: "italic" } }, " Ubah angka di atas jika terjadi kenaikan atau penurunan harga.")
      ),

      React.createElement(DDatePicker, { label: "Tanggal Pengeluaran", value: tanggal, onChange: setTanggal }),

      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 5 } },
        React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase" } }, " Memo / Rincian Barang Spesifik"),
        React.createElement("textarea", {
          value: memoDetail,
          onChange: function (e) { setMemoDetail(e.target.value); },
          rows: 3,
          style: { width: "100%", background: T.panel, border: "1.5px solid " + T.border, borderRadius: 8, padding: 8, color: T.text, fontSize: 12, outline: "none", boxSizing: "border-box" }
        })
      ),

      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 10, paddingTop: 14, borderTop: "1px solid " + T.border } },
        React.createElement(Btn, { outline: true, color: T.textSub, onClick: p.onClose }, "Batal"),
        React.createElement(Btn, { color: T.teal, onClick: handleSave }, " Catat Pengeluaran Sekarang")
      )
    )
  );
}

// -- Edit Repeat Template Modal -----------------------------------------------
function EditRepeatTemplateModal(p) {
  if (!p.open || !p.template) return null;
  var tmpl = p.template;

  var _k = useState(""), keperluan = _k[0], setKeperluan = _k[1];
  var _nom = useState(""), nominal = _nom[0], setNominal = _nom[1];
  var _cat = useState("Makan & Minum"), kategori = _cat[0], setKategori = _cat[1];
  var _md = useState(""), memoDetail = _md[0], setMemoDetail = _md[1];

  useEffect(function () {
    if (tmpl) {
      setKeperluan(tmpl.keperluan || "");
      setNominal(formatRupiahInput(tmpl.nominal || 0));
      setKategori(tmpl.kategori || "Makan & Minum");
      setMemoDetail(tmpl.memo_detail || "");
    }
  }, [tmpl, p.open]);

  function handleSave() {
    var nom = parseRupiahInput(nominal);
    if (!keperluan.trim() || !nom || nom <= 0) return;

    var updated = {
      id: tmpl.id,
      keperluan: keperluan,
      kategori: kategori,
      nominal: nom,
      bayar: tmpl.bayar || "Transfer",
      nw: tmpl.nw || "Need",
      memo_detail: memoDetail,
    };

    if (window.Api && window.Api.saveRepeatTemplate) {
      window.Api.saveRepeatTemplate(updated);
    }
    if (p.onSaved) p.onSaved();
    if (p.onClose) p.onClose();
  }

  var allCatKeys = Object.keys(CATS).concat(Object.keys(window.customCats || {})).filter(function (v, i, a) { return a.indexOf(v) === i; });

  return React.createElement(
    Modal,
    { open: p.open, onClose: p.onClose, title: "  Edit Templat Repeat Order", width: 440 },
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 14 } },
      React.createElement(DInput, { label: "Nama Templat / Keperluan", value: keperluan, onChange: setKeperluan }),
      React.createElement(
        "div",
        { style: { background: T.surface, border: "1.5px solid " + T.teal + "50", padding: 14, borderRadius: 6, display: "flex", flexDirection: "column", gap: 6 } },
        React.createElement("label", { style: { fontSize: 11, color: T.teal, fontWeight: 800, textTransform: "uppercase" } }, "  Default Nominal Harga (Dapat Diubah Jika Harga Naik/Turun):"),
        React.createElement("input", {
          value: nominal,
          onChange: function (e) { setNominal(formatRupiahInput(e.target.value)); },
          style: { width: "100%", background: T.panel, border: "1.5px solid " + T.border, borderRadius: 8, padding: "8px 12px", fontSize: 18, fontWeight: 800, color: T.coral, outline: "none", boxSizing: "border-box" }
        }),
        React.createElement("div", { style: { fontSize: 10, color: T.textSub, fontStyle: "italic" } }, " Jika terjadi kenaikan atau penurunan harga permanen, perbarui nominal di atas.")
      ),
      React.createElement(DSelect, { label: "Kategori", value: kategori, onChange: setKategori, options: allCatKeys }),
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 5 } },
        React.createElement("label", { style: { fontSize: 11, color: T.textSub, fontWeight: 700, textTransform: "uppercase" } }, " Memo / Rincian Barang Spesifik"),
        React.createElement("textarea", {
          value: memoDetail,
          onChange: function (e) { setMemoDetail(e.target.value); },
          rows: 3,
          style: { width: "100%", background: T.panel, border: "1.5px solid " + T.border, borderRadius: 8, padding: 8, color: T.text, fontSize: 12, outline: "none", boxSizing: "border-box" }
        })
      ),
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 10, paddingTop: 14, borderTop: "1px solid " + T.border } },
        React.createElement(Btn, { outline: true, color: T.textSub, onClick: p.onClose }, "Batal"),
        React.createElement(Btn, { color: T.teal, onClick: handleSave }, " Simpan Perubahan Templat")
      )
    )
  );
}

// -- Repeat Order Modal (Template List) ----------------------------------------
function RepeatOrderModal(p) {
  if (!p.open) return null;
  var _tmpls = useState([]), templates = _tmpls[0], setTemplates = _tmpls[1];
  var _execTmpl = useState(null), execTmpl = _execTmpl[0], setExecTmpl = _execTmpl[1];
  var _editTmpl = useState(null), editTmpl = _editTmpl[0], setEditTmpl = _editTmpl[1];

  function loadTemplates() {
    if (window.Api && window.Api.getRepeatTemplates) {
      setTemplates(window.Api.getRepeatTemplates());
    }
  }

  useEffect(function () {
    if (p.open) loadTemplates();
  }, [p.open]);

  function handleDelete(id) {
    if (window.Api && window.Api.deleteRepeatTemplate) {
      window.Api.deleteRepeatTemplate(id);
      loadTemplates();
    }
  }

  return React.createElement(
    React.Fragment,
    null,
    React.createElement(
      Modal,
      { open: p.open, onClose: p.onClose, title: " Repeat Order (Belanja Berulang Cepat)", width: 540 },
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 16 } },
        React.createElement(
          "div",
          { style: { fontSize: 12, color: T.textSub, lineHeight: 1.4 } },
          "Pilih belanjaan rutin Anda di bawah ini untuk mencatat transaksi secara instan. Klik ikon pensil   jika ingin memperbarui harga templat jika terjadi kenaikan/penurunan harga."
        ),
        React.createElement(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 10, maxHeight: 340, overflowY: "auto", paddingRight: 4 } },
          templates.map(function (tmpl) {
            var catInfo = getCat(tmpl.kategori);
            return React.createElement(
              "div",
              {
                key: tmpl.id,
                style: {
                  background: T.surface, border: "1.5px solid " + T.border, borderRadius: 6, padding: "12px 16px",
                  display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12
                }
              },
              React.createElement(
                "div",
                { style: { display: "flex", alignItems: "center", gap: 12, flex: 1, minWidth: 0 } },
                React.createElement("span", { style: { fontSize: 24 } }, catInfo.emoji),
                React.createElement(
                  "div",
                  { style: { flex: 1, minWidth: 0 } },
                  React.createElement("div", { style: { fontSize: 14, fontWeight: 800, color: T.text } }, tmpl.keperluan),
                  React.createElement("div", { style: { fontSize: 11, color: T.textSub, marginTop: 2 } }, tmpl.kategori + " - " + fmt(tmpl.nominal)),
                  tmpl.memo_detail ? React.createElement("div", { style: { fontSize: 10, color: T.teal, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }, "" + tmpl.memo_detail.replace(/\n/g, ", ")) : null
                )
              ),
              React.createElement(
                "div",
                { style: { display: "flex", alignItems: "center", gap: 6 } },
                React.createElement(
                  Btn,
                  {
                    color: T.teal,
                    onClick: function () { setExecTmpl(tmpl); },
                    style: { padding: "6px 12px", fontSize: 12 }
                  },
                  " Pesan Ulang"
                ),
                React.createElement(
                  "button",
                  {
                    onClick: function () { setEditTmpl(tmpl); },
                    title: "Edit Templat (Harga / Nama)",
                    style: { background: T.card, border: "1px solid " + T.border, color: T.textSub, width: 28, height: 28, borderRadius: 6, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }
                  },
                  ""
                ),
                React.createElement(
                  "button",
                  {
                    onClick: function () { handleDelete(tmpl.id); },
                    title: "Hapus Templat",
                    style: { background: T.coralDim, border: "1px solid " + T.coral + "30", color: T.coral, width: 28, height: 28, borderRadius: 6, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }
                  },
                  "X"
                )
              )
            );
          })
        ),
        React.createElement(
          "div",
          { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, paddingTop: 14, borderTop: "1px solid " + T.border } },
          React.createElement(
            Btn,
            {
              outline: true, color: T.teal,
              onClick: function () { if (p.onOpenAddExpense) p.onOpenAddExpense(); p.onClose(); }
            },
            "+ Buat Templat Baru Dari Form"
          ),
          React.createElement(Btn, { outline: true, color: T.textSub, onClick: p.onClose }, "Tutup")
        )
      )
    ),

    React.createElement(QuickExecuteRepeatModal, {
      open: !!execTmpl,
      template: execTmpl,
      onClose: function () { setExecTmpl(null); },
      onSave: function (item) {
        if (p.onSaveExpense) p.onSaveExpense(item);
        setExecTmpl(null);
        p.onClose();
      }
    }),

    React.createElement(EditRepeatTemplateModal, {
      open: !!editTmpl,
      template: editTmpl,
      onClose: function () { setEditTmpl(null); },
      onSaved: function () {
        loadTemplates();
      }
    })
  );
}

// -- Zakat & Donasi Full Page View ---------------------------------------------
function ZakatView(p) {
  var paydayDate = p.paydayDate || 28;
  var curPeriod = getFinancialPeriod(new Date(), paydayDate);

  var cycleIncomeList = (p.income || []).filter(function (i) {
    return getFinancialPeriod(i.tanggal || i.date, paydayDate).cycleKey === curPeriod.cycleKey;
  });
  var cycleIncomeTotal = cycleIncomeList.reduce(function (s, i) { return s + (i.nominal || 0); }, 0);

  var totalAllIncome = (p.income || []).reduce(function (s, i) { return s + (i.nominal || 0); }, 0);
  var totalAllExpense = (p.expenses || []).reduce(function (s, e) { return s + (e.nominal || 0); }, 0);
  var netCash = Math.max(0, totalAllIncome - totalAllExpense);
  var totalSavings = (p.savings || []).filter(function (s) { return s.tipe === "setoran"; }).reduce(function (a, s) { return a + s.nominal; }, 0) -
                     (p.savings || []).filter(function (s) { return s.tipe === "penarikan"; }).reduce(function (a, s) { return a + s.nominal; }, 0);
  var totalWealth = netCash + Math.max(0, totalSavings);

  var zakatHistory = (p.expenses || []).filter(function (e) {
    var kat = (e.kategori || "").toLowerCase();
    var kep = (e.keperluan || "").toLowerCase();
    return kat.indexOf("zakat") >= 0 || kat.indexOf("donasi") >= 0 ||
           kep.indexOf("zakat") >= 0 || kep.indexOf("donasi") >= 0 || kep.indexOf("sedekah") >= 0;
  }).sort(function (a, b) { return (b.tanggal || "").localeCompare(a.tanggal || ""); });
  var totalZakatPaid = zakatHistory.reduce(function (s, e) { return s + (e.nominal || 0); }, 0);

  var _useAutoInc = useState(true), useAutoInc = _useAutoInc[0], setUseAutoInc = _useAutoInc[1];
  var _manualInc = useState(formatRupiahInput(cycleIncomeTotal || 8000000)), manualInc = _manualInc[0], setManualInc = _manualInc[1];
  var _profesiPct = useState(2.5), profesiPct = _profesiPct[0], setProfesiPct = _profesiPct[1];
  var _payMethod = useState("Transfer"), payMethod = _payMethod[0], setPayMethod = _payMethod[1];

  var effectiveIncome = useAutoInc ? cycleIncomeTotal : parseRupiahInput(manualInc);
  var nisabProfesiMonthly = 6859394;
  var meetsNisabProfesi = effectiveIncome >= nisabProfesiMonthly;
  var zakatProfesiNominal = Math.round(effectiveIncome * (profesiPct / 100));

  function recordExpense(title, nominal, memo) {
    if (!nominal || nominal <= 0) return;
    var now = new Date();
    var parts = todayStr().split("/");
    var y = parseInt(parts[2], 10) || now.getFullYear();
    var m = (parseInt(parts[1], 10) || (now.getMonth() + 1)) - 1;
    var item = {
      id: uid(), month_id: mkKey(y, m), year: y, month: m,
      tanggal: todayStr(), keperluan: title, kategori: "Donasi & Zakat",
      nominal: nominal, bayar: payMethod || "Transfer", nw: "Need", memo_detail: memo
    };
    if (p.onSaveExpense) p.onSaveExpense(item);
    if (p.showToast) p.showToast("Berhasil mencatat " + title + " (" + fmt(nominal) + ") ke Pengeluaran!", "success");
  }

  return React.createElement(
    "div",
    { className: "notion-page-canvas" },

    // Page Icon removed
    React.createElement("h1", { className: "notion-h1" }, "Kalkulator Zakat"),

    React.createElement(
      "div",
      { className: "notion-callout", style: { marginBottom: 24 } },
      React.createElement("div", { style: { fontWeight: 600, marginBottom: 4 } }, "Tentang Ketentuan Zakat Penghasilan"),
      React.createElement(
        "div",
        { style: { fontSize: 13, color: "#787774", lineHeight: 1.5 } },
        "Nisab zakat profesi/penghasilan bulanan setara dengan 85 gram emas per tahun (standar BAZNAS: ",
        React.createElement("strong", { style: { color: "#37352F" } }, fmt(nisabProfesiMonthly)),
        "/bulan). Kadar zakat yang wajib dikeluarkan adalah 2,5% jika penghasilan telah mencapai atau melebihi nisab."
      )
    ),

    React.createElement(
      "div",
      { className: "notion-props-grid", style: { marginBottom: 24 } },
      React.createElement(
        "div",
        { className: "notion-prop-row" },
        React.createElement("span", { className: "notion-prop-label" }, "Pemasukan Siklus"),
        React.createElement("span", { className: "notion-prop-value" },
          React.createElement("span", { className: "notion-tag notion-tag-green" }, fmt(cycleIncomeTotal))
        )
      ),
      React.createElement(
        "div",
        { className: "notion-prop-row" },
        React.createElement("span", { className: "notion-prop-label" }, "Sudah Disalurkan"),
        React.createElement("span", { className: "notion-prop-value" },
          React.createElement("span", { className: "notion-tag notion-tag-blue" }, fmt(totalZakatPaid))
        )
      ),
      React.createElement(
        "div",
        { className: "notion-prop-row" },
        React.createElement("span", { className: "notion-prop-label" }, "Status Nisab"),
        React.createElement("span", { className: "notion-prop-value" },
          meetsNisabProfesi
            ? React.createElement("span", { className: "notion-tag notion-tag-green" }, "Wajib Zakat")
            : React.createElement("span", { className: "notion-tag notion-tag-yellow" }, "Belum Wajib (Dianjurkan Sedekah)")
        )
      )
    ),

    React.createElement(
      "div",
      { style: { maxWidth: 520, marginBottom: 32 } },

      React.createElement(
        "div",
        { style: { display: "flex", gap: 12, marginBottom: 16 } },
        React.createElement(
          "button",
          {
            type: "button",
            className: "notion-tab-btn " + (useAutoInc ? "is-active" : ""),
            onClick: function () { setUseAutoInc(true); }
          },
          "Pakai Pemasukan Siklus"
        ),
        React.createElement(
          "button",
          {
            type: "button",
            className: "notion-tab-btn " + (!useAutoInc ? "is-active" : ""),
            onClick: function () { setUseAutoInc(false); }
          },
          "Input Manual"
        )
      ),

      !useAutoInc && React.createElement(
        "div",
        { style: { marginBottom: 16 } },
        React.createElement("label", { style: { display: "block", fontSize: 13, color: "#787774", marginBottom: 6 } }, "Penghasilan Bulanan (Rp)"),
        React.createElement("input", {
          type: "text",
          value: manualInc,
          onChange: function (e) { setManualInc(formatRupiahInput(e.target.value)); },
          placeholder: "Contoh: 8.000.000",
          style: {
            width: "100%", padding: "8px 12px", border: "1px solid #E3E2E0",
            borderRadius: 4, fontSize: 14, outline: "none", boxSizing: "border-box"
          }
        })
      ),

      React.createElement(
        "div",
        { style: { marginBottom: 16 } },
        React.createElement("label", { style: { display: "block", fontSize: 13, color: "#787774", marginBottom: 6 } }, "Persentase Zakat (%)"),
        React.createElement("input", {
          type: "number",
          step: "0.1",
          min: "0.1",
          max: "100",
          value: profesiPct,
          onChange: function (e) {
            var val = parseFloat(e.target.value);
            setProfesiPct(isNaN(val) ? 0 : val);
          },
          style: {
            width: 100, padding: "8px 12px", border: "1px solid #E3E2E0",
            borderRadius: 4, fontSize: 14, outline: "none", boxSizing: "border-box"
          }
        })
      ),

      React.createElement(
        "div",
        { style: { marginBottom: 16 } },
        React.createElement("label", { style: { display: "block", fontSize: 13, color: "#787774", marginBottom: 6 } }, "Metode Pembayaran"),
        React.createElement(
          "select",
          {
            value: payMethod,
            onChange: function (e) { setPayMethod(e.target.value); },
            style: {
              width: "100%", padding: "8px 12px", border: "1px solid #E3E2E0",
              borderRadius: 4, fontSize: 14, outline: "none", background: "#FFFFFF",
              boxSizing: "border-box", cursor: "pointer"
            }
          },
          ["Transfer", "M-Banking", "E-Wallet", "Cash", "QRIS"].map(function (m) {
            return React.createElement("option", { key: m, value: m }, m);
          })
        )
      ),

      React.createElement(
        "div",
        {
          className: "notion-callout",
          style: {
            background: meetsNisabProfesi ? "#DBEDDB" : "#F7F6F3",
            marginBottom: 20
          }
        },
        React.createElement("div", { style: { fontSize: 13, color: meetsNisabProfesi ? "#1C3829" : "#787774", marginBottom: 4 } },
          meetsNisabProfesi ? "Kewajiban Zakat (" + profesiPct + "%)" : "Anjuran Sedekah (" + profesiPct + "%)"
        ),
        React.createElement("div", {
          style: { fontSize: 32, fontWeight: 700, color: meetsNisabProfesi ? "#1C3829" : "#37352F" }
        }, fmt(zakatProfesiNominal)),
        React.createElement("div", { style: { fontSize: 12, color: "#787774", marginTop: 4 } },
          profesiPct + "% x " + fmt(effectiveIncome)
        )
      ),

      React.createElement(
        "button",
        {
          type: "button",
          className: "notion-primary-btn",
          disabled: zakatProfesiNominal <= 0,
          onClick: function () {
            var title = (meetsNisabProfesi ? "Zakat Penghasilan" : "Sedekah Penghasilan") + " (" + curPeriod.monthName + ")";
            recordExpense(title, zakatProfesiNominal, "Perhitungan " + profesiPct + "% dari pemasukan " + fmt(effectiveIncome));
          },
          style: { width: "100%" }
        },
        "Salurkan & Catat ke Pengeluaran (" + fmt(zakatProfesiNominal) + ")"
      )
    ),

    React.createElement("h2", { className: "notion-h2" }, "Riwayat Penyaluran"),

    zakatHistory.length > 0
      ? React.createElement(
          "div",
          { className: "notion-table-container" },
          React.createElement(
            "table",
            { className: "notion-table" },
            React.createElement(
              "thead",
              null,
              React.createElement(
                "tr",
                null,
                React.createElement("th", null, "Keperluan"),
                React.createElement("th", { style: { textAlign: "right" } }, "Jumlah"),
                React.createElement("th", null, "Tanggal"),
                React.createElement("th", null, "Metode")
              )
            ),
            React.createElement(
              "tbody",
              null,
              zakatHistory.map(function (item, idx) {
                return React.createElement(
                  "tr",
                  { key: item.id || idx },
                  React.createElement("td", { style: { fontWeight: 500 } }, item.keperluan || "Zakat/Donasi"),
                  React.createElement("td", { style: { textAlign: "right", fontWeight: 600, color: "#1C3829" } }, fmt(item.nominal || 0)),
                  React.createElement("td", { style: { color: "#787774" } }, item.tanggal || "-"),
                  React.createElement("td", null,
                    React.createElement("span", { className: "notion-tag notion-tag-gray" }, item.bayar || "Transfer")
                  )
                );
              })
            )
          )
        )
      : React.createElement(
          "div",
          { className: "notion-callout", style: { textAlign: "center", padding: 32, color: "#787774" } },
          "Belum ada riwayat penyaluran zakat atau sedekah."
        )
  );
}
// -- Skeleton Shimmer Loading Screen ------------------------------------------
function LoadingSkeleton() {
  return React.createElement(
    "div",
    { className: "nb-skel-page", role: "status", "aria-label": "Memuat data keuangan" },
    React.createElement(
      "div",
      { className: "nb-skel-sidebar" },
      React.createElement("div", { className: "nb-skel-bar", style: { width: "68%", height: 22, marginBottom: 20 } }),
      [0, 1, 2, 3, 4, 5, 6].map(function (i) {
        return React.createElement("div", { key: i, className: "nb-skel-bar", style: { width: (i === 0 ? "100%" : (70 + (i % 3) * 10) + "%"), height: 28, marginBottom: 8, borderRadius: 8 } });
      })
    ),
    React.createElement(
      "div",
      { className: "nb-skel-main" },
      React.createElement(
        "div",
        { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 18 } },
        React.createElement("div", { className: "nb-skel-bar", style: { width: 220, height: 34, borderRadius: 10 } }),
        React.createElement(
          "div",
          { style: { display: "flex", gap: 8 } },
          React.createElement("div", { className: "nb-skel-bar", style: { width: 92, height: 34, borderRadius: 10 } }),
          React.createElement("div", { className: "nb-skel-bar", style: { width: 78, height: 34, borderRadius: 10 } }),
          React.createElement("div", { className: "nb-skel-bar", style: { width: 82, height: 34, borderRadius: 10 } })
        )
      ),
      React.createElement(
        "div",
        { className: "nb-skel-grid" },
        [0, 1, 2, 3].map(function (i) {
          return React.createElement(
            "div",
            { key: i, className: "nb-skel-card" },
            React.createElement("div", { className: "nb-skel-bar", style: { width: "42%", height: 12, marginBottom: 10 } }),
            React.createElement("div", { className: "nb-skel-bar", style: { width: "74%", height: 26, marginBottom: 12 } }),
            React.createElement("div", { className: "nb-skel-bar", style: { width: "100%", height: 20, borderRadius: 6 } })
          );
        })
      ),
      React.createElement(
        "div",
        { className: "nb-skel-card", style: { marginTop: 22, padding: 18 } },
        React.createElement("div", { className: "nb-skel-bar", style: { width: 190, height: 18, marginBottom: 14 } }),
        [0, 1, 2, 3, 4].map(function (i) {
          return React.createElement("div", { key: i, className: "nb-skel-bar", style: { width: "100%", height: 26, marginBottom: 10, borderRadius: 6 } });
        })
      )
    )
  );
}

function App() {
  var _u = useState(null), user = _u[0], setUser = _u[1];
  var _cs = useState(true), checkingSession = _cs[0], setCheckingSession = _cs[1];
  var _ld = useState(true), loading = _ld[0], setLoading = _ld[1];
  var _ex = useState([]), expenses = _ex[0], setExpenses = _ex[1];
  var _inc = useState([]), income = _inc[0], setIncome = _inc[1];
  var _sa = useState([]), savings = _sa[0], setSavings = _sa[1];
  var _vw = useState("dashboard"), view = _vw[0], setView = _vw[1];
  var _sef = useState(false), showExpForm = _sef[0], setSEF = _sef[1];
  var _sif = useState(false), showIncForm = _sif[0], setSIF = _sif[1];
  var _ssf = useState(false), showSavForm = _ssf[0], setSSF = _ssf[1];
  var _stf = useState(false), showTransferModal = _stf[0], setSTF = _stf[1];
  var _syncSt = useState("synced"), syncStatus = _syncSt[0], setSyncStatus = _syncSt[1];
  var _eex = useState(null), editingExp = _eex[0], setEditExp = _eex[1];
  var _ein = useState(null), editingInc = _ein[0], setEditInc = _ein[1];
  var _esv = useState(null), editingSav = _esv[0], setEditSav = _esv[1];
  var _dst = useState("setoran"), defaultSavTipe = _dst[0], setDST = _dst[1];
  var _dt = useState(null), deleteTarget = _dt[0], setDT = _dt[1];
  var _pm = useState(window.privacyMode || false), privacyMode = _pm[0], setPrivacyMode = _pm[1];
  var _thm = useState(function () { return !!window.darkMode; }), isDark = _thm[0], setIsDark = _thm[1];
  var _sro = useState(false), showRepeatModal = _sro[0], setShowRepeatModal = _sro[1];
  var _sbo = useState(false), sidebarOpen = _sbo[0], setSidebarOpen = _sbo[1];
  var _scpm = useState(false), showChangePwModal = _scpm[0], setShowChangePwModal = _scpm[1];
  var _ipr = useState(false), isPasswordRecovery = _ipr[0], setIsPasswordRecovery = _ipr[1];
  var _pc = useState(function () {
    return (window.Api && window.Api.getPinLock) ? window.Api.getPinLock() : { enabled: false, hash: "", salt: "" };
  }), pinCfg = _pc[0], setPinCfg = _pc[1];
  var _pu = useState(false), pinUnlocked = _pu[0], setPinUnlocked = _pu[1];
  var _spm = useState(false), showPinModal = _spm[0], setShowPinModal = _spm[1];
  var _rtx = useState(""), recentTxId = _rtx[0], setRecentTxId = _rtx[1];
  var recentTimerRef = React.useRef(null);
  var flashRecentRow = useCallback(function (id) {
    if (!id) return;
    setRecentTxId(String(id));
    if (recentTimerRef.current) clearTimeout(recentTimerRef.current);
    recentTimerRef.current = setTimeout(function () { setRecentTxId(""); }, 1800);
  }, []);
  var _pdd = useState(function () {
    try {
      var saved = localStorage.getItem("keuangan_payday_date");
      return saved ? parseInt(saved, 10) : 28;
    } catch (e) {
      return 28;
    }
  });
  var paydayDate = _pdd[0], setPaydayDate = _pdd[1];
  var _dpm = useState(getDefaultPayMethod), defaultPayMethod = _dpm[0], setDefaultPayMethod = _dpm[1];
  var tk = useToast();

  var updateDefaultPayMethod = useCallback(function (method) {
    var clean = String(method || "Transfer").trim() || "Transfer";
    setDefaultPayMethod(clean);
    if (window.Api && window.Api.saveDefaultPayMethod) {
      window.Api.saveDefaultPayMethod(clean);
    } else {
      try { localStorage.setItem("kq_default_pay_method", clean); } catch (e) {}
    }
    tk.show("Default metode pembayaran diubah ke " + clean + "!", "success");
  }, [tk]);

  var updatePaydayDate = useCallback(function (newDate) {
    var val = Math.min(31, Math.max(1, parseInt(newDate, 10) || 28));
    setPaydayDate(val);
    try {
      localStorage.setItem("keuangan_payday_date", String(val));
    } catch (e) {}
    tk.show("Tanggal gajian diatur ke tanggal " + val, "success");
  }, [tk]);

  var togglePrivacyMode = function () {
    var next = !privacyMode;
    window.privacyMode = next;
    setPrivacyMode(next);
    try {
      localStorage.setItem("keuangan_privacy_mode", next ? "true" : "false");
    } catch (e) {}
    tk.show(next ? "Mode Privasi Aktif (Nominal Disamarkan)" : "Mode Privasi Nonaktif", "info");
  };

  var toggleTheme = useCallback(function () {
    var next = !isDark;
    setIsDark(next);
    applyTheme(next);
    tk.show(next ? "Mode Gelap aktif" : "Mode Terang aktif", "info");
  }, [isDark, tk]);

  useEffect(function () {
    applyTheme(isDark);
  }, []);

  useEffect(function () {
    var hasRecoveryHash = typeof window !== "undefined" && window.location && window.location.hash && window.location.hash.indexOf("type=recovery") >= 0;
    if (hasRecoveryHash) {
      setIsPasswordRecovery(true);
      setShowChangePwModal(true);
    }

    var sub = null;
    if (window.Api && window.Api.onAuthStateChange) {
      sub = window.Api.onAuthStateChange(function (event, session) {
        if (event === "PASSWORD_RECOVERY") {
          setIsPasswordRecovery(true);
          setShowChangePwModal(true);
          if (session && session.user) {
            var ru = session.user;
            var rmeta = ru.user_metadata || {};
            var runame = rmeta.username || (ru.email ? ru.email.split("@")[0] : "user");
            setUser({ id: ru.id, username: runame, name: rmeta.name || "", email: ru.email });
            setCheckingSession(false);
          }
        }
      });
    }

    window.Api.getSession().then(function (u) {
      if (u) setUser(u);
      setCheckingSession(false);
    }).catch(function () {
      setCheckingSession(false);
    });

    return function () {
      if (sub && typeof sub.unsubscribe === "function") {
        try { sub.unsubscribe(); } catch (e) {}
      }
    };
  }, []);

  // Force document body background to match theme tokens directly in DOM
  useEffect(function () {
    if (typeof document !== "undefined" && document.body) {
      document.body.style.background = T.bg;
      document.body.style.color = T.text;
    }
  }, []);

  useEffect(function () {
    if (!user) { setLoading(false); return; }
    setLoading(true);
    window.Api.fetchAll().then(function (data) {
      setExpenses(data.expenses || []);
      setIncome(data.income || []);
      setSavings(data.savings || []);
      setLoading(false);
    }).catch(function (e) {
      tk.show(e.message || "Gagal memuat data.", "error");
      setLoading(false);
    });

    if (window.Api && window.Api.getCustomCategories) {
      window.Api.getCustomCategories().then(function (cats) {
        if (cats && typeof cats === "object") {
          window.customCats = Object.assign({}, window.customCats || {}, cats);
        }
      }).catch(function () {});
    }

    if (window.Api && window.Api.syncPinLockFromCloud) {
      window.Api.syncPinLockFromCloud().then(function (cfg) {
        if (cfg && typeof cfg === "object") setPinCfg(cfg);
      }).catch(function () {});
    }

    if (window.Api && window.Api.syncDefaultPayMethodFromCloud) {
      window.Api.syncDefaultPayMethodFromCloud().then(function (val) {
        if (val && typeof val === "string") setDefaultPayMethod(val);
      }).catch(function () {});
    }
  }, [user]);

  var handleAuth = useCallback(function (u) {
    setPinUnlocked(true);
    setUser(u);
  }, []);
  var handleLogout = useCallback(function () {
    window.Api.logout().finally(function () {
      setUser(null); setPinUnlocked(false); setExpenses([]); setIncome([]); setSavings([]); setView("dashboard");
    });
  }, []);
  var handleForgotPinLogout = useCallback(function () {
    if (window.Api && window.Api.clearLocalPinLock) window.Api.clearLocalPinLock();
    setPinCfg({ enabled: false, hash: "", salt: "" });
    window.Api.logout().finally(function () {
      setUser(null); setPinUnlocked(false); setExpenses([]); setIncome([]); setSavings([]); setView("dashboard");
      tk.show("Silakan login ulang menggunakan email & password.", "info");
    });
  }, [tk]);

  var saveExpense = useCallback(function (item) {
    window.Api.saveExpense(item).then(function (saved) {
      setExpenses(function (p) { return p.some(function (e) { return e.id === saved.id; }) ? p.map(function (e) { return e.id === saved.id ? saved : e; }) : [].concat(p, [saved]); });
      flashRecentRow(saved.id);

      var catLower = (saved.kategori || "").toLowerCase();
      var reqLower = (saved.keperluan || "").toLowerCase();
      var isFromSaving = String(saved.id || "").indexOf("exp_sav_") === 0;
      if (!isFromSaving && (catLower.indexOf("tabungan") >= 0 || catLower.indexOf("investasi") >= 0 || reqLower.indexOf("tabungan") >= 0)) {
        var autoId = "sav_auto_" + saved.id;
        var savedLocMap = (window.Api && window.Api._getSavingLocMap) ? window.Api._getSavingLocMap() : {};
        var existingAutoLoc = (window.Api && window.Api._extractLocStr) ? window.Api._extractLocStr(savedLocMap[autoId]) : "";
        var targetAutoLoc = existingAutoLoc || "KROM";
        var autoSav = {
          id: autoId,
          tipe: "setoran",
          lokasi: targetAutoLoc,
          tanggal: saved.tanggal,
          nominal: saved.nominal,
          catatan: "Otomatis dari Pengeluaran: " + saved.keperluan + (saved.memo_detail ? (" (" + saved.memo_detail.replace(/\n/g, ", ") + ")") : "")
        };
        window.Api.saveSaving(autoSav).then(function (savedSav) {
          setSavings(function (p) {
            return p.some(function (s) { return s.id === savedSav.id; }) ? p.map(function (s) { return s.id === savedSav.id ? savedSav : s; }) : [savedSav].concat(p);
          });
          tk.show(" Pengeluaran Tabungan otomatis dicatat ke Tabel Tabungan (" + targetAutoLoc + ")!", "success");
        }).catch(function () {});
      }
    }).catch(function (e) { tk.show(e.message || "Gagal menyimpan pengeluaran.", "error"); });
    setEditExp(null);
  }, []);

  var saveIncome = useCallback(function (item) {
    window.Api.saveIncome(item).then(function (saved) {
      setIncome(function (p) { return p.some(function (i) { return i.id === saved.id; }) ? p.map(function (i) { return i.id === saved.id ? saved : i; }) : [].concat(p, [saved]); });
      flashRecentRow(saved.id);
    }).catch(function (e) { tk.show(e.message || "Gagal menyimpan pemasukan.", "error"); });
    setEditInc(null);
  }, [flashRecentRow, tk]);

  var handleTransferSavings = useCallback(function (itemOut, itemIn) {
    setSyncStatus("syncing");
    window.Api.saveSaving(itemOut).then(function (savedOut) {
      window.Api.saveSaving(itemIn).then(function (savedIn) {
        setSavings(function (p) { return [savedIn, savedOut].concat(p); });
        setSyncStatus("synced");
        tk.show("Sukses mentransfer dana antar rekening tabungan!", "success");
      }).catch(function () {
        setSyncStatus("error");
        tk.show("Gagal mencatat setoran transfer.", "error");
      });
    }).catch(function () {
      setSyncStatus("error");
      tk.show("Gagal memproses transfer.", "error");
    });
  }, [tk]);
  var saveSaving = useCallback(function (item) {
    window.Api.saveSaving(item).then(function (saved) {
      setSavings(function (p) { return p.some(function (s) { return s.id === saved.id; }) ? p.map(function (s) { return s.id === saved.id ? saved : s; }) : [].concat(p, [saved]); });
      flashRecentRow(saved.id);

      var savIdStr = String(saved.id || "");
      var isAutoFromExp = savIdStr.indexOf("sav_auto_") === 0;
      var noteLower = (saved.catatan || "").toLowerCase();
      var isTransfer = noteLower.indexOf("transfer ke ") === 0 || noteLower.indexOf("transfer dari ") === 0 || noteLower.indexOf("[transfer]") >= 0;

      if (!isAutoFromExp && !isTransfer) {
        var pairedExpId = "exp_sav_" + savIdStr;
        if (saved.tipe === "setoran") {
          var locLabel = saved.lokasi || item.lokasi || "KROM";
          var savDateParts = String(saved.tanggal || "").split("/");
          var savY = savDateParts.length === 3 ? (parseInt(savDateParts[2], 10) || new Date().getFullYear()) : new Date().getFullYear();
          var savM = savDateParts.length === 3 ? ((parseInt(savDateParts[1], 10) || 1) - 1) : new Date().getMonth();
          var autoExp = {
            id: pairedExpId,
            month_id: mkKey(savY, savM),
            year: savY,
            month: savM,
            tanggal: saved.tanggal,
            keperluan: saved.catatan && saved.catatan.trim() ? saved.catatan.trim() : ("Tabungan " + locLabel),
            kategori: "Tabungan",
            nominal: saved.nominal,
            bayar: "Transfer",
            nw: "Need",
            memo_detail: "Otomatis dari Setoran Tabungan (" + locLabel + ")"
          };
          window.Api.saveExpense(autoExp).then(function (savedExp) {
            setExpenses(function (p) {
              return p.some(function (e) { return e.id === savedExp.id; }) ? p.map(function (e) { return e.id === savedExp.id ? savedExp : e; }) : [savedExp].concat(p);
            });
            tk.show("Setoran tabungan otomatis dicatat ke Pengeluaran (" + locLabel + ")!", "success");
          }).catch(function () {});
        } else {
          window.Api.deleteExpense(pairedExpId).then(function () {
            setExpenses(function (p) { return p.filter(function (e) { return e.id !== pairedExpId; }); });
          }).catch(function () {});
        }
      }
    }).catch(function (e) { tk.show(e.message || "Gagal menyimpan tabungan.", "error"); });
    setEditSav(null);
  }, [tk]);

  var confirmDelete = function () {
    if (!deleteTarget) return;
    var id = deleteTarget.id, type = deleteTarget.type;
    setDT(null);
    if (type === "expense") {
      window.Api.deleteExpense(id).then(function () {
        setExpenses(function (p) { return p.filter(function (e) { return e.id !== id; }); });
        var autoSavId = "sav_auto_" + id;
        window.Api.deleteSaving(autoSavId).then(function () {
          setSavings(function (p) { return p.filter(function (s) { return s.id !== autoSavId; }); });
        }).catch(function () {});
        tk.show("Transaksi pengeluaran dihapus", "info");
      }).catch(function (e) { tk.show(e.message || "Gagal menghapus.", "error"); });
    } else if (type === "income") {
      window.Api.deleteIncome(id).then(function () {
        setIncome(function (p) { return p.filter(function (i) { return i.id !== id; }); });
        tk.show("Transaksi pemasukan dihapus", "info");
      }).catch(function (e) { tk.show(e.message || "Gagal menghapus.", "error"); });
    } else if (type === "saving") {
      window.Api.deleteSaving(id).then(function () {
        setSavings(function (p) { return p.filter(function (s) { return s.id !== id; }); });
        var pairedExpId = "exp_sav_" + String(id || "");
        window.Api.deleteExpense(pairedExpId).then(function () {
          setExpenses(function (p) { return p.filter(function (e) { return e.id !== pairedExpId; }); });
        }).catch(function () {});
        tk.show("Mutasi tabungan dihapus", "info");
      }).catch(function (e) { tk.show(e.message || "Gagal menghapus.", "error"); });
    }
  };

  if (checkingSession) return React.createElement("div", { style: { background: T.bg, width: "100vw", height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16, fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" } }, React.createElement(SmartWalletLogo, { size: 48 }), React.createElement("div", { style: { fontSize: 16, color: T.textSub, fontWeight: 600 } }, "Memeriksa sesi..."));
  if (!user) return React.createElement(AuthScreen, { onAuth: handleAuth });
  if (pinCfg && pinCfg.enabled && !pinUnlocked && !isPasswordRecovery) {
    return React.createElement(PinLockScreen, {
      user: user,
      pinCfg: pinCfg,
      onUnlock: function () { setPinUnlocked(true); },
      onForgotPinLogout: handleForgotPinLogout
    });
  }
  if (loading) return React.createElement(LoadingSkeleton);

  return React.createElement(
    "div",
    {
      className: "notion-workspace-container",
      style: {
        background: T.bg,
        width: "100vw",
        height: "100vh",
        display: "flex",
        overflow: "hidden",
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        color: T.text
      }
    },
    // Backdrop for mobile when sidebar is open
    sidebarOpen && React.createElement("div", {
      className: "notion-sidebar-backdrop",
      onClick: function () { setSidebarOpen(false); }
    }),
    // The Notion Sidebar (Opsi 1)
    React.createElement(NotionSidebar, {
      view: view,
      onView: setView,
      isOpenMobile: sidebarOpen,
      onCloseMobile: function () { setSidebarOpen(false); },
      user: user,
      onLogout: handleLogout,
      privacyMode: privacyMode,
      onTogglePrivacy: togglePrivacyMode,
      isDark: isDark,
      onToggleTheme: toggleTheme,
      paydayDate: paydayDate,
      onPromptPayday: function () {
        var res = prompt("Masukkan Tanggal Siklus Gajian (1 - 31):", String(paydayDate));
        if (res !== null && res.trim()) {
          updatePaydayDate(res);
        }
      },
      onOpenChangePassword: function () { setIsPasswordRecovery(false); setShowChangePwModal(true); },
      pinEnabled: !!(pinCfg && pinCfg.enabled),
      onOpenPinSettings: function () { setShowPinModal(true); },
      defaultPayMethod: defaultPayMethod,
      onChangeDefaultPayMethod: updateDefaultPayMethod,
      syncStatus: syncStatus
    }),
    // Workspace Document Main Area
    React.createElement(
      "div",
      { style: { flex: 1, height: "100%", display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 } },
      React.createElement(MobileHeader, {
        onToggleSidebar: function () { setSidebarOpen(!sidebarOpen); },
        currentView: view
      }),
      React.createElement(
        "main",
        { style: { flex: 1, overflowY: "auto", overflowX: "hidden", display: "flex", flexDirection: "column" } },
      React.createElement(
        "div",
        { key: "page-" + view, className: "anim-page-enter", style: { flex: 1, display: "flex", flexDirection: "column", minWidth: 0 } },
      (function () {
        if (view === "dashboard") return React.createElement(DashboardView, {
          onNavigate: setView,
          key: "view-dash",
          expenses: expenses,
          income: income,
          savings: savings,
          paydayDate: paydayDate,
          onUpdatePayday: updatePaydayDate,
      syncStatus: syncStatus,
          onSaveExpense: saveExpense,
          showToast: tk.show,
          onAddIncome: function () { setEditInc(null); setSIF(true); },
          onAddExpense: function () { setEditExp(null); setSEF(true); },
          onAddSaving: function (t) { setDST(t || "setoran"); setEditSav(null); setSSF(true); }
        });
        if (view === "pemasukan") return React.createElement(PemasukanView, { key: "view-inc", highlightId: recentTxId, income: income, paydayDate: paydayDate, onAdd: function () { setEditInc(null); setSIF(true); }, onEdit: function (item) { setEditInc(item); setSIF(true); }, onDelete: function (id) { setDT({ type: "income", id: id }); } });
        if (view === "pengeluaran") return React.createElement(PengeluaranView, { key: "view-exp", highlightId: recentTxId, expenses: expenses, paydayDate: paydayDate, onAdd: function () { setEditExp(null); setSEF(true); }, onEdit: function (item) { setEditExp(item); setSEF(true); }, onDelete: function (id, item) { var lbl = item ? (item.keperluan + " (" + fmt(item.nominal) + ")") : ""; setDT({ type: "expense", id: id, label: lbl }); }, onOpenRepeat: function () { setShowRepeatModal(true); } });
        if (view === "kalender-harian") return React.createElement(KalenderPengeluaranView, { key: "view-kph", expenses: expenses, income: income, savings: savings, paydayDate: paydayDate, onEdit: function (item) { setEditExp(item); setSEF(true); }, onSave: saveExpense, onAddExpense: function () { setEditExp(null); setSEF(true); } });
        if (view === "tabungan") return React.createElement(TabunganView, { key: "view-sav", highlightId: recentTxId, savings: savings, paydayDate: paydayDate, showToast: tk.show, onAdd: function (tipe) { setDST(tipe || "setoran"); setEditSav(null); setSSF(true); }, onEdit: function (item) { setEditSav(item); setSSF(true); }, onDelete: function (id) { setDT({ type: "saving", id: id }); }, onOpenTransfer: function () { setSTF(true); }, onQuickChangeLoc: function (item, nextLoc) {
          var updatedItem = Object.assign({}, item, { lokasi: nextLoc });
          window.Api.saveSaving(updatedItem).then(function (saved) {
            setSavings(function (prev) { return prev.map(function (s) { return s.id === saved.id ? saved : s; }); });
            tk.show("Lokasi rekening dipindahkan permanen ke " + nextLoc + "!", "success");
          }).catch(function (e) { tk.show(e.message || "Gagal memindahkan lokasi rekening.", "error"); });
        } });
        if (view === "cicilan") return React.createElement(CicilanView, { key: "view-ccl", income: income, expenses: expenses, paydayDate: paydayDate, onSaveExpense: saveExpense, showToast: tk.show });
        if (view === "analisis-bulanan") return React.createElement(AnalisisBulananView, { key: "view-amb", expenses: expenses, income: income, savings: savings, paydayDate: paydayDate, onUpdatePayday: updatePaydayDate });
        if (view === "analisis-tahunan") return React.createElement(AnalisisTahunanView, { key: "view-amt", expenses: expenses, income: income, paydayDate: paydayDate });
        if (view === "zakat") return React.createElement(ZakatView, { key: "view-zkt", expenses: expenses, income: income, savings: savings, paydayDate: paydayDate, onSaveExpense: saveExpense, showToast: tk.show });
        return null;
      })()
      )
      )
    ),
    React.createElement(ExpenseForm, { key: "modal-exp", open: showExpForm, onClose: function () { setSEF(false); setEditExp(null); }, onSave: saveExpense, initial: editingExp, defaultPayMethod: defaultPayMethod, onChangeDefaultPayMethod: updateDefaultPayMethod, showToast: tk.show }),
    React.createElement(IncomeForm, { key: "modal-inc", open: showIncForm, onClose: function () { setSIF(false); setEditInc(null); }, onSave: saveIncome, initial: editingInc, showToast: tk.show }),
    React.createElement(SavingForm, { key: "modal-sav", open: showSavForm, onClose: function () { setSSF(false); setEditSav(null); }, onSave: saveSaving, initial: editingSav, defaultTipe: defaultSavTipe, showToast: tk.show }),
    React.createElement(TransferModal, { key: "modal-trf", open: showTransferModal, onClose: function () { setSTF(false); }, onTransfer: handleTransferSavings }),
    React.createElement(RepeatOrderModal, { key: "modal-rpt", open: showRepeatModal, onClose: function () { setShowRepeatModal(false); }, onSaveExpense: saveExpense, onOpenAddExpense: function () { setEditExp(null); setSEF(true); } }),
    React.createElement(ConfirmModal, { key: "modal-del", open: !!deleteTarget, label: deleteTarget ? deleteTarget.label : "", message: "Yakin ingin menghapus transaksi ini? Data tidak bisa dikembalikan.", onConfirm: confirmDelete, onCancel: function () { setDT(null); } }),
    React.createElement(NameOnboardingModal, { key: "modal-name", open: user && (!user.name || !user.name.trim()), onSave: function (u) { setUser(u); tk.show("Nama akun berhasil disimpan!"); } }),
    React.createElement(ChangePasswordModal, {
      key: "modal-chgpw",
      open: showChangePwModal,
      isRecovery: isPasswordRecovery,
      onClose: function () { setShowChangePwModal(false); setIsPasswordRecovery(false); },
      onSuccess: function () {
        setShowChangePwModal(false);
        setIsPasswordRecovery(false);
        if (typeof window !== "undefined" && window.history && window.history.replaceState && window.location.hash && window.location.hash.indexOf("access_token") >= 0) {
          try { window.history.replaceState(null, "", window.location.pathname + window.location.search); } catch (e) {}
        }
        tk.show("Password berhasil diperbarui!", "success");
      }
    }),
    React.createElement(PinSettingsModal, {
      key: "modal-pin",
      open: showPinModal,
      pinCfg: pinCfg,
      onClose: function () { setShowPinModal(false); },
      onLockNow: function () { setPinUnlocked(false); },
      onChangeCfg: function (cfg, message) {
        setPinCfg(cfg);
        if (cfg && cfg.enabled) setPinUnlocked(true);
        if (message) tk.show(message, "success");
      }
    }),
    React.createElement(Toast, { key: "toast-msg", toast: tk.toast })
  );
}

// Expose App to global scope so index.html mountApp() can render it
window.App = App;
