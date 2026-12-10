// Generated offline from flint-chart 1.2.1 and Chart.js 4.5.1. See LICENSES.txt.
const { assembleChartjs } = (() => { const exports = {};
'use strict';

// src/core/spec-updates.ts
function noteSpecUpdates(output, input) {
  const count = input.updates?.length ?? 0;
  if (!count || !output || typeof output !== "object") return output;
  const warning = {
    severity: "info",
    code: "updates-not-compiled",
    message: `The spec's ${count} update${count === 1 ? "" : "s"} (${input.updates.map((update) => `"${update.id}"`).join(", ")}) are applied by the interactive runtime (mountChart, <FlintChart>) once the chart is drawn; this output draws the chart without them.`
  };
  const notes = output;
  notes._warnings = [...notes._warnings ?? [], warning];
  return output;
}

// src/core/type-registry.ts
var TYPE_REGISTRY = {
  // --- Temporal: DateTime ---
  DateTime: { t0: "Temporal", t1: "DateTime", visEncodings: ["temporal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  Date: { t0: "Temporal", t1: "DateTime", visEncodings: ["temporal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  Time: { t0: "Temporal", t1: "DateTime", visEncodings: ["temporal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  Timestamp: { t0: "Temporal", t1: "DateTime", visEncodings: ["temporal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  // --- Temporal: DateGranule ---
  Year: { t0: "Temporal", t1: "DateGranule", visEncodings: ["temporal", "ordinal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "integer", zeroBaseline: "arbitrary", zeroPad: 0.03 },
  Quarter: { t0: "Temporal", t1: "DateGranule", visEncodings: ["ordinal"], aggRole: "dimension", domainShape: "cyclic", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  Month: { t0: "Temporal", t1: "DateGranule", visEncodings: ["ordinal"], aggRole: "dimension", domainShape: "cyclic", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  Week: { t0: "Temporal", t1: "DateGranule", visEncodings: ["ordinal"], aggRole: "dimension", domainShape: "cyclic", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  Day: { t0: "Temporal", t1: "DateGranule", visEncodings: ["ordinal"], aggRole: "dimension", domainShape: "cyclic", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  Hour: { t0: "Temporal", t1: "DateGranule", visEncodings: ["ordinal"], aggRole: "dimension", domainShape: "cyclic", diverging: "none", formatClass: "integer", zeroBaseline: "arbitrary", zeroPad: 0 },
  YearMonth: { t0: "Temporal", t1: "DateGranule", visEncodings: ["temporal", "ordinal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  YearQuarter: { t0: "Temporal", t1: "DateGranule", visEncodings: ["temporal", "ordinal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  YearWeek: { t0: "Temporal", t1: "DateGranule", visEncodings: ["temporal", "ordinal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  Decade: { t0: "Temporal", t1: "DateGranule", visEncodings: ["temporal", "ordinal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "integer", zeroBaseline: "arbitrary", zeroPad: 0.03 },
  // --- Temporal: Duration ---
  Duration: { t0: "Temporal", t1: "Duration", visEncodings: ["quantitative"], aggRole: "additive", domainShape: "open", diverging: "none", formatClass: "unit-suffix", zeroBaseline: "meaningful", zeroPad: 0 },
  // --- Measure: Amount ---
  Amount: { t0: "Measure", t1: "Amount", visEncodings: ["quantitative"], aggRole: "additive", domainShape: "open", diverging: "none", formatClass: "currency", zeroBaseline: "meaningful", zeroPad: 0 },
  Price: { t0: "Measure", t1: "Amount", visEncodings: ["quantitative"], aggRole: "intensive", domainShape: "open", diverging: "none", formatClass: "currency", zeroBaseline: "meaningful", zeroPad: 0 },
  // --- Measure: Physical ---
  Quantity: { t0: "Measure", t1: "Physical", visEncodings: ["quantitative"], aggRole: "additive", domainShape: "open", diverging: "none", formatClass: "unit-suffix", zeroBaseline: "meaningful", zeroPad: 0 },
  Temperature: { t0: "Measure", t1: "Physical", visEncodings: ["quantitative"], aggRole: "intensive", domainShape: "open", diverging: "conditional", formatClass: "unit-suffix", zeroBaseline: "arbitrary", zeroPad: 0.05 },
  // --- Measure: Proportion ---
  Percentage: { t0: "Measure", t1: "Proportion", visEncodings: ["quantitative"], aggRole: "intensive", domainShape: "bounded", diverging: "none", formatClass: "percent", zeroBaseline: "contextual", zeroPad: 0 },
  // --- Measure: SignedMeasure ---
  Profit: { t0: "Measure", t1: "SignedMeasure", visEncodings: ["quantitative"], aggRole: "signed-additive", domainShape: "open", diverging: "conditional", formatClass: "decimal", zeroBaseline: "meaningful", zeroPad: 0 },
  PercentageChange: { t0: "Measure", t1: "SignedMeasure", visEncodings: ["quantitative"], aggRole: "intensive", domainShape: "open", diverging: "conditional", formatClass: "percent", zeroBaseline: "contextual", zeroPad: 0.05 },
  Sentiment: { t0: "Measure", t1: "SignedMeasure", visEncodings: ["quantitative"], aggRole: "intensive", domainShape: "open", diverging: "inherent", formatClass: "decimal", zeroBaseline: "meaningful", zeroPad: 0 },
  Correlation: { t0: "Measure", t1: "SignedMeasure", visEncodings: ["quantitative"], aggRole: "intensive", domainShape: "bounded", diverging: "inherent", formatClass: "decimal", zeroBaseline: "meaningful", zeroPad: 0 },
  // --- Measure: GenericMeasure ---
  Count: { t0: "Measure", t1: "GenericMeasure", visEncodings: ["quantitative"], aggRole: "additive", domainShape: "open", diverging: "none", formatClass: "integer", zeroBaseline: "meaningful", zeroPad: 0 },
  // A measure whose values should not be added up (or whose additivity is unknown); use Count, Amount, Quantity or Profit for totals.
  Number: { t0: "Measure", t1: "GenericMeasure", visEncodings: ["quantitative"], aggRole: "measure", domainShape: "open", diverging: "none", formatClass: "decimal", zeroBaseline: "meaningful", zeroPad: 0 },
  // An index number: a value against a base (100 on the first day, or 2015 = 100), read against that base, not
  // against zero. Not a row index, which is an ID.
  IndexNumber: { t0: "Measure", t1: "GenericMeasure", visEncodings: ["quantitative"], aggRole: "intensive", domainShape: "open", diverging: "none", formatClass: "decimal", zeroBaseline: "arbitrary", zeroPad: 0.05 },
  // --- Discrete ---
  Rank: { t0: "Discrete", t1: "Rank", visEncodings: ["ordinal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "integer", zeroBaseline: "arbitrary", zeroPad: 0.08 },
  Score: { t0: "Discrete", t1: "Score", visEncodings: ["quantitative", "ordinal"], aggRole: "intensive", domainShape: "bounded", diverging: "conditional", formatClass: "decimal", zeroBaseline: "contextual", zeroPad: 0.05 },
  ID: { t0: "Identifier", t1: "ID", visEncodings: ["nominal"], aggRole: "identifier", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "arbitrary", zeroPad: 0 },
  // --- Geographic ---
  Latitude: { t0: "Geographic", t1: "GeoCoordinate", visEncodings: ["quantitative", "geographic"], aggRole: "dimension", domainShape: "fixed", diverging: "none", formatClass: "decimal", zeroBaseline: "arbitrary", zeroPad: 0.02 },
  Longitude: { t0: "Geographic", t1: "GeoCoordinate", visEncodings: ["quantitative", "geographic"], aggRole: "dimension", domainShape: "fixed", diverging: "none", formatClass: "decimal", zeroBaseline: "arbitrary", zeroPad: 0.02 },
  Country: { t0: "Geographic", t1: "GeoPlace", visEncodings: ["nominal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  State: { t0: "Geographic", t1: "GeoPlace", visEncodings: ["nominal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  City: { t0: "Geographic", t1: "GeoPlace", visEncodings: ["nominal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  Region: { t0: "Geographic", t1: "GeoPlace", visEncodings: ["nominal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  Address: { t0: "Geographic", t1: "GeoPlace", visEncodings: ["nominal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  ZipCode: { t0: "Geographic", t1: "GeoPlace", visEncodings: ["nominal"], aggRole: "identifier", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  // --- Categorical: Entity ---
  Category: { t0: "Categorical", t1: "Entity", visEncodings: ["nominal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  Name: { t0: "Categorical", t1: "Entity", visEncodings: ["nominal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  // --- Categorical: Coded ---
  Status: { t0: "Categorical", t1: "Coded", visEncodings: ["nominal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  Boolean: { t0: "Categorical", t1: "Coded", visEncodings: ["nominal"], aggRole: "dimension", domainShape: "fixed", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  Direction: { t0: "Categorical", t1: "Coded", visEncodings: ["ordinal", "nominal"], aggRole: "dimension", domainShape: "cyclic", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  // --- Categorical: Binned ---
  Range: { t0: "Categorical", t1: "Binned", visEncodings: ["ordinal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 },
  // --- Fallbacks ---
  Unknown: { t0: "Categorical", t1: "Entity", visEncodings: ["nominal"], aggRole: "dimension", domainShape: "open", diverging: "none", formatClass: "plain", zeroBaseline: "none", zeroPad: 0 }
};
var UNKNOWN_ENTRY = {
  t0: "Categorical",
  t1: "Entity",
  visEncodings: ["nominal"],
  aggRole: "dimension",
  domainShape: "open",
  diverging: "none",
  formatClass: "plain",
  zeroBaseline: "none",
  zeroPad: 0
};
function getRegistryEntry(semanticType) {
  return TYPE_REGISTRY[semanticType] ?? UNKNOWN_ENTRY;
}
function isRegistered(semanticType) {
  return semanticType in TYPE_REGISTRY;
}
function getRegisteredTypes() {
  return Object.keys(TYPE_REGISTRY);
}

// src/core/theme/presence.ts
var HEX3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i;
var HEX6 = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
var HEX8 = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
function parseColor(input) {
  if (!input) return null;
  const s = String(input).trim();
  let m = HEX8.exec(s);
  if (m) {
    return {
      r: parseInt(m[1], 16),
      g: parseInt(m[2], 16),
      b: parseInt(m[3], 16),
      a: parseInt(m[4], 16) / 255
    };
  }
  m = HEX6.exec(s);
  if (m) {
    return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16), a: 1 };
  }
  m = HEX3.exec(s);
  if (m) {
    return {
      r: parseInt(m[1] + m[1], 16),
      g: parseInt(m[2] + m[2], 16),
      b: parseInt(m[3] + m[3], 16),
      a: 1
    };
  }
  return null;
}
function toHex(c) {
  const h = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${h(c.r)}${h(c.g)}${h(c.b)}`;
}
function mix(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  return {
    r: a.r + (b.r - a.r) * k,
    g: a.g + (b.g - a.g) * k,
    b: a.b + (b.b - a.b) * k,
    a: 1
  };
}
function mixHex(a, b, t, fallback = "#000000") {
  const ca = parseColor(a);
  const cb = parseColor(b);
  if (!ca || !cb) return fallback;
  return toHex(mix(ca, cb, t));
}

// src/core/cyclic-schemes.ts
var CYCLIC_SCHEME_STOPS = {
  horizon: [
    "#2b4c7e",
    "#3b73a8",
    "#569ec4",
    "#88b7bd",
    "#d4a656",
    "#d97a4a",
    "#c25468",
    "#7c4d84",
    "#2b4c7e"
  ],
  wheel: [
    "#4c78a8",
    "#4e9a9b",
    "#54a24b",
    "#a5aa3f",
    "#e5a035",
    "#e46a45",
    "#d65778",
    "#9467bd",
    "#4c78a8"
  ],
  romao: [
    "#725b91",
    "#5a67a1",
    "#467ba8",
    "#428e9b",
    "#4d9b81",
    "#6b9d63",
    "#90984c",
    "#b08f45",
    "#c27e4b",
    "#c26956",
    "#b75c65",
    "#a15678",
    "#895689",
    "#725b91"
  ],
  twilight: [
    "#e2d9e2",
    "#b9c4db",
    "#7fa1cb",
    "#5e79b9",
    "#57539e",
    "#522f78",
    "#3e1a4d",
    "#2f1436",
    "#4d1a3b",
    "#762844",
    "#9e434d",
    "#be695c",
    "#d1957e",
    "#dcc1ad",
    "#e2d9e2"
  ],
  twilightshifted: [
    "#2f1436",
    "#4d1a3b",
    "#762844",
    "#9e434d",
    "#be695c",
    "#d1957e",
    "#dcc1ad",
    "#e2d9e2",
    "#b9c4db",
    "#7fa1cb",
    "#5e79b9",
    "#57539e",
    "#522f78",
    "#3e1a4d",
    "#2f1436"
  ]
};
var DEFAULT_CYCLIC_SCHEME = "horizon";
function isCycleCompleteEnough(phases) {
  const sorted = [...new Set(phases.map((p) => (p % 1 + 1) % 1))].sort((a, b) => a - b);
  if (sorted.length < 4) return false;
  let maxGap = 1 - sorted[sorted.length - 1] + sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    const gap = sorted[i] - sorted[i - 1];
    if (gap > maxGap) maxGap = gap;
  }
  return maxGap < 0.5 - 1e-9;
}
function cyclicSchemeStops(name) {
  if (!name) return void 0;
  const key = name.toLowerCase().replace(/[-_\s]/g, "");
  return CYCLIC_SCHEME_STOPS[key];
}
function sampleCyclicColor(stops, t) {
  if (stops.length === 0) return "#725b91";
  if (stops.length === 1) return stops[0];
  const wrapped = (t % 1 + 1) % 1;
  const pos = wrapped * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(pos));
  return mixHex(stops[idx], stops[idx + 1], pos - idx, stops[idx]);
}
function sampleCyclicBins(stops, count) {
  if (count <= 0) return [];
  if (count === 1) return [sampleCyclicColor(stops, 0)];
  return Array.from({ length: count }, (_, i) => sampleCyclicColor(stops, i / count));
}

// src/core/calendar-names.ts
var PLAIN = { dotlessI: false, accents: false };
function calendarKey(text, fold = PLAIN) {
  let key = text.normalize("NFC").trim();
  if (fold.dotlessI) key = key.replace(/I/g, "\u0131").replace(/İ/g, "i");
  key = key.toLowerCase().replace(/\.$/, "");
  if (fold.accents) key = key.normalize("NFD").replace(/\p{Mn}/gu, "").replace(/ς/g, "\u03C3").normalize("NFC");
  return key;
}
function accentsFoldApart(names2, fold = PLAIN) {
  const placeOf = /* @__PURE__ */ new Map();
  for (const [name, place] of names2) {
    const key = calendarKey(name, { ...fold, accents: true });
    if (placeOf.has(key) && placeOf.get(key) !== place) return false;
    placeOf.set(key, place);
  }
  return true;
}
var RecentlyUsed = class {
  constructor(limit) {
    this.entries = /* @__PURE__ */ new Map();
    this.limit = limit;
  }
  get size() {
    return this.entries.size;
  }
  /** The value kept for `key`, made by `make` where none is kept. */
  get(key, make) {
    const kept = this.entries.has(key);
    const value = kept ? this.entries.get(key) : make(key);
    if (kept) this.entries.delete(key);
    this.entries.set(key, value);
    if (this.entries.size > this.limit) this.entries.delete(this.entries.keys().next().value);
    return value;
  }
};
var KEPT_TAGS = 64;
var resolved = new RecentlyUsed(KEPT_TAGS);
function resolveLocale(locale) {
  if (typeof locale !== "string" || !locale.trim()) return void 0;
  return resolved.get(locale, canonicalTag) ?? void 0;
}
function canonicalTag(locale) {
  try {
    const [canonical] = Intl.getCanonicalLocales(locale.trim());
    if (!canonical) return null;
    const [supported] = Intl.DateTimeFormat.supportedLocalesOf([canonical], { localeMatcher: "lookup" });
    return supported ? canonical : null;
  } catch {
    return null;
  }
}
function localeWarnings(locale) {
  if (locale === void 0 || locale === null || locale === "") return [];
  const tag = resolveLocale(locale);
  if (tag === void 0) {
    return [{
      severity: "warning",
      code: "unknown-locale",
      message: `options.locale ${JSON.stringify(locale)} is not a language tag this runtime knows; month and day names are read in English only.`
    }];
  }
  if (isEnglish(tag) || localeCalendarNames(tag)) return [];
  return [{
    severity: "warning",
    code: "locale-names-unavailable",
    message: `options.locale ${JSON.stringify(locale)} names a language whose month and day names this runtime cannot read; they are read in English only.`
  }];
}
var names = new RecentlyUsed(KEPT_TAGS);
function isEnglish(tag) {
  return tag === "en" || tag.startsWith("en-");
}
function localeCalendarNames(locale) {
  const tag = resolveLocale(locale);
  if (!tag || isEnglish(tag)) return void 0;
  return names.get(tag, readNames) ?? void 0;
}
function aName(value) {
  const text = value?.trim();
  return text && !/^\p{Nd}+\.?$/u.test(text) ? text : void 0;
}
function nameOf(parts, type) {
  return aName(parts.find((part) => part.type === type)?.value);
}
function tagChain(tag) {
  const { baseName, language, script, region } = new Intl.Locale(tag);
  const join = (...parts) => parts.filter(Boolean).join("-");
  const chain = /* @__PURE__ */ new Set([baseName, join(language, script, region), join(language, script), language]);
  return [...chain].filter((candidate) => Intl.DateTimeFormat.supportedLocalesOf([candidate], { localeMatcher: "lookup" }).length > 0);
}
var DATE_FIELDS = ["weekday", "year", "month", "day"];
function partsFormat(locale, options) {
  const format = new Intl.DateTimeFormat(locale, options);
  const resolved2 = format.resolvedOptions();
  return DATE_FIELDS.every((field) => options[field] === void 0 || resolved2[field] !== void 0) ? format : void 0;
}
function withoutOneCharacter(names2) {
  return new Map([...names2].filter(([key]) => [...key.replace(/\p{M}/gu, "")].length > 1));
}
var DOTLESS_I = /* @__PURE__ */ new Set(["tr", "az"]);
function readNames(tag) {
  try {
    const monthLabels = [];
    const weekdayLabels = [];
    const monthNames = [];
    const dayNames = [];
    const add = (into, name, index) => {
      if (name) into.push([name, index]);
    };
    const utc = { timeZone: "UTC", calendar: "gregory" };
    for (const [rank, source] of tagChain(tag).entries()) {
      for (const width of ["long", "short"]) {
        const monthAlone = new Intl.DateTimeFormat(source, { ...utc, month: width });
        const monthForms = [{ day: "numeric" }, { year: "numeric" }].flatMap((extra) => partsFormat(source, { ...utc, month: width, ...extra }) ?? []);
        for (let month = 0; month < 12; month++) {
          const date2 = new Date(Date.UTC(2021, month, 15));
          const name = aName(monthAlone.format(date2));
          if (rank === 0 && width === "long") monthLabels.push(name ?? String(month + 1));
          add(monthNames, name, month);
          for (const form of monthForms) add(monthNames, nameOf(form.formatToParts(date2), "month"), month);
        }
        const dayAlone = new Intl.DateTimeFormat(source, { ...utc, weekday: width });
        const dayForms = [{ day: "numeric" }, { day: "numeric", month: "long" }].flatMap((extra) => partsFormat(source, { ...utc, weekday: width, ...extra }) ?? []);
        for (let day = 0; day < 7; day++) {
          const date2 = new Date(Date.UTC(2021, 0, 4 + day));
          const name = aName(dayAlone.format(date2));
          if (rank === 0 && width === "long") weekdayLabels.push(name ?? String(day + 1));
          add(dayNames, name, day);
          for (const form of dayForms) add(dayNames, nameOf(form.formatToParts(date2), "weekday"), day);
        }
      }
    }
    if (monthNames.length === 0 && dayNames.length === 0) return null;
    const dotlessI = DOTLESS_I.has(new Intl.Locale(tag).language);
    const greek = [...monthNames, ...dayNames].some(([name]) => /\p{Script=Greek}/u.test(name));
    const cased = { dotlessI, accents: false };
    const fold = {
      dotlessI,
      accents: greek && accentsFoldApart(monthNames, cased) && accentsFoldApart(dayNames, cased)
    };
    const keyed = (found) => {
      const byKey = /* @__PURE__ */ new Map();
      for (const [name, index] of found) {
        const key = calendarKey(name, fold);
        if (key && !byKey.has(key)) byKey.set(key, index);
      }
      return byKey;
    };
    const months = keyed(monthNames);
    const weekdays = keyed(dayNames);
    return {
      locale: tag,
      monthLabels,
      weekdayLabels,
      months,
      weekdays,
      guessMonths: withoutOneCharacter(months),
      guessWeekdays: withoutOneCharacter(weekdays),
      key: (text) => calendarKey(text, fold)
    };
  } catch {
    return null;
  }
}

// src/core/temporal-parse.ts
var MONTH_NUMBER = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12
};
var MONTH = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?";
var SEP = "[\\s\\-/._,]*";
var YEAR = "(\\d{4})";
var SHORT_YEAR = "'?(\\d{2})";
var ORDINAL = "(?:st|nd|rd|th)?";
var re = (source) => new RegExp(`^${source}$`, "i");
var monthOf = (name) => MONTH_NUMBER[name.slice(0, 3).toLowerCase()];
var fullYear = (twoDigits) => {
  const n = Number(twoDigits);
  return n <= 49 ? 2e3 + n : 1900 + n;
};
var pad = (n) => String(n).padStart(2, "0");
function yearMonth(year, month) {
  if (!Number.isInteger(year) || year < 1e3 || year > 2999) return null;
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;
  return `${year}-${pad(month)}`;
}
function date(year, month, day) {
  const ym = yearMonth(year, month);
  if (!ym || !Number.isInteger(day) || day < 1) return null;
  if (new Date(Date.UTC(year, month - 1, day)).getUTCDate() !== day) return null;
  return `${ym}-${pad(day)}`;
}
var YEAR_MONTH_PARSERS = [
  // 202501
  [re("(\\d{4})(\\d{2})"), (m) => yearMonth(+m[1], +m[2])],
  // 2025-1, 2025/01, 2025.01, 2025 01
  [re(`${YEAR}[\\-/. ](\\d{1,2})`), (m) => yearMonth(+m[1], +m[2])],
  // 2025M01 (statistical-office style)
  [re(`${YEAR}\\s*M(\\d{1,2})`), (m) => yearMonth(+m[1], +m[2])],
  // 01/2025, 1-2025, 01.2025
  [re(`(\\d{1,2})[\\-/. ]${YEAR}`), (m) => yearMonth(+m[2], +m[1])],
  // 2025-Jul, 2025 July, 2025Jul
  [re(`${YEAR}${SEP}${MONTH}`), (m) => yearMonth(+m[1], monthOf(m[2]))],
  // Jul-2025, July 2025, Jul2025, July, 2025
  [re(`${MONTH}${SEP}${YEAR}`), (m) => yearMonth(+m[2], monthOf(m[1]))],
  // Jul-25, Jul '25
  [re(`${MONTH}[\\s\\-/.]*${SHORT_YEAR}`), (m) => yearMonth(fullYear(m[2]), monthOf(m[1]))]
];
var DATE_PARSERS = [
  // 20250115
  [re("(\\d{4})(\\d{2})(\\d{2})"), (m) => date(+m[1], +m[2], +m[3])],
  // 2025/01/15, 2025.1.15 (dashes already parse as ISO)
  [re(`${YEAR}[/.](\\d{1,2})[/.](\\d{1,2})`), (m) => date(+m[1], +m[2], +m[3])],
  // 2025-Jan-15, 2025 January 15
  [re(`${YEAR}${SEP}${MONTH}${SEP}(\\d{1,2})${ORDINAL}`), (m) => date(+m[1], monthOf(m[2]), +m[3])],
  // Jan 15, 2025; January 15th 2025; Jan-15-2025
  [re(`${MONTH}${SEP}(\\d{1,2})${ORDINAL}${SEP}${YEAR}`), (m) => date(+m[3], monthOf(m[1]), +m[2])],
  // 15 Jan 2025, 15-Jan-2025, 15th January, 2025
  [re(`(\\d{1,2})${ORDINAL}${SEP}${MONTH}${SEP}${YEAR}`), (m) => date(+m[3], monthOf(m[2]), +m[1])]
];
var PARSERS_BY_TYPE = {
  YearMonth: YEAR_MONTH_PARSERS,
  Date: DATE_PARSERS,
  DateTime: DATE_PARSERS
};
function hasTemporalParsers(semanticType) {
  return semanticType in PARSERS_BY_TYPE;
}
var ISO_TIMESTAMP = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(\.\d+)?)?(Z|[+-]\d{2}(?::?\d{2})?)?$/i;
function readIsoTimestamp(value, calendarGrain) {
  if (typeof value !== "string") return null;
  const match = value.trim().match(ISO_TIMESTAMP);
  if (!match) return null;
  const [, day, hours, minutes, seconds = "00", fraction = "", zone] = match;
  const midnight = Number(hours) === 0 && Number(minutes) === 0 && Number(seconds) === 0 && !/[1-9]/.test(fraction);
  if (calendarGrain && midnight) return day;
  if (zone) return null;
  return `${day}T${hours}:${minutes}:${seconds}${fraction}`;
}
function parseTemporalByType(value, semanticType) {
  const parsers = PARSERS_BY_TYPE[semanticType];
  if (!parsers) return null;
  if (typeof value === "number") {
    if (!Number.isInteger(value)) return null;
    value = String(value);
  }
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!text) return null;
  for (const [pattern, read] of parsers) {
    const match = text.match(pattern);
    if (match) {
      const out = read(match);
      if (out) return out;
    }
  }
  return null;
}

// src/core/semantic-types.ts
var measureTypes = new Set(
  getRegisteredTypes().filter((t) => {
    const e = getRegistryEntry(t);
    return ["additive", "intensive", "signed-additive", "measure"].includes(e.aggRole) && e.t1 !== "Score";
  })
);
var nonMeasureNumericTypes = /* @__PURE__ */ new Set([
  "Rank",
  "ID",
  "Score",
  "Year",
  "Month",
  "Day",
  "Hour",
  "Latitude",
  "Longitude"
]);
var categoricalTypes = new Set(
  getRegisteredTypes().filter((t) => {
    const e = getRegistryEntry(t);
    return e.visEncodings.includes("nominal") && e.aggRole !== "identifier" || e.t1 === "Binned";
  })
);
var ordinalTypes = new Set(
  getRegisteredTypes().filter((t) => {
    const e = getRegistryEntry(t);
    return e.visEncodings.includes("ordinal");
  })
);
function getVisCategory(semanticType) {
  if (!semanticType || !isRegistered(semanticType)) return null;
  return getRegistryEntry(semanticType).visEncodings[0] ?? null;
}
var ISO_DATE = /^\d{4}-\d{2}(-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?)?$/;
var US_SLASH_DATE = /^\d{1,2}\/\d{1,2}\/\d{4}$/;
function isUnambiguousDateString(value) {
  const text = value.trim();
  if (ISO_DATE.test(text)) return Number.isFinite(Date.parse(text));
  if (US_SLASH_DATE.test(text)) return Number.isFinite(Date.parse(text));
  return parseTemporalByType(text, "Date") !== null;
}
function inferVisCategory(values) {
  if (values.length === 0) return "nominal";
  const isBoolean = (v) => v === true || v === false || Object.prototype.toString.call(v) === "[object Boolean]";
  const isNumber = (v) => !isNaN(+v) && !(Object.prototype.toString.call(v) === "[object Date]");
  const isDate = (v) => {
    if (v instanceof Date) return !isNaN(v.getTime());
    if (typeof v === "string") return isUnambiguousDateString(v);
    return !isNaN(Date.parse(v));
  };
  const nonNull = values.filter((v) => v != null);
  if (nonNull.length === 0) return "nominal";
  if (nonNull.every(isBoolean)) return "nominal";
  if (nonNull.every(isNumber)) return "quantitative";
  if (nonNull.every(isDate)) return "temporal";
  return "nominal";
}
function isMeasureType(semanticType) {
  return measureTypes.has(semanticType);
}
function isTimeSeriesType(semanticType) {
  const entry = getRegistryEntry(semanticType);
  return entry.t0 === "Temporal" && entry.t1 !== "Duration";
}
function isCategoricalType(semanticType) {
  return categoricalTypes.has(semanticType);
}
function isOrdinalType(semanticType) {
  return ordinalTypes.has(semanticType);
}
function isGeoCoordinateType(semanticType) {
  return getRegistryEntry(semanticType).t1 === "GeoCoordinate";
}
function isGeoLocationString(semanticType) {
  return getRegistryEntry(semanticType).t1 === "GeoPlace";
}
function isNonMeasureNumeric(semanticType) {
  return nonMeasureNumericTypes.has(semanticType);
}
function getZeroClass(semanticType) {
  const baseline = getRegistryEntry(semanticType).zeroBaseline;
  if (baseline === "none") return "unknown";
  return baseline;
}
var ZERO_BASELINE_GAP_THRESHOLD = 0.5;
function dataFarFromZero(values) {
  if (!values || values.length === 0) return false;
  const dataMin = Math.min(...values);
  const dataMax = Math.max(...values);
  if (dataMin <= 0 || dataMax <= 0) return false;
  return dataMin / dataMax >= ZERO_BASELINE_GAP_THRESHOLD;
}
var DISTRIBUTION_CHARTS = /* @__PURE__ */ new Set(["Boxplot", "Violin Plot", "Density Plot", "Ridgeline Plot", "ECDF Plot"]);
function zeroMarkType(chartType, templateMarkType) {
  if (chartType && DISTRIBUTION_CHARTS.has(chartType)) return "boxplot";
  return templateMarkType || "point";
}
var INDEX_BASE = 100;
var INDEX_CANDIDATES = /* @__PURE__ */ new Set(["Quantity", "Number", "Amount", "Price"]);
function orderOf(value) {
  if (typeof value === "number") return value;
  if (value instanceof Date) return value.getTime();
  return Date.parse(String(value));
}
function zeroSemanticType(semanticType, rows, field, orderField, seriesField, markType) {
  if (!INDEX_CANDIDATES.has(semanticType) || !orderField || !seriesField) return semanticType;
  if (["bar", "area", "rect"].includes(markType)) return semanticType;
  const first = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const at = orderOf(row[orderField]);
    if (!Number.isFinite(at)) continue;
    const seen = first.get(row[seriesField]);
    if (!seen || at < seen.at) first.set(row[seriesField], { at, value: row[field] });
  }
  if (first.size < 2) return semanticType;
  return [...first.values()].every(({ value }) => typeof value === "number" && Math.abs(value - INDEX_BASE) < 1e-6) ? "IndexNumber" : semanticType;
}
function computeZeroDecision(semanticType, channel, markType, values) {
  const isBarLike = ["bar", "area", "rect"].includes(markType);
  const isScatterMark = markType === "circle" || markType === "point" || markType === "boxplot";
  const isLineIndex = (markType === "line" || markType === "trail") && channel === "x";
  const isPositional = ["x", "y"].includes(channel);
  const entry = getRegistryEntry(semanticType);
  const zeroClass = getZeroClass(semanticType);
  if (markType === "boxplot" && isPositional && values && values.length > 0 && Math.min(...values) <= 0) {
    return { zero: true, domainPadFraction: 0, zeroClass, forced: true, uncertain: false };
  }
  if (zeroClass === "meaningful") {
    if (isBarLike) {
      return { zero: true, domainPadFraction: 0, zeroClass, forced: true, uncertain: false };
    }
    if (isPositional && (isScatterMark || isLineIndex)) {
      if (values && values.length > 0 && Math.min(...values) <= 0) {
        return { zero: true, domainPadFraction: 0, zeroClass, forced: true, uncertain: false };
      }
      return {
        zero: false,
        domainPadFraction: entry.zeroPad || 0.05,
        zeroClass,
        forced: false,
        uncertain: true
      };
    }
    return {
      zero: true,
      domainPadFraction: 0,
      zeroClass,
      forced: false,
      uncertain: dataFarFromZero(values)
    };
  }
  if (zeroClass === "arbitrary") {
    if (isBarLike && values && values.length > 0) {
      const dataMin = Math.min(...values);
      if (dataMin <= 0) {
        return { zero: true, domainPadFraction: 0, zeroClass, forced: true, uncertain: false };
      }
    }
    return {
      zero: false,
      domainPadFraction: entry.zeroPad || 0.05,
      zeroClass,
      forced: false,
      uncertain: false
    };
  }
  if (zeroClass === "contextual" && values && values.length > 0) {
    const dataMin = Math.min(...values);
    const dataMax = Math.max(...values);
    if (dataMin <= 0) {
      return { zero: true, domainPadFraction: 0, zeroClass, forced: true, uncertain: false };
    }
    const proximity = dataMax > 0 ? dataMin / dataMax : 0;
    if (proximity < 0.3) {
      return { zero: true, domainPadFraction: 0, zeroClass, forced: false, uncertain: false };
    }
    if (isBarLike) {
      return { zero: true, domainPadFraction: 0, zeroClass, forced: true, uncertain: false };
    }
    return { zero: false, domainPadFraction: 0.05, zeroClass, forced: false, uncertain: false };
  }
  if (isBarLike && isPositional) {
    return { zero: true, domainPadFraction: 0, zeroClass: "unknown", forced: true, uncertain: false };
  }
  return { zero: false, domainPadFraction: 0.05, zeroClass: "unknown", forced: true, uncertain: false };
}
var DIVERGING_WARM_HIGH = "blueorange";
var DIVERGING_WARM_LOW = "redblue";
function getRecommendedColorScheme(semanticType, encodingType, uniqueValueCount = 10, fieldName = "", values = [], colorHint) {
  const pickScheme = (schemes, name) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = (hash << 5) - hash + name.charCodeAt(i);
      hash = hash & hash;
    }
    return schemes[Math.abs(hash) % schemes.length];
  };
  if (!semanticType) {
    if (encodingType === "quantitative") {
      return { scheme: "viridis", type: "sequential", reason: "default for quantitative" };
    }
    if (encodingType === "ordinal") {
      return { scheme: "blues", type: "sequential", reason: "default for ordinal" };
    }
    return {
      scheme: uniqueValueCount > 10 ? "tableau20" : "tableau10",
      type: "categorical",
      reason: "default for categorical"
    };
  }
  if (semanticType === "Temperature") {
    if (colorHint?.type === "diverging") {
      return { scheme: DIVERGING_WARM_HIGH, type: "diverging", reason: "temperature diverging around freezing point, warm end high" };
    }
    return { scheme: "reds", type: "sequential", reason: "temperature single-direction uses sequential" };
  }
  if (semanticType === "Percentage") {
    if (colorHint?.type === "diverging") {
      return { scheme: DIVERGING_WARM_LOW, type: "diverging", reason: "percentage spans positive and negative, red is the losing side" };
    }
    return { scheme: "oranges", type: "sequential", reason: "percentage all same sign uses sequential" };
  }
  if (["Price", "Amount"].includes(semanticType)) {
    if (colorHint?.type === "diverging") {
      return { scheme: DIVERGING_WARM_LOW, type: "diverging", reason: "financial data spans positive and negative, red is the losing side" };
    }
    return { scheme: "goldgreen", type: "sequential", reason: "financial data uses gold-green" };
  }
  if (semanticType === "Score") {
    if (colorHint?.type === "diverging") {
      return { scheme: DIVERGING_WARM_LOW, type: "diverging", reason: "score diverging around midpoint, red is the poor side" };
    }
    return { scheme: "yelloworangebrown", type: "sequential", reason: "scores use warm sequential" };
  }
  if (semanticType === "Rank") {
    return { scheme: "purples", type: "sequential", reason: "ranks use single-hue sequential" };
  }
  if (semanticType === "Range") {
    return { scheme: "blues", type: "sequential", reason: "range groups use sequential" };
  }
  if (colorHint?.type === "cyclic") {
    return {
      scheme: DEFAULT_CYCLIC_SCHEME,
      type: "cyclic",
      reason: "cyclic field wraps seamlessly without a start/end seam"
    };
  }
  if (colorHint?.type === "categorical" && getRegistryEntry(semanticType).domainShape === "cyclic") {
    return {
      scheme: uniqueValueCount > 10 ? "tableau20" : "tableau10",
      type: "categorical",
      reason: "incomplete cycle uses categorical palette for clear distinction"
    };
  }
  if (ordinalTypes.has(semanticType) && ["Year", "Decade"].includes(semanticType)) {
    return { scheme: "viridis", type: "sequential", reason: "temporal granules use perceptually uniform" };
  }
  if (getRegistryEntry(semanticType ?? "").t1 === "GeoPlace") {
    if (uniqueValueCount <= 10) {
      return { scheme: "tableau10", type: "categorical", reason: "places are named categories, at a contrast that survives thin marks" };
    }
    return { scheme: "tableau20", type: "categorical", reason: "many regions use large categorical" };
  }
  if (["Status", "Boolean"].includes(semanticType)) {
    return { scheme: "set1", type: "categorical", reason: "status uses high-contrast categorical" };
  }
  if (semanticType === "Category") {
    return {
      scheme: uniqueValueCount > 10 ? "tableau20" : "tableau10",
      type: "categorical",
      reason: "categories use standard categorical"
    };
  }
  if (semanticType === "Name") {
    return {
      scheme: uniqueValueCount > 8 ? "tableau20" : "tableau10",
      type: "categorical",
      reason: "names use readable categorical"
    };
  }
  if (semanticType === "Duration") {
    return { scheme: "oranges", type: "sequential", reason: "duration uses intensity-based sequential" };
  }
  if (measureTypes.has(semanticType)) {
    if (colorHint?.type === "diverging") {
      const signed = getRegistryEntry(semanticType).t1 === "SignedMeasure";
      return signed ? { scheme: DIVERGING_WARM_LOW, type: "diverging", reason: "signed measure, red is the negative side" } : { scheme: DIVERGING_WARM_HIGH, type: "diverging", reason: "measure with no valence, warm end high" };
    }
    const sequentialSchemes = ["viridis", "blues", "greens", "reds", "yelloworangebrown", "goldgreen"];
    return {
      scheme: pickScheme(sequentialSchemes, fieldName),
      type: "sequential",
      reason: "measures use perceptually uniform sequential"
    };
  }
  if (ordinalTypes.has(semanticType) || encodingType === "ordinal") {
    const ordinalSchemes = ["blues", "greens", "purples", "oranges"];
    return {
      scheme: pickScheme(ordinalSchemes, fieldName),
      type: "sequential",
      reason: "ordinal data uses sequential scheme"
    };
  }
  if (encodingType === "nominal" || encodingType === "temporal") {
    return {
      scheme: uniqueValueCount > 10 ? "tableau20" : "tableau10",
      type: "categorical",
      reason: "default categorical palette"
    };
  }
  return { scheme: "viridis", type: "sequential", reason: "universal fallback" };
}
var MONTH_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var MONTH_ABBR3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var MONTH_NUM = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
var DOW_FULL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
var DOW_ABBR3 = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
var DOW_ABBR2 = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
var DOW_FULL_SUN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
var DOW_ABBR3_SUN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var QUARTER_LABELS = ["Q1", "Q2", "Q3", "Q4"];
var COMPASS_8 = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
var COMPASS_8_FULL = ["North", "Northeast", "East", "Southeast", "South", "Southwest", "West", "Northwest"];
var COMPASS_4 = ["N", "E", "S", "W"];
var COMPASS_4_FULL = ["North", "East", "South", "West"];
var HOUR_NUM = Array.from({ length: 24 }, (_, h) => String(h));
var HOUR_PAD = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, "0"));
var HOUR_CLOCK = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`);
var WEEK_NUM = Array.from({ length: 52 }, (_, w) => String(w + 1));
var WEEK_W = Array.from({ length: 52 }, (_, w) => `W${w + 1}`);
var WEEK_WPAD = Array.from({ length: 52 }, (_, w) => `W${String(w + 1).padStart(2, "0")}`);
var ORDINAL_SEQUENCES = {
  Month: [
    { labels: MONTH_FULL, caseInsensitive: true },
    { labels: MONTH_ABBR3, caseInsensitive: true },
    { labels: MONTH_NUM, caseInsensitive: false }
  ],
  Day: [
    { labels: DOW_FULL, caseInsensitive: true },
    { labels: DOW_ABBR3, caseInsensitive: true },
    { labels: DOW_ABBR2, caseInsensitive: true },
    { labels: DOW_FULL_SUN, caseInsensitive: true },
    { labels: DOW_ABBR3_SUN, caseInsensitive: true }
  ],
  Quarter: [
    { labels: QUARTER_LABELS, caseInsensitive: true }
  ],
  Direction: [
    { labels: COMPASS_8, caseInsensitive: true },
    { labels: COMPASS_8_FULL, caseInsensitive: true },
    { labels: COMPASS_4, caseInsensitive: true },
    { labels: COMPASS_4_FULL, caseInsensitive: true }
  ],
  Hour: [
    { labels: HOUR_NUM, caseInsensitive: false },
    { labels: HOUR_PAD, caseInsensitive: false },
    { labels: HOUR_CLOCK, caseInsensitive: false }
  ],
  Week: [
    { labels: WEEK_NUM, caseInsensitive: false },
    { labels: WEEK_W, caseInsensitive: true },
    { labels: WEEK_WPAD, caseInsensitive: true }
  ]
};
function buildLookup(seq) {
  if (seq.names) return seq.names;
  const m = /* @__PURE__ */ new Map();
  for (let i = 0; i < seq.labels.length; i++) {
    const key = seq.caseInsensitive ? seq.labels[i].toLowerCase() : seq.labels[i];
    m.set(key, i);
  }
  return m;
}
function keyOf(seq, value) {
  if (seq.key) return seq.key(value);
  return seq.caseInsensitive ? value.toLowerCase() : value;
}
function localeSequences(semanticType, locale, declared) {
  if (semanticType !== "Month" && semanticType !== "Day") return [];
  const names2 = localeCalendarNames(locale);
  if (!names2) return [];
  return semanticType === "Month" ? [{ labels: names2.monthLabels, caseInsensitive: true, names: declared ? names2.months : names2.guessMonths, key: names2.key }] : [{ labels: names2.weekdayLabels, caseInsensitive: true, names: declared ? names2.weekdays : names2.guessWeekdays, key: names2.key }];
}
function distinctValues(values) {
  return [...new Set(values.map((v) => v != null ? String(v) : ""))].filter((v) => v !== "");
}
var ENOUGH_TO_SORT = (matched, total) => matched >= total * 0.6 && matched >= 2;
var ALL_OF_THEM = (matched, total) => matched === total;
function chooseSequence(uniqueValues, sequences, own, holds) {
  const firstHolding = (candidates) => {
    for (const seq of candidates) {
      const lookup = buildLookup(seq);
      let matched = 0;
      for (const val of uniqueValues) if (lookup.has(keyOf(seq, val))) matched++;
      if (holds(matched, uniqueValues.length)) return { seq, lookup, matched };
    }
    return void 0;
  };
  const english = firstHolding(sequences);
  const local = firstHolding(own);
  const chosen = local && (!english || local.matched >= english.matched) ? local : english;
  if (!chosen) return void 0;
  return { seq: chosen.seq, lookup: chosen.lookup, places: uniqueValues.map((val) => chosen.lookup.get(keyOf(chosen.seq, val))) };
}
function matchSequences(values, sequences, semanticType, locale, declared) {
  const unique = distinctValues(values);
  if (unique.length === 0) return void 0;
  const chosen = chooseSequence(unique, sequences, localeSequences(semanticType, locale, declared), ENOUGH_TO_SORT);
  if (!chosen) return void 0;
  const matched = unique.map((value, i) => ({ value, index: chosen.places[i] })).filter((m) => m.index !== void 0).sort((a, b) => a.index - b.index).map((m) => m.value);
  return [...matched, ...unique.filter((_, i) => chosen.places[i] === void 0)];
}
function inferCyclicPlacement(semanticType, values, locale) {
  const sequences = ORDINAL_SEQUENCES[semanticType];
  if (!sequences) return void 0;
  const uniqueValues = distinctValues(values);
  if (uniqueValues.length === 0) return void 0;
  const chosen = chooseSequence(uniqueValues, sequences, localeSequences(semanticType, locale, true), ALL_OF_THEM);
  if (!chosen) return void 0;
  const { seq, lookup } = chosen;
  return { period: seq.labels.length, placeOf: (value) => lookup.get(keyOf(seq, String(value).trim())) };
}
function inferOrdinalSortOrder(semanticType, values, locale) {
  const sequences = ORDINAL_SEQUENCES[semanticType];
  if (sequences) {
    return matchSequences(values, sequences, semanticType, locale, true);
  }
  if (!semanticType || semanticType === "Category" || semanticType === "Unknown") {
    for (const [type, seqs] of Object.entries(ORDINAL_SEQUENCES)) {
      const result = matchSequences(values, seqs, type, locale, false);
      if (result) return result;
    }
  }
  return void 0;
}

// src/core/field-semantics.ts
function toTypeString(input) {
  if (!input) return "";
  if (typeof input === "string") return input;
  return input.semanticType || "";
}
function normalizeAnnotation(input) {
  if (!input) return { semanticType: "Unknown" };
  if (typeof input === "string") return { semanticType: input || "Unknown" };
  return { ...input, semanticType: input.semanticType || "Unknown" };
}
var CURRENCY_MAP = {
  USD: "$",
  EUR: "\u20AC",
  GBP: "\xA3",
  JPY: "\xA5",
  CNY: "\xA5",
  KRW: "\u20A9",
  INR: "\u20B9",
  BRL: "R$",
  CAD: "CA$",
  AUD: "A$",
  CHF: "CHF",
  SEK: "kr",
  NOK: "kr",
  DKK: "kr"
};
var UNIT_SUFFIX_MAP = {
  // Temperature & Angle
  "\xB0C": "\xB0C",
  "\xB0F": "\xB0F",
  C: "\xB0C",
  F: "\xB0F",
  "\xB0": "\xB0",
  deg: "\xB0",
  rad: " rad",
  // Mass
  kg: " kg",
  lb: " lb",
  // Distance
  km: " km",
  mi: " mi",
  m: " m",
  ft: " ft",
  // Speed
  "km/h": " km/h",
  mph: " mph",
  // Time
  sec: " s",
  min: " min",
  hr: " hr",
  seconds: " s",
  minutes: " min",
  hours: " hr",
  // Percentage (handled by formatClass, but allow explicit suffix)
  "%": "%"
};
function detectPercentageRepresentation(values) {
  if (values.length === 0) return "0-100";
  const abs = values.map(Math.abs);
  const countBelow1 = abs.filter((v) => v <= 1).length;
  if (countBelow1 / abs.length >= 0.8) return "0-1";
  return "0-100";
}
function percentRepresentation(annotation, values) {
  if (annotation?.percentScale === "fraction") return "0-1";
  if (annotation?.percentScale === "percent") return "0-100";
  const domain = annotation?.intrinsicDomain;
  if (Array.isArray(domain) && domain.length === 2 && domain.every(Number.isFinite)) {
    const reach = Math.max(Math.abs(domain[0]), Math.abs(domain[1]));
    if (reach > 0 && reach <= 1) return "0-1";
    if (reach >= 100) return "0-100";
  }
  return detectPercentageRepresentation(values);
}
function detectPrecision(values) {
  let maxDecimals = 0;
  for (const v of values) {
    if (!Number.isFinite(v)) continue;
    const s = v.toFixed(10);
    const dot = s.indexOf(".");
    if (dot === -1) continue;
    let end = s.length - 1;
    while (end > dot && s[end] === "0") end--;
    const decimals = end > dot ? end - dot : 0;
    if (decimals > maxDecimals) maxDecimals = decimals;
  }
  return Math.min(maxDecimals, 4);
}
function precisionFormat(values, useGrouping = true, signMode = "") {
  const p = detectPrecision(values);
  const group = useGrouping ? "," : "";
  if (p === 0) return `${signMode}${group}d`;
  return `${signMode}${group}.${p}f`;
}
function resolveFormat(semanticType, annotation, values) {
  const entry = getRegistryEntry(semanticType);
  const unit = annotation.unit;
  const currencyPrefix = unit ? CURRENCY_MAP[unit.toUpperCase()] ?? CURRENCY_MAP[unit] : void 0;
  const unitSuffix = unit ? UNIT_SUFFIX_MAP[unit] : void 0;
  const nums = values.filter((v) => typeof v === "number" && !isNaN(v));
  switch (entry.formatClass) {
    case "currency": {
      const pfx = currencyPrefix;
      if (pfx) {
        const p = Math.min(detectPrecision(nums), 2);
        const axisPattern = semanticType === "Price" ? ",.2f" : p === 0 ? ",d" : `,.${p}~f`;
        return {
          format: { pattern: axisPattern, prefix: pfx },
          tooltipFormat: { pattern: ",.2f", prefix: pfx }
        };
      }
      return { tooltipFormat: { pattern: ",.2f" } };
    }
    case "percent": {
      const rep = percentRepresentation(annotation, nums);
      if (!annotation.intrinsicDomain && !annotation.percentScale && rep !== "0-1") {
        return { tooltipFormat: { pattern: precisionFormat(nums) } };
      }
      if (rep === "0-1") {
        const p = detectPrecision(nums);
        const axisP = Math.max(0, p - 2);
        const tipP = Math.min(axisP + 1, 4);
        return {
          format: { pattern: `.${axisP}~%` },
          tooltipFormat: { pattern: `.${tipP}%` }
        };
      }
      return {
        tooltipFormat: { pattern: precisionFormat(nums, false), suffix: "%" }
      };
    }
    case "unit-suffix":
      return {
        tooltipFormat: unitSuffix ? { pattern: precisionFormat(nums), suffix: unitSuffix } : { pattern: precisionFormat(nums) }
      };
    case "integer":
      if (semanticType === "Year" || semanticType === "Decade") {
        return {};
      }
      return { tooltipFormat: { pattern: ",d" } };
    case "decimal":
      return { tooltipFormat: { pattern: precisionFormat(nums) } };
    case "plain":
    default:
      return {};
  }
}
function resolveDefaultVisType(semanticType, values) {
  if (!isRegistered(semanticType)) {
    return inferVisCategory(values);
  }
  const entry = getRegistryEntry(semanticType);
  const candidates = entry.visEncodings;
  if (candidates.length === 1) {
    if (candidates[0] === "quantitative") {
      const nonNull = values.filter((v) => v != null);
      const allNumeric = nonNull.length > 0 && nonNull.every((v) => typeof v === "number" || typeof v === "string" && !isNaN(+v) && v.trim() !== "");
      if (!allNumeric) {
        return inferVisCategory(values);
      }
    }
    return candidates[0];
  }
  if (candidates.includes("quantitative") && candidates.includes("ordinal")) {
    const distinct = new Set(values.filter((v) => v != null)).size;
    return distinct <= 12 ? "ordinal" : "quantitative";
  }
  if (candidates.includes("temporal") && candidates.includes("ordinal")) {
    const distinct = new Set(values.filter((v) => v != null)).size;
    return distinct <= 6 ? "ordinal" : "temporal";
  }
  if (candidates.includes("geographic") && candidates.includes("quantitative")) {
    return "quantitative";
  }
  return candidates[0];
}
function resolveAggregationDefault(semanticType) {
  const entry = getRegistryEntry(semanticType);
  switch (entry.aggRole) {
    case "additive":
      return "sum";
    case "signed-additive":
      return "sum";
    case "intensive":
      return "average";
    case "measure":
      return void 0;
    case "dimension":
      return void 0;
    case "identifier":
      return void 0;
    default:
      return void 0;
  }
}
function resolveZeroClassFromAnnotation(semanticType, domain) {
  if (domain && domain[0] > 0) return "arbitrary";
  return getZeroClass(semanticType);
}
function resolveScaleType(semanticType, values) {
  const entry = getRegistryEntry(semanticType);
  const eligible = entry.aggRole === "additive" && entry.domainShape === "open" && entry.t1 !== "GenericMeasure";
  if (!eligible) return void 0;
  if (values.length < 10) return void 0;
  const filtered = values.filter((v) => typeof v === "number" && !isNaN(v) && isFinite(v));
  if (filtered.length < 10) return void 0;
  const min = Math.min(...filtered);
  const max = Math.max(...filtered);
  if (max <= 0 || min === max) return void 0;
  if (min < 0) return void 0;
  const positiveMin = Math.min(...filtered.filter((v) => v > 0));
  if (positiveMin > 0 && max / positiveMin >= 1e6) {
    const hasZeros = filtered.some((v) => v === 0);
    return hasZeros ? "symlog" : "log";
  }
  return void 0;
}
function mergeIntrinsicWithData(intrinsic, values, hard) {
  if (hard) {
    return { min: intrinsic[0], max: intrinsic[1], clamp: true };
  }
  const nums = values.filter((v) => typeof v === "number" && !isNaN(v));
  if (nums.length === 0) {
    return { min: intrinsic[0], max: intrinsic[1], clamp: false };
  }
  const dataMin = Math.min(...nums);
  const dataMax = Math.max(...nums);
  return {
    min: Math.min(intrinsic[0], dataMin),
    max: Math.max(intrinsic[1], dataMax),
    clamp: false
  };
}
function snapToBoundHeuristic(intrinsic, values) {
  const nums = values.filter((v) => typeof v === "number" && !isNaN(v));
  if (nums.length === 0) return void 0;
  const [lo, hi] = intrinsic;
  const range = hi - lo;
  if (range <= 0) return void 0;
  const dataMin = Math.min(...nums);
  const dataMax = Math.max(...nums);
  const zeroInside = lo < 0 && hi > 0;
  const thresholdLo = 0.25 * (zeroInside ? 0 - lo : range);
  const thresholdHi = 0.25 * (zeroInside ? hi : range);
  let snapMin;
  let snapMax;
  if (dataMin >= lo && dataMin <= lo + thresholdLo) {
    snapMin = lo;
  }
  if (dataMax <= hi && dataMax >= hi - thresholdHi) {
    snapMax = hi;
  }
  if (snapMin === void 0 && snapMax === void 0) return void 0;
  return { min: snapMin, max: snapMax, clamp: false };
}
function resolveDomainConstraint(semanticType, annotation, values) {
  const entry = getRegistryEntry(semanticType);
  if (annotation.intrinsicDomain) {
    if (entry.t1 === "Proportion" || entry.t1 === "SignedMeasure") {
      return snapToBoundHeuristic(annotation.intrinsicDomain, values);
    }
    return mergeIntrinsicWithData(annotation.intrinsicDomain, values, false);
  }
  if (semanticType === "Latitude") return mergeIntrinsicWithData([-90, 90], values, true);
  if (semanticType === "Longitude") return mergeIntrinsicWithData([-180, 180], values, true);
  if (semanticType === "Correlation") return mergeIntrinsicWithData([-1, 1], values, true);
  if (semanticType === "Percentage") {
    const nums = values.filter((v) => typeof v === "number" && !isNaN(v));
    if (nums.length > 0) {
      const rep = percentRepresentation(annotation, nums);
      const M = rep === "0-1" ? 1 : 100;
      return snapToBoundHeuristic([0, M], values);
    }
  }
  return void 0;
}
function resolveTickConstraint(semanticType, domain) {
  const entry = getRegistryEntry(semanticType);
  if (entry.formatClass === "integer") {
    const tc = { integersOnly: true, minStep: 1 };
    if (domain) {
      const span = domain[1] - domain[0];
      if (span <= 20 && span > 0) {
        tc.exactTicks = [];
        for (let i = domain[0]; i <= domain[1]; i++) {
          tc.exactTicks.push(i);
        }
      }
    }
    return tc;
  }
  if (semanticType === "Score" && domain) {
    const span = domain[1] - domain[0];
    if (span >= 2) {
      const tc = { integersOnly: true, minStep: 1 };
      if (span <= 20) {
        tc.exactTicks = [];
        for (let i = domain[0]; i <= domain[1]; i++) {
          tc.exactTicks.push(i);
        }
      }
      return tc;
    }
  }
  return void 0;
}
function resolveCanonicalOrder(semanticType, annotation, values, locale) {
  if (annotation.sortOrder && annotation.sortOrder.length > 0) {
    return annotation.sortOrder;
  }
  return inferOrdinalSortOrder(semanticType, values, locale);
}
function resolveCyclic(semanticType) {
  const entry = getRegistryEntry(semanticType);
  return entry.domainShape === "cyclic";
}
function resolveReversed(semanticType, channel) {
  if (semanticType === "Rank") {
    return channel !== "x";
  }
  return false;
}
function resolveNice(semanticType, domainConstraint) {
  if (domainConstraint?.clamp) return false;
  if (domainConstraint && domainConstraint.min !== void 0 && domainConstraint.max !== void 0) {
    return false;
  }
  const entry = getRegistryEntry(semanticType);
  if (entry.domainShape === "fixed") return false;
  return true;
}
function resolveDivergingInfo(semanticType, annotation, values) {
  const entry = getRegistryEntry(semanticType);
  if (annotation.divergingMidpoint !== void 0) {
    return { midpoint: annotation.divergingMidpoint, inherent: true, source: "annotation" };
  }
  if (semanticType === "Temperature" && annotation.unit) {
    const unitMidpoints = {
      "\xB0C": 0,
      "\xB0F": 32,
      "K": 273.15,
      C: 0,
      F: 32
    };
    const mid = unitMidpoints[annotation.unit];
    if (mid !== void 0) {
      return { midpoint: mid, inherent: false, source: "unit" };
    }
  }
  if (entry.diverging === "inherent") {
    return { midpoint: 0, inherent: true, source: "type-intrinsic" };
  }
  if (entry.diverging === "conditional") {
    return { midpoint: 0, inherent: false, source: "type-intrinsic" };
  }
  if (annotation.intrinsicDomain) {
    return {
      midpoint: (annotation.intrinsicDomain[0] + annotation.intrinsicDomain[1]) / 2,
      inherent: false,
      source: "domain"
    };
  }
  if (values.length > 0) {
    const min = Math.min(...values);
    const max = Math.max(...values);
    if (min < 0 && max > 0) {
      return { midpoint: 0, inherent: false, source: "data" };
    }
  }
  return void 0;
}
function resolveColorSchemeHint(semanticType, annotation, values, locale) {
  const entry = getRegistryEntry(semanticType);
  const nums = values.filter((v) => typeof v === "number" && !isNaN(v));
  const divInfo = resolveDivergingInfo(semanticType, annotation, nums);
  if (divInfo) {
    const min = nums.length > 0 ? Math.min(...nums) : 0;
    const max = nums.length > 0 ? Math.max(...nums) : 0;
    const spansBothSides = min < divInfo.midpoint && max > divInfo.midpoint;
    if (divInfo.inherent || spansBothSides) {
      return {
        type: "diverging",
        divergingMidpoint: divInfo.midpoint,
        inherentlyDiverging: divInfo.inherent
      };
    }
  }
  if (resolveCyclic(semanticType)) {
    const cycle = inferCyclicPlacement(semanticType, values, locale);
    if (cycle && cycle.period > 0) {
      const phases = [];
      for (const v of values) {
        if (v == null) continue;
        const place = cycle.placeOf(v);
        if (place !== void 0) phases.push(place / cycle.period);
      }
      return isCycleCompleteEnough(phases) ? { type: "cyclic" } : { type: "categorical" };
    }
    const distinctCount2 = new Set(values.filter((v) => v != null)).size;
    return distinctCount2 >= 4 ? { type: "cyclic" } : { type: "categorical" };
  }
  if (entry.visEncodings.includes("quantitative")) {
    return { type: "sequential" };
  }
  return { type: "categorical" };
}
function resolveBinningSuggested(semanticType, domain) {
  const entry = getRegistryEntry(semanticType);
  if (!entry.visEncodings.includes("quantitative")) return false;
  if (entry.aggRole === "identifier" || entry.aggRole === "dimension") return false;
  if (semanticType === "Year" || semanticType === "Decade") return false;
  if (domain && domain[1] - domain[0] <= 20) return false;
  if (semanticType === "Score" && !domain) return false;
  return true;
}
function resolveStackable(semanticType) {
  const entry = getRegistryEntry(semanticType);
  switch (entry.aggRole) {
    case "additive":
      return "sum";
    case "signed-additive":
      return "sum";
    case "intensive":
      if (semanticType === "Percentage") return "normalize";
      return false;
    case "measure":
      return false;
    case "dimension":
      return false;
    case "identifier":
      return false;
    default:
      return false;
  }
}
function resolveSortDirection(semanticType) {
  if (semanticType === "Rank") return "descending";
  return "ascending";
}
function resolveFieldSemantics(input, fieldName, values, locale) {
  const annotation = normalizeAnnotation(input);
  const semanticType = annotation.semanticType;
  const numericValues = values.filter((v) => typeof v === "number" && !isNaN(v) && isFinite(v));
  const defaultVisType = resolveDefaultVisType(semanticType, values);
  const { format, tooltipFormat } = resolveFormat(semanticType, annotation, values);
  let aggregationDefault = resolveAggregationDefault(semanticType);
  let zeroClass = resolveZeroClassFromAnnotation(semanticType, annotation.intrinsicDomain);
  const scaleType = resolveScaleType(semanticType, numericValues);
  const domainConstraint = resolveDomainConstraint(semanticType, annotation, values);
  const canonicalOrder = resolveCanonicalOrder(semanticType, annotation, values, locale);
  const cyclic = resolveCyclic(semanticType);
  let binningSuggested = resolveBinningSuggested(semanticType, annotation.intrinsicDomain);
  const sortDirection = resolveSortDirection(semanticType);
  if (!isRegistered(semanticType) && defaultVisType === "quantitative") {
    if (!aggregationDefault) aggregationDefault = "sum";
    if (zeroClass === "unknown") zeroClass = "meaningful";
    binningSuggested = true;
  }
  return {
    semanticAnnotation: annotation,
    defaultVisType,
    format,
    tooltipFormat,
    aggregationDefault,
    zeroClass,
    scaleType: scaleType ?? void 0,
    domainConstraint,
    canonicalOrder,
    cyclic,
    sortDirection,
    binningSuggested
  };
}

// src/core/color-controls.ts
var COLOR_CONTROL_CHANNELS = ["color", "group"];
function colorEncoding(encodings) {
  for (const channel of COLOR_CONTROL_CHANNELS) {
    const enc = encodings?.[channel];
    if (enc && typeof enc === "object" && !Array.isArray(enc) && enc.field) return enc;
  }
  return void 0;
}
function withEncodingColorAnnotations(semanticTypes, encodings) {
  const enc = colorEncoding(encodings);
  if (!enc?.field || enc.colors === void 0 && enc.mid === void 0) return semanticTypes;
  const base = normalizeAnnotation(semanticTypes[enc.field]);
  const folded = {
    ...base,
    semanticType: base.semanticType === "Unknown" ? "" : base.semanticType,
    ...typeof enc.mid === "number" ? { divergingMidpoint: enc.mid } : {},
    ...enc.colors ? { colors: { ...base.colors ?? {}, ...enc.colors } } : {}
  };
  return { ...semanticTypes, [enc.field]: folded };
}
function schemeName(scheme) {
  return typeof scheme === "string" ? scheme : void 0;
}

// src/core/encoding-overrides.ts
function applyEncodingOverrides(template, encodings, chartProperties) {
  const actions = template.encodingActions;
  if (!actions || actions.length === 0 || !chartProperties) return encodings;
  let result = encodings;
  for (const action of actions) {
    const override = chartProperties[action.key];
    if (override !== void 0) {
      result = action.set(result, override);
    }
  }
  return result;
}

// src/core/aggregate.ts
var ONE_MARK_PER_KEY = {
  Heatmap: ["color"]
};
function resolveImplicitAggregation(chartType, encodings, data, semanticTypes) {
  const measures = ONE_MARK_PER_KEY[chartType];
  if (!measures || !data || data.length < 2) return { encodings, warnings: [] };
  const open = measures.filter((ch) => encodings[ch]?.field && !encodings[ch].aggregate);
  if (open.length === 0) return { encodings, warnings: [] };
  const keyFields = [...new Set(Object.entries(encodings).filter(([ch, enc]) => !measures.includes(ch) && enc?.field && !enc.aggregate).map(([, enc]) => enc.field))];
  const seen = /* @__PURE__ */ new Set();
  let rowsPerKey = 1;
  const counts = /* @__PURE__ */ new Map();
  for (const row of data) {
    const key = JSON.stringify(keyFields.map((f) => row[f] ?? null));
    const n = (counts.get(key) ?? 0) + 1;
    counts.set(key, n);
    if (n > rowsPerKey) rowsPerKey = n;
    seen.add(key);
  }
  if (rowsPerKey < 2) return { encodings, warnings: [] };
  const next = { ...encodings };
  const warnings = [];
  for (const ch of open) {
    const field = encodings[ch].field;
    const values = data.map((r) => r[field]).filter((v) => v != null);
    if (!values.length || !values.every((v) => typeof v === "number" || Number.isFinite(Number(v)))) continue;
    const op = resolveAggregationDefault(toTypeString(semanticTypes[field])) === "sum" ? "sum" : "average";
    next[ch] = { ...encodings[ch], aggregate: op };
    warnings.push({
      severity: "warning",
      code: "implicit-aggregate",
      channel: ch,
      field,
      message: `Up to ${rowsPerKey} rows share one ${keyFields.join(" \xD7 ")} cell; ${field} is aggregated with ${op} (${seen.size} cells from ${data.length} rows). Set "aggregate" on ${ch} to choose another operation.`
    });
  }
  return { encodings: next, warnings };
}
function applyAggregation(encodings, data) {
  if (!data || data.length === 0) return data;
  const specs = [];
  for (const enc of Object.values(encodings)) {
    if (!enc || !enc.aggregate) continue;
    const op = enc.aggregate;
    if (op !== "count" && !enc.field) continue;
    const target = op === "count" ? "_count" : `${enc.field}_${op}`;
    specs.push({ field: enc.field, op, target });
  }
  if (specs.length === 0) return data;
  const firstRow = data[0];
  const allPresent = specs.every(
    (s) => Object.prototype.hasOwnProperty.call(firstRow, s.target)
  );
  if (allPresent) return data;
  const groupFields = [];
  const seen = /* @__PURE__ */ new Set();
  for (const enc of Object.values(encodings)) {
    if (!enc || enc.aggregate || !enc.field) continue;
    if (seen.has(enc.field)) continue;
    seen.add(enc.field);
    groupFields.push(enc.field);
  }
  const groups = /* @__PURE__ */ new Map();
  for (const row of data) {
    const key = JSON.stringify(groupFields.map((f) => row[f] ?? null));
    let bucket = groups.get(key);
    if (!bucket) {
      bucket = [];
      groups.set(key, bucket);
    }
    bucket.push(row);
  }
  const toNum = (v) => typeof v === "number" ? v : v == null || typeof v === "string" && v.trim() === "" ? NaN : Number(v);
  const reduceOp = (rows, spec) => {
    if (spec.op === "count") return rows.length;
    const nums = rows.map((r) => toNum(r[spec.field])).filter((v) => Number.isFinite(v));
    if (nums.length === 0) return null;
    const sum = nums.reduce((a, b) => a + b, 0);
    return spec.op === "sum" ? sum : sum / nums.length;
  };
  const out = [];
  for (const rows of groups.values()) {
    const head = rows[0];
    const aggregated = {};
    for (const f of groupFields) aggregated[f] = head[f];
    for (const spec of specs) {
      const val = reduceOp(rows, spec);
      aggregated[spec.target] = val;
      if (spec.op !== "count" && spec.field) aggregated[spec.field] = val;
    }
    out.push(aggregated);
  }
  return out;
}

// src/core/chart-transitions.ts
var CHART_TRANSITIONS = {
  // ── Categorical comparison — D × M (§4.1) ──────────────────────────────
  "Bar Chart": [
    // Ordered-axis bridge into the trend family (§4.9). Only when the domain
    // axis is temporal/ordinal — an unordered nominal bar never sprouts a line.
    // orientDomainAxis:'x' re-orients a horizontal bar so time stays horizontal.
    { to: "Line Chart", label: "Line", requireOrderedAxis: true, orientDomainAxis: "x" },
    { to: "Area Chart", label: "Area", requireOrderedAxis: true, requireNonNegative: true, orientDomainAxis: "x" },
    // Same D×M signature, lighter ink.
    { to: "Lollipop Chart", label: "Lollipop" }
  ],
  "Lollipop Chart": [
    { to: "Bar Chart", label: "Bar" }
  ],
  "Grouped Bar Chart": [
    {
      to: "Stacked Bar Chart",
      label: "Stacked",
      route: { from: "group", to: "color", mode: "move" },
      requireDiscreteSource: true
    },
    // A 2-sided grouped bar reads as a population pyramid (mirrored).
    {
      to: "Pyramid Chart",
      label: "Pyramid",
      route: { from: "group", to: "color", mode: "move" },
      requireDiscreteSource: true,
      maxSourceCardinality: 2
    }
  ],
  "Stacked Bar Chart": [
    {
      to: "Grouped Bar Chart",
      label: "Grouped",
      route: { from: "color", to: "group", mode: "move" },
      requireDiscreteSource: true,
      maxSourceCardinality: 12
    }
  ],
  // Population pyramid = a 2-sided category × measure; its complement is the
  // side-by-side grouped bar (the 2 sides dodged instead of mirrored).
  "Pyramid Chart": [
    {
      to: "Grouped Bar Chart",
      label: "Grouped",
      route: { from: "color", to: "group", mode: "move" },
      requireDiscreteSource: true
    }
  ],
  // ── Trend over an ordered domain — T × M (§4.2) ────────────────────────
  "Line Chart": [
    { to: "Area Chart", label: "Area", requireNonNegative: true },
    // Back to discrete-period comparison; only readable with few ticks.
    { to: "Bar Chart", label: "Bar", maxCategoryCardinality: 30 },
    // Small-multiple trend strips (one per series) — needs a series. Route
    // the series onto `color` (from wherever it sits — color OR a column/row
    // facet) so the Sparkline template picks it up as its row series.
    { to: "Sparkline", label: "Sparklines", requireSeries: true, route: { from: "series", to: "color", mode: "move" } }
  ],
  "Area Chart": [
    { to: "Line Chart", label: "Line" },
    { to: "Bar Chart", label: "Bar", maxCategoryCardinality: 30 },
    { to: "Streamgraph", label: "Stream", requireSeries: true, requireNonNegative: true, route: { from: "series", to: "color", mode: "move" } }
  ],
  // Small-multiple trend table → a single overlaid multi-series line.
  "Sparkline": [
    { to: "Line Chart", label: "Line" }
  ],
  // Flowing composition → back to baseline-anchored trend / area. Both reads
  // are safe; note Streamgraph → Line is intentionally *one-directional* (there
  // is no Line → Streamgraph — see the note above).
  "Streamgraph": [
    { to: "Area Chart", label: "Area" },
    { to: "Line Chart", label: "Line" }
  ],
  // ── Two-measure relationship — M₁ × M₂ (§4.3) ──────────────────────────
  "Scatter Plot": [
    { to: "Marginal Plot", label: "Margins" },
    {
      to: "Strip Plot",
      label: "Jitter",
      route: { from: "series", to: "x", mode: "swap", spill: "color" }
    },
    // Add a fitted trend layer over the same cloud — only a clean
    // two-measure scatter (both axes quantitative, no size bubble).
    { to: "Regression", label: "Trend", requireBiaxialMeasure: true, requireNoSize: true }
  ],
  "Regression": [
    { to: "Scatter Plot", label: "Scatter" }
  ],
  "Strip Plot": [
    {
      to: "Scatter Plot",
      label: "Scatter",
      route: { from: "color", to: "x", mode: "swap", spill: "color" }
    },
    // A strip plot is a per-category distribution: box (summary) + violin
    // (density) are the same {x:category, y:measure} layout, no route.
    { to: "Boxplot", label: "Box" },
    { to: "Violin Plot", label: "Violin" }
  ],
  // ── Univariate distribution — M (§4.4) ─────────────────────────────────
  "Histogram": [
    { to: "Density Plot", label: "Density" },
    { to: "ECDF Plot", label: "ECDF" }
  ],
  "Ridgeline Plot": [
    { to: "Density Plot", label: "Density" }
  ],
  "Marginal Plot": [
    { to: "Scatter Plot", label: "Scatter" }
  ],
  "Density Plot": [
    { to: "Ridgeline Plot", label: "Ridgeline" },
    { to: "Histogram", label: "Histogram" },
    { to: "ECDF Plot", label: "ECDF" }
  ],
  "ECDF Plot": [
    { to: "Histogram", label: "Histogram" },
    { to: "Density Plot", label: "Density" }
  ],
  "Boxplot": [
    { to: "Violin Plot", label: "Violin" },
    { to: "Strip Plot", label: "Strip" }
  ],
  "Violin Plot": [
    { to: "Boxplot", label: "Box" },
    { to: "Strip Plot", label: "Strip" }
  ]
};
function getChartTransitions(chart) {
  if (!chart) return [];
  return CHART_TRANSITIONS[chart] ?? [];
}

// src/core/pivot.ts
var DISCRETE_TYPES = /* @__PURE__ */ new Set(["nominal", "ordinal"]);
function isDiscrete(enc) {
  return !!enc?.field && !!enc.type && DISCRETE_TYPES.has(enc.type);
}
function isMeasure(enc) {
  return !!enc?.field && (enc.type === "quantitative" || !!enc.aggregate);
}
function isTemporal(enc) {
  return enc?.type === "temporal";
}
function temporalActsDiscrete(template) {
  return template.markCognitiveChannel !== "position";
}
function clone(encodings) {
  const out = {};
  for (const [ch, enc] of Object.entries(encodings)) {
    out[ch] = { ...enc };
  }
  return out;
}
function distinctCount(data, field) {
  if (!field || !Array.isArray(data)) return 0;
  const seen = /* @__PURE__ */ new Set();
  for (const row of data) {
    if (row && row[field] != null) seen.add(row[field]);
  }
  return seen.size;
}
function makeCartesianPivot(opts = {}) {
  return {
    key: opts.key ?? "pivot",
    label: opts.label ?? "View",
    transpose: opts.transpose ?? [],
    permute: opts.permute ?? [],
    shift: opts.shift ?? [],
    facetBudget: opts.facetBudget ?? 12,
    transitions: opts.transitions
  };
}
var CHANNEL_ORDER = ["x", "y", "color", "size", "group", "column", "row"];
function orderPair(a, b) {
  const ia = CHANNEL_ORDER.indexOf(a);
  const ib = CHANNEL_ORDER.indexOf(b);
  return ia <= ib ? [a, b] : [b, a];
}
var CHANNEL_DISPLAY = {
  x: "X",
  y: "Y",
  color: "Color",
  size: "Size",
  group: "Groups",
  column: "Columns",
  row: "Rows",
  detail: "Detail",
  opacity: "Opacity"
};
function chDisplay(ch) {
  return CHANNEL_DISPLAY[ch] ?? ch.charAt(0).toUpperCase() + ch.slice(1);
}
function changedChannels(a, b) {
  const out = /* @__PURE__ */ new Set();
  for (const ch of /* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (a[ch]?.field !== b[ch]?.field) out.add(ch);
  }
  return out;
}
function transposeState(base, template, pair) {
  const [a, b] = orderPair(pair[0], pair[1]);
  const ea = base[a];
  const eb = base[b];
  if (!ea?.field || !eb?.field) return null;
  if (!temporalActsDiscrete(template) && (isTemporal(ea) || isTemporal(eb))) return null;
  const next = clone(base);
  next[a] = { ...eb };
  next[b] = { ...ea };
  return { id: `flip:${a}-${b}`, label: `${chDisplay(a)} \u21C4 ${chDisplay(b)}`, enc: next };
}
function channelProfile(enc, template) {
  if (!enc?.field) return null;
  if (isMeasure(enc)) return "measure";
  if (isDiscrete(enc) || isTemporal(enc) && temporalActsDiscrete(template)) return "category";
  return "time";
}
function permuteSwapState(base, template, pair) {
  const [a, b] = orderPair(pair[0], pair[1]);
  const posCh = a === "x" || a === "y" ? a : null;
  const auxCh = b;
  if (!posCh || auxCh !== "color" && auxCh !== "size") return null;
  const posEnc = base[posCh];
  const auxEnc = base[auxCh];
  if (!posEnc?.field || !auxEnc?.field) return null;
  if (posEnc.field === auxEnc.field) return null;
  const profile = channelProfile(posEnc, template);
  if (!profile || profile !== channelProfile(auxEnc, template)) return null;
  const id = `swap:${a}-${b}`;
  const label = `${chDisplay(a)} \u21C4 ${chDisplay(b)}`;
  if (profile === "measure") {
    if (template.markCognitiveChannel !== "position") return null;
    const next = clone(base);
    next[posCh] = measureCore(auxEnc);
    next[auxCh] = measureCore(posEnc);
    return { id, label, enc: next };
  }
  if (profile === "category") {
    if (auxCh !== "color") return null;
    const next = clone(base);
    next[posCh] = { ...auxEnc };
    next.color = { ...posEnc };
    return { id, label, enc: next };
  }
  return null;
}
function measureCore(enc) {
  const core = { field: enc.field, type: enc.type };
  if (enc.aggregate) core.aggregate = enc.aggregate;
  return core;
}
var GROUPING_CHANNELS = ["color", "group", "column", "row"];
function routeBudget(target, facetBudget) {
  if (target === "column" || target === "row") return facetBudget;
  if (target === "group") return 12;
  return 20;
}
function routeLabel(from, to) {
  return `${chDisplay(from)} \u21C4 ${chDisplay(to)}`;
}
function findTransitionSeries(base, candidates, channels) {
  for (const channel of candidates) {
    if (channels.includes(channel) && isDiscrete(base[channel])) {
      return { channel, enc: base[channel] };
    }
  }
  return null;
}
function seriesRoutingStates(base, template, data, shiftChannels, facetBudget, preferredFacet) {
  const channels = template.channels ?? [];
  const out = [];
  const identitySource = isDiscrete(base.color) ? "color" : !base.color?.field && isDiscrete(base.group) ? "group" : void 0;
  if (identitySource && shiftChannels.includes(identitySource) && channels.includes(identitySource)) {
    const identityEncoding = base[identitySource];
    const card = distinctCount(data, identityEncoding.field);
    const facetTargets = preferredFacet ? [preferredFacet] : ["column", "row"];
    for (const target of facetTargets) {
      if (!shiftChannels.includes(target) || !channels.includes(target)) continue;
      if (base[target]?.field || card > routeBudget(target, facetBudget)) continue;
      const next = clone(base);
      delete next[identitySource];
      next[target] = { ...identityEncoding };
      out.push({
        id: `augment:${target}`,
        enc: next,
        label: `Color + ${chDisplay(target)}`,
        augmentation: {
          kind: "facet-identity",
          sourceChannel: identitySource,
          facetChannel: target,
          colorEncoding: { ...identityEncoding }
        }
      });
    }
  }
  const facetSource = ["column", "row"].find(
    (channel) => shiftChannels.includes(channel) && channels.includes(channel) && isDiscrete(base[channel])
  );
  if (facetSource) {
    const facetEncoding = base[facetSource];
    const card = distinctCount(data, facetEncoding.field);
    for (const target of shiftChannels) {
      if (target === facetSource || target === "group") continue;
      if ((target === "column" || target === "row") && preferredFacet && target !== preferredFacet) continue;
      if (!channels.includes(target) || base[target]?.field) continue;
      if (card > routeBudget(target, facetBudget)) continue;
      const next = clone(base);
      delete next[facetSource];
      next[target] = { ...facetEncoding };
      out.push({ id: `series:${target}`, enc: next, label: routeLabel(facetSource, target) });
    }
  }
  return out;
}
function preferredFacetTarget(base) {
  const domain = domainAxisEnc(base);
  return domain === base.y ? "row" : "column";
}
function changedFacetTarget(authored, transformed) {
  for (const channel of ["column", "row"]) {
    if (transformed[channel]?.field && transformed[channel]?.field !== authored[channel]?.field) {
      return channel;
    }
  }
  return void 0;
}
function domainAxisEnc(base) {
  if (base.x?.field && !isMeasure(base.x)) return base.x;
  if (base.y?.field && !isMeasure(base.y)) return base.y;
  return void 0;
}
function measureAxisEnc(base) {
  if (base.x?.field && isMeasure(base.x)) return base.x;
  if (base.y?.field && isMeasure(base.y)) return base.y;
  return void 0;
}
function transitionGatesPass(base, data, t) {
  if (t.requireOrderedAxis) {
    const domain = domainAxisEnc(base);
    if (!domain || !(domain.type === "temporal" || domain.type === "ordinal")) return false;
  }
  if (t.requireNonNegative) {
    const measure2 = measureAxisEnc(base);
    if (measure2?.field) {
      for (const row of data) {
        const v = row?.[measure2.field];
        if (typeof v === "number" && v < 0) return false;
      }
    }
  }
  if (t.maxCategoryCardinality != null) {
    const domain = domainAxisEnc(base);
    if (domain?.field && distinctCount(data, domain.field) > t.maxCategoryCardinality) return false;
  }
  if (t.requireNoSeries) {
    for (const ch of GROUPING_CHANNELS) {
      if (isDiscrete(base[ch])) return false;
    }
  }
  if (t.requireSeries) {
    const seriesChannels = ["color", "group", "detail", "column", "row"];
    if (!seriesChannels.some((ch) => isDiscrete(base[ch]))) return false;
  }
  if (t.requireBiaxialMeasure) {
    if (!isMeasure(base.x) || !isMeasure(base.y)) return false;
  }
  if (t.requireNoSize) {
    if (base.size?.field) return false;
  }
  return true;
}
function transitionState(base, data, template, t) {
  if (!transitionGatesPass(base, data, t)) return null;
  const enc = clone(base);
  const route = t.route;
  if (route) {
    const fromCh = route.from === "series" ? findTransitionSeries(base, GROUPING_CHANNELS, template.channels ?? [])?.channel : route.from;
    if (!fromCh) return null;
    const srcEnc = base[fromCh];
    if (!srcEnc?.field) return null;
    if (t.requireDiscreteSource && !isDiscrete(srcEnc)) return null;
    if (t.maxSourceCardinality != null && distinctCount(data, srcEnc.field) > t.maxSourceCardinality) return null;
    const mode = route.mode ?? "move";
    const dstEnc = base[route.to];
    if (mode === "swap") {
      const spillCh = route.spill ?? fromCh;
      if (spillCh !== fromCh && base[spillCh]?.field) return null;
      enc[route.to] = { ...srcEnc };
      delete enc[fromCh];
      if (dstEnc?.field) enc[spillCh] = { ...dstEnc };
      else delete enc[spillCh];
    } else {
      if (fromCh !== route.to) {
        if (dstEnc?.field) return null;
        delete enc[fromCh];
        enc[route.to] = { ...srcEnc };
      }
    }
  }
  if (t.orientDomainAxis) {
    const target = t.orientDomainAxis;
    const other = target === "x" ? "y" : "x";
    const domainOnOther = !!enc[other]?.field && !isMeasure(enc[other]);
    const targetFreeForDomain = !enc[target]?.field || isMeasure(enc[target]);
    if (domainOnOther && targetFreeForDomain) {
      const a = enc[target];
      const b = enc[other];
      if (b) enc[target] = { ...b };
      else delete enc[target];
      if (a) enc[other] = { ...a };
      else delete enc[other];
    }
  }
  return { enc, chartType: t.to, label: t.label };
}
function pivotSteps(template, enc, data, opts, resolveTemplate) {
  const def = template.pivot;
  if (!def) return [];
  const includeTransitions = opts?.transitions !== false;
  const steps = [];
  for (const pair of def.transpose ?? []) {
    if (pair.length !== 2) continue;
    const s = transposeState(enc, template, [pair[0], pair[1]]);
    if (s) steps.push({ id: s.id, label: s.label, enc: s.enc });
  }
  for (const block of def.permute ?? []) {
    for (let i = 0; i < block.length; i++) {
      for (let j = i + 1; j < block.length; j++) {
        const s = permuteSwapState(enc, template, [block[i], block[j]]);
        if (s) steps.push({ id: s.id, label: s.label, enc: s.enc });
      }
    }
  }
  if (def.shift && def.shift.length) {
    const preferredFacet = opts?.preferFacetTarget ? preferredFacetTarget(enc) : void 0;
    for (const s of seriesRoutingStates(enc, template, data, def.shift, def.facetBudget ?? 12, preferredFacet)) {
      steps.push({ id: s.id, label: s.label, enc: s.enc, augmentation: s.augmentation });
    }
  }
  if (includeTransitions) {
    for (const t of getChartTransitions(template.chart)) {
      if (resolveTemplate && !resolveTemplate(t.to)) continue;
      const st = transitionState(enc, data, template, t);
      if (st) steps.push({ id: `type:${t.to}`, label: `\u03B8_\u2192${t.label.toLowerCase()}`, enc: st.enc, chartType: st.chartType });
    }
  }
  return steps;
}
function encodingKey(enc, chartType) {
  const cells = Object.keys(enc).filter((ch) => enc[ch]?.field).sort().map((ch) => {
    const e = enc[ch];
    return `${ch}=${e.field}/${e.type ?? ""}/${e.aggregate ?? ""}`;
  });
  return `${chartType ?? ""}::${cells.join(",")}`;
}
function isRenderableState(template, enc) {
  const channels = template.channels ?? [];
  if (channels.includes("x") && channels.includes("y")) {
    if (!enc.x?.field || !enc.y?.field) return false;
  }
  return true;
}
var MAX_PIVOT_STATES = 12;
function computePivot(template, base, data, resolveTemplate, opts) {
  const def = template.pivot;
  if (!def) return null;
  const key = opts?.key ?? def.key ?? "pivot";
  const label = opts?.label ?? def.label ?? "View";
  const includeTransitions = opts?.includeTransitions !== false;
  const ids = ["default"];
  const labels = ["Default"];
  const statesById = {
    default: clone(base)
  };
  const augmentationById = {
    default: void 0
  };
  const chartTypeById = {
    default: void 0
  };
  const seen = /* @__PURE__ */ new Set([encodingKey(base, void 0)]);
  const queue = [{ id: "default", label: "Default", enc: clone(base), chartType: void 0, template, augmentation: void 0 }];
  const authoredChart = template.chart;
  while (queue.length > 0 && ids.length < MAX_PIVOT_STATES) {
    const cur = queue.shift();
    for (const step of pivotSteps(cur.template, cur.enc, data, {
      transitions: includeTransitions,
      preferFacetTarget: opts?.preferFacetTarget
    }, resolveTemplate)) {
      let nextChartType = step.chartType ?? cur.chartType;
      if (nextChartType === authoredChart) nextChartType = void 0;
      const resolved2 = step.chartType ? resolveTemplate?.(step.chartType) : void 0;
      const nextTemplate = step.chartType ? resolved2 ?? { ...cur.template, pivot: void 0 } : cur.template;
      if (!isRenderableState(nextTemplate, step.enc)) continue;
      if (opts?.preferFacetTarget) {
        const facetTarget = changedFacetTarget(base, step.enc);
        if (facetTarget && facetTarget !== preferredFacetTarget(step.enc)) continue;
      }
      if (step.chartType === void 0 && cur.id !== "default") {
        const already = changedChannels(base, cur.enc);
        const now = changedChannels(cur.enc, step.enc);
        let overlaps = false;
        for (const ch of now) {
          if (already.has(ch)) {
            overlaps = true;
            break;
          }
        }
        if (overlaps) continue;
      }
      const fp = encodingKey(step.enc, nextChartType);
      if (seen.has(fp)) continue;
      seen.add(fp);
      const id = cur.id === "default" ? step.id : `${cur.id}|${step.id}`;
      const stepLabel = cur.id === "default" ? step.label : `${cur.label} \xB7 ${step.label}`;
      ids.push(id);
      labels.push(stepLabel);
      statesById[id] = step.enc;
      chartTypeById[id] = nextChartType;
      const augmentation = step.chartType ? void 0 : step.augmentation ?? cur.augmentation;
      augmentationById[id] = augmentation;
      queue.push({ id, label: stepLabel, enc: step.enc, chartType: nextChartType, template: nextTemplate, augmentation });
      if (ids.length >= MAX_PIVOT_STATES) break;
    }
  }
  return { key, label, ids, labels, statesById, augmentationById, chartTypeById };
}
function applyPivot(template, base, data, chartProperties, resolveTemplate) {
  const comp = computePivot(template, base, data, resolveTemplate);
  if (!comp || comp.ids.length <= 1) {
    return { encodings: base, augmentation: void 0, chartType: void 0, surface: void 0 };
  }
  const stored = chartProperties?.[comp.key];
  const id = typeof stored === "string" && comp.ids.includes(stored) ? stored : comp.ids[0];
  const index = comp.ids.indexOf(id);
  return {
    encodings: comp.statesById[id],
    augmentation: comp.augmentationById[id],
    chartType: comp.chartTypeById[id],
    surface: {
      key: comp.key,
      label: comp.label,
      length: comp.ids.length,
      index,
      ids: comp.ids,
      labels: comp.labels
    }
  };
}
var TRANSFORM_CHART_TYPE_KEY = "chartType";
var TRANSFORM_ARRANGE_KEY = "arrange";
function buildSurface(comp, id) {
  const index = Math.max(0, comp.ids.indexOf(id));
  return {
    key: comp.key,
    label: comp.label,
    length: comp.ids.length,
    index,
    ids: comp.ids,
    labels: comp.labels
  };
}
function computeArrangeStates(template, base, data) {
  return computePivot(template, base, data, void 0, {
    includeTransitions: false,
    key: TRANSFORM_ARRANGE_KEY,
    label: "Arrange",
    preferFacetTarget: true
  });
}
function computeChartTypeStates(template, base, data, resolveTemplate) {
  const transitions = getChartTransitions(template.chart);
  if (transitions.length === 0) return null;
  const ids = ["default"];
  const labels = [template.chart];
  const statesById = { default: clone(base) };
  const augmentationById = { default: void 0 };
  const chartTypeById = { default: void 0 };
  const seenChartTypes = /* @__PURE__ */ new Set([template.chart]);
  for (const t of transitions) {
    if (resolveTemplate && !resolveTemplate(t.to)) continue;
    const st = transitionState(base, data, template, t);
    if (!st) continue;
    if (seenChartTypes.has(st.chartType)) continue;
    seenChartTypes.add(st.chartType);
    const id = `type:${t.to}`;
    ids.push(id);
    labels.push(st.chartType);
    statesById[id] = st.enc;
    chartTypeById[id] = st.chartType;
  }
  if (ids.length <= 1) return null;
  return { key: TRANSFORM_CHART_TYPE_KEY, label: "Chart type", ids, labels, statesById, augmentationById, chartTypeById };
}
function resolveTransformOverrides(chartProperties) {
  let chartTypeId = chartProperties?.[TRANSFORM_CHART_TYPE_KEY];
  let arrangeId = chartProperties?.[TRANSFORM_ARRANGE_KEY];
  if (typeof chartTypeId !== "string") chartTypeId = void 0;
  if (typeof arrangeId !== "string") arrangeId = void 0;
  if (chartTypeId === void 0 && arrangeId === void 0) {
    const legacy = chartProperties?.pivot;
    if (typeof legacy === "string" && legacy.length > 0 && legacy !== "default") {
      const tokens = legacy.split("|");
      const typeIdx = tokens.findIndex((t) => t.startsWith("type:"));
      if (typeIdx >= 0) {
        chartTypeId = tokens[typeIdx];
        const local = tokens.slice(0, typeIdx);
        arrangeId = local.length ? local.join("|") : void 0;
      } else {
        arrangeId = legacy;
      }
    }
  }
  return { chartTypeId, arrangeId };
}
function applyTransform(template, base, data, chartProperties, resolveTemplate) {
  const { chartTypeId, arrangeId } = resolveTransformOverrides(chartProperties);
  let effectiveTemplate = template;
  let effectiveEnc = base;
  let chartType;
  let chartTypeSurface;
  const ctComp = computeChartTypeStates(template, base, data, resolveTemplate);
  if (ctComp && ctComp.ids.length > 1) {
    const id = chartTypeId && ctComp.ids.includes(chartTypeId) ? chartTypeId : "default";
    effectiveEnc = ctComp.statesById[id];
    chartType = ctComp.chartTypeById[id];
    if (chartType) {
      const resolved2 = resolveTemplate?.(chartType);
      if (resolved2) effectiveTemplate = resolved2;
    }
    chartTypeSurface = buildSurface(ctComp, id);
  }
  let encodings = effectiveEnc;
  let augmentation;
  let arrangeSurface;
  const arrComp = computeArrangeStates(effectiveTemplate, effectiveEnc, data);
  if (arrComp && arrComp.ids.length > 1) {
    const id = arrangeId && arrComp.ids.includes(arrangeId) ? arrangeId : arrComp.ids[0];
    encodings = arrComp.statesById[id];
    augmentation = arrComp.augmentationById[id];
    arrangeSurface = buildSurface(arrComp, id);
  }
  return {
    encodings,
    augmentation,
    chartType,
    surface: { chartType: chartTypeSurface, arrange: arrangeSurface }
  };
}

// src/chartjs/colormap.ts
var CHARTJS_COLOR_MAPS = [
  {
    id: "cat10",
    type: "categorical",
    supportsDiscrete: true,
    supportsContinuous: false,
    background: "any",
    maxCategories: 10,
    colorblindSafe: false,
    colors: [
      "#36a2eb",
      // blue
      "#ff6384",
      // red
      "#ffcd56",
      // yellow
      "#4bc0c0",
      // teal
      "#9966ff",
      // purple
      "#ff9f40",
      // orange
      "#2ecc71",
      // green
      "#34495e",
      // dark blue-grey
      "#e74c3c",
      // red-orange
      "#95a5a6"
      // grey
    ]
  },
  {
    id: "cat20",
    type: "categorical",
    supportsDiscrete: true,
    supportsContinuous: false,
    background: "any",
    maxCategories: 20,
    colorblindSafe: false,
    colors: [
      "#36a2eb",
      "#9ad0f5",
      "#ff6384",
      "#ff99aa",
      "#ffcd56",
      "#ffe39f",
      "#4bc0c0",
      "#8fdede",
      "#9966ff",
      "#c3a3ff",
      "#ff9f40",
      "#ffc078",
      "#2ecc71",
      "#7ee2a8",
      "#34495e",
      "#5d6d7e",
      "#e74c3c",
      "#f1948a",
      "#95a5a6",
      "#cfd4d6"
    ]
  },
  {
    id: "viridis",
    type: "sequential",
    supportsDiscrete: true,
    supportsContinuous: true,
    background: "any",
    colorblindSafe: true,
    colors: [
      "#440154",
      "#46327e",
      "#365c8d",
      "#277f8e",
      "#1fa187",
      "#4ac16d",
      "#a0da39",
      "#fde725"
    ]
  },
  {
    id: "RdBu",
    type: "diverging",
    supportsDiscrete: true,
    supportsContinuous: true,
    background: "any",
    diverging: true,
    preferredMidpoint: 0,
    colors: [
      "#b2182b",
      "#d6604d",
      "#f4a582",
      "#fddbc7",
      "#f7f7f7",
      "#d1e5f0",
      "#92c5de",
      "#4393c3",
      "#2166ac"
    ]
  }
];
function getMapById(id) {
  if (!id) return void 0;
  const key = String(id).toLowerCase();
  return CHARTJS_COLOR_MAPS.find((m) => m.id.toLowerCase() === key);
}
function getPaletteForScheme(id) {
  const entry = getMapById(id);
  return entry?.colors;
}
function pickChartJsPalette(decision) {
  if (!decision) {
    const fallback2 = getPaletteForScheme("cat10");
    return fallback2 && fallback2.length ? fallback2 : [];
  }
  const { schemeType, schemeId, categoryCount } = decision;
  if (schemeId) {
    const fromId = getPaletteForScheme(schemeId);
    if (fromId && fromId.length > 0) {
      return fromId;
    }
  }
  const mapsOfType = CHARTJS_COLOR_MAPS.filter((m) => m.type === schemeType);
  if (schemeType === "categorical") {
    const k = categoryCount ?? 0;
    if (mapsOfType.length) {
      const candidates = mapsOfType.filter((m) => m.supportsDiscrete);
      if (candidates.length) {
        const byCapacity = candidates.filter((m) => m.maxCategories == null || m.maxCategories >= k).sort((a, b) => (a.maxCategories ?? Infinity) - (b.maxCategories ?? Infinity));
        const picked = byCapacity[0] ?? candidates[0];
        if (picked.colors.length) {
          return picked.colors;
        }
      }
    }
    const fallback2 = getPaletteForScheme("cat10");
    if (fallback2 && fallback2.length) {
      return fallback2;
    }
  } else if (schemeType === "sequential") {
    const seq = mapsOfType.find((m) => m.supportsContinuous) ?? getMapById("viridis");
    if (seq && seq.colors.length) {
      return seq.colors;
    }
  } else if (schemeType === "diverging") {
    const divergingFirst = mapsOfType.find((m) => m.diverging) ?? getMapById("RdBu");
    if (divergingFirst && divergingFirst.colors.length) {
      return divergingFirst.colors;
    }
  } else if (schemeType === "cyclic") {
    const stops = CYCLIC_SCHEME_STOPS[DEFAULT_CYCLIC_SCHEME];
    return categoryCount && categoryCount > 1 ? sampleCyclicBins(stops, categoryCount) : stops;
  }
  const fallback = getPaletteForScheme("cat10");
  return fallback && fallback.length ? fallback : [];
}

// src/chartjs/templates/utils.ts
var isDiscrete2 = (type) => type === "nominal" || type === "ordinal";
function extractCategories(data, field, ordinalSortOrder) {
  const seen = /* @__PURE__ */ new Set();
  const result = [];
  for (const row of data) {
    const val = row[field];
    if (val != null) {
      const key = String(val);
      if (!seen.has(key)) {
        seen.add(key);
        result.push(key);
      }
    }
  }
  if (ordinalSortOrder && ordinalSortOrder.length > 0) {
    const orderMap = new Map(ordinalSortOrder.map((v, i) => [v, i]));
    result.sort((a, b) => {
      const ia = orderMap.get(a);
      const ib = orderMap.get(b);
      if (ia !== void 0 && ib !== void 0) return ia - ib;
      if (ia !== void 0) return -1;
      if (ib !== void 0) return 1;
      return 0;
    });
  }
  return result;
}
function resolveCategoryOrder(data, catField, opts) {
  const base = extractCategories(data, catField, opts?.ordinalSortOrder);
  if (!opts?.sortBy) return base;
  const agg = /* @__PURE__ */ new Map();
  for (const row of data) {
    const cat = String(row[catField] ?? "");
    const v = Number(row[opts.sortBy]);
    if (Number.isFinite(v)) agg.set(cat, (agg.get(cat) ?? 0) + v);
  }
  const dir = opts.sortOrder === "ascending" ? 1 : -1;
  return [...base].sort((a, b) => dir * ((agg.get(a) ?? 0) - (agg.get(b) ?? 0)));
}
function groupBy(data, field) {
  const groups = /* @__PURE__ */ new Map();
  for (const row of data) {
    const key = String(row[field] ?? "");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return groups;
}
function coerceUnixMsForChartJs(raw) {
  if (raw == null) return NaN;
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return raw < 1e12 ? Math.round(raw * 1e3) : raw;
  }
  if (raw instanceof Date) {
    const t2 = raw.getTime();
    return Number.isFinite(t2) ? t2 : NaN;
  }
  const t = new Date(String(raw)).getTime();
  return Number.isFinite(t) ? t : NaN;
}
var DEFAULT_COLORS = [
  "rgba(54, 162, 235, 1)",
  // blue
  "rgba(255, 99, 132, 1)",
  // red
  "rgba(255, 206, 86, 1)",
  // yellow
  "rgba(75, 192, 192, 1)",
  // teal
  "rgba(153, 102, 255, 1)",
  // purple
  "rgba(255, 159, 64, 1)",
  // orange
  "rgba(46, 204, 113, 1)",
  // green
  "rgba(52, 73, 94, 1)",
  // dark blue-grey
  "rgba(231, 76, 60, 1)",
  // red-orange
  "rgba(149, 165, 166, 1)"
  // grey
];
var DEFAULT_BG_COLORS = [
  "rgba(54, 162, 235, 0.6)",
  "rgba(255, 99, 132, 0.6)",
  "rgba(255, 206, 86, 0.6)",
  "rgba(75, 192, 192, 0.6)",
  "rgba(153, 102, 255, 0.6)",
  "rgba(255, 159, 64, 0.6)",
  "rgba(46, 204, 113, 0.6)",
  "rgba(52, 73, 94, 0.6)",
  "rgba(231, 76, 60, 0.6)",
  "rgba(149, 165, 166, 0.6)"
];
function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const intVal = parseInt(m[1], 16);
  return {
    r: intVal >> 16 & 255,
    g: intVal >> 8 & 255,
    b: intVal & 255
  };
}
function rgbaFromHex(hex, alpha) {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const a = Math.max(0, Math.min(1, alpha));
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${a})`;
}
function applyAlphaToColor(color, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  if (color.startsWith("#")) {
    return rgbaFromHex(color, a);
  }
  if (color.startsWith("rgba")) {
    return color.replace(
      /rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/,
      (_m, r, g, b) => `rgba(${r}, ${g}, ${b}, ${a})`
    );
  }
  if (color.startsWith("rgb(")) {
    return color.replace(
      /rgb\((\d+),\s*(\d+),\s*(\d+)\)/,
      (_m, r, g, b) => `rgba(${r}, ${g}, ${b}, ${a})`
    );
  }
  return color;
}
function getChartJsPalette(ctx, preferred = "color") {
  const decisions = ctx.colorDecisions;
  const decision = preferred === "color" ? decisions?.color ?? decisions?.group : decisions?.group ?? decisions?.color;
  const palette = pickChartJsPalette(decision);
  if (palette.length > 0) {
    return palette;
  }
  return DEFAULT_COLORS;
}
function getSeriesBorderColor(palette, index) {
  if (!palette.length) {
    return DEFAULT_COLORS[index % DEFAULT_COLORS.length];
  }
  return palette[index % palette.length];
}
function getSeriesBackgroundColor(palette, index, alpha = 0.6) {
  const border = getSeriesBorderColor(palette, index);
  return applyAlphaToColor(border, alpha);
}
function detectAxes(channelSemantics) {
  const xCS = channelSemantics.x;
  const yCS = channelSemantics.y;
  if (xCS && isDiscrete2(xCS.type)) {
    return { categoryAxis: "x", valueAxis: "y" };
  }
  if (yCS && isDiscrete2(yCS.type)) {
    return { categoryAxis: "y", valueAxis: "x" };
  }
  return { categoryAxis: "x", valueAxis: "y" };
}
function buildCategoryAlignedData(rows, xField, yField, categories) {
  const map = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const key = String(row[xField] ?? "");
    const val = row[yField];
    if (val != null && !isNaN(val)) {
      map.set(key, (map.get(key) ?? 0) + Number(val));
    }
  }
  return categories.map((cat) => map.get(cat) ?? null);
}

// src/chartjs/templates/scatter.ts
function computePointRadius(width, height, pointCount) {
  const canvasArea = width * height;
  const areaPerPoint = canvasArea / Math.max(1, pointCount);
  const idealRadius = Math.sqrt(areaPerPoint * 0.05) / 2;
  return Math.max(2, Math.min(6, Math.round(idealRadius)));
}
var cjsScatterPlotDef = {
  chart: "Scatter Plot",
  template: { mark: "circle", encoding: {} },
  channels: ["x", "y", "color", "size", "opacity", "column", "row"],
  markCognitiveChannel: "position",
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const xField = channelSemantics.x?.field;
    const yField = channelSemantics.y?.field;
    const colorField = channelSemantics.color?.field;
    if (!xField || !yField) return;
    const opacity = chartProperties?.opacity ?? 1;
    const palette = getChartJsPalette(ctx, "color");
    const config = {
      type: "scatter",
      data: { datasets: [] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            type: "linear",
            title: { display: true, text: xField }
          },
          y: {
            type: "linear",
            title: { display: true, text: yField }
          }
        },
        plugins: {
          tooltip: { enabled: true }
        }
      }
    };
    if (channelSemantics.x?.zero) {
      config.options.scales.x.beginAtZero = channelSemantics.x.zero.zero !== false;
    }
    if (channelSemantics.y?.zero) {
      config.options.scales.y.beginAtZero = channelSemantics.y.zero.zero !== false;
    }
    if (colorField) {
      const groups = /* @__PURE__ */ new Map();
      for (const row of table) {
        const key = String(row[colorField] ?? "");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push({ x: row[xField], y: row[yField] });
      }
      let colorIdx = 0;
      for (const [name, data] of groups) {
        config.data.datasets.push({
          label: name,
          data,
          backgroundColor: getSeriesBackgroundColor(palette, colorIdx, opacity),
          borderColor: getSeriesBorderColor(palette, colorIdx),
          borderWidth: 1,
          pointRadius: 4
        });
        colorIdx++;
      }
      config.options.plugins.legend = { display: true };
    } else {
      const data = table.map((row) => ({ x: row[xField], y: row[yField] }));
      config.data.datasets.push({
        data,
        backgroundColor: getSeriesBackgroundColor(palette, 0, opacity),
        borderColor: getSeriesBorderColor(palette, 0),
        borderWidth: 1,
        pointRadius: 4
      });
      config.options.plugins.legend = { display: false };
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    { key: "opacity", label: "Opacity", type: "continuous", min: 0.1, max: 1, step: 0.05, defaultValue: 1 }
  ],
  pivot: makeCartesianPivot({
    transpose: [["x", "y"]],
    permute: [["x", "y", "color", "size"]],
    shift: ["color", "group", "column", "row"]
    // θ transitions declared centrally in core/chart-transitions.ts.
  }),
  postProcess: (option, ctx) => {
    if (!option.data?.datasets) return;
    const w = option._width || ctx.canvasSize.width;
    const h = option._height || ctx.canvasSize.height;
    const pointCount = ctx.table.length;
    const radius = computePointRadius(w, h, pointCount);
    for (const ds of option.data.datasets) {
      if (ds.pointRadius == null || ds.pointRadius === 4) {
        ds.pointRadius = radius;
      }
    }
  }
};

// src/chartjs/templates/connected-scatter.ts
function sortByOrder(rows, field) {
  if (!field) return rows;
  const tagged = rows.map((row, idx) => ({ row, idx, key: row[field] }));
  const present = tagged.filter((t) => t.key != null && t.key !== "");
  const allNumeric = present.length > 0 && present.every((t) => typeof t.key === "number" || typeof t.key === "string" && t.key.trim() !== "" && !isNaN(Number(t.key)));
  const allDates = !allNumeric && present.length > 0 && present.every((t) => !isNaN(Date.parse(String(t.key))));
  const rank = (k) => {
    if (allNumeric) return Number(k);
    if (allDates) return Date.parse(String(k));
    return String(k);
  };
  return [...tagged].sort((a, b) => {
    const ra = rank(a.key);
    const rb = rank(b.key);
    if (ra < rb) return -1;
    if (ra > rb) return 1;
    return a.idx - b.idx;
  }).map((t) => t.row);
}
function toPoints(rows, xField, yField) {
  return rows.map((r) => ({ x: Number(r[xField]), y: Number(r[yField]) }));
}
var cjsConnectedScatterDef = {
  chart: "Connected Scatter Plot",
  template: { mark: "line", encoding: {} },
  channels: ["x", "y", "order", "color", "detail", "column", "row"],
  markCognitiveChannel: "position",
  instantiate: (spec, ctx) => {
    const { channelSemantics, table } = ctx;
    const xCS = channelSemantics.x;
    const yCS = channelSemantics.y;
    const orderField = channelSemantics.order?.field;
    const groupField = channelSemantics.color?.field ?? channelSemantics.detail?.field;
    if (!xCS?.field || !yCS?.field) return;
    const xField = xCS.field;
    const yField = yCS.field;
    const palette = getChartJsPalette(ctx, "color");
    const config = {
      type: "scatter",
      data: { datasets: [] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            type: "linear",
            title: { display: true, text: xField },
            ticks: { font: { size: 10 } }
          },
          y: {
            type: "linear",
            title: { display: true, text: yField },
            ticks: { font: { size: 10 } }
          }
        },
        plugins: {
          tooltip: { enabled: true },
          legend: { display: false }
        }
      }
    };
    if (channelSemantics.x?.zero) {
      config.options.scales.x.beginAtZero = channelSemantics.x.zero.zero !== false;
    }
    if (channelSemantics.y?.zero) {
      config.options.scales.y.beginAtZero = channelSemantics.y.zero.zero !== false;
    }
    const baseDataset = {
      // Straight segments + visible points connecting the trajectory.
      showLine: true,
      tension: 0,
      borderWidth: 2,
      pointRadius: 4,
      fill: false,
      // Don't clip points at the chart-area edge: a point that lands
      // exactly on an axis bound would otherwise have its marker cut off.
      clip: false
    };
    if (groupField) {
      const groups = groupBy(table, groupField);
      config.options.plugins.legend = { display: true };
      let colorIdx = 0;
      for (const [name, rows] of groups) {
        const sorted = sortByOrder(rows, orderField);
        config.data.datasets.push({
          label: name,
          data: toPoints(sorted, xField, yField),
          borderColor: getSeriesBorderColor(palette, colorIdx),
          backgroundColor: getSeriesBackgroundColor(palette, colorIdx, 1),
          ...baseDataset
        });
        colorIdx++;
      }
    } else {
      const sorted = sortByOrder(table, orderField);
      config.data.datasets.push({
        label: yField,
        data: toPoints(sorted, xField, yField),
        borderColor: getSeriesBorderColor(palette, 0),
        backgroundColor: getSeriesBackgroundColor(palette, 0, 1),
        ...baseDataset
      });
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  }
};

// src/chartjs/templates/bubble.ts
function makeRadiusScale(values, rMin, rMax) {
  const finite = values.filter((v) => typeof v === "number" && isFinite(v));
  if (finite.length === 0) {
    const mid = Math.round((rMin + rMax) / 2);
    return () => mid;
  }
  const min = Math.min(...finite);
  const max = Math.max(...finite);
  if (min === max) {
    const mid = Math.round((rMin + rMax) / 2);
    return () => mid;
  }
  const aMin = rMin * rMin;
  const aMax = rMax * rMax;
  return (v) => {
    if (typeof v !== "number" || !isFinite(v)) return rMin;
    const t = (v - min) / (max - min);
    const area = aMin + t * (aMax - aMin);
    return Math.max(rMin, Math.sqrt(area));
  };
}
var cjsBubbleChartDef = {
  chart: "Bubble Chart",
  template: { mark: "circle", encoding: {} },
  channels: ["x", "y", "size", "color", "opacity", "column", "row"],
  markCognitiveChannel: "position",
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const xField = channelSemantics.x?.field;
    const yField = channelSemantics.y?.field;
    const sizeField = channelSemantics.size?.field;
    const colorField = channelSemantics.color?.field;
    if (!xField || !yField) return;
    const opacity = chartProperties?.opacity ?? 0.6;
    const palette = getChartJsPalette(ctx, "color");
    const sizeValues = sizeField ? table.map((row) => Number(row[sizeField])) : [];
    const radiusScale = makeRadiusScale(sizeValues, 5, 24);
    const toPoint = (row) => {
      const v = sizeField ? Number(row[sizeField]) : NaN;
      return {
        x: Number(row[xField]),
        y: Number(row[yField]),
        r: sizeField ? radiusScale(v) : 8,
        // Raw size value retained so postProcess can rescale to canvas.
        _v: v
      };
    };
    const config = {
      type: "bubble",
      data: { datasets: [] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          // Bubble charts scale to the data extent (not a zero
          // baseline) and pad both ends with `grace` so large bubbles
          // sitting at the min/max aren't clipped by the plot edge.
          x: { type: "linear", grace: "10%", title: { display: true, text: xField } },
          y: { type: "linear", grace: "10%", title: { display: true, text: yField } }
        },
        plugins: {
          tooltip: { enabled: true }
        }
      }
    };
    if (colorField) {
      const groups = /* @__PURE__ */ new Map();
      for (const row of table) {
        const key = String(row[colorField] ?? "");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(toPoint(row));
      }
      let colorIdx = 0;
      for (const [name, data] of groups) {
        config.data.datasets.push({
          label: name,
          data,
          backgroundColor: getSeriesBackgroundColor(palette, colorIdx, opacity),
          borderColor: getSeriesBorderColor(palette, colorIdx),
          borderWidth: 1
        });
        colorIdx++;
      }
      config.options.plugins.legend = { display: true };
    } else {
      config.data.datasets.push({
        data: table.map(toPoint),
        backgroundColor: getSeriesBackgroundColor(palette, 0, opacity),
        borderColor: getSeriesBorderColor(palette, 0),
        borderWidth: 1
      });
      config.options.plugins.legend = { display: false };
    }
    config._sizeField = sizeField ?? null;
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    { key: "opacity", label: "Opacity", type: "continuous", min: 0.1, max: 1, step: 0.05, defaultValue: 0.6 }
  ],
  postProcess: (option, ctx) => {
    if (!option.data?.datasets) return;
    const sizeField = option._sizeField ?? null;
    delete option._sizeField;
    if (!sizeField) {
      for (const ds of option.data.datasets) for (const pt of ds.data) delete pt._v;
      return;
    }
    const allValues = [];
    for (const ds of option.data.datasets) {
      for (const pt of ds.data) allValues.push(pt._v);
    }
    const w = option._width || ctx.canvasSize.width;
    const h = option._height || ctx.canvasSize.height;
    const minDim = Math.min(w, h);
    const count = Math.max(1, allValues.length);
    const rMaxByDensity = Math.sqrt(w * h / count * 0.08);
    const rMax = Math.max(8, Math.min(34, Math.round(Math.min(minDim * 0.09, rMaxByDensity))));
    const rMin = Math.max(3, Math.round(rMax * 0.22));
    const radiusScale = makeRadiusScale(allValues, rMin, rMax);
    for (const ds of option.data.datasets) {
      for (const pt of ds.data) {
        const v = pt._v;
        if (typeof v === "number" && isFinite(v)) pt.r = radiusScale(v);
        delete pt._v;
      }
    }
  }
};

// src/chartjs/templates/jitter.ts
var isDiscrete3 = (type) => type === "nominal" || type === "ordinal";
function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}
function hexToRgb2(color) {
  const hex = color.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return void 0;
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16)
  ];
}
function continuousColor(palette, value, min, max, alpha) {
  const colors = palette.length > 0 ? palette : ["#440154", "#fde725"];
  const span = max > min ? max - min : 1;
  const scaled = clamp01((value - min) / span) * (colors.length - 1);
  const lo = Math.floor(scaled);
  const hi = Math.min(colors.length - 1, Math.ceil(scaled));
  const t = scaled - lo;
  const left = hexToRgb2(colors[lo]);
  const right = hexToRgb2(colors[hi]);
  if (!left || !right) return colors[lo];
  const mix2 = (a, b) => Math.round(a + (b - a) * t);
  return `rgba(${mix2(left[0], right[0])}, ${mix2(left[1], right[1])}, ${mix2(left[2], right[2])}, ${alpha})`;
}
function jitter(seed) {
  let state = seed;
  return () => {
    state = state * 1103515245 + 12345 & 2147483647;
    return state / 2147483647 * 2 - 1;
  };
}
var cjsStripPlotDef = {
  chart: "Strip Plot",
  template: { mark: "circle", encoding: {} },
  channels: ["x", "y", "color", "size", "column", "row"],
  markCognitiveChannel: "position",
  declareLayoutMode: () => ({
    paramOverrides: { defaultBandSize: 50, minStep: 16 }
  }),
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const xCS = channelSemantics.x;
    const yCS = channelSemantics.y;
    const xField = xCS?.field;
    const yField = yCS?.field;
    const colorField = channelSemantics.color?.field;
    const colorType = channelSemantics.color?.type;
    const isContinuousColor = !!colorField && (colorType === "quantitative" || colorType === "temporal");
    const isTemporalColor = colorType === "temporal";
    if (!xField || !yField) return;
    const xIsDiscrete = isDiscrete3(xCS?.type);
    const yIsDiscrete = isDiscrete3(yCS?.type);
    const catAxis = xIsDiscrete ? "x" : yIsDiscrete ? "y" : "x";
    const contAxis = catAxis === "x" ? "y" : "x";
    const catField = catAxis === "x" ? xField : yField;
    const contField = contAxis === "x" ? xField : yField;
    const catSemantics = catAxis === "x" ? xCS : yCS;
    const categories = extractCategories(table, catField, catSemantics?.ordinalSortOrder);
    const categoryIndex = new Map(categories.map((category, index) => [String(category), index]));
    const nextJitter = jitter(42);
    const jitterHalfWidth = 0.3;
    const palette = getChartJsPalette(ctx, isDiscrete3(colorType) ? "color" : "group");
    const opacity = chartProperties?.opacity ?? 0.7;
    const explicitPointSize = Number(chartProperties?.pointSize ?? 0);
    const pointRadius = explicitPointSize > 0 ? Math.max(1, Math.min(10, Math.round(explicitPointSize / 12))) : 3;
    const toColorValue = (value) => {
      if (value == null) return NaN;
      return isTemporalColor ? new Date(value).getTime() : Number(value);
    };
    const continuousColorValues = isContinuousColor && colorField ? table.map((row) => toColorValue(row[colorField])).filter((value) => Number.isFinite(value)) : [];
    const colorMin = continuousColorValues.length ? Math.min(...continuousColorValues) : 0;
    const colorMax = continuousColorValues.length ? Math.max(...continuousColorValues) : 1;
    const pointColors = isContinuousColor && colorField ? table.map((row) => continuousColor(palette, toColorValue(row[colorField]), colorMin, colorMax, opacity)) : void 0;
    const buildPoint = (row) => {
      const category = String(row[catField] ?? "");
      const index = categoryIndex.get(category) ?? 0;
      const categoryValue = index + nextJitter() * jitterHalfWidth;
      const continuousValue = row[contField];
      return catAxis === "x" ? { x: categoryValue, y: continuousValue } : { x: continuousValue, y: categoryValue };
    };
    const categoryScale = {
      type: "linear",
      min: -0.5,
      max: Math.max(0.5, categories.length - 0.5),
      title: { display: true, text: catField },
      ticks: {
        stepSize: 1,
        callback(value) {
          const index = Math.round(Number(value));
          return categories[index] ?? "";
        }
      }
    };
    const continuousScale = {
      type: "linear",
      title: { display: true, text: contField },
      ticks: { font: { size: 10 } }
    };
    const config = {
      type: "scatter",
      data: { datasets: [] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: catAxis === "x" ? { x: categoryScale, y: continuousScale } : { x: continuousScale, y: categoryScale },
        plugins: {
          tooltip: { enabled: true },
          legend: { display: !!colorField && isDiscrete3(colorType) }
        }
      }
    };
    if (colorField && isDiscrete3(colorType)) {
      let colorIndex = 0;
      for (const [name, rows] of groupBy(table, colorField)) {
        config.data.datasets.push({
          label: name,
          data: rows.map(buildPoint),
          backgroundColor: getSeriesBackgroundColor(palette, colorIndex, opacity),
          borderColor: getSeriesBorderColor(palette, colorIndex),
          borderWidth: 1,
          pointRadius
        });
        colorIndex++;
      }
    } else {
      config.data.datasets.push({
        data: table.map(buildPoint),
        backgroundColor: pointColors ?? getSeriesBackgroundColor(palette, 0, opacity),
        borderColor: pointColors ?? getSeriesBorderColor(palette, 0),
        borderWidth: 1,
        pointRadius
      });
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    { key: "stepWidth", label: "Jitter", type: "continuous", min: 10, max: 100, step: 5, defaultValue: 20 },
    { key: "pointSize", label: "Size", type: "continuous", min: 0, max: 150, step: 5, defaultValue: 0 },
    { key: "opacity", label: "Opacity", type: "continuous", min: 0, max: 1, step: 0.05, defaultValue: 0 }
  ],
  pivot: makeCartesianPivot({
    // θ (Strip → Scatter) declared centrally in core/chart-transitions.ts.
  })
};

// src/core/axis-detection.ts
var isDiscrete4 = (type) => type === "nominal" || type === "ordinal";
var getFieldCardinality = (field, table) => new Set(table.map((row) => row[field]).filter((value) => value != null)).size;
function resolveDiscreteType(currentType, field, table) {
  if (currentType === "nominal") return "nominal";
  if (currentType === "ordinal") return "ordinal";
  if (currentType === "temporal") return "ordinal";
  if (currentType === "quantitative" && field && table.length > 0) {
    return getFieldCardinality(field, table) <= 20 ? "ordinal" : "nominal";
  }
  return "nominal";
}
function detectBandedAxisFromSemantics(channelSemantics, table, options = {}) {
  const xType = channelSemantics.x?.type;
  const yType = channelSemantics.y?.type;
  if (xType && isDiscrete4(xType)) return { axis: "x" };
  if (yType && isDiscrete4(yType)) return { axis: "y" };
  if (xType && yType) {
    if (xType === "quantitative" && yType !== "quantitative") {
      return { axis: "y" };
    }
    if (yType === "quantitative" && xType !== "quantitative") {
      return { axis: "x" };
    }
    return { axis: options.preferAxis || "x" };
  }
  if (xType) {
    const newType = resolveDiscreteType(xType, channelSemantics.x?.field, table);
    return { axis: "x", resolvedTypes: { x: newType } };
  }
  if (yType) {
    const newType = resolveDiscreteType(yType, channelSemantics.y?.field, table);
    return { axis: "y", resolvedTypes: { y: newType } };
  }
  return null;
}
function detectBandedAxisForceDiscrete(channelSemantics, table, options = {}) {
  const result = detectBandedAxisFromSemantics(channelSemantics, table, options);
  if (!result) return null;
  const axis = result.axis;
  const semantics = channelSemantics[axis];
  if (!semantics) return result;
  if (!isDiscrete4(semantics.type)) {
    const newType = resolveDiscreteType(semantics.type, semantics.field, table);
    return {
      axis,
      resolvedTypes: { ...result.resolvedTypes, [axis]: newType }
    };
  }
  return result;
}

// src/core/band-dodge.ts
var DEFAULT_NESTED_SNAP_THRESHOLD = 0.9;
function recommendMode(maxPerBand, globalCount, nestedFraction, threshold) {
  if (maxPerBand <= 1) return "none";
  if (nestedFraction >= threshold) return "none";
  if (maxPerBand >= globalCount) return "global";
  return "local";
}
function planBandDodge(table, axisField, subField, options) {
  const perBand = /* @__PURE__ */ new Map();
  const global = /* @__PURE__ */ new Set();
  for (const row of table) {
    global.add(row[subField]);
    const key = row[axisField];
    let bandSet = perBand.get(key);
    if (!bandSet) perBand.set(key, bandSet = /* @__PURE__ */ new Set());
    bandSet.add(row[subField]);
  }
  const globalCount = Math.max(1, global.size);
  const bandCount = perBand.size;
  let maxPerBand = 0;
  let singleValuedBands = 0;
  let completeBands = 0;
  for (const bandSet of perBand.values()) {
    if (bandSet.size > maxPerBand) maxPerBand = bandSet.size;
    if (bandSet.size <= 1) singleValuedBands++;
    if (bandSet.size === globalCount) completeBands++;
  }
  const threshold = DEFAULT_NESTED_SNAP_THRESHOLD;
  const nestedFraction = bandCount > 0 ? singleValuedBands / bandCount : 1;
  const mode = recommendMode(maxPerBand, globalCount, nestedFraction, threshold);
  return {
    mode,
    dodge: mode !== "none",
    laneCount: globalCount,
    ambiguous: maxPerBand > 1 && completeBands < bandCount,
    maxPerBand,
    global: globalCount,
    bandCount
  };
}
function laneCountForMode(plan, mode) {
  if (mode === "global") return plan.global;
  if (mode === "local") return Math.max(1, plan.maxPerBand);
  return 1;
}
function resolveDodge(plan, override) {
  let mode = override === "none" || override === "local" || override === "global" ? override : plan.mode;
  if (mode !== "none" && plan.maxPerBand <= 1) mode = "none";
  return { mode, laneCount: laneCountForMode(plan, mode) };
}

// src/core/encoding-actions.ts
var isMeasureEnc = (e) => !!e?.field && (!!e.aggregate || e.type === "quantitative");
var isDiscreteCategoryEnc = (e) => !!e?.field && !e.aggregate && e.type !== "quantitative" && e.type !== "temporal";
function resolveSortChannels(encodings, candidates) {
  const category = candidates.find((c) => isDiscreteCategoryEnc(encodings[c]));
  const measure2 = candidates.find((c) => isMeasureEnc(encodings[c]));
  if (!category || !measure2 || category === measure2) return null;
  return { category, measure: measure2 };
}
function makeSortAction(options) {
  const candidates = ["x", "y"];
  return {
    key: "sort",
    label: "Sort",
    dependencies: candidates,
    isApplicable: (ctx) => resolveSortChannels(ctx.encodings, candidates) !== null,
    control: {
      type: "discrete",
      options: [
        { value: void 0, label: "Default" },
        { value: "value-desc", label: "Value \u2193" },
        { value: "value-asc", label: "Value \u2191" }
      ]
    },
    get: (encodings) => {
      const resolved2 = resolveSortChannels(encodings, candidates);
      if (!resolved2) return void 0;
      const { category, measure: measure2 } = resolved2;
      const enc = encodings[category];
      if (enc.sortBy === measure2) {
        return enc.sortOrder === "descending" ? "value-desc" : "value-asc";
      }
      return void 0;
    },
    set: (encodings, value) => {
      const resolved2 = resolveSortChannels(encodings, candidates);
      if (!resolved2) return encodings;
      const { category, measure: measure2 } = resolved2;
      const base = encodings[category];
      let next;
      switch (value) {
        case "value-asc":
          next = { ...base, sortBy: measure2, sortOrder: "ascending" };
          break;
        case "value-desc":
          next = { ...base, sortBy: measure2, sortOrder: "descending" };
          break;
        default:
          next = { ...base, sortBy: void 0, sortOrder: void 0 };
      }
      return { ...encodings, [category]: next };
    }
  };
}

// src/chartjs/templates/bar.ts
var isDiscrete5 = (type) => type === "nominal" || type === "ordinal";
var cjsBarChartDef = {
  chart: "Bar Chart",
  template: { mark: "bar", encoding: {} },
  channels: ["x", "y", "color", "opacity", "column", "row"],
  markCognitiveChannel: "length",
  declareLayoutMode: (cs, table) => {
    const result = detectBandedAxisFromSemantics(cs, table, { preferAxis: "x" });
    return {
      axisFlags: result ? { [result.axis]: { banded: true } } : { x: { banded: true } },
      resolvedTypes: result?.resolvedTypes
    };
  },
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const { categoryAxis, valueAxis } = detectAxes(channelSemantics);
    const catField = channelSemantics[categoryAxis]?.field;
    const valField = channelSemantics[valueAxis]?.field;
    if (!catField || !valField) return;
    const catCS = channelSemantics[categoryAxis];
    const catEnc = ctx.encodings?.[categoryAxis];
    const sortByField = catEnc?.sortBy ? channelSemantics[catEnc.sortBy]?.field : void 0;
    const categories = resolveCategoryOrder(table, catField, {
      ordinalSortOrder: catCS?.ordinalSortOrder,
      sortBy: sortByField,
      sortOrder: catEnc?.sortOrder
    });
    const values = buildCategoryAlignedData(table, catField, valField, categories);
    const isHorizontal = categoryAxis === "y";
    const palette = getChartJsPalette(ctx);
    const config = {
      type: "bar",
      data: {
        labels: categories,
        datasets: [{
          label: valField,
          data: values,
          backgroundColor: getSeriesBackgroundColor(palette, 0),
          borderColor: getSeriesBorderColor(palette, 0),
          borderWidth: 1,
          borderRadius: chartProperties?.cornerRadius ?? 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: isHorizontal ? "y" : "x",
        scales: {
          x: {
            title: { display: true, text: isHorizontal ? valField : catField },
            ...isHorizontal ? {} : {}
          },
          y: {
            title: { display: true, text: isHorizontal ? catField : valField }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: true }
        }
      }
    };
    const valScale = isHorizontal ? "x" : "y";
    const valCS = channelSemantics[valueAxis];
    if (valCS?.zero) {
      config.options.scales[valScale].beginAtZero = valCS.zero.zero !== false;
    } else {
      config.options.scales[valScale].beginAtZero = true;
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    { key: "cornerRadius", label: "Corners", type: "continuous", min: 0, max: 15, step: 1, defaultValue: 0 }
  ],
  encodingActions: [makeSortAction()],
  pivot: makeCartesianPivot({
    transpose: [["x", "y"]],
    permute: [["x", "y", "color"]],
    shift: ["color", "column", "row"]
  })
};
var cjsStackedBarChartDef = {
  chart: "Stacked Bar Chart",
  template: { mark: "bar", encoding: {} },
  channels: ["x", "y", "color", "column", "row"],
  markCognitiveChannel: "length",
  declareLayoutMode: (cs, table) => {
    const result = detectBandedAxisFromSemantics(cs, table, { preferAxis: "x" });
    return {
      axisFlags: result ? { [result.axis]: { banded: true } } : { x: { banded: true } },
      resolvedTypes: result?.resolvedTypes,
      paramOverrides: { continuousMarkCrossSection: { x: 20, y: 20, seriesCountAxis: "auto" } }
    };
  },
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const { categoryAxis, valueAxis } = detectAxes(channelSemantics);
    const colorField = channelSemantics.color?.field;
    const hasStackSeries = !!colorField;
    const catField = channelSemantics[categoryAxis]?.field;
    const valField = channelSemantics[valueAxis]?.field;
    if (!catField || !valField) return;
    const catCS = channelSemantics[categoryAxis];
    const catEnc = ctx.encodings?.[categoryAxis];
    const sortByField = catEnc?.sortBy ? channelSemantics[catEnc.sortBy]?.field : void 0;
    const categories = resolveCategoryOrder(table, catField, {
      ordinalSortOrder: catCS?.ordinalSortOrder,
      sortBy: sortByField,
      sortOrder: catEnc?.sortOrder
    });
    const isHorizontal = categoryAxis === "y";
    const palette = getChartJsPalette(ctx, "color");
    const config = {
      type: "bar",
      data: {
        labels: categories,
        datasets: []
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: isHorizontal ? "y" : "x",
        scales: {
          x: {
            stacked: hasStackSeries,
            title: { display: true, text: isHorizontal ? valField : catField }
          },
          y: {
            stacked: hasStackSeries,
            title: { display: true, text: isHorizontal ? catField : valField }
          }
        },
        plugins: {
          legend: { display: !!colorField },
          tooltip: { enabled: true }
        }
      }
    };
    if (colorField) {
      const groups = groupBy(table, colorField);
      let colorIdx = 0;
      for (const [name, rows] of groups) {
        const values = buildCategoryAlignedData(rows, catField, valField, categories);
        config.data.datasets.push({
          label: name,
          data: values,
          backgroundColor: getSeriesBackgroundColor(palette, colorIdx),
          borderColor: getSeriesBorderColor(palette, colorIdx),
          borderWidth: 1
        });
        colorIdx++;
      }
    } else {
      const values = buildCategoryAlignedData(table, catField, valField, categories);
      config.data.datasets.push({
        label: valField,
        data: values,
        backgroundColor: getSeriesBackgroundColor(palette, 0),
        borderColor: getSeriesBorderColor(palette, 0),
        borderWidth: 1
      });
    }
    const valScaleS = isHorizontal ? "x" : "y";
    const valCSs = channelSemantics[valueAxis];
    if (valCSs?.zero) {
      config.options.scales[valScaleS].beginAtZero = valCSs.zero.zero !== false;
    } else {
      config.options.scales[valScaleS].beginAtZero = true;
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  encodingActions: [makeSortAction()],
  pivot: makeCartesianPivot({
    transpose: [["x", "y"]],
    permute: [["x", "y", "color"]],
    shift: ["color", "group", "column", "row"]
    // θ (→ Grouped Bar) declared centrally in core/chart-transitions.ts.
  })
};
var cjsGroupedBarChartDef = {
  chart: "Grouped Bar Chart",
  template: { mark: "bar", encoding: {} },
  channels: ["x", "y", "group", "color", "column", "row"],
  markCognitiveChannel: "length",
  declareLayoutMode: (cs, table, chartProperties) => {
    const result = detectBandedAxisForceDiscrete(cs, table, { preferAxis: "x" });
    const decl = {
      axisFlags: result ? { [result.axis]: { banded: true } } : { x: { banded: true } },
      resolvedTypes: result?.resolvedTypes,
      paramOverrides: { continuousMarkCrossSection: { x: 20, y: 20, seriesCountAxis: "auto" } }
    };
    const groupField = cs.group?.field || cs.color?.field;
    const axisField = result?.axis ? cs[result.axis]?.field : isDiscrete5(cs.x?.type) ? cs.x?.field : cs.y?.field;
    if (groupField && axisField) {
      const plan = planBandDodge(table, axisField, groupField);
      const { mode } = resolveDodge(plan, chartProperties?.dodge);
      if (mode === "local") decl.groupLaneCount = Math.max(1, plan.maxPerBand);
    }
    return decl;
  },
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const { categoryAxis, valueAxis } = detectAxes(channelSemantics);
    const groupField = channelSemantics.group?.field || channelSemantics.color?.field;
    const catField = channelSemantics[categoryAxis]?.field;
    const valField = channelSemantics[valueAxis]?.field;
    if (!catField || !valField) return;
    const catCS = channelSemantics[categoryAxis];
    const catEnc = ctx.encodings?.[categoryAxis];
    const sortByField = catEnc?.sortBy ? channelSemantics[catEnc.sortBy]?.field : void 0;
    const categories = resolveCategoryOrder(table, catField, {
      ordinalSortOrder: catCS?.ordinalSortOrder,
      sortBy: sortByField,
      sortOrder: catEnc?.sortOrder
    });
    const isHorizontal = categoryAxis === "y";
    const palette = getChartJsPalette(ctx, "group");
    const dodgePlan = groupField ? planBandDodge(table, catField, groupField) : null;
    const dodgeMode = dodgePlan ? resolveDodge(dodgePlan, chartProperties?.dodge).mode : "none";
    const config = {
      type: "bar",
      data: {
        labels: categories,
        datasets: []
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: isHorizontal ? "y" : "x",
        scales: {
          x: {
            title: { display: true, text: isHorizontal ? valField : catField }
          },
          y: {
            title: { display: true, text: isHorizontal ? catField : valField }
          }
        },
        plugins: {
          legend: { display: !!groupField },
          tooltip: { enabled: true }
        }
      }
    };
    if (groupField && dodgeMode === "local") {
      const globalGroups = [...new Set(table.map((r) => String(r[groupField] ?? "")))].filter(Boolean).sort();
      const colorFor = (g) => getSeriesBackgroundColor(palette, Math.max(0, globalGroups.indexOf(g)));
      const borderFor = (g) => getSeriesBorderColor(palette, Math.max(0, globalGroups.indexOf(g)));
      const perBand = /* @__PURE__ */ new Map();
      for (const cat of categories) perBand.set(cat, []);
      for (const r of table) {
        const cat = String(r[catField] ?? "");
        const g = String(r[groupField] ?? "");
        if (!perBand.has(cat) || !g) continue;
        const arr = perBand.get(cat);
        if (!arr.includes(g)) arr.push(g);
      }
      for (const arr of perBand.values()) arr.sort();
      const maxPerBand = Math.max(1, ...[...perBand.values()].map((a) => a.length));
      const valAt = /* @__PURE__ */ new Map();
      for (const r of table) {
        const v = Number(r[valField]);
        if (isFinite(v)) valAt.set(`${r[catField]}\0${r[groupField]}`, v);
      }
      for (let lane = 0; lane < maxPerBand; lane++) {
        const data = [];
        const bg = [];
        const bd = [];
        for (const cat of categories) {
          const g = perBand.get(cat)?.[lane];
          if (g === void 0) {
            data.push(null);
            bg.push("transparent");
            bd.push("transparent");
            continue;
          }
          const v = valAt.get(`${cat}\0${g}`);
          data.push(v === void 0 ? null : v);
          bg.push(colorFor(g));
          bd.push(borderFor(g));
        }
        config.data.datasets.push({
          label: `__lane${lane}`,
          data,
          // The group this lane draws at each band, so the tooltip names it, not the lane.
          laneGroups: categories.map((cat) => perBand.get(cat)?.[lane] ?? null),
          backgroundColor: bg,
          borderColor: bd,
          borderWidth: 1
        });
      }
      const tooltip = config.options.plugins.tooltip ?? {};
      config.options.plugins.tooltip = {
        ...tooltip,
        filter: (item) => item.raw != null && (tooltip.filter ? tooltip.filter(item) : true),
        callbacks: {
          ...tooltip.callbacks ?? {},
          label: (item) => `${item.dataset?.laneGroups?.[item.dataIndex] ?? item.dataset?.label ?? ""}: ${item.formattedValue}`
        }
      };
      config.options.plugins.legend = {
        display: true,
        labels: {
          generateLabels: () => globalGroups.map((g) => ({
            text: g,
            fillStyle: colorFor(g),
            strokeStyle: borderFor(g),
            lineWidth: 1
          }))
        }
      };
    } else if (groupField) {
      const groups = groupBy(table, groupField);
      let colorIdx = 0;
      for (const [name, rows] of groups) {
        const values = buildCategoryAlignedData(rows, catField, valField, categories);
        config.data.datasets.push({
          label: name,
          data: values,
          backgroundColor: getSeriesBackgroundColor(palette, colorIdx),
          borderColor: getSeriesBorderColor(palette, colorIdx),
          borderWidth: 1
        });
        colorIdx++;
      }
    } else {
      const values = buildCategoryAlignedData(table, catField, valField, categories);
      config.data.datasets.push({
        label: valField,
        data: values,
        backgroundColor: getSeriesBackgroundColor(palette, 0),
        borderColor: getSeriesBorderColor(palette, 0),
        borderWidth: 1
      });
    }
    const valScaleG = isHorizontal ? "x" : "y";
    const valCSg = channelSemantics[valueAxis];
    if (valCSg?.zero) {
      config.options.scales[valScaleG].beginAtZero = valCSg.zero.zero !== false;
    } else {
      config.options.scales[valScaleG].beginAtZero = true;
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    {
      key: "dodge",
      label: "Dodge",
      type: "discrete",
      options: [
        { value: "auto", label: "Auto" },
        { value: "local", label: "Local (compact)" },
        { value: "global", label: "Global (aligned)" }
      ],
      defaultValue: "auto",
      check: (ctx) => {
        const isDisc = (t) => t === "nominal" || t === "ordinal";
        const groupField = ctx.channelSemantics?.group?.field ?? ctx.channelSemantics?.color?.field ?? ctx.encodings?.group?.field ?? ctx.encodings?.color?.field;
        const axisField = isDisc(ctx.channelSemantics?.x?.type) ? ctx.channelSemantics?.x?.field : ctx.channelSemantics?.y?.field;
        const rows = ctx.data;
        if (!groupField || !axisField || !rows) return { applicable: false };
        const plan = planBandDodge(rows, axisField, groupField);
        return { applicable: plan.ambiguous, recommendedValue: plan.mode === "none" ? "auto" : plan.mode };
      }
    }
  ],
  encodingActions: [makeSortAction()],
  pivot: makeCartesianPivot({
    transpose: [["x", "y"]],
    permute: [["x", "y", "color"]],
    shift: ["color", "group", "column", "row"]
    // θ (→ Stacked Bar) declared centrally in core/chart-transitions.ts.
  })
};

// src/chartjs/templates/lollipop.ts
var STEM_COLOR = "#000000";
var STEM_WIDTH_PX = 1.5;
var STEM_LABEL = "__stem__";
function dotRadiusFromProperty(dotSize) {
  const diameterPx = Math.max(6, Math.min(10 + (dotSize - 80) / 40, 16));
  return diameterPx / 2;
}
var cjsLollipopChartDef = {
  chart: "Lollipop Chart",
  template: { mark: "bar", encoding: {} },
  channels: ["x", "y", "color", "column", "row"],
  markCognitiveChannel: "length",
  declareLayoutMode: (cs, table) => {
    const result = detectBandedAxisFromSemantics(cs, table, { preferAxis: "x" });
    return {
      axisFlags: result ? { [result.axis]: { banded: true } } : { x: { banded: true } },
      resolvedTypes: result?.resolvedTypes
    };
  },
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const { categoryAxis, valueAxis } = detectAxes(channelSemantics);
    const catField = channelSemantics[categoryAxis]?.field;
    const valField = channelSemantics[valueAxis]?.field;
    if (!catField || !valField || table.length === 0) return;
    const colorField = channelSemantics.color?.field;
    const categories = extractCategories(
      table,
      catField,
      channelSemantics[categoryAxis]?.ordinalSortOrder
    );
    const stemData = buildCategoryAlignedData(table, catField, valField, categories);
    const isHorizontal = categoryAxis === "y";
    const pointRadius = dotRadiusFromProperty(Number(chartProperties?.dotSize ?? 80));
    const palette = getChartJsPalette(ctx, "color");
    const datasets = [{
      type: "bar",
      label: STEM_LABEL,
      data: stemData,
      barThickness: STEM_WIDTH_PX,
      backgroundColor: STEM_COLOR,
      borderWidth: 0,
      order: 2
    }];
    const dotDataset = (label, data, colorIndex) => ({
      type: "line",
      label,
      data,
      showLine: false,
      pointRadius,
      pointHoverRadius: pointRadius + 2,
      borderColor: getSeriesBorderColor(palette, colorIndex),
      backgroundColor: getSeriesBorderColor(palette, colorIndex),
      pointBorderColor: "#fff",
      pointBorderWidth: 1,
      order: 1
    });
    if (colorField) {
      let i = 0;
      for (const [name, rows] of groupBy(table, colorField)) {
        datasets.push(dotDataset(
          name,
          buildCategoryAlignedData(rows, catField, valField, categories),
          i
        ));
        i++;
      }
    } else {
      datasets.push(dotDataset(valField, stemData, 0));
    }
    const zeroDecision = channelSemantics[valueAxis]?.zero;
    const config = {
      type: "bar",
      data: { labels: categories, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        ...isHorizontal ? { indexAxis: "y" } : {},
        scales: {
          [categoryAxis]: {
            title: { display: true, text: catField }
          },
          [valueAxis]: {
            type: "linear",
            beginAtZero: zeroDecision ? zeroDecision.zero !== false : true,
            title: { display: true, text: valField }
          }
        },
        plugins: {
          legend: {
            display: !!colorField,
            labels: { filter: (item) => item.text !== STEM_LABEL }
          },
          tooltip: {
            enabled: true,
            filter: (item) => item.dataset?.label !== STEM_LABEL
          }
        }
      }
    };
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    { key: "dotSize", label: "Dot Size", type: "continuous", min: 20, max: 300, step: 10, defaultValue: 80 }
  ]
};

// src/chartjs/templates/combo.ts
function isNumericField(table, field) {
  let total = 0;
  let numeric = 0;
  for (const row of table) {
    const v = row[field];
    if (v == null || v === "") continue;
    total++;
    if (typeof v === "number" ? isFinite(v) : !isNaN(Number(v))) numeric++;
  }
  return total > 0 && numeric / total >= 0.9;
}
var cjsComboChartDef = {
  chart: "Combo Chart",
  template: { mark: "bar", encoding: {} },
  channels: ["x", "y", "column", "row"],
  markCognitiveChannel: "length",
  declareLayoutMode: (cs, table) => {
    const result = detectBandedAxisFromSemantics(cs, table, { preferAxis: "x" });
    return {
      axisFlags: result ? { [result.axis]: { banded: true } } : { x: { banded: true } },
      resolvedTypes: result?.resolvedTypes
    };
  },
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const catField = channelSemantics.x?.field;
    const barField = channelSemantics.y?.field;
    if (!catField || !barField || table.length === 0) return;
    const lineField = chartProperties?.lineField && chartProperties.lineField in table[0] ? chartProperties.lineField : Object.keys(table[0]).find(
      (k) => k !== catField && k !== barField && isNumericField(table, k)
    );
    const categories = extractCategories(table, catField, channelSemantics.x?.ordinalSortOrder);
    const barData = buildCategoryAlignedData(table, catField, barField, categories);
    const palette = getChartJsPalette(ctx, "color");
    const datasets = [{
      type: "bar",
      label: barField,
      data: barData,
      yAxisID: "y",
      order: 2,
      backgroundColor: getSeriesBackgroundColor(palette, 0),
      borderColor: getSeriesBorderColor(palette, 0),
      borderWidth: 1,
      borderRadius: chartProperties?.cornerRadius ?? 0
    }];
    if (lineField) {
      const lineData = buildCategoryAlignedData(table, catField, lineField, categories);
      datasets.push({
        type: "line",
        label: lineField,
        data: lineData,
        yAxisID: "y1",
        order: 1,
        borderColor: getSeriesBorderColor(palette, 1),
        backgroundColor: "transparent",
        borderWidth: 2,
        pointRadius: 3,
        tension: 0.3,
        fill: false
      });
    }
    const config = {
      type: "bar",
      data: { labels: categories, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            title: { display: true, text: catField }
          },
          y: {
            type: "linear",
            position: "left",
            beginAtZero: channelSemantics.y?.zero ? channelSemantics.y.zero.zero !== false : true,
            title: { display: true, text: barField }
          },
          ...lineField ? {
            y1: {
              type: "linear",
              position: "right",
              title: { display: true, text: lineField },
              // Don't draw the right axis grid over the bars.
              grid: { drawOnChartArea: false }
            }
          } : {}
        },
        plugins: {
          legend: { display: true },
          tooltip: { enabled: true }
        }
      }
    };
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    { key: "cornerRadius", label: "Corners", type: "continuous", min: 0, max: 15, step: 1, defaultValue: 0 }
  ]
};

// src/chartjs/templates/line.ts
var isDiscrete6 = (type) => type === "nominal" || type === "ordinal";
var cjsLineChartDef = {
  chart: "Line Chart",
  template: { mark: "line", encoding: {} },
  channels: ["x", "y", "color", "opacity", "column", "row"],
  markCognitiveChannel: "position",
  declareLayoutMode: () => ({
    paramOverrides: { continuousMarkCrossSection: { x: 100, y: 20, seriesCountAxis: "auto" }, facetAspectRatioResistance: 0.5 }
  }),
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, fullTable, chartProperties } = ctx;
    const xCS = channelSemantics.x;
    const yCS = channelSemantics.y;
    const colorField = channelSemantics.color?.field;
    if (!xCS?.field || !yCS?.field) return;
    const xField = xCS.field;
    const yField = yCS.field;
    const xIsDiscrete = isDiscrete6(xCS.type);
    const xIsTemporal = xCS.type === "temporal";
    const mapContinuousX = (raw) => xIsTemporal ? coerceUnixMsForChartJs(raw) : raw;
    let continuousXExtent;
    if (!xIsDiscrete) {
      const xNums = (fullTable ?? table).map((r) => mapContinuousX(r[xField])).filter((v) => typeof v === "number" && Number.isFinite(v));
      if (xNums.length > 0) {
        continuousXExtent = { min: Math.min(...xNums), max: Math.max(...xNums) };
      }
    }
    const categories = xIsDiscrete ? extractCategories(table, xField, xCS.ordinalSortOrder) : void 0;
    const interpolate = chartProperties?.interpolate;
    const tension = interpolate === "monotone" || interpolate === "basis" || interpolate === "cardinal" || interpolate === "catmull-rom" ? 0.4 : 0;
    const stepped = interpolate === "step" ? "middle" : interpolate === "step-before" ? "before" : interpolate === "step-after" ? "after" : false;
    const palette = getChartJsPalette(ctx, "color");
    const config = {
      type: "line",
      data: {
        labels: categories || [],
        datasets: []
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            type: xIsDiscrete ? "category" : "linear",
            title: { display: true, text: xField },
            ...continuousXExtent ? { min: continuousXExtent.min, max: continuousXExtent.max } : {},
            ticks: {
              font: { size: 10 },
              ...xIsTemporal ? {
                maxTicksLimit: 4,
                autoSkip: true,
                maxRotation: 0,
                callback(v) {
                  const n = typeof v === "number" ? v : Number(v);
                  if (!Number.isFinite(n)) return String(v);
                  const spanDays = continuousXExtent ? (continuousXExtent.max - continuousXExtent.min) / 864e5 : 0;
                  const opts = spanDays > 60 ? { month: "short", year: "numeric" } : { month: "short", day: "numeric", year: "numeric" };
                  return new Date(n).toLocaleDateString(void 0, { ...opts, timeZone: "UTC" });
                }
              } : {}
            }
          },
          y: {
            type: "linear",
            title: { display: true, text: yField },
            ticks: { font: { size: 10 } }
          }
        },
        plugins: {
          tooltip: { enabled: true }
        }
      }
    };
    if (channelSemantics.y?.zero) {
      config.options.scales.y.beginAtZero = channelSemantics.y.zero.zero !== false;
    }
    if (colorField) {
      const groups = groupBy(table, colorField);
      config.options.plugins.legend = { display: true };
      let colorIdx = 0;
      for (const [name, rows] of groups) {
        const data = xIsDiscrete ? buildCategoryAlignedData(rows, xField, yField, categories) : rows.map((r) => ({ x: mapContinuousX(r[xField]), y: r[yField] })).filter((p) => p.y != null && (xIsTemporal ? Number.isFinite(p.x) : true));
        config.data.datasets.push({
          label: name,
          data,
          borderColor: getSeriesBorderColor(palette, colorIdx),
          backgroundColor: "transparent",
          tension,
          stepped,
          pointRadius: 3,
          fill: false
        });
        colorIdx++;
      }
    } else {
      const data = xIsDiscrete ? categories.map((cat) => {
        const row = table.find((r) => String(r[xField]) === cat);
        return row ? row[yField] : null;
      }) : table.map((r) => ({ x: mapContinuousX(r[xField]), y: r[yField] })).filter((p) => p.y != null && (xIsTemporal ? Number.isFinite(p.x) : true));
      config.data.datasets.push({
        label: yField,
        data,
        borderColor: getSeriesBorderColor(palette, 0),
        backgroundColor: "transparent",
        tension,
        stepped,
        pointRadius: 3,
        fill: false
      });
      config.options.plugins.legend = { display: false };
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    {
      key: "interpolate",
      label: "Curve",
      type: "discrete",
      options: [
        { value: void 0, label: "Default (linear)" },
        { value: "linear", label: "Linear" },
        { value: "monotone", label: "Monotone (smooth)" },
        { value: "step", label: "Step" },
        { value: "step-before", label: "Step Before" },
        { value: "step-after", label: "Step After" },
        { value: "basis", label: "Basis (smooth)" },
        { value: "cardinal", label: "Cardinal" },
        { value: "catmull-rom", label: "Catmull-Rom" }
      ]
    }
  ],
  pivot: makeCartesianPivot({
    permute: [["y", "color"]],
    shift: ["color", "group", "column", "row"]
  })
};

// src/chartjs/templates/bump.ts
var RANK_SEMANTIC_TYPES = /* @__PURE__ */ new Set(["Rank", "Score", "Level"]);
var isDiscrete7 = (type) => type === "nominal" || type === "ordinal";
var cjsBumpChartDef = {
  chart: "Bump Chart",
  template: { mark: "line", encoding: {} },
  channels: ["x", "y", "color", "detail", "column", "row"],
  markCognitiveChannel: "position",
  declareLayoutMode: () => ({
    paramOverrides: { continuousMarkCrossSection: { x: 80, y: 20, seriesCountAxis: "auto" } }
  }),
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, fullTable, semanticTypes } = ctx;
    const xCS = channelSemantics.x;
    const yCS = channelSemantics.y;
    const colorField = channelSemantics.color?.field;
    if (!xCS?.field || !yCS?.field) return;
    const xField = xCS.field;
    const yField = yCS.field;
    const ySemType = toTypeString(semanticTypes?.[yField]);
    const xSemType = toTypeString(semanticTypes?.[xField]);
    const yIsRank = RANK_SEMANTIC_TYPES.has(ySemType);
    const xIsRank = RANK_SEMANTIC_TYPES.has(xSemType);
    const rankOnY = yIsRank && !xIsRank;
    const xIsDiscrete = isDiscrete7(xCS.type);
    const xIsTemporal = xCS.type === "temporal";
    const mapContinuousX = (raw) => xIsTemporal ? coerceUnixMsForChartJs(raw) : raw;
    let continuousXExtent;
    if (!xIsDiscrete) {
      const xNums = (fullTable ?? table).map((r) => mapContinuousX(r[xField])).filter((v) => typeof v === "number" && Number.isFinite(v));
      if (xNums.length > 0) {
        continuousXExtent = { min: Math.min(...xNums), max: Math.max(...xNums) };
      }
    }
    const categories = xIsDiscrete ? extractCategories(table, xField, xCS.ordinalSortOrder) : void 0;
    const sortRowsByX = (rows) => [...rows].sort((a, b) => {
      const ax = mapContinuousX(a[xField]);
      const bx = mapContinuousX(b[xField]);
      if (typeof ax === "number" && typeof bx === "number") return ax - bx;
      return String(ax).localeCompare(String(bx), "en");
    });
    const rankValues = table.map((r) => Number(r[yField])).filter((v) => !isNaN(v) && isFinite(v));
    const maxRank = rankValues.length ? Math.max(...rankValues) : 1;
    const palette = getChartJsPalette(ctx, "color");
    const config = {
      type: "line",
      data: { labels: categories || [], datasets: [] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            type: xIsDiscrete ? "category" : "linear",
            title: { display: true, text: xField },
            ...continuousXExtent ? { min: continuousXExtent.min, max: continuousXExtent.max } : {},
            ticks: {
              font: { size: 10 },
              ...xIsTemporal ? {
                maxTicksLimit: 4,
                autoSkip: true,
                maxRotation: 0,
                callback(v) {
                  const n = typeof v === "number" ? v : Number(v);
                  if (!Number.isFinite(n)) return String(v);
                  const spanDays = continuousXExtent ? (continuousXExtent.max - continuousXExtent.min) / 864e5 : 0;
                  const opts = spanDays > 60 ? { month: "short", year: "numeric" } : { month: "short", day: "numeric", year: "numeric" };
                  return new Date(n).toLocaleDateString(void 0, { ...opts, timeZone: "UTC" });
                }
              } : {}
            }
          },
          y: rankOnY ? {
            type: "linear",
            reverse: true,
            min: 1,
            max: maxRank,
            title: { display: true, text: yField },
            ticks: { font: { size: 10 }, stepSize: 1, precision: 0 }
          } : {
            type: "linear",
            title: { display: true, text: yField },
            ticks: { font: { size: 10 } }
          }
        },
        plugins: {
          tooltip: { enabled: true }
        }
      }
    };
    if (!rankOnY && channelSemantics.y?.zero) {
      config.options.scales.y.beginAtZero = channelSemantics.y.zero.zero !== false;
    }
    const baseDataset = {
      tension: 0.4,
      pointRadius: 3,
      fill: false,
      backgroundColor: "transparent"
    };
    if (colorField) {
      const groups = groupBy(table, colorField);
      config.options.plugins.legend = { display: true };
      let colorIdx = 0;
      for (const [name, rows] of groups) {
        const data = xIsDiscrete ? buildCategoryAlignedData(rows, xField, yField, categories) : sortRowsByX(rows).map((r) => ({ x: mapContinuousX(r[xField]), y: r[yField] })).filter((p) => p.y != null && (xIsTemporal ? Number.isFinite(p.x) : true));
        config.data.datasets.push({
          label: name,
          data,
          borderColor: getSeriesBorderColor(palette, colorIdx),
          ...baseDataset
        });
        colorIdx++;
      }
    } else {
      const data = xIsDiscrete ? categories.map((cat) => {
        const row = table.find((r) => String(r[xField]) === cat);
        return row ? row[yField] : null;
      }) : sortRowsByX(table).map((r) => ({ x: mapContinuousX(r[xField]), y: r[yField] })).filter((p) => p.y != null && (xIsTemporal ? Number.isFinite(p.x) : true));
      config.data.datasets.push({
        label: yField,
        data,
        borderColor: getSeriesBorderColor(palette, 0),
        ...baseDataset
      });
      config.options.plugins.legend = { display: false };
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  }
};

// src/chartjs/templates/slope.ts
function orderPeriods(categories) {
  if (categories.length <= 1) return categories;
  const allNumeric = categories.every((c) => c.trim() !== "" && !isNaN(Number(c)));
  if (allNumeric) return [...categories].sort((a, b) => Number(a) - Number(b));
  const allDates = categories.every((c) => !isNaN(Date.parse(c)));
  if (allDates) return [...categories].sort((a, b) => Date.parse(a) - Date.parse(b));
  return categories;
}
var cjsSlopeChartDef = {
  chart: "Slope Chart",
  template: { mark: "line", encoding: {} },
  channels: ["x", "y", "color", "detail", "column", "row"],
  markCognitiveChannel: "position",
  declareLayoutMode: () => ({
    axisFlags: { x: { banded: true } },
    paramOverrides: {
      defaultBandSize: 120,
      continuousMarkCrossSection: { x: 0, y: 0, seriesCountAxis: "auto" }
    }
  }),
  instantiate: (spec, ctx) => {
    const { channelSemantics, table } = ctx;
    const xCS = channelSemantics.x;
    const yCS = channelSemantics.y;
    const groupField = channelSemantics.color?.field ?? channelSemantics.detail?.field;
    if (!xCS?.field || !yCS?.field) return;
    const xField = xCS.field;
    const yField = yCS.field;
    const categories = orderPeriods(
      extractCategories(table, xField, xCS.ordinalSortOrder)
    );
    const palette = getChartJsPalette(ctx, "color");
    const config = {
      type: "line",
      data: { labels: categories, datasets: [] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            type: "category",
            // Inset the two period bands so the end points/labels
            // are not clipped against the plot edges.
            offset: true,
            title: { display: true, text: xField },
            ticks: { font: { size: 10 } }
          },
          y: {
            type: "linear",
            title: { display: true, text: yField },
            ticks: { font: { size: 10 } }
          }
        },
        plugins: {
          tooltip: { enabled: true },
          legend: { display: false }
        }
      }
    };
    if (channelSemantics.y?.zero) {
      config.options.scales.y.beginAtZero = channelSemantics.y.zero.zero !== false;
    }
    const baseDataset = {
      // Straight segments + visible end points.
      tension: 0,
      pointRadius: 4,
      backgroundColor: "transparent",
      fill: false
    };
    if (groupField) {
      const groups = groupBy(table, groupField);
      config.options.plugins.legend = { display: true };
      let colorIdx = 0;
      for (const [name, rows] of groups) {
        config.data.datasets.push({
          label: name,
          data: buildCategoryAlignedData(rows, xField, yField, categories),
          borderColor: getSeriesBorderColor(palette, colorIdx),
          ...baseDataset
        });
        colorIdx++;
      }
    } else {
      config.data.datasets.push({
        label: yField,
        data: buildCategoryAlignedData(table, xField, yField, categories),
        borderColor: getSeriesBorderColor(palette, 0),
        ...baseDataset
      });
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  }
};

// src/chartjs/templates/area.ts
var isDiscrete8 = (type) => type === "nominal" || type === "ordinal";
var cjsAreaChartDef = {
  chart: "Area Chart",
  template: { mark: "area", encoding: {} },
  channels: ["x", "y", "color", "opacity", "column", "row"],
  markCognitiveChannel: "area",
  declareLayoutMode: () => ({
    paramOverrides: { continuousMarkCrossSection: { x: 100, y: 20, seriesCountAxis: "auto" }, facetAspectRatioResistance: 0.5 }
  }),
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const xCS = channelSemantics.x;
    const yCS = channelSemantics.y;
    const colorField = channelSemantics.color?.field;
    if (!xCS?.field || !yCS?.field) return;
    const xField = xCS.field;
    const yField = yCS.field;
    const xIsDiscrete = isDiscrete8(xCS.type);
    const xIsTemporal = xCS.type === "temporal";
    const mapContinuousX = (raw) => xIsTemporal ? coerceUnixMsForChartJs(raw) : raw;
    const categories = xIsDiscrete ? extractCategories(table, xField, xCS.ordinalSortOrder) : void 0;
    const opacity = chartProperties?.opacity ?? 0.4;
    const stackMode = chartProperties?.stackMode;
    const stacked = stackMode !== "layered";
    const interpolate = chartProperties?.interpolate;
    const tension = interpolate === "monotone" || interpolate === "basis" || interpolate === "cardinal" || interpolate === "catmull-rom" ? 0.4 : 0;
    const stepped = interpolate === "step" ? "middle" : interpolate === "step-before" ? "before" : interpolate === "step-after" ? "after" : false;
    const palette = getChartJsPalette(ctx, "color");
    const config = {
      type: "line",
      data: {
        labels: categories || [],
        datasets: []
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            type: xIsDiscrete ? "category" : "linear",
            title: { display: true, text: xField },
            ticks: {
              font: { size: 10 },
              ...xIsTemporal ? {
                maxTicksLimit: 8,
                callback(v) {
                  const n = typeof v === "number" ? v : Number(v);
                  if (!Number.isFinite(n)) return String(v);
                  return new Date(n).toLocaleDateString(void 0, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC"
                  });
                }
              } : {}
            }
          },
          y: {
            type: "linear",
            title: { display: true, text: yField },
            stacked,
            ticks: { font: { size: 10 } }
          }
        },
        plugins: {
          tooltip: { enabled: true },
          filler: { propagate: true }
        }
      }
    };
    if (channelSemantics.y?.zero) {
      config.options.scales.y.beginAtZero = channelSemantics.y.zero.zero !== false;
    }
    if (colorField) {
      const groups = groupBy(table, colorField);
      config.options.plugins.legend = { display: true };
      let colorIdx = 0;
      for (const [name, rows] of groups) {
        const data = xIsDiscrete ? buildCategoryAlignedData(rows, xField, yField, categories) : rows.map((r) => ({ x: mapContinuousX(r[xField]), y: r[yField] })).filter((p) => p.y != null && (xIsTemporal ? Number.isFinite(p.x) : true));
        const borderColor = getSeriesBorderColor(palette, colorIdx);
        const bgColor = getSeriesBackgroundColor(palette, colorIdx, opacity);
        config.data.datasets.push({
          label: name,
          data,
          borderColor,
          backgroundColor: bgColor,
          tension,
          stepped,
          fill: stacked ? "stack" : "origin",
          pointRadius: 2
        });
        colorIdx++;
      }
    } else {
      const data = xIsDiscrete ? categories.map((cat) => {
        const row = table.find((r) => String(r[xField]) === cat);
        return row ? row[yField] : null;
      }) : table.map((r) => ({ x: mapContinuousX(r[xField]), y: r[yField] })).filter((p) => p.y != null && (xIsTemporal ? Number.isFinite(p.x) : true));
      config.data.datasets.push({
        label: yField,
        data,
        borderColor: getSeriesBorderColor(palette, 0),
        backgroundColor: getSeriesBackgroundColor(palette, 0, opacity),
        tension,
        stepped,
        fill: "origin",
        pointRadius: 2
      });
      config.options.plugins.legend = { display: false };
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    {
      key: "interpolate",
      label: "Curve",
      type: "discrete",
      options: [
        { value: void 0, label: "Default (linear)" },
        { value: "linear", label: "Linear" },
        { value: "monotone", label: "Monotone (smooth)" },
        { value: "step", label: "Step" },
        { value: "step-before", label: "Step Before" },
        { value: "step-after", label: "Step After" },
        { value: "basis", label: "Basis (smooth)" },
        { value: "cardinal", label: "Cardinal" },
        { value: "catmull-rom", label: "Catmull-Rom" }
      ]
    },
    {
      key: "opacity",
      label: "Opacity",
      type: "continuous",
      min: 0.1,
      max: 1,
      step: 0.05,
      defaultValue: 0.4,
      check: (ctx) => ({
        applicable: !!ctx.encodings.color?.field && ctx.chartProperties?.stackMode === "layered"
      })
    },
    {
      key: "stackMode",
      label: "Stack",
      type: "discrete",
      options: [
        { value: void 0, label: "Stacked (default)" },
        { value: "layered", label: "Layered (overlap)" }
      ]
    }
  ]
};

// src/chartjs/templates/range-area.ts
var isDiscrete9 = (type) => type === "nominal" || type === "ordinal";
var cjsRangeAreaChartDef = {
  chart: "Range Area Chart",
  template: { mark: "area", encoding: {} },
  channels: ["x", "y", "y2", "color", "column", "row"],
  markCognitiveChannel: "area",
  declareLayoutMode: () => ({
    paramOverrides: {
      continuousMarkCrossSection: { x: 100, y: 20, seriesCountAxis: "auto" },
      facetAspectRatioResistance: 0.5
    }
  }),
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const xCS = channelSemantics.x;
    const yCS = channelSemantics.y;
    const y2CS = channelSemantics.y2;
    const colorField = channelSemantics.color?.field;
    if (!xCS?.field || !yCS?.field || !y2CS?.field) return;
    const xField = xCS.field;
    const lowField = yCS.field;
    const highField = y2CS.field;
    const xIsDiscrete = isDiscrete9(xCS.type);
    const xIsTemporal = xCS.type === "temporal";
    const mapContinuousX = (raw) => xIsTemporal ? coerceUnixMsForChartJs(raw) : Number(raw);
    const valueTitle = lowField === highField ? lowField : `${lowField}, ${highField}`;
    const categories = xIsDiscrete ? extractCategories(table, xField, xCS.ordinalSortOrder) : void 0;
    const opacity = chartProperties?.opacity ?? 0.3;
    const palette = getChartJsPalette(ctx, "color");
    const config = {
      type: "line",
      data: { labels: categories ?? [], datasets: [] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            type: xIsDiscrete ? "category" : "linear",
            title: { display: true, text: xField },
            ticks: {
              font: { size: 10 },
              ...xIsTemporal ? {
                maxTicksLimit: 8,
                callback(v) {
                  const n = typeof v === "number" ? v : Number(v);
                  if (!Number.isFinite(n)) return String(v);
                  return new Date(n).toLocaleDateString(void 0, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC"
                  });
                }
              } : {}
            }
          },
          y: {
            type: "linear",
            // A ranged area reads its extent, not its distance from
            // zero — fit the band rather than forcing a zero baseline.
            title: { display: true, text: valueTitle },
            ticks: { font: { size: 10 } }
          }
        },
        plugins: {
          tooltip: { enabled: true },
          legend: { display: false }
        }
      }
    };
    const buildBoundData = (rows, field) => {
      if (xIsDiscrete) return buildCategoryAlignedData(rows, xField, field, categories);
      return rows.map((r) => ({ x: mapContinuousX(r[xField]), y: Number(r[field]) })).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y)).sort((a, b) => a.x - b.x);
    };
    const pushBand = (rows, name, colorIdx) => {
      const lowerData = buildBoundData(rows, lowField);
      const upperData = buildBoundData(rows, highField);
      const border = getSeriesBorderColor(palette, colorIdx);
      const lowerIndex = config.data.datasets.length;
      config.data.datasets.push({
        label: name,
        data: lowerData,
        borderColor: border,
        backgroundColor: "transparent",
        borderWidth: 1,
        pointRadius: 0,
        fill: false,
        tension: 0,
        _rangeBound: "lower"
      });
      config.data.datasets.push({
        label: name,
        data: upperData,
        borderColor: border,
        backgroundColor: getSeriesBackgroundColor(palette, colorIdx, opacity),
        borderWidth: 1,
        pointRadius: 0,
        fill: { target: lowerIndex },
        tension: 0,
        _rangeBound: "upper"
      });
    };
    if (colorField) {
      const groups = groupBy(table, colorField);
      let idx = 0;
      for (const [name, rows] of groups) {
        pushBand(rows, String(name), idx);
        idx++;
      }
      config.options.plugins.legend = {
        display: true,
        labels: {
          filter: (item, data) => data.datasets[item.datasetIndex]?._rangeBound !== "lower"
        }
      };
    } else {
      pushBand(table, lowField, 0);
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  }
};

// src/chartjs/templates/pie.ts
function sortSlicesInPlace(labels, values, sortSlices) {
  if (sortSlices !== "descending" && sortSlices !== "ascending") return;
  const idx = values.map((_, i) => i);
  idx.sort((a, b) => sortSlices === "descending" ? values[b] - values[a] : values[a] - values[b]);
  const sortedLabels = idx.map((i) => labels[i]);
  const sortedValues = idx.map((i) => values[i]);
  labels.splice(0, labels.length, ...sortedLabels);
  values.splice(0, values.length, ...sortedValues);
}
var SORT_SLICES_PROPERTY = {
  key: "sortSlices",
  label: "Sort slices",
  type: "discrete",
  options: [
    { value: "none", label: "Data order" },
    { value: "descending", label: "Largest first" },
    { value: "ascending", label: "Smallest first" }
  ],
  defaultValue: "none"
};
var cjsPieChartDef = {
  chart: "Pie Chart",
  template: { mark: "arc", encoding: {} },
  channels: ["size", "color", "column", "row"],
  markCognitiveChannel: "area",
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const colorField = channelSemantics.color?.field;
    const sizeField = channelSemantics.size?.field;
    const labels = [];
    const values = [];
    const palette = getChartJsPalette(ctx, "color");
    if (colorField && sizeField) {
      const agg = /* @__PURE__ */ new Map();
      for (const row of table) {
        const cat = String(row[colorField] ?? "");
        const val = Number(row[sizeField]) || 0;
        agg.set(cat, (agg.get(cat) ?? 0) + val);
      }
      const categories = extractCategories(table, colorField, channelSemantics.color?.ordinalSortOrder);
      for (const cat of categories) {
        labels.push(cat);
        values.push(agg.get(cat) ?? 0);
      }
    } else if (colorField) {
      const counts = /* @__PURE__ */ new Map();
      for (const row of table) {
        const cat = String(row[colorField] ?? "");
        counts.set(cat, (counts.get(cat) ?? 0) + 1);
      }
      const categories = extractCategories(table, colorField, channelSemantics.color?.ordinalSortOrder);
      for (const cat of categories) {
        labels.push(cat);
        values.push(counts.get(cat) ?? 0);
      }
    } else if (sizeField) {
      for (const row of table) {
        const val = Number(row[sizeField]) || 0;
        labels.push(String(val));
        values.push(val);
      }
    }
    const innerRadius = chartProperties?.innerRadius ?? 0;
    const isDoughnut = innerRadius > 0;
    sortSlicesInPlace(labels, values, chartProperties?.sortSlices);
    const config = {
      type: isDoughnut ? "doughnut" : "pie",
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: labels.map((_, i) => getSeriesBackgroundColor(palette, i, 0.6)),
          borderColor: labels.map((_, i) => getSeriesBorderColor(palette, i)),
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: "right" },
          tooltip: { enabled: true }
        },
        ...isDoughnut ? { cutout: `${innerRadius}%` } : {}
      },
      // Canvas size from context (no axes)
      _width: Math.max(ctx.canvasSize.width, 300),
      _height: Math.max(ctx.canvasSize.height, 250)
    };
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    { key: "innerRadius", label: "Donut", type: "continuous", min: 0, max: 60, step: 5, defaultValue: 0 },
    SORT_SLICES_PROPERTY
  ]
};

// src/chartjs/templates/doughnut.ts
var cjsDoughnutChartDef = {
  chart: "Doughnut Chart",
  template: { mark: "arc", encoding: {} },
  channels: ["size", "color", "column", "row"],
  markCognitiveChannel: "area",
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const colorField = channelSemantics.color?.field;
    const sizeField = channelSemantics.size?.field;
    const labels = [];
    const values = [];
    const palette = getChartJsPalette(ctx, "color");
    if (colorField && sizeField) {
      const agg = /* @__PURE__ */ new Map();
      for (const row of table) {
        const cat = String(row[colorField] ?? "");
        const val = Number(row[sizeField]) || 0;
        agg.set(cat, (agg.get(cat) ?? 0) + val);
      }
      const categories = extractCategories(table, colorField, channelSemantics.color?.ordinalSortOrder);
      for (const cat of categories) {
        labels.push(cat);
        values.push(agg.get(cat) ?? 0);
      }
    } else if (colorField) {
      const counts = /* @__PURE__ */ new Map();
      for (const row of table) {
        const cat = String(row[colorField] ?? "");
        counts.set(cat, (counts.get(cat) ?? 0) + 1);
      }
      const categories = extractCategories(table, colorField, channelSemantics.color?.ordinalSortOrder);
      for (const cat of categories) {
        labels.push(cat);
        values.push(counts.get(cat) ?? 0);
      }
    } else if (sizeField) {
      for (const row of table) {
        const val = Number(row[sizeField]) || 0;
        labels.push(String(val));
        values.push(val);
      }
    }
    const cutout = chartProperties?.innerRadius ?? 55;
    sortSlicesInPlace(labels, values, chartProperties?.sortSlices);
    const config = {
      type: "doughnut",
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: labels.map((_, i) => getSeriesBackgroundColor(palette, i, 0.6)),
          borderColor: labels.map((_, i) => getSeriesBorderColor(palette, i)),
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: `${cutout}%`,
        plugins: {
          legend: { display: true, position: "right" },
          tooltip: { enabled: true }
        }
      },
      _width: Math.max(ctx.canvasSize.width, 300),
      _height: Math.max(ctx.canvasSize.height, 250)
    };
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    { key: "innerRadius", label: "Hole", type: "continuous", min: 20, max: 80, step: 5, defaultValue: 55 },
    {
      key: "sortSlices",
      label: "Sort slices",
      type: "discrete",
      options: [
        { value: "none", label: "Data order" },
        { value: "descending", label: "Largest first" },
        { value: "ascending", label: "Smallest first" }
      ],
      defaultValue: "none"
    }
  ]
};

// src/chartjs/templates/histogram.ts
var cjsHistogramDef = {
  chart: "Histogram",
  template: { mark: "bar", encoding: {} },
  channels: ["x", "color", "column", "row"],
  markCognitiveChannel: "length",
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const xField = channelSemantics.x?.field;
    const colorField = channelSemantics.color?.field;
    if (!xField) return;
    const palette = getChartJsPalette(ctx, "color");
    const numValues = table.map((r) => Number(r[xField])).filter((v) => isFinite(v));
    if (numValues.length === 0) return;
    const binCount = chartProperties?.binCount || 10;
    const minVal = Math.min(...numValues);
    const maxVal = Math.max(...numValues);
    const range = maxVal - minVal;
    const binWidth = range > 0 ? range / binCount : 1;
    const categories = Array.from({ length: binCount }, (_, i) => {
      const lo = (minVal + i * binWidth).toFixed(1);
      const hi = (minVal + (i + 1) * binWidth).toFixed(1);
      return `${lo}\u2013${hi}`;
    });
    const config = {
      type: "bar",
      data: {
        labels: categories,
        datasets: []
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            title: { display: true, text: xField }
          },
          y: {
            title: { display: true, text: "Count" },
            beginAtZero: true
          }
        },
        plugins: {
          tooltip: { enabled: true }
        }
      }
    };
    if (!colorField) {
      const counts = new Array(binCount).fill(0);
      for (const v of numValues) {
        let idx = Math.floor((v - minVal) / binWidth);
        if (idx >= binCount) idx = binCount - 1;
        counts[idx]++;
      }
      config.data.datasets.push({
        label: "Count",
        data: counts,
        backgroundColor: getSeriesBackgroundColor(palette, 0),
        borderColor: getSeriesBorderColor(palette, 0),
        borderWidth: 1,
        barPercentage: 1,
        categoryPercentage: 1
      });
      config.options.plugins.legend = { display: false };
    } else {
      const groupValues = /* @__PURE__ */ new Map();
      for (const row of table) {
        const v = Number(row[xField]);
        if (!isFinite(v)) continue;
        const g = String(row[colorField] ?? "");
        if (!groupValues.has(g)) groupValues.set(g, []);
        groupValues.get(g).push(v);
      }
      config.options.scales.x.stacked = true;
      config.options.scales.y.stacked = true;
      let colorIdx = 0;
      for (const [name, vals] of groupValues) {
        const counts = new Array(binCount).fill(0);
        for (const v of vals) {
          let idx = Math.floor((v - minVal) / binWidth);
          if (idx >= binCount) idx = binCount - 1;
          counts[idx]++;
        }
        config.data.datasets.push({
          label: name,
          data: counts,
          backgroundColor: getSeriesBackgroundColor(palette, colorIdx),
          borderColor: getSeriesBorderColor(palette, colorIdx),
          borderWidth: 1,
          barPercentage: 1,
          categoryPercentage: 1
        });
        colorIdx++;
      }
      config.options.plugins.legend = { display: true };
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    { key: "binCount", label: "Max Bins", type: "continuous", min: 5, max: 50, step: 1, defaultValue: 0 }
  ]
};

// src/chartjs/templates/ecdf.ts
function ecdfPoints(values) {
  const sorted = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  const n = sorted.length;
  const out = [];
  if (n === 0) return out;
  let i = 0;
  while (i < n) {
    let j = i;
    while (j + 1 < n && sorted[j + 1] === sorted[i]) j++;
    out.push({ x: sorted[i], y: (j + 1) / n });
    i = j + 1;
  }
  return out;
}
var cjsEcdfPlotDef = {
  chart: "ECDF Plot",
  template: { mark: "line", encoding: {} },
  channels: ["x", "color", "detail", "column", "row"],
  markCognitiveChannel: "position",
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const xField = channelSemantics.x?.field;
    const groupField = channelSemantics.color?.field ?? channelSemantics.detail?.field;
    if (!xField) return;
    const showPoints = !!chartProperties?.showPoints;
    const palette = getChartJsPalette(ctx, "color");
    const config = {
      type: "line",
      data: { datasets: [] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            type: "linear",
            title: { display: true, text: xField },
            ticks: { font: { size: 10 } }
          },
          y: {
            type: "linear",
            min: 0,
            max: 1,
            title: { display: true, text: "Cumulative proportion" },
            ticks: { font: { size: 10 } }
          }
        },
        plugins: {
          tooltip: { enabled: true },
          legend: { display: false }
        }
      }
    };
    const pushDataset = (name, values, idx) => {
      config.data.datasets.push({
        label: name,
        data: ecdfPoints(values),
        borderColor: getSeriesBorderColor(palette, idx),
        backgroundColor: "transparent",
        // step-after: hold the proportion until the next value, then jump.
        stepped: "after",
        pointRadius: showPoints ? 3 : 0,
        borderWidth: 2,
        fill: false,
        tension: 0
      });
    };
    if (groupField) {
      const groups = groupBy(table, groupField);
      config.options.plugins.legend = { display: true };
      let idx = 0;
      for (const [name, rows] of groups) {
        const values = rows.map((r) => Number(r[xField])).filter((v) => !isNaN(v));
        pushDataset(String(name), values, idx);
        idx++;
      }
    } else {
      const values = table.map((r) => Number(r[xField])).filter((v) => !isNaN(v));
      pushDataset(xField, values, 0);
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    { key: "showPoints", label: "Points", type: "binary", defaultValue: false }
  ]
};

// src/chartjs/templates/radar.ts
var cjsRadarChartDef = {
  chart: "Radar Chart",
  template: { mark: "point", encoding: {} },
  channels: ["x", "y", "color", "column", "row"],
  markCognitiveChannel: "position",
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties } = ctx;
    const axisField = channelSemantics.x?.field;
    const valueField = channelSemantics.y?.field;
    const groupField = channelSemantics.color?.field;
    if (!axisField || !valueField) return;
    const metrics = extractCategories(table, axisField, channelSemantics.x?.ordinalSortOrder);
    if (metrics.length < 2) return;
    const filled = chartProperties?.filled !== false;
    const fillOpacity = chartProperties?.fillOpacity ?? 0.3;
    const palette = getChartJsPalette(ctx, "color");
    const config = {
      type: "radar",
      data: {
        labels: metrics,
        datasets: []
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            beginAtZero: true,
            ticks: { display: true },
            pointLabels: { display: true }
          }
        },
        plugins: {
          tooltip: { enabled: true }
        }
      },
      // Canvas size from context (no axes)
      _width: Math.max(ctx.canvasSize.width, 350),
      _height: Math.max(ctx.canvasSize.height, 300)
    };
    if (groupField) {
      const groups = groupBy(table, groupField);
      config.options.plugins.legend = { display: true };
      let colorIdx = 0;
      for (const [name, rows] of groups) {
        const metricVals = /* @__PURE__ */ new Map();
        for (const row of rows) {
          const m = String(row[axisField]);
          const v = Number(row[valueField]) || 0;
          if (!metricVals.has(m)) metricVals.set(m, { sum: 0, count: 0 });
          const entry = metricVals.get(m);
          entry.sum += v;
          entry.count++;
        }
        const values = metrics.map((m) => {
          const entry = metricVals.get(m);
          return entry ? Math.round(entry.sum / entry.count * 100) / 100 : 0;
        });
        const borderColor = getSeriesBorderColor(palette, colorIdx);
        const bgColor = getSeriesBackgroundColor(palette, colorIdx, fillOpacity);
        config.data.datasets.push({
          label: name,
          data: values,
          borderColor,
          backgroundColor: filled ? bgColor : "transparent",
          pointBackgroundColor: borderColor,
          fill: filled
        });
        colorIdx++;
      }
    } else {
      const metricVals = /* @__PURE__ */ new Map();
      for (const row of table) {
        const m = String(row[axisField]);
        const v = Number(row[valueField]) || 0;
        if (!metricVals.has(m)) metricVals.set(m, { sum: 0, count: 0 });
        const entry = metricVals.get(m);
        entry.sum += v;
        entry.count++;
      }
      const values = metrics.map((m) => {
        const entry = metricVals.get(m);
        return entry ? Math.round(entry.sum / entry.count * 100) / 100 : 0;
      });
      config.data.datasets.push({
        label: valueField,
        data: values,
        borderColor: getSeriesBorderColor(palette, 0),
        backgroundColor: filled ? getSeriesBackgroundColor(palette, 0, fillOpacity) : "transparent",
        pointBackgroundColor: getSeriesBorderColor(palette, 0),
        fill: filled
      });
      config.options.plugins.legend = { display: false };
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    {
      key: "filled",
      label: "Fill",
      type: "discrete",
      options: [
        { value: true, label: "Filled (default)" },
        { value: false, label: "Outline only" }
      ]
    },
    { key: "fillOpacity", label: "Opacity", type: "continuous", min: 0.05, max: 0.8, step: 0.05, defaultValue: 0.3 }
  ]
};

// src/chartjs/templates/rose.ts
var cjsRoseChartDef = {
  chart: "Rose Chart",
  template: { mark: "arc", encoding: {} },
  channels: ["x", "y", "color", "column", "row"],
  markCognitiveChannel: "area",
  instantiate: (spec, ctx) => {
    const { channelSemantics, table } = ctx;
    const catField = channelSemantics.x?.field;
    const valField = channelSemantics.y?.field;
    const colorField = channelSemantics.color?.field;
    if (!catField || !valField) return;
    const palette = getChartJsPalette(ctx, "color");
    const categories = extractCategories(table, catField, channelSemantics.x?.ordinalSortOrder);
    if (categories.length === 0) return;
    let labels;
    let values;
    let bgColors;
    let borderColors;
    if (colorField) {
      const groups = groupBy(table, colorField);
      [...groups.keys()];
      const catTotals = /* @__PURE__ */ new Map();
      for (const cat of categories) catTotals.set(cat, 0);
      for (const [, rows] of groups) {
        for (const row of rows) {
          const cat = String(row[catField] ?? "");
          const val = Number(row[valField]) || 0;
          if (catTotals.has(cat)) {
            catTotals.set(cat, catTotals.get(cat) + val);
          }
        }
      }
      labels = categories;
      values = categories.map((c) => catTotals.get(c) ?? 0);
      bgColors = categories.map((_, i) => getSeriesBackgroundColor(palette, i, 0.6));
      borderColors = categories.map((_, i) => getSeriesBorderColor(palette, i));
    } else {
      const catAgg = /* @__PURE__ */ new Map();
      for (const row of table) {
        const cat = String(row[catField] ?? "");
        const val = Number(row[valField]) || 0;
        catAgg.set(cat, (catAgg.get(cat) ?? 0) + val);
      }
      labels = categories;
      values = categories.map((c) => catAgg.get(c) ?? 0);
      bgColors = categories.map((_, i) => getSeriesBackgroundColor(palette, i, 0.6));
      borderColors = categories.map((_, i) => getSeriesBorderColor(palette, i));
    }
    sortSlicesInPlace(labels, values, ctx.chartProperties?.sortSlices);
    const rawValues = values.slice();
    const radii = values.map((v) => Math.sqrt(Math.max(0, v)));
    const alignment = ctx.chartProperties?.alignment ?? "left";
    const n = categories.length;
    const startAngle = alignment === "center" && n > 0 ? -(180 / n) : 0;
    const config = {
      type: "polarArea",
      data: {
        labels,
        datasets: [{
          data: radii,
          backgroundColor: bgColors,
          borderColor: borderColors,
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            beginAtZero: true,
            startAngle,
            // Radii are sqrt(value); the raw tick numbers would
            // misrepresent the scale, so hide them (true values are
            // surfaced in the tooltip).
            ticks: { display: false }
          }
        },
        plugins: {
          legend: { display: true, position: "right" },
          tooltip: {
            enabled: true,
            callbacks: {
              // Radius is sqrt-transformed; report the true value.
              label: (item) => {
                const raw = rawValues[item.dataIndex];
                const shown = raw != null ? raw : item.raw;
                const name = item.label != null ? item.label : "";
                return `${name}: ${shown}`;
              }
            }
          }
        }
      },
      _width: Math.max(ctx.canvasSize.width, 350),
      _height: Math.max(ctx.canvasSize.height, 300)
    };
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: [
    {
      key: "alignment",
      label: "Alignment",
      type: "discrete",
      options: [
        { value: "left", label: "Left (default)" },
        { value: "center", label: "Center" }
      ]
    },
    {
      key: "sortSlices",
      label: "Sort slices",
      type: "discrete",
      options: [
        { value: "none", label: "Data order" },
        { value: "descending", label: "Largest first" },
        { value: "ascending", label: "Smallest first" }
      ],
      defaultValue: "none"
    }
  ]
};

// src/chart-types/gantt.ts
var GANTT_PROPERTIES = [
  { key: "taskHeight", label: "Task height", type: "continuous", min: 40, max: 90, step: 5, defaultValue: 70 },
  { key: "cornerRadius", label: "Corners", type: "continuous", min: 0, max: 8, step: 1, defaultValue: 2 },
  { key: "intervalLabels", label: "Labels", type: "binary", defaultValue: false }
];
function sortGanttRows(rows) {
  return [...rows].sort((a, b) => a.start - b.start || a.inputIndex - b.inputIndex);
}
function coerceGanttEndpoint(value, temporal) {
  if (value == null) return NaN;
  if (!temporal) return Number(value);
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return Math.abs(value) < 1e11 ? value * 1e3 : value;
  return Date.parse(String(value));
}
function isGanttTemporal(resolvedType, semanticType) {
  if (resolvedType === "temporal") return true;
  const typeName = toTypeString(semanticType);
  return typeName ? isTimeSeriesType(typeName) : false;
}
function compactNumber(value) {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
}
var GANTT_DURATION_UNITS = [
  { minimumMs: 864e5, divisorMs: 864e5, suffix: "d" },
  { minimumMs: 36e5, divisorMs: 36e5, suffix: "h" },
  { minimumMs: 6e4, divisorMs: 6e4, suffix: "min" },
  { minimumMs: 1e3, divisorMs: 1e3, suffix: "s" },
  { minimumMs: 0, divisorMs: 1, suffix: "ms" }
];
function formatGanttDuration(durationMs) {
  const unit = GANTT_DURATION_UNITS.find(({ minimumMs }) => Math.abs(durationMs) >= minimumMs);
  return `${compactNumber(durationMs / unit.divisorMs)}${unit.suffix}`;
}
function formatGanttLabel(start, end, temporal) {
  const duration = end - start;
  if (!temporal) return compactNumber(duration);
  return formatGanttDuration(duration);
}
function ganttLabelReservePx(rows, temporal) {
  const maxCharacters = rows.reduce((max, row) => Math.max(max, formatGanttLabel(row.start, row.end, temporal).length), 0);
  return Math.max(40, maxCharacters * 7 + 10);
}

// src/chartjs/templates/gantt.ts
function fmtDate(ms) {
  if (!Number.isFinite(ms)) return "";
  return new Date(ms).toISOString().slice(0, 10);
}
var cjsGanttChartDef = {
  chart: "Gantt Chart",
  template: { mark: "bar", encoding: {} },
  channels: ["y", "x", "x2", "color", "column", "row"],
  markCognitiveChannel: "position",
  declareLayoutMode: () => ({ axisFlags: { y: { banded: true } } }),
  instantiate: (spec, ctx) => {
    const { channelSemantics, table, chartProperties, semanticTypes } = ctx;
    const taskField = channelSemantics.y?.field;
    const startField = channelSemantics.x?.field;
    const endField = channelSemantics.x2?.field;
    const colorField = channelSemantics.color?.field;
    if (!taskField || !startField || !endField || table.length === 0) return;
    const temporal = isGanttTemporal(channelSemantics.x?.type, semanticTypes[startField]);
    const num = (v) => coerceGanttEndpoint(v, temporal);
    const rows = sortGanttRows(table.map((r, inputIndex) => ({
      task: String(r[taskField] ?? ""),
      start: num(r[startField]),
      end: num(r[endField]),
      group: colorField != null ? String(r[colorField] ?? "") : void 0,
      inputIndex
    })).filter((r) => r.task && Number.isFinite(r.start) && Number.isFinite(r.end)));
    const taskHeight = chartProperties?.taskHeight ?? 70;
    const cornerRadius = chartProperties?.cornerRadius ?? 2;
    const intervalLabels = chartProperties?.intervalLabels === true;
    const labelReserve = ganttLabelReservePx(rows, temporal);
    const groups = colorField ? Array.from(new Set(rows.map((r) => r.group ?? ""))) : [];
    const groupIndex = /* @__PURE__ */ new Map();
    groups.forEach((g, i) => groupIndex.set(g, i));
    const colorFor = (group) => {
      const i = group != null ? groupIndex.get(group) ?? 0 : 0;
      return {
        bg: DEFAULT_BG_COLORS[i % DEFAULT_BG_COLORS.length],
        border: DEFAULT_COLORS[i % DEFAULT_COLORS.length]
      };
    };
    const labels = rows.map((r) => r.task);
    const data = rows.map((r) => [r.start, r.end]);
    const bg = rows.map((r) => colorFor(r.group).bg);
    const border = rows.map((r) => colorFor(r.group).border);
    const config = {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label: taskField,
          data,
          backgroundColor: bg,
          borderColor: border,
          borderWidth: 1,
          borderRadius: cornerRadius,
          borderSkipped: false,
          barPercentage: taskHeight / 100
        }]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        ...intervalLabels ? { layout: { padding: { right: labelReserve } } } : {},
        scales: {
          x: {
            beginAtZero: false,
            title: { display: !temporal, text: startField },
            ...temporal ? { ticks: { callback: (v) => fmtDate(Number(v)) } } : {}
          },
          y: { title: { display: false } }
        },
        plugins: {
          legend: colorField && groups.length > 1 ? {
            display: true,
            labels: {
              generateLabels: () => groups.map((g) => {
                const c = colorFor(g);
                return {
                  text: g,
                  fillStyle: c.bg,
                  strokeStyle: c.border,
                  lineWidth: 1
                };
              })
            }
          } : { display: false },
          tooltip: {
            callbacks: {
              label: (item) => {
                const [s, e] = item.raw;
                const fs = temporal ? fmtDate(s) : s;
                const fe = temporal ? fmtDate(e) : e;
                return `${fs} \u2192 ${fe}`;
              }
            }
          }
        }
      }
    };
    if (intervalLabels) {
      config.plugins = [{
        id: "ganttLabels",
        afterDatasetsDraw: (chart) => {
          const { ctx: canvasContext } = chart;
          canvasContext.save();
          canvasContext.fillStyle = "#333333";
          canvasContext.font = "10px sans-serif";
          canvasContext.textAlign = "left";
          canvasContext.textBaseline = "middle";
          chart.getDatasetMeta(0).data.forEach((bar, index) => {
            const row = rows[index];
            if (!row) return;
            canvasContext.fillText(
              formatGanttLabel(row.start, row.end, temporal),
              bar.x + 4,
              bar.y
            );
          });
          canvasContext.restore();
        }
      }];
    }
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  },
  properties: GANTT_PROPERTIES
};

// src/chart-types/waterfall.ts
function waterfallLastReconciles(values) {
  if (values.length < 2) return false;
  let cumPrev = 0;
  for (let i = 0; i < values.length - 1; i++) {
    if (!Number.isFinite(values[i])) return false;
    cumPrev += values[i];
  }
  const last = values[values.length - 1];
  if (!Number.isFinite(last)) return false;
  const tol = Math.max(1e-6, 5e-3 * Math.abs(cumPrev));
  return Math.abs(last - cumPrev) <= tol;
}
function recommendedTotalsMode(values) {
  return waterfallLastReconciles(values) ? "both" : "first";
}
function resolveTotalsMode(values, explicit) {
  if (explicit === "none" || explicit === "first" || explicit === "last" || explicit === "both") {
    return explicit;
  }
  return recommendedTotalsMode(values);
}

// src/chartjs/templates/waterfall.ts
var COLOR = {
  startEnd: { bg: "rgba(84, 112, 198, 0.65)", border: "rgba(84, 112, 198, 1)" },
  increase: { bg: "rgba(145, 204, 117, 0.65)", border: "rgba(145, 204, 117, 1)" },
  decrease: { bg: "rgba(238, 102, 102, 0.65)", border: "rgba(238, 102, 102, 1)" }
};
var cjsWaterfallChartDef = {
  chart: "Waterfall Chart",
  template: { mark: "bar", encoding: {} },
  channels: ["x", "y", "color", "column", "row"],
  markCognitiveChannel: "length",
  declareLayoutMode: () => ({ axisFlags: { x: { banded: true } } }),
  instantiate: (spec, ctx) => {
    const { channelSemantics, table } = ctx;
    const catField = channelSemantics.x?.field;
    const valField = channelSemantics.y?.field;
    const colorField = channelSemantics.color?.field;
    if (!catField || !valField || table.length === 0) return;
    const categories = extractCategories(table, catField, channelSemantics.x?.ordinalSortOrder);
    const rows = categories.map((cat) => table.find((r) => String(r[catField]) === cat)).filter(Boolean);
    const values = rows.map((r) => Number(r[valField]) || 0);
    const totalsMode = resolveTotalsMode(values, ctx.chartProperties?.totals);
    const wantFirst = totalsMode === "first" || totalsMode === "both";
    const wantLast = totalsMode === "last" || totalsMode === "both";
    const types = colorField ? rows.map((r) => String(r[colorField] ?? "delta")) : values.map((_, i) => wantFirst && i === 0 ? "start" : wantLast && i === values.length - 1 ? "end" : "delta");
    const cumulative = [];
    let acc = 0;
    for (const v of values) {
      acc += v;
      cumulative.push(acc);
    }
    const data = [];
    const bg = [];
    const border = [];
    for (let i = 0; i < values.length; i++) {
      const v = values[i];
      const t = types[i];
      const isTotal = t === "start" || t === "end";
      const top = t === "end" ? cumulative[i] - v : cumulative[i];
      const prev = isTotal ? 0 : cumulative[i] - v;
      const lo = Math.min(prev, top);
      const hi = Math.max(prev, top);
      data.push([lo, hi]);
      const c = isTotal ? COLOR.startEnd : top >= prev ? COLOR.increase : COLOR.decrease;
      bg.push(c.bg);
      border.push(c.border);
    }
    const legendItems = [
      { text: "Start/End", color: COLOR.startEnd },
      { text: "Increase", color: COLOR.increase },
      { text: "Decrease", color: COLOR.decrease }
    ];
    const config = {
      type: "bar",
      data: {
        labels: categories,
        datasets: [{
          label: valField,
          data,
          backgroundColor: bg,
          borderColor: border,
          borderWidth: 1,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { title: { display: true, text: catField } },
          y: { beginAtZero: true, title: { display: true, text: valField } }
        },
        plugins: {
          legend: {
            display: true,
            labels: {
              generateLabels: () => legendItems.map((it) => ({
                text: it.text,
                fillStyle: it.color.bg,
                strokeStyle: it.color.border,
                lineWidth: 1
              }))
            }
          },
          tooltip: {
            callbacks: {
              label: (item) => {
                const [lo, hi] = item.raw;
                return `${valField}: ${Math.round((hi - lo) * 100) / 100}`;
              }
            }
          }
        }
      }
    };
    Object.assign(spec, config);
    delete spec.mark;
    delete spec.encoding;
  }
};

// src/chartjs/templates/index.ts
var cjsTemplateDefs = {
  "Scatter & Point": [cjsScatterPlotDef, cjsConnectedScatterDef, cjsBubbleChartDef, cjsStripPlotDef],
  "Bar": [cjsBarChartDef, cjsGroupedBarChartDef, cjsStackedBarChartDef, cjsLollipopChartDef, cjsComboChartDef, cjsHistogramDef, cjsWaterfallChartDef, cjsGanttChartDef],
  "Line & Area": [cjsLineChartDef, cjsBumpChartDef, cjsSlopeChartDef, cjsAreaChartDef, cjsRangeAreaChartDef, cjsEcdfPlotDef],
  "Part-to-Whole": [cjsPieChartDef, cjsDoughnutChartDef],
  "Polar": [cjsRadarChartDef, cjsRoseChartDef]
};
var cjsAllTemplateDefs = Object.values(cjsTemplateDefs).flat();
function cjsGetTemplateDef(chartType) {
  return cjsAllTemplateDefs.find((t) => t.chart === chartType);
}
function cjsGetTemplateChannels(chartType) {
  return cjsGetTemplateDef(chartType)?.channels || [];
}

// src/core/decisions.ts
var BANDED_CHART_TYPES = /* @__PURE__ */ new Set([
  "Bar Chart",
  "Stacked Bar Chart",
  "Grouped Bar Chart",
  "Lollipop Chart",
  "Bar Table",
  "Waterfall Chart",
  "Pyramid Chart",
  "Heatmap",
  "Boxplot",
  "Violin Plot",
  "Strip Plot",
  "Ranged Dot Plot"
]);
var SNAPSHOT_MAX_DATES = 8;
var SNAPSHOT_MAX_COVERAGE = 0.5;
var SNAPSHOT_MAX_BANDS = 50;
var DAY_MS = 864e5;
function snapshotTime(value) {
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value.getTime() : void 0;
  if (typeof value === "number") {
    if (Number.isInteger(value) && value >= 1e3 && value <= 2999) return Date.UTC(value, 0, 1);
    return Number.isFinite(value) ? value : void 0;
  }
  if (typeof value !== "string") return void 0;
  const text = value.trim();
  if (/^\d{4}$/.test(text)) return Date.UTC(Number(text), 0, 1);
  const time = Date.parse(text);
  return Number.isFinite(time) ? time : void 0;
}
var gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
function isDateField(semanticType, values) {
  if (semanticType && isRegistered(semanticType)) {
    const entry = getRegistryEntry(semanticType);
    return entry.t0 === "Temporal" && entry.t1 !== "Duration" && entry.domainShape !== "cyclic";
  }
  return inferVisCategory([...values]) === "temporal";
}
function chronologicalOrder(values) {
  const seen = /* @__PURE__ */ new Map();
  for (const value of values) {
    if (value == null || value === "") continue;
    const key = value instanceof Date ? value.toISOString() : String(value);
    if (seen.has(key)) continue;
    const time = snapshotTime(value);
    if (time === void 0) return void 0;
    seen.set(key, time);
  }
  if (seen.size < 2) return void 0;
  return [...seen.entries()].sort((a, b) => a[1] - b[1]).map(([key]) => key);
}
var MONTH_DAYS = 365.2425 / 12;
var MONTH_SLACK_DAYS = 4;
var CADENCE_SLACK = 0.25;
function dateCadence(times) {
  if (times.length < 2) return void 0;
  const count = times.length;
  const span = times[count - 1] - times[0];
  const gaps = times.slice(1).map((time, i) => time - times[i]);
  const month = times.map((time) => {
    const d = new Date(time);
    return d.getUTCFullYear() * 12 + d.getUTCMonth();
  });
  const monthGaps = month.slice(1).map((value, i) => value - month[i]);
  if (monthGaps.every((g, i) => g > 0 && Math.abs(gaps[i] / DAY_MS - g * MONTH_DAYS) <= MONTH_SLACK_DAYS)) {
    const step = monthGaps.reduce((g, value) => gcd(g, value), 0);
    return { months: step, exact: true, count, periods: (month[count - 1] - month[0]) / step + 1 };
  }
  const least = Math.min(...gaps);
  const common = gaps.reduce((g, value) => gcd(g, value), 0);
  if (!(least > 0) || !(common > 0)) return void 0;
  if (common === least) return { ms: least, exact: true, count, periods: Math.round(span / least) + 1 };
  const usual = [...gaps].sort((a, b) => a - b)[Math.floor(gaps.length / 2)];
  const keeps = gaps.every((g) => Math.abs(g - Math.max(1, Math.round(g / usual)) * usual) <= CADENCE_SLACK * usual);
  if (keeps) return { ms: usual, exact: false, count, periods: Math.round(span / usual) + 1 };
  const midnight = times.every((time) => time % DAY_MS === 0);
  return midnight ? { ms: common, exact: true, count, periods: span / common + 1 } : void 0;
}
function calendarCoverage(times) {
  const cadence = dateCadence(times);
  if (!cadence) return void 0;
  return {
    count: cadence.count,
    periods: cadence.periods,
    monthly: cadence.months !== void 0,
    step: cadence.months ?? Math.round(cadence.ms / DAY_MS)
  };
}
var distinctTimes = (values) => [...new Set(values.map(snapshotTime).filter((time) => time !== void 0))].sort((a, b) => a - b);
function readsAsSnapshots(values) {
  const times = distinctTimes(values);
  if (times.length < 2) return false;
  if (times.length <= SNAPSHOT_MAX_DATES) return true;
  if (times.length > SNAPSHOT_MAX_BANDS) return false;
  const coverage = calendarCoverage(times);
  return !!coverage && coverage.count / coverage.periods < SNAPSHOT_MAX_COVERAGE;
}
function visCategoryToVLType(vc) {
  switch (vc) {
    case "quantitative":
      return "quantitative";
    case "ordinal":
      return "ordinal";
    case "temporal":
      return "temporal";
    case "geographic":
      return "quantitative";
    case "nominal":
    default:
      return "nominal";
  }
}
function validateTemporalParsing(data, fieldName, fromRegistry) {
  const sampleValues = [];
  const seen = /* @__PURE__ */ new Set();
  for (const row of data) {
    const value = row[fieldName];
    if (value == null) continue;
    const key = value instanceof Date ? `date:${value.getTime()}` : `${typeof value}:${String(value)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    sampleValues.push(value);
    if (sampleValues.length >= 15) break;
  }
  if (sampleValues.length === 0) return false;
  if (sampleValues.length <= 1) return false;
  const looksTemporalValue = (val) => {
    if (val instanceof Date) return true;
    if (typeof val === "number") {
      if (val >= 1500 && val <= 2200 && val % 1 === 0) return true;
      if (val > 864e5 && val < 42e11) return true;
      return false;
    }
    if (typeof val === "string") {
      const trimmed = val.trim();
      if (!trimmed) return false;
      if (/^\d{4}$/.test(trimmed)) return true;
      return !Number.isNaN(Date.parse(trimmed));
    }
    return false;
  };
  const passingCount = sampleValues.filter(looksTemporalValue).length;
  const minFraction = fromRegistry ? 0.3 : 0.5;
  return passingCount / sampleValues.length >= minFraction;
}
function resolveTemporalEncoding(visCategory, channel, data, fieldName, fromRegistry, context = {}, fieldValues = data.map((r) => r[fieldName])) {
  if (["size", "column", "row"].includes(channel)) {
    return { vlType: "ordinal", visCategory, channelOverride: true, cardinalityGuard: false };
  }
  if (channel === "color" || channel === "group") {
    const uniqueCount = new Set(data.map((r) => r[fieldName])).size;
    if (uniqueCount <= 12) {
      return { vlType: "ordinal", visCategory, channelOverride: true, cardinalityGuard: false };
    }
  }
  if (!validateTemporalParsing(data, fieldName, fromRegistry)) {
    return { vlType: "ordinal", visCategory, channelOverride: false, cardinalityGuard: false };
  }
  if ((channel === "x" || channel === "y") && context.chartType && BANDED_CHART_TYPES.has(context.chartType) && readsAsSnapshots(fieldValues)) {
    return { vlType: "ordinal", visCategory, channelOverride: true, cardinalityGuard: true, snapshots: true };
  }
  return { vlType: "temporal", visCategory, channelOverride: false, cardinalityGuard: false };
}
function applyOrdinalGuards(visCategory, channel, data, fieldName, fieldValues, fromRegistry) {
  const numericVals = fieldValues.filter((v) => v != null && !isNaN(+v)).map(Number);
  if (numericVals.length > 0) {
    const uniqueCount = new Set(numericVals).size;
    const hasFractions = numericVals.some((v) => v % 1 !== 0);
    if (!fromRegistry && hasFractions && uniqueCount > 20) {
      return { vlType: "quantitative", visCategory, channelOverride: false, cardinalityGuard: true };
    }
    if (!hasFractions && uniqueCount > 12 && ["color", "group"].includes(channel)) {
      return { vlType: "quantitative", visCategory, channelOverride: true, cardinalityGuard: true };
    }
    if (!hasFractions && uniqueCount > 12 && ["x", "y"].includes(channel)) {
      return { vlType: "quantitative", visCategory, channelOverride: true, cardinalityGuard: true };
    }
  }
  return { vlType: "ordinal", visCategory, channelOverride: false, cardinalityGuard: false };
}
function disambiguateMultiEncoding(candidates, channel, data, fieldName, fieldValues, context = {}) {
  const has = (vc) => candidates.includes(vc);
  if (has("temporal") && has("ordinal")) {
    return resolveTemporalEncoding("temporal", channel, data, fieldName, true, context, fieldValues);
  }
  if (has("quantitative") && has("ordinal")) {
    if (["color", "group"].includes(channel)) {
      const uniqueCount = new Set(data.map((r) => r[fieldName])).size;
      if (uniqueCount <= 12) {
        return { vlType: "ordinal", visCategory: "ordinal", channelOverride: false, cardinalityGuard: false };
      }
      return { vlType: "quantitative", visCategory: "quantitative", channelOverride: false, cardinalityGuard: true };
    }
    if (["column", "row"].includes(channel)) {
      return { vlType: "ordinal", visCategory: "ordinal", channelOverride: false, cardinalityGuard: false };
    }
    return { vlType: "quantitative", visCategory: "quantitative", channelOverride: false, cardinalityGuard: false };
  }
  if (has("quantitative") && has("geographic")) {
    return { vlType: "quantitative", visCategory: "quantitative", channelOverride: false, cardinalityGuard: false };
  }
  if (has("ordinal") && has("nominal")) {
    if (["color", "group"].includes(channel)) {
      return { vlType: "nominal", visCategory: "nominal", channelOverride: false, cardinalityGuard: false };
    }
    return { vlType: "ordinal", visCategory: "ordinal", channelOverride: false, cardinalityGuard: false };
  }
  const fallback = candidates[0];
  return { vlType: visCategoryToVLType(fallback), visCategory: fallback, channelOverride: false, cardinalityGuard: false };
}
function resolveEncodingType(semanticType, fieldValues, channel, data, fieldName, context = {}) {
  if (semanticType && isRegistered(semanticType)) {
    const entry = getRegistryEntry(semanticType);
    const candidates = entry.visEncodings;
    if (candidates.length > 1) {
      return disambiguateMultiEncoding(candidates, channel, data, fieldName, fieldValues, context);
    }
    const baseType = candidates[0];
    if (baseType === "quantitative") {
      const nonNull = fieldValues.filter((v) => v != null);
      const allNumeric = nonNull.length > 0 && nonNull.every((v) => typeof v === "number" || typeof v === "string" && !isNaN(+v) && v.trim() !== "");
      if (!allNumeric) {
        const inferred = inferVisCategory(fieldValues);
        return {
          vlType: visCategoryToVLType(inferred),
          visCategory: inferred,
          channelOverride: false,
          cardinalityGuard: false
        };
      }
    }
    if (baseType === "temporal") {
      return resolveTemporalEncoding(baseType, channel, data, fieldName, true, context, fieldValues);
    }
    if (baseType === "ordinal") {
      return applyOrdinalGuards(baseType, channel, data, fieldName, fieldValues, true);
    }
    return {
      vlType: visCategoryToVLType(baseType),
      visCategory: baseType,
      channelOverride: false,
      cardinalityGuard: false
    };
  }
  const visCategory = inferVisCategory(fieldValues);
  const channelOverride = false;
  const cardinalityGuard = false;
  switch (visCategory) {
    case "temporal":
      return resolveTemporalEncoding(visCategory, channel, data, fieldName, false, context, fieldValues);
    case "ordinal":
      return applyOrdinalGuards(visCategory, channel, data, fieldName, fieldValues, false);
    case "quantitative":
      return { vlType: "quantitative", visCategory, channelOverride, cardinalityGuard };
    case "geographic":
      return { vlType: "quantitative", visCategory, channelOverride, cardinalityGuard };
    case "nominal":
    default:
      return { vlType: "nominal", visCategory, channelOverride, cardinalityGuard };
  }
}
var DEFAULT_GAS_PRESSURE_PARAMS = {
  markCrossSection: 30,
  elasticity: 0.3,
  maxStretch: 1.5
};
function computeGasPressure(xValues, yValues, xDomain, yDomain, canvasWidth, canvasHeight, params = DEFAULT_GAS_PRESSURE_PARAMS) {
  const N = xValues.length;
  if (N <= 1 || canvasWidth <= 0 || canvasHeight <= 0) {
    return { stretchX: 1, stretchY: 1, rawStretchX: 1, rawStretchY: 1 };
  }
  const sigma1dDefault = Math.sqrt(params.markCrossSection);
  const computeAxisStretch = (values, domain, baseDim, sigma1d) => {
    if (baseDim <= 0 || values.length <= 1) return [1, 1];
    const range = domain[1] - domain[0];
    if (range <= 0) return [1, 1];
    const pxPerUnit = baseDim / range;
    const seen = /* @__PURE__ */ new Set();
    for (const v of values) {
      seen.add(Math.round((v - domain[0]) * pxPerUnit));
    }
    const uniquePositions = seen.size;
    const pressure = uniquePositions * sigma1d / baseDim;
    if (pressure <= 1) return [1, 1];
    const raw = Math.pow(pressure, params.elasticity);
    return [Math.min(params.maxStretch, raw), raw];
  };
  const sigma1dX = params.markCrossSectionX != null ? Math.sqrt(params.markCrossSectionX) : sigma1dDefault;
  const sigma1dY = params.markCrossSectionY != null ? Math.sqrt(params.markCrossSectionY) : sigma1dDefault;
  const computeStretchForAxis = (values, domain, baseDim, sigma1d, sigmaRaw, itemCountOverride) => {
    if (itemCountOverride != null && sigmaRaw > 0) {
      const pressure = itemCountOverride * sigmaRaw / baseDim;
      if (pressure <= 1) return [1, 1];
      const raw = Math.pow(pressure, params.elasticity);
      return [Math.min(params.maxStretch, raw), raw];
    }
    return sigma1d > 0 ? computeAxisStretch(values, domain, baseDim, sigma1d) : [1, 1];
  };
  const sigmaRawX = params.markCrossSectionX ?? params.markCrossSection;
  const sigmaRawY = params.markCrossSectionY ?? params.markCrossSection;
  const [stretchX, rawStretchX] = computeStretchForAxis(xValues, xDomain, canvasWidth, sigma1dX, sigmaRawX, params.xItemCountOverride);
  const [stretchY, rawStretchY] = computeStretchForAxis(yValues, yDomain, canvasHeight, sigma1dY, sigmaRawY, params.yItemCountOverride);
  return { stretchX, stretchY, rawStretchX, rawStretchY };
}
function computeElasticBudget(itemCount, baseDimension, params) {
  if (itemCount <= 0) {
    return { budget: baseDimension, stretchFactor: 1 };
  }
  const pressure = itemCount * params.defaultStepSize / baseDimension;
  if (pressure <= 1) {
    return { budget: baseDimension, stretchFactor: 1 };
  }
  const stretchFactor = Math.min(params.maxStretch, Math.pow(pressure, params.elasticity));
  return {
    budget: baseDimension * stretchFactor,
    stretchFactor
  };
}
function computeAxisStep(nominalCount, continuousCount, baseDimension, params) {
  const itemCount = nominalCount > 0 ? nominalCount : continuousCount;
  if (itemCount > 0) {
    const fit = Math.max(0, Math.min(1, params.bandStepFit ?? 0));
    const baseSpanStep = baseDimension / itemCount;
    const capacityStep = baseDimension * (params.bandStepFitCapacity ?? 1) / itemCount;
    const fitted = fit > 0 && baseSpanStep > params.defaultStepSize && (params.bandStepFitCapacity ?? 1) > 1;
    const preferredStep = baseSpanStep > params.defaultStepSize ? params.defaultStepSize * (1 - fit) + capacityStep * fit : params.defaultStepSize;
    if (preferredStep <= baseSpanStep) {
      return { step: Math.floor(preferredStep), budget: baseDimension, itemCount, fitted };
    }
    const { budget } = computeElasticBudget(itemCount, baseDimension, {
      ...params,
      defaultStepSize: preferredStep
    });
    return {
      step: Math.floor(Math.min(preferredStep, budget / itemCount)),
      budget,
      itemCount,
      fitted
    };
  }
  return { step: params.defaultStepSize, budget: baseDimension, itemCount: 0, fitted: false };
}
function fitTwoLineLabels(labels, fontSize, maxWidth, ellipsis = false, widthOf = (text) => text.length * fontSize * 0.62) {
  const lines = [];
  let width = 0;
  for (const label of labels) {
    if (widthOf(label) <= maxWidth) {
      lines.push([label]);
      width = Math.max(width, widthOf(label));
      continue;
    }
    let best;
    let bestWidth = Infinity;
    for (const match of label.matchAll(/\s+/g)) {
      const candidate = [label.slice(0, match.index), label.slice(match.index + match[0].length)];
      if (candidate.some((line) => !line)) continue;
      const candidateWidth = Math.max(...candidate.map(widthOf));
      const avoidsWidow = /\s/.test(candidate[1].trim());
      const bestAvoidsWidow = best && /\s/.test(best[1].trim());
      if (candidateWidth <= maxWidth ? bestWidth > maxWidth || avoidsWidow || !bestAvoidsWidow : bestWidth > maxWidth && candidateWidth < bestWidth) {
        best = candidate;
        bestWidth = candidateWidth;
      }
    }
    if (!best || bestWidth > maxWidth) {
      if (!ellipsis) return null;
      let split;
      for (const match of label.matchAll(/\s+/g)) {
        if (widthOf(label.slice(0, match.index)) <= maxWidth) split = match;
      }
      if (split) {
        lines.push([label.slice(0, split.index), label.slice(split.index + split[0].length)]);
      } else {
        lines.push(best ?? [label]);
      }
      width = Math.max(width, maxWidth);
      continue;
    }
    lines.push(best);
    width = Math.max(width, bestWidth);
  }
  return lines.some((label) => label.length > 1) ? { lines, width } : null;
}
function computeBandLabelLayout(input) {
  const { labels, axis, fontSize, step, baseSpan, maxSpan, gutterLimit, baselineLimit, elasticity, measure: measure2 } = input;
  if (!labels.length || baseSpan <= 0 || maxSpan <= 0) return null;
  const widthOf = measure2 ?? ((text) => text.length * fontSize * 0.62);
  const lineHeight2 = Math.ceil(fontSize * 1.2);
  const widths = labels.map(widthOf);
  const demands = labels.map((label, index) => {
    let width2 = widths[index];
    for (const match of label.matchAll(/\s+/g)) {
      if (!match.index || match.index + match[0].length === label.length) continue;
      width2 = Math.min(width2, Math.max(widthOf(label.slice(0, match.index)), widthOf(label.slice(match.index + match[0].length))));
    }
    return width2;
  });
  const count = labels.length;
  const baseStep = baseSpan / count;
  const preferredWidth = Math.min(Math.max(...demands), gutterLimit);
  const wrappedLabelBandFraction = 0.75;
  const minimumYStepForLines = (rows2) => rows2 > 1 ? Math.ceil((fontSize + (rows2 - 1) * lineHeight2) / wrappedLabelBandFraction) : fontSize + 4;
  const preferredDemands = axis === "x" ? demands.map((width2) => width2 + 6) : widths.map((width2) => width2 > preferredWidth ? minimumYStepForLines(2) : lineHeight2 + 6);
  const excess = preferredDemands.reduce((sum, demand) => sum + Math.min(baseStep, Math.max(0, demand - baseStep)), 0) / count;
  const preferredStep = Math.max(step, Math.min(Math.max(...preferredDemands), baseStep) + excess);
  const solved = computeAxisStep(count, 0, baseSpan, {
    defaultStepSize: Math.ceil(preferredStep),
    minStep: Math.min(step, baseStep),
    elasticity,
    maxStretch: Math.max(1, maxSpan / baseSpan)
  });
  const minimumYStep = minimumYStepForLines(widths.some((width2) => width2 > preferredWidth) ? 2 : 1);
  const needed = input.stretchToFit && axis === "x" ? Math.ceil(Math.max(...preferredDemands)) : 0;
  const proposedStep = Math.min(maxSpan / count, Math.max(step, solved.step, needed, axis === "y" ? minimumYStep : 0));
  const width = axis === "x" ? proposedStep - 6 : preferredWidth;
  const widestWord = Math.max(0, ...labels.flatMap((label) => label.split(/\s+/)).map(widthOf));
  if ((measure2 ? width < widestWord : width < fontSize * 4) && widths.some((labelWidth) => labelWidth > width)) return null;
  const fit = fitTwoLineLabels(labels, fontSize, width, true, widthOf);
  const lines = fit?.lines ?? labels.map((label) => [label]);
  const rows = Math.max(...lines.map((parts) => parts.length));
  if (axis === "y" && minimumYStepForLines(rows) > proposedStep) return null;
  const retainedWidth = (text, limit) => widthOf(text) <= limit ? widthOf(text) : Math.max(0, limit - fontSize);
  const loss = (parts, limit) => parts.reduce((sum, row, index) => {
    const retained = row.reduce((total, line) => total + retainedWidth(line, limit), 0) + (row.length - 1) * widthOf(" ");
    return sum + Math.max(0, 1 - retained / Math.max(1, widths[index]));
  }, 0) / count;
  const imbalance = (parts, limit) => {
    const extents = parts.map((row) => Math.min(limit, Math.max(...row.map(widthOf))));
    return (Math.max(...extents) - extents.reduce((sum, value) => sum + value, 0) / count) / Math.max(1, gutterLimit);
  };
  const baseline = labels.map((label) => [label]);
  const expansion = Math.max(0, (Math.min(proposedStep * count, baseSpan) - Math.min(step * count, baseSpan)) / baseSpan);
  const stretch = Math.max(0, proposedStep * count / baseSpan - 1);
  const baselineStretch = Math.max(0, step * count / baseSpan - 1);
  const wrappedShare = lines.filter((row) => row.length > 1).length / count;
  const horizontalCost = loss(lines, width) + 0.18 * expansion + Math.max(0, stretch * stretch - baselineStretch * baselineStretch) + 0.04 * wrappedShare + (axis === "y" ? 0.15 * imbalance(lines, width) : 0);
  const baselineCost = loss(baseline, baselineLimit) + (axis === "x" ? 0.3 : 0.15 * imbalance(baseline, baselineLimit));
  if (input.compareBaseline !== false && horizontalCost > baselineCost) return null;
  if (axis === "x" && !fit && widths.some((labelWidth) => labelWidth > width)) return null;
  if (axis === "y" && !fit) return null;
  return { step: proposedStep, width, lines, lineHeight: lineHeight2, cost: horizontalCost };
}
function computeLabelSizing(effectiveStep, hasDiscreteItems, opts) {
  const baseFont = opts?.baseFont ?? 10;
  const minFont = opts?.minFont ?? 6;
  const defaultLimit = 100;
  if (!hasDiscreteItems) {
    return { fontSize: baseFont, labelLimit: defaultLimit };
  }
  const fontStep = Math.floor(effectiveStep);
  let fontSize = Math.max(minFont, Math.min(baseFont, fontStep - 1));
  let labelLimit = Math.max(30, Math.min(100, effectiveStep * 8));
  let labelAngle;
  let labelAlign;
  let labelBaseline;
  if (effectiveStep < 10) {
    labelAngle = -90;
    fontSize = Math.max(minFont, Math.min(baseFont - 2, fontStep));
    labelLimit = 40;
    labelAlign = "right";
    labelBaseline = "middle";
  } else if (effectiveStep < 16) {
    labelAngle = -90;
    fontSize = Math.max(minFont, Math.min(baseFont - 1, fontStep));
    labelLimit = 60;
    labelAlign = "right";
    labelBaseline = "middle";
  }
  return { fontSize, labelLimit, labelAngle, labelAlign, labelBaseline };
}
function computeFontSizing(minPlotDimension, opts) {
  const baseLabel = opts?.baseLabelFontSize ?? 10;
  const baseTitle = opts?.baseTitleFontSize ?? 11;
  const minDim = minPlotDimension || 320;
  const ratio = minDim >= 220 ? 1 : Math.max(0.7, minDim / 220);
  const atMostNative = (base) => Math.round(Math.max(base - 2, Math.min(base, base * ratio)));
  const tickBase = atMostNative(baseLabel);
  const titleFontSize = atMostNative(baseTitle);
  const legendFontSize = Math.max(baseTitle - 2, titleFontSize - 1);
  return { tickBase, titleFontSize, legendFontSize };
}

// src/core/resolve-semantics.ts
var isCategoryValue = (value) => typeof value === "string" || typeof value === "boolean" || typeof value === "number" && Number.isFinite(value);
function inspectEncodingSort(encoding, channel, encodings, dataFields, options = {}) {
  const issues = [];
  const describe = (property, value) => `encodings.${channel}.${property} ${typeof value === "string" ? `"${value}"` : JSON.stringify(value)}`;
  let sortOrder;
  if (encoding.sortOrder === "ascending" || encoding.sortOrder === "descending") {
    sortOrder = encoding.sortOrder;
  } else if (encoding.sortOrder !== void 0) {
    issues.push({
      property: "sortOrder",
      value: encoding.sortOrder,
      error: `encodings.${channel}.sortOrder must be "ascending" or "descending".`,
      warning: `${describe("sortOrder", encoding.sortOrder)} must be "ascending" or "descending"; ignoring it.`
    });
  }
  const sortBy = encoding.sortBy;
  if (sortBy === void 0) return { sortOrder, issues };
  const reject = (error, reason) => {
    issues.push({
      property: "sortBy",
      value: sortBy,
      error,
      warning: `${describe("sortBy", sortBy)} ${reason}; using default order.`
    });
    return { issues };
  };
  const invalid = `encodings.${channel}.sortBy must name an existing data field, a mapped channel (x, y, color), or a JSON category-order array; received ${JSON.stringify(sortBy)}.`;
  if (typeof sortBy !== "string" || !sortBy.trim()) {
    return reject(invalid, "is not a data field, mapped channel, or JSON category array");
  }
  if (sortBy === "x" || sortBy === "y" || sortBy === "color") {
    const binding = encodings[sortBy];
    const targets = Array.isArray(binding) ? binding : [binding];
    if (!targets.some((target) => typeof target === "string" ? target.length > 0 : target && typeof target === "object" && (typeof target.field === "string" || target.aggregate === "count"))) {
      return reject(
        `encodings.${channel}.sortBy: channel "${sortBy}" must be mapped to a field or count aggregation.`,
        "names a channel that is not mapped"
      );
    }
    return { sort: { kind: "channel", channel: sortBy }, sortBy, sortOrder, issues };
  }
  if (dataFields.has(sortBy)) {
    if (options.fieldSort === false) {
      return reject(
        `chart_spec.encodings.${channel}.sortBy: raw field-name sorting is not supported by this backend; bind the sort field to a supported measure channel and sort by that channel.`,
        "sorts by a raw data field, which this backend does not support"
      );
    }
    return { sort: { kind: "field", field: sortBy }, sortBy, sortOrder, issues };
  }
  let values;
  try {
    values = JSON.parse(sortBy);
  } catch {
    return reject(invalid, "is not a data field");
  }
  if (!Array.isArray(values)) return reject(invalid, "is not a data field or JSON category array");
  const valid = values.filter(isCategoryValue);
  if (valid.length === 0 && values.length > 0) return reject(invalid, "contains no valid category values");
  if (valid.length < values.length) {
    const dropped = values.length - valid.length;
    issues.push({
      property: "sortBy",
      value: sortBy,
      error: invalid,
      warning: `${describe("sortBy", sortBy)} contains ${dropped} invalid category value${dropped === 1 ? "" : "s"}; ignoring ${dropped === 1 ? "it" : "them"}.`
    });
    return { sort: { kind: "values", values: valid }, sortBy: JSON.stringify(valid), sortOrder, issues };
  }
  return { sort: { kind: "values", values: valid }, sortBy, sortOrder, issues };
}
function repairEncodingSorts(encodings, data, options = {}) {
  const warnings = [];
  if (!encodings || typeof encodings !== "object") return { encodings, warnings };
  const dataFields = /* @__PURE__ */ new Set();
  let fieldsCollected = false;
  const repair = (channel, entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return entry;
    const encoding = entry;
    const sortByValue = encoding.sortBy;
    if (!fieldsCollected && typeof sortByValue === "string" && sortByValue.trim() && sortByValue !== "x" && sortByValue !== "y" && sortByValue !== "color") {
      for (const row of data) {
        if (row && typeof row === "object") {
          const fields = Object.keys(row);
          for (let index = 0; index < fields.length; index++) dataFields.add(fields[index]);
        }
      }
      fieldsCollected = true;
    }
    const { sortBy, sortOrder, issues } = inspectEncodingSort(encoding, channel, encodings, dataFields, options);
    if (issues.length === 0) return entry;
    for (const issue of issues) {
      warnings.push({ severity: "warning", code: "invalid_sort", message: issue.warning, channel });
    }
    const next = { ...encoding };
    delete next.sortBy;
    delete next.sortOrder;
    if (sortBy !== void 0) next.sortBy = sortBy;
    if (sortOrder !== void 0) next.sortOrder = sortOrder;
    return next;
  };
  const repaired = Object.fromEntries(Object.entries(encodings).map(([channel, value]) => [
    channel,
    Array.isArray(value) ? value.map((entry) => repair(channel, entry)) : repair(channel, value)
  ]));
  return { encodings: repaired, warnings };
}
var MAX_TIMESTAMP_SEC = 4102444800;
var MAX_TIMESTAMP_MS = 41024448e5;
function isLikelyTimestamp(val) {
  if (val >= 1e9 && val <= MAX_TIMESTAMP_SEC) return true;
  if (val > MAX_TIMESTAMP_SEC && val <= MAX_TIMESTAMP_MS) return true;
  return false;
}
function timestampToMs(val) {
  return val <= MAX_TIMESTAMP_SEC ? val * 1e3 : val;
}
function inferImplicitSemanticType(fieldName, values) {
  const tokens = fieldName.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  if (!tokens.includes("year")) return "";
  const observed = values.filter((value) => value != null && value !== "");
  if (new Set(observed.map(String)).size <= 1) return "";
  const allYears = observed.every((value) => {
    const numeric = typeof value === "number" ? value : Number(value);
    return Number.isInteger(numeric) && numeric >= 1500 && numeric <= 2200;
  });
  return allYears ? "Year" : "";
}
var ISO_PREFIX = /^\d{4}-\d{2}/;
function analyzeTemporalField(fieldValues) {
  const dates = [];
  let nonNull = 0;
  for (const v of fieldValues.slice(0, 100)) {
    if (v == null) continue;
    nonNull++;
    const d = v instanceof Date ? v : new Date(v);
    if (!isNaN(d.getTime())) dates.push(d);
  }
  if (dates.length < 2 || dates.length < nonNull * 0.5) return null;
  const monthSet = new Set(dates.map((d) => d.getUTCMonth()));
  const daySet = new Set(dates.map((d) => d.getUTCDate()));
  const hourSet = new Set(dates.map((d) => d.getUTCHours()));
  const minuteSet = new Set(dates.map((d) => d.getUTCMinutes()));
  const secondSet = new Set(dates.map((d) => d.getUTCSeconds()));
  const yearSet = new Set(dates.map((d) => d.getUTCFullYear()));
  const isSmallSpread = (s, maxSpread = 1) => {
    if (s.size <= 1) return true;
    const arr = [...s];
    return Math.max(...arr) - Math.min(...arr) <= maxSpread;
  };
  const same = {
    month: monthSet.size === 1,
    day: daySet.size === 1,
    hour: isSmallSpread(hourSet, 1),
    minute: minuteSet.size === 1,
    second: secondSet.size === 1
  };
  const sameYear = yearSet.size === 1;
  const sameMonth = sameYear && same.month;
  const sameDay = sameMonth && same.day;
  return { dates, same, sameYear, sameMonth, sameDay };
}
function computeDataVotes(same) {
  const votes = [0, 0, 0, 0, 0, 0];
  if (same.second) votes[5] += 1;
  if (same.minute && same.second) votes[5] += 1;
  if (same.hour && same.minute && same.second) votes[5] += 1;
  if (same.day && same.hour && same.minute && same.second) votes[5] += 2;
  if (same.month && same.day && same.hour && same.minute && same.second) votes[5] += 3;
  if (same.second) votes[4] += 1;
  if (same.minute && same.second) votes[4] += 1;
  if (same.hour && same.minute && same.second) votes[4] += 1;
  if (same.day && same.hour && same.minute && same.second) votes[4] += 2;
  if (!same.month && same.day && same.hour && same.minute && same.second) votes[4] += 3;
  if (same.second) votes[3] += 1;
  if (same.minute && same.second) votes[3] += 1;
  if (same.hour && same.minute && same.second) votes[3] += 1;
  if (!same.day && same.hour && same.minute && same.second) votes[3] += 3;
  if (same.second) votes[2] += 1;
  if (same.minute && same.second) votes[2] += 1;
  if (!same.hour && same.minute && same.second) votes[2] += 3;
  if (same.second) votes[1] += 1;
  if (!same.minute && same.second) votes[1] += 3;
  if (!same.second) votes[0] += 4;
  return votes;
}
var SEMANTIC_LEVEL = {
  Year: 5,
  Decade: 5,
  YearMonth: 4,
  Month: 4,
  YearQuarter: 4,
  Quarter: 4,
  Date: 3,
  Day: 3,
  Hour: 2,
  DateTime: 1,
  Timestamp: 0
};
function pickBestLevel(votes) {
  let bestLevel = 0;
  let bestScore = votes[0];
  for (let i = 1; i <= 5; i++) {
    if (votes[i] >= bestScore) {
      bestScore = votes[i];
      bestLevel = i;
    }
  }
  return { level: bestLevel, score: bestScore };
}
function levelToFormat(level, analysis) {
  switch (level) {
    case 5:
      return "%Y";
    case 4:
      return analysis.sameYear ? "%b" : "%b %Y";
    case 3:
      return analysis.sameYear ? "%b %d" : "%b %d, %Y";
    case 2:
      return analysis.sameDay ? "%H:00" : "%b %d %H:00";
    case 1:
      return analysis.sameDay ? "%H:%M" : "%b %d %H:%M";
    case 0:
      return analysis.sameDay ? "%H:%M:%S" : "%b %d %H:%M:%S";
    default:
      return null;
  }
}
function resolveTemporalFormat(fieldValues, semanticType) {
  const analysis = analyzeTemporalField(fieldValues);
  if (!analysis) return null;
  const votes = computeDataVotes(analysis.same);
  const semLevel = SEMANTIC_LEVEL[semanticType];
  if (semLevel !== void 0) votes[semLevel] += 3;
  const { level } = pickBestLevel(votes);
  return levelToFormat(level, analysis);
}
function expandToFullYear(val) {
  const trimmed = val.trim();
  if (/^\d{2}$/.test(trimmed)) {
    const n = parseInt(trimmed, 10);
    return String(n <= 49 ? 2e3 + n : 1900 + n);
  }
  return val;
}
function convertTemporalData(data, semanticTypes) {
  if (data.length === 0) return data;
  const keys = Object.keys(data[0]);
  const fieldValues = Object.fromEntries(keys.map((key) => [key, data.map((row) => row[key])]));
  const effectiveSemanticTypes = Object.fromEntries(keys.map((key) => [
    key,
    toTypeString(semanticTypes[key]) || inferImplicitSemanticType(key, fieldValues[key])
  ]));
  const temporalKeys = keys.filter((k) => {
    const st = effectiveSemanticTypes[k];
    const vc = inferVisCategory(fieldValues[k]);
    const stCategory = st ? getVisCategory(st) : null;
    return vc === "temporal" || stCategory === "temporal" || st === "Decade";
  });
  if (temporalKeys.length === 0) return data;
  const values = structuredClone(data);
  return values.map((r) => {
    for (const temporalKey of temporalKeys) {
      const val = r[temporalKey];
      const st = effectiveSemanticTypes[temporalKey];
      const calendar = (SEMANTIC_LEVEL[st] ?? -1) >= SEMANTIC_LEVEL.Date;
      const parsed = readIsoTimestamp(val, calendar) ?? parseTemporalByType(val, st) ?? (!st && typeof val === "string" && !ISO_PREFIX.test(val.trim()) ? parseTemporalByType(val, "Date") : null);
      if (parsed !== null) {
        r[temporalKey] = parsed;
      } else if (typeof val === "number") {
        if (st === "Year" || st === "Decade") {
          r[temporalKey] = `${Math.floor(val)}`;
        } else if (isLikelyTimestamp(val)) {
          r[temporalKey] = new Date(timestampToMs(val)).toISOString();
        } else {
          r[temporalKey] = String(val);
        }
      } else if (val instanceof Date) {
        const localMidnight = !val.getHours() && !val.getMinutes() && !val.getSeconds() && !val.getMilliseconds();
        r[temporalKey] = calendar && localMidnight && Number.isFinite(val.getTime()) ? `${val.getFullYear()}-${String(val.getMonth() + 1).padStart(2, "0")}-${String(val.getDate()).padStart(2, "0")}` : val.toISOString();
      } else {
        if ((st === "Year" || st === "Decade") && typeof val === "string") {
          r[temporalKey] = expandToFullYear(val);
        } else {
          r[temporalKey] = String(val);
        }
      }
    }
    return r;
  });
}
function resolveFieldChannelType(channel, encoding, fieldName, data, semanticTypes, context = {}) {
  const rawAnnotation = semanticTypes[fieldName];
  const suppliedSemanticType = typeof rawAnnotation === "string" ? rawAnnotation || "" : rawAnnotation?.semanticType ?? "";
  const fieldValues = data.map((r) => r[fieldName]);
  const semanticType = suppliedSemanticType || inferImplicitSemanticType(fieldName, fieldValues);
  let decisionData = data;
  let decisionValues = fieldValues;
  if (hasTemporalParsers(semanticType)) {
    const parsed = fieldValues.map((v) => parseTemporalByType(v, semanticType) ?? v);
    if (parsed.some((v, i) => v !== fieldValues[i])) {
      decisionValues = parsed;
      decisionData = data.map((r, i) => ({ ...r, [fieldName]: parsed[i] }));
    }
  }
  const typeDecision = resolveEncodingType(
    semanticType,
    decisionValues,
    channel,
    decisionData,
    fieldName,
    context
  );
  let type = typeDecision.vlType;
  if (encoding.type) {
    type = encoding.type;
  } else if (channel === "column" || channel === "row") {
    if (type !== "nominal" && type !== "ordinal") {
      type = "nominal";
    }
  }
  if (type === "quantitative") {
    const sampleValues = data.slice(0, 15).filter((r) => r[fieldName] != void 0).map((r) => r[fieldName]);
    const isoDateRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?$/;
    if (sampleValues.length > 0 && sampleValues.every((val) => isoDateRegex.test(`${val}`.trim()))) {
      type = "temporal";
    }
  }
  const snapshots = typeDecision.snapshots === true && (type === "ordinal" || type === "nominal");
  return { semanticType, fieldValues, type, snapshots };
}
function resolveChannelSemantics(encodings, data, semanticTypes, convertedData, context = {}) {
  const result = {};
  const temporalData = convertedData ?? data;
  for (const [channel, encoding] of Object.entries(encodings)) {
    const fieldName = encoding.field;
    if (!fieldName && encoding.aggregate !== "count") continue;
    if (!fieldName && encoding.aggregate === "count") {
      result[channel] = {
        field: "_count",
        semanticAnnotation: { semanticType: "Count" },
        type: "quantitative",
        aggregationDefault: "sum"
      };
      continue;
    }
    if (!fieldName) continue;
    const rawAnnotation = semanticTypes[fieldName];
    const { semanticType, fieldValues, type: resolvedType, snapshots } = resolveFieldChannelType(
      channel,
      encoding,
      fieldName,
      data,
      semanticTypes,
      context
    );
    const fc = resolveFieldSemantics(rawAnnotation || semanticType, fieldName, fieldValues, context.locale);
    const annotation = fc.semanticAnnotation;
    const tickConstraint = resolveTickConstraint(annotation.semanticType, annotation.intrinsicDomain);
    const reversed = resolveReversed(annotation.semanticType, channel);
    const nice = resolveNice(annotation.semanticType, fc.domainConstraint);
    const stackable = resolveStackable(annotation.semanticType);
    const cs = {
      field: fieldName,
      semanticAnnotation: annotation,
      type: resolvedType,
      // From FieldSemantics (data identity)
      format: fc.format,
      tooltipFormat: fc.tooltipFormat,
      aggregationDefault: fc.aggregationDefault,
      scaleType: fc.scaleType,
      domainConstraint: fc.domainConstraint,
      cyclic: fc.cyclic || void 0,
      sortDirection: fc.sortDirection,
      binningSuggested: fc.binningSuggested || void 0,
      // Channel-specific visualization decisions
      nice,
      tickConstraint,
      reversed: reversed || void 0,
      stackable,
      ...snapshots && !encoding.aggregate ? { snapshots: true } : {}
    };
    if (encoding.aggregate) {
      if (encoding.aggregate === "count") {
        cs.field = "_count";
        cs.type = "quantitative";
      } else {
        cs.field = `${fieldName}_${encoding.aggregate}`;
        cs.type = "quantitative";
      }
    }
    if ((channel === "color" || channel === "group") && fieldName) {
      const named = schemeName(encoding.scheme);
      const colorHint = resolveColorSchemeHint(semanticType, annotation, fieldValues, context.locale);
      if (named && named !== "default") {
        const isCyclicScheme = Boolean(cyclicSchemeStops(named)) || colorHint.type === "cyclic";
        cs.colorScheme = {
          scheme: named,
          type: isCyclicScheme ? "cyclic" : "categorical",
          reason: "explicit user scheme"
        };
      } else {
        const encodingVLType = cs.type;
        const uniqueValues = [...new Set(fieldValues)];
        cs.colorScheme = getRecommendedColorScheme(
          semanticType,
          encodingVLType,
          uniqueValues.length,
          fieldName,
          fieldValues,
          { type: colorHint.type }
        );
        if (cs.colorScheme.type === "diverging" && encodingVLType === "quantitative") {
          const nums = fieldValues.filter((v) => typeof v === "number" && !isNaN(v));
          const divInfo = resolveDivergingInfo(semanticType, annotation, nums);
          if (divInfo) {
            cs.colorScheme.domainMid = divInfo.midpoint;
            const neutral = typeof annotation.divergingNeutral === "number" && annotation.divergingNeutral >= 0 ? annotation.divergingNeutral : annotation.divergingNeutral === void 0 && divInfo.inherent ? "auto" : void 0;
            if (neutral !== void 0) cs.colorScheme.neutral = neutral;
          }
          if (annotation.polarity === "higher-is-better") {
            cs.colorScheme = { ...cs.colorScheme, scheme: "redblue", reason: "declared higher-is-better: red is the low side" };
          } else if (annotation.polarity === "lower-is-better") {
            cs.colorScheme = { ...cs.colorScheme, scheme: "blueorange", reason: "declared lower-is-better: the warm end is high" };
          }
        }
      }
    }
    if (cs.type === "temporal" || semanticType && getVisCategory(semanticType) === "temporal") {
      const convertedFieldValues = temporalData.map((r) => r[fieldName]);
      const fmt = resolveTemporalFormat(convertedFieldValues, semanticType);
      if (fmt) cs.temporalFormat = fmt;
    }
    if (cs.type === "ordinal" || cs.type === "nominal") {
      if (encoding.sortBy === void 0) {
        const ordinalSort = inferOrdinalSortOrder(semanticType, fieldValues, context.locale);
        if (ordinalSort) {
          cs.ordinalSortOrder = ordinalSort;
        } else if (isDateField(semanticType, fieldValues)) {
          const chronological = chronologicalOrder(temporalData.map((r) => r[fieldName]));
          if (chronological) cs.ordinalSortOrder = chronological;
        }
      }
    }
    result[channel] = cs;
  }
  return result;
}

// src/core/filter-overflow.ts
function filterOverflow(channelSemantics, declaration, encodings, data, budgets, allMarkTypes) {
  const effectiveType = (ch) => declaration.resolvedTypes?.[ch] ?? channelSemantics[ch]?.type;
  const effectiveField = (ch) => {
    if (channelSemantics[ch]?.field) return channelSemantics[ch].field;
    return void 0;
  };
  const isDiscreteType = (t) => t === "nominal" || t === "ordinal";
  const nominalCounts = {
    x: 0,
    y: 0,
    column: 0,
    row: 0,
    group: 0
  };
  const truncations = [];
  const warnings = [];
  const viewports = [];
  let filteredData = data;
  const groupField = channelSemantics.group?.field;
  if (groupField) {
    nominalCounts.group = new Set(data.map((r) => r[groupField])).size;
  }
  const strategyContext = {
    data,
    channelSemantics,
    encodings,
    allMarkTypes
  };
  const strategy = declaration.overflowStrategy ?? defaultOverflowStrategy;
  for (const channel of ["x", "y", "column", "row", "color"]) {
    const fieldName = effectiveField(channel);
    const type = effectiveType(channel);
    if (!fieldName) continue;
    const maxToKeep = budgets.maxValues[channel] ?? Infinity;
    if (!isDiscreteType(type)) {
      if (channel === "column" || channel === "row") {
        const uniqueValues2 = [...new Set(filteredData.map((r) => r[fieldName]))];
        nominalCounts[channel] = Math.min(uniqueValues2.length, maxToKeep);
        if (uniqueValues2.length > maxToKeep) {
          const sorted = [...uniqueValues2].sort();
          const valuesToKeep = sorted.slice(0, maxToKeep);
          const omittedCount = uniqueValues2.length - valuesToKeep.length;
          warnings.push({
            severity: "warning",
            code: "overflow",
            message: `${omittedCount} of ${uniqueValues2.length} values in '${fieldName}' were omitted (showing first ${valuesToKeep.length}).`,
            channel,
            field: fieldName
          });
          const keepSet = new Set(valuesToKeep);
          filteredData = filteredData.filter((row) => keepSet.has(row[fieldName]));
        }
      }
      continue;
    }
    const uniqueValues = [...new Set(filteredData.map((r) => r[fieldName]))];
    nominalCounts[channel] = Math.min(uniqueValues.length, maxToKeep);
    if (uniqueValues.length > maxToKeep) {
      const orderedValues = strategy === defaultOverflowStrategy ? defaultOverflowOrder(channel, fieldName, uniqueValues, strategyContext) : void 0;
      const valuesToKeep = orderedValues ? orderedValues.slice(0, maxToKeep) : strategy(channel, fieldName, uniqueValues, maxToKeep, strategyContext);
      if ((channel === "x" || channel === "y") && orderedValues) {
        viewports.push({
          channel,
          field: fieldName,
          orderedValues,
          visibleCount: valuesToKeep.length,
          totalCount: orderedValues.length
        });
      }
      const omittedCount = uniqueValues.length - valuesToKeep.length;
      const placeholder = `...${omittedCount} items omitted`;
      warnings.push({
        severity: "warning",
        code: "overflow",
        message: `${omittedCount} of ${uniqueValues.length} values in '${fieldName}' were omitted (showing first ${valuesToKeep.length} in sort order).`,
        channel,
        field: fieldName
      });
      truncations.push({
        severity: "warning",
        code: "overflow",
        message: `${omittedCount} of ${uniqueValues.length} values in '${fieldName}' were omitted (showing first ${valuesToKeep.length} in sort order).`,
        channel,
        field: fieldName,
        keptValues: valuesToKeep,
        omittedCount,
        placeholder
      });
      if (channel !== "color") {
        filteredData = filteredData.filter((row) => valuesToKeep.includes(row[fieldName]));
      }
    }
  }
  return { filteredData, nominalCounts, truncations, warnings, viewports };
}
var defaultOverflowStrategy = (channel, fieldName, uniqueValues, maxToKeep, context) => defaultOverflowOrder(channel, fieldName, uniqueValues, context).slice(0, maxToKeep);
function defaultOverflowOrder(channel, fieldName, uniqueValues, context) {
  const { data, channelSemantics, encodings, allMarkTypes } = context;
  const encoding = encodings[channel];
  const { sort: explicitSort, sortBy, sortOrder } = inspectEncodingSort(
    encoding ?? {},
    channel,
    encodings,
    new Set(data.flatMap((row) => Object.keys(row)))
  );
  if (explicitSort?.kind === "field") {
    const minimums = /* @__PURE__ */ new Map();
    for (const row of data) {
      const value = row[explicitSort.field];
      if (value == null || value !== value) continue;
      const category = row[fieldName];
      if (!minimums.has(category) || value < minimums.get(category)) minimums.set(category, value);
    }
    const direction = sortOrder === "descending" ? -1 : 1;
    return [...uniqueValues].sort((left, right) => {
      const leftValue = minimums.get(left);
      const rightValue = minimums.get(right);
      if (leftValue == null) return rightValue == null ? 0 : -direction;
      if (rightValue == null) return direction;
      return direction * (leftValue < rightValue ? -1 : leftValue > rightValue ? 1 : 0);
    });
  }
  if (explicitSort?.kind === "values") {
    const ordered = sortOrder === "descending" ? [...explicitSort.values].reverse() : explicitSort.values;
    const present = new Set(uniqueValues);
    return ordered.filter((value) => present.has(value));
  }
  let sortField;
  let sortFieldType;
  let isDescending = false;
  if (sortBy) {
    if (sortBy === "x" || sortBy === "y" || sortBy === "color") {
      const sortCS = channelSemantics[sortBy];
      sortField = sortCS?.field;
      sortFieldType = sortCS?.type;
      isDescending = sortOrder === "descending" || sortOrder !== "ascending" && sortBy !== channel;
    }
  }
  if (sortField && sortFieldType === "quantitative") {
    let aggregateOp = Math.max;
    let initialValue = -Infinity;
    if (allMarkTypes.has("bar") && sortField !== channelSemantics.color?.field) {
      aggregateOp = (x, y) => x + y;
      initialValue = 0;
    }
    const valueAggregates = /* @__PURE__ */ new Map();
    for (const row of data) {
      const fieldValue = row[fieldName];
      const sortValue = Number(row[sortField] ?? 0);
      if (valueAggregates.has(fieldValue)) {
        valueAggregates.set(fieldValue, aggregateOp(valueAggregates.get(fieldValue), sortValue));
      } else {
        valueAggregates.set(fieldValue, aggregateOp(initialValue, sortValue));
      }
    }
    return Array.from(valueAggregates.entries()).map(([value, agg]) => ({ value, agg })).sort((a, b) => isDescending ? b.agg - a.agg : a.agg - b.agg).map((v) => v.value);
  }
  const canonicalOrder = channelSemantics[channel]?.ordinalSortOrder;
  if (!sortBy && canonicalOrder?.length) {
    const present = new Set(uniqueValues);
    const ordered = canonicalOrder.filter((value) => present.has(value));
    const canonicalValues = new Set(ordered);
    ordered.push(...uniqueValues.filter((value) => !canonicalValues.has(value)));
    return sortOrder === "descending" ? ordered.reverse() : ordered;
  }
  const fieldOriginalType = inferVisCategory(data.map((r) => r[fieldName]));
  if (fieldOriginalType === "quantitative" || channel === "color") {
    return [...uniqueValues].sort((a, b) => Number(a) - Number(b));
  }
  if (channel === "column" || channel === "row") {
    return uniqueValues;
  }
  if (sortOrder === "descending") {
    return [...uniqueValues].sort((a, b) => String(b).localeCompare(String(a), "en", { numeric: true }));
  }
  if (sortOrder === "ascending") {
    return [...uniqueValues].sort((a, b) => String(a).localeCompare(String(b), "en", { numeric: true }));
  }
  return uniqueValues;
}

// src/core/text-case.ts
var MINOR = /* @__PURE__ */ new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "nor", "of", "on", "or", "per", "the", "to", "vs", "via"]);
var capitalise = (word) => word.charAt(0).toUpperCase() + word.slice(1);
function applyTextCase(text, textCase) {
  if (!text || !textCase || textCase === "asIs") return text;
  if (textCase === "upper") return text.toUpperCase();
  if (textCase === "lower") return text.toLowerCase();
  if (textCase === "sentence") return capitalise(text);
  const words = text.split(/(\s+)/);
  const last = words.length - 1;
  return words.map((w, i) => {
    if (!w.trim()) return w;
    if (i > 0 && i < last && MINOR.has(w.toLowerCase())) return w.toLowerCase();
    return capitalise(w);
  }).join("");
}

// src/core/label-sequence.ts
var KIND_OF = {
  Time: "minute",
  DateTime: "minute",
  Hour: "hour",
  Date: "day",
  YearMonth: "month",
  Month: "monthOfYear",
  YearQuarter: "quarter",
  Quarter: "cycle",
  Year: "year",
  Decade: "year",
  Rank: "number",
  Week: "cycle",
  YearWeek: "cycle",
  Day: "cycle"
};
var ROUND = {
  minute: [1, 2, 5, 10, 15, 30, 60, 120, 180, 360, 720, 1440],
  hour: [1, 2, 3, 6, 12, 24],
  day: [1, 2, 7, 14, 28],
  month: [1, 2, 3, 6, 12, 24, 60, 120],
  monthOfYear: [1, 2, 3, 6],
  quarter: [1, 2, 4, 8, 20, 40],
  year: [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1e3],
  number: [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1e3],
  cycle: [1, 2, 3, 4, 5, 7, 10]
};
var MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
var WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
function sequenceKindOf(semanticType) {
  return semanticType ? KIND_OF[semanticType] : void 0;
}
function localePlace(names2, text, locale) {
  const own = localeCalendarNames(locale);
  return own?.[names2].get(own.key(text));
}
function valueOf(kind, name, locale) {
  const text = name.trim();
  const digits = () => Number(text.match(/-?\d+(\.\d+)?/)?.[0] ?? NaN);
  switch (kind) {
    case "minute": {
      const time = text.match(/(\d{1,2}):(\d{2})/);
      if (time) return Number(time[1]) * 60 + Number(time[2]);
      const parsed = Date.parse(text);
      return Number.isFinite(parsed) ? Math.round(parsed / 6e4) : NaN;
    }
    case "hour": {
      const time = text.match(/^(\d{1,2})(:00)?/);
      return time ? Number(time[1]) : NaN;
    }
    case "day": {
      const parsed = Date.parse(text);
      return Number.isFinite(parsed) ? Math.round(parsed / 864e5) : NaN;
    }
    case "month": {
      const iso = text.match(/^(\d{4})-(\d{1,2})/);
      if (iso) return Number(iso[1]) * 12 + Number(iso[2]) - 1;
      const parsed = new Date(Date.parse(text));
      return Number.isFinite(parsed.getTime()) ? parsed.getFullYear() * 12 + parsed.getMonth() : NaN;
    }
    case "monthOfYear": {
      const own = localePlace("months", text, locale);
      if (own !== void 0) return own;
      const index = MONTHS.indexOf(text.slice(0, 3).toLowerCase());
      return index >= 0 ? index : digits() - 1;
    }
    case "quarter": {
      const match = text.match(/(\d{4})\D*Q?([1-4])$/i) ?? text.match(/Q([1-4])\D*(\d{4})/i);
      if (!match) return NaN;
      const [year, quarter] = match[1].length === 4 ? [match[1], match[2]] : [match[2], match[1]];
      return Number(year) * 4 + Number(quarter) - 1;
    }
    case "cycle": {
      const own = localePlace("weekdays", text, locale);
      if (own !== void 0) return own;
      const day = WEEKDAYS.indexOf(text.slice(0, 3).toLowerCase());
      return day >= 0 ? day : digits();
    }
    default:
      return digits();
  }
}
function roundSkip(kind, names2, band, needed, locale) {
  const values = names2.map((name) => valueOf(kind, name, locale));
  if (values.some((value) => !Number.isFinite(value))) return void 0;
  const sorted = [...new Set(values)].sort((a, b) => a - b);
  let unit = Infinity;
  for (let i = 1; i < sorted.length; i++) unit = Math.min(unit, sorted[i] - sorted[i - 1]);
  if (!Number.isFinite(unit) || unit <= 0) return void 0;
  for (const interval of ROUND[kind]) {
    if (interval < unit || interval % unit !== 0) continue;
    if (interval / unit * band < needed) continue;
    const shown = names2.filter((_, i) => (values[i] % interval + interval) % interval === 0);
    if (shown.length >= 2) return { shown, spacing: interval / unit };
    break;
  }
  return void 0;
}

// src/core/band-label-choice.ts
var TURN_COST = { rotate45: 0.3, rotate90: 0.34 };
var SHRINK_COST = 0.25;
var SKIP_COST = 0.15;
var WRAP_COST = 0.04;
var EXPANSION_COST = 0.18;
function cutLoss(texts, widthOf, limit, fontSize) {
  if (!Number.isFinite(limit)) return 0;
  let sum = 0;
  for (const lines of texts) {
    const full = lines.reduce((total, line) => total + widthOf(line), 0);
    if (full <= 0) continue;
    const kept = lines.reduce((total, line) => total + (widthOf(line) <= limit ? widthOf(line) : Math.max(0, limit - fontSize)), 0);
    sum += Math.max(0, 1 - kept / full);
  }
  return sum / Math.max(1, texts.length);
}
function gapAt(thresholds, size) {
  return thresholds.gapEm !== void 0 ? thresholds.gapEm * size : Math.max(6, size / 2);
}
function trimKeeps(width, fontSize, minChars) {
  return width >= (minChars + 1) * fontSize * 0.6;
}
function chooseXLabels(input) {
  const { values, shown, stated, floor, step, fillStep, thresholds } = input;
  if (!shown.length || !(step > 0)) return void 0;
  const may = (way) => input.steps.includes(way) && (way !== "skip" || input.sequence !== void 0);
  const trim = !input.noTrim;
  const count = shown.length;
  const span = Math.max(1, input.baseSpan);
  const widen = (band) => EXPANSION_COST * Math.max(0, Math.min(band * count, span) - Math.min(step * count, span)) / span;
  const options = [];
  const sizes = [];
  for (let size2 = stated; size2 >= floor - 1e-9; size2 -= 0.5) sizes.push(Math.round(size2 * 2) / 2);
  if (!sizes.length) sizes.push(stated);
  for (const size2 of sizes) {
    const widthOf2 = input.measure(size2);
    const widest2 = Math.max(0, ...shown.map(widthOf2));
    const gap = gapAt(thresholds, size2);
    const needed = widest2 + gap;
    const shrink = SHRINK_COST * (stated - size2) / stated;
    const one = shown.map((text) => [text]);
    const flatBand = Math.max(step, fillStep);
    if (needed <= step) {
      options.push({ step: "fit", trimmed: false, fontSize: size2, angle: 0, band: step, needed, cost: shrink });
      continue;
    }
    for (const stretch of size2 === sizes[sizes.length - 1] ? [false, true] : [false]) {
      const held = input.wrapAt(size2, stretch);
      if (!held) continue;
      const twoLines = held.lines.some((parts) => parts.length > 1);
      const loss = cutLoss(held.lines, widthOf2, held.width, size2);
      if (loss > 0 && (!trim || !trimKeeps(held.width, size2, thresholds.minChars))) continue;
      if ((twoLines || loss > 0) && !may("wrap")) continue;
      options.push({
        step: twoLines || loss > 0 ? "wrap" : "fit",
        trimmed: loss > 0,
        fontSize: size2,
        angle: 0,
        band: held.step,
        limit: held.width,
        ...twoLines ? { lines: held.lines, lineHeight: held.lineHeight } : {},
        needed,
        cost: held.cost + shrink
      });
      break;
    }
    const cutWidth = flatBand - gap;
    if (may("wrap") && trim && trimKeeps(cutWidth, size2, thresholds.minChars)) {
      const fit = fitTwoLineLabels(shown, size2, cutWidth, true, widthOf2);
      const lines = fit?.lines ?? one;
      const wrapped = lines.filter((parts) => parts.length > 1).length / lines.length;
      options.push({
        step: "wrap",
        trimmed: true,
        fontSize: size2,
        angle: 0,
        band: flatBand,
        limit: Math.floor(cutWidth),
        ...wrapped > 0 ? { lines, lineHeight: Math.ceil(size2 * 1.2) } : {},
        needed,
        cost: cutLoss(lines, widthOf2, cutWidth, size2) + WRAP_COST * wrapped + widen(flatBand) + shrink
      });
    }
    if (may("skip") && input.sequence) {
      const whole = roundSkip(input.sequence, values, flatBand, needed, input.locale);
      const room = trim ? roundSkip(input.sequence, values, flatBand, (thresholds.minChars + 1) * size2 * 0.6 + gap, input.locale) : void 0;
      for (const [found, trimmed] of [[whole, false], [whole ? void 0 : room, true]]) {
        if (!found) continue;
        const limit = Math.floor(found.spacing * flatBand - gap);
        const printed = found.shown.map((name) => [shown[values.indexOf(name)] ?? name]);
        options.push({
          step: "skip",
          trimmed,
          fontSize: size2,
          angle: 0,
          band: flatBand,
          shown: found.shown,
          ...trimmed ? { limit } : {},
          needed,
          cost: SKIP_COST * (1 - found.shown.length / values.length) + (trimmed ? cutLoss(printed, widthOf2, limit, size2) : 0) + widen(flatBand) + shrink
        });
      }
    }
    const line = size2 * 1.2;
    for (const [way, room] of [["rotate45", line * Math.SQRT2], ["rotate90", line]]) {
      if (!may(way) || step < room) continue;
      const loss = trim ? cutLoss(one, widthOf2, thresholds.turnedLimit, size2) : 0;
      options.push({
        step: way,
        trimmed: loss > 0,
        fontSize: size2,
        angle: way === "rotate45" ? -45 : -90,
        band: step,
        ...trim && Number.isFinite(thresholds.turnedLimit) ? { limit: Math.floor(thresholds.turnedLimit) } : {},
        needed,
        cost: TURN_COST[way] + loss + shrink
      });
    }
  }
  const at = (option) => option.step === "fit" ? -1 : input.steps.indexOf(option.step);
  const wholeAt = Math.min(...options.filter((option) => !option.trimmed).map(at));
  let open = Number.isFinite(wholeAt) ? options.filter((option) => at(option) <= wholeAt) : options;
  if (open.some((option) => option.step === "skip")) open = open.filter((option) => option.angle === 0);
  if (open.some((option) => option.angle === -45)) open = open.filter((option) => option.angle !== -90);
  if (open.length) return open.reduce((best, option) => option.cost < best.cost ? option : best);
  const size = Math.max(1, Math.min(floor, Math.floor(step / 1.2 * 2) / 2));
  const widthOf = input.measure(size);
  const widest = Math.max(0, ...shown.map(widthOf));
  return {
    step: "rotate90",
    trimmed: trim && widest > thresholds.turnedLimit,
    fontSize: size,
    angle: -90,
    band: step,
    ...trim && Number.isFinite(thresholds.turnedLimit) ? { limit: Math.floor(thresholds.turnedLimit) } : {},
    needed: widest + gapAt(thresholds, size),
    cost: Infinity
  };
}

// src/core/axis-labels.ts
var DEFAULT_LABEL_OVERFLOW = ["wrap", "rotate90"];
var DEFAULT_SEQUENCE_OVERFLOW = ["wrap", "skip", "rotate90"];
var FIT_STEPS = ["wrap", "skip", "rotate45", "rotate90"];
function statedSteps(stated) {
  const list = (Array.isArray(stated) ? stated : stated != null ? [stated] : []).filter((step) => FIT_STEPS.includes(step));
  return list.length ? list : void 0;
}
function resolveLabelOverflow(labels, chartOverflow, axis = "names") {
  return statedSteps(chartOverflow) ?? statedSteps(labels?.overflow) ?? [...axis === "sequence" ? DEFAULT_SEQUENCE_OVERFLOW : DEFAULT_LABEL_OVERFLOW];
}

// src/core/text-widths.generated.ts
var TEXT_WIDTHS = {
  "Helvetica Neue": {
    normal: [0.278, 0.259, 0.426, 0.556, 0.556, 1, 0.63, 0.278, 0.259, 0.259, 0.352, 0.6, 0.278, 0.389, 0.278, 0.333, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.278, 0.278, 0.6, 0.6, 0.6, 0.556, 0.8, 0.648, 0.685, 0.722, 0.704, 0.611, 0.574, 0.759, 0.722, 0.259, 0.519, 0.667, 0.556, 0.871, 0.722, 0.76, 0.648, 0.76, 0.685, 0.648, 0.574, 0.722, 0.611, 0.926, 0.611, 0.648, 0.611, 0.259, 0.333, 0.259, 0.6, 0.5, 0.222, 0.537, 0.593, 0.537, 0.593, 0.537, 0.296, 0.574, 0.556, 0.222, 0.222, 0.519, 0.222, 0.853, 0.556, 0.574, 0.593, 0.593, 0.333, 0.5, 0.315, 0.556, 0.5, 0.758, 0.518, 0.5, 0.48, 0.333, 0.222, 0.333, 0.6],
    bold: [0.278, 0.278, 0.463, 0.556, 0.556, 1, 0.685, 0.278, 0.296, 0.296, 0.407, 0.6, 0.278, 0.407, 0.278, 0.371, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.278, 0.278, 0.6, 0.6, 0.6, 0.556, 0.8, 0.685, 0.704, 0.741, 0.741, 0.648, 0.593, 0.759, 0.741, 0.295, 0.556, 0.722, 0.593, 0.907, 0.741, 0.778, 0.667, 0.778, 0.722, 0.649, 0.611, 0.741, 0.63, 0.944, 0.667, 0.667, 0.648, 0.333, 0.371, 0.333, 0.6, 0.5, 0.259, 0.574, 0.611, 0.574, 0.611, 0.574, 0.333, 0.611, 0.593, 0.258, 0.278, 0.574, 0.258, 0.906, 0.593, 0.611, 0.611, 0.611, 0.389, 0.537, 0.352, 0.593, 0.52, 0.814, 0.537, 0.519, 0.519, 0.333, 0.223, 0.333, 0.6]
  },
  "Helvetica": {
    normal: [0.278, 0.278, 0.355, 0.556, 0.556, 0.889, 0.667, 0.191, 0.333, 0.333, 0.389, 0.584, 0.278, 0.333, 0.278, 0.278, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.278, 0.278, 0.584, 0.584, 0.584, 0.556, 1.015, 0.667, 0.667, 0.722, 0.722, 0.667, 0.611, 0.778, 0.722, 0.278, 0.5, 0.667, 0.556, 0.833, 0.722, 0.778, 0.667, 0.778, 0.722, 0.667, 0.611, 0.722, 0.667, 0.944, 0.667, 0.667, 0.611, 0.278, 0.278, 0.278, 0.469, 0.556, 0.333, 0.556, 0.556, 0.5, 0.556, 0.556, 0.278, 0.556, 0.556, 0.222, 0.222, 0.5, 0.222, 0.833, 0.556, 0.556, 0.556, 0.556, 0.333, 0.5, 0.278, 0.556, 0.5, 0.722, 0.5, 0.5, 0.5, 0.334, 0.26, 0.334, 0.584],
    bold: [0.278, 0.333, 0.474, 0.556, 0.556, 0.889, 0.722, 0.238, 0.333, 0.333, 0.389, 0.584, 0.278, 0.333, 0.278, 0.278, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.333, 0.333, 0.584, 0.584, 0.584, 0.611, 0.975, 0.722, 0.722, 0.722, 0.722, 0.667, 0.611, 0.778, 0.722, 0.278, 0.556, 0.722, 0.611, 0.833, 0.722, 0.778, 0.667, 0.778, 0.722, 0.667, 0.611, 0.722, 0.667, 0.944, 0.667, 0.667, 0.611, 0.333, 0.278, 0.333, 0.584, 0.556, 0.333, 0.556, 0.611, 0.556, 0.611, 0.556, 0.333, 0.611, 0.611, 0.278, 0.278, 0.556, 0.278, 0.889, 0.611, 0.611, 0.611, 0.611, 0.389, 0.556, 0.333, 0.611, 0.556, 0.778, 0.556, 0.556, 0.5, 0.389, 0.28, 0.389, 0.584]
  },
  "Arial": {
    normal: [0.278, 0.278, 0.355, 0.556, 0.556, 0.889, 0.667, 0.191, 0.333, 0.333, 0.389, 0.584, 0.278, 0.333, 0.278, 0.278, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.278, 0.278, 0.584, 0.584, 0.584, 0.556, 1.015, 0.667, 0.667, 0.722, 0.722, 0.667, 0.611, 0.778, 0.722, 0.278, 0.5, 0.667, 0.556, 0.833, 0.722, 0.778, 0.667, 0.778, 0.722, 0.667, 0.611, 0.722, 0.667, 0.944, 0.667, 0.667, 0.611, 0.278, 0.278, 0.278, 0.469, 0.556, 0.333, 0.556, 0.556, 0.5, 0.556, 0.556, 0.278, 0.556, 0.556, 0.222, 0.222, 0.5, 0.222, 0.833, 0.556, 0.556, 0.556, 0.556, 0.333, 0.5, 0.278, 0.556, 0.5, 0.722, 0.5, 0.5, 0.5, 0.334, 0.26, 0.334, 0.584],
    bold: [0.278, 0.333, 0.474, 0.556, 0.556, 0.889, 0.722, 0.238, 0.333, 0.333, 0.389, 0.584, 0.278, 0.333, 0.278, 0.278, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.333, 0.333, 0.584, 0.584, 0.584, 0.611, 0.975, 0.722, 0.722, 0.722, 0.722, 0.667, 0.611, 0.778, 0.722, 0.278, 0.556, 0.722, 0.611, 0.833, 0.722, 0.778, 0.667, 0.778, 0.722, 0.667, 0.611, 0.722, 0.667, 0.944, 0.667, 0.667, 0.611, 0.333, 0.278, 0.333, 0.584, 0.556, 0.333, 0.556, 0.611, 0.556, 0.611, 0.556, 0.333, 0.611, 0.611, 0.278, 0.278, 0.556, 0.278, 0.889, 0.611, 0.611, 0.611, 0.611, 0.389, 0.556, 0.333, 0.611, 0.556, 0.778, 0.556, 0.556, 0.5, 0.389, 0.28, 0.389, 0.584]
  },
  "Verdana": {
    normal: [0.352, 0.394, 0.459, 0.818, 0.636, 1.076, 0.727, 0.269, 0.454, 0.454, 0.636, 0.818, 0.364, 0.454, 0.364, 0.454, 0.636, 0.636, 0.636, 0.636, 0.636, 0.636, 0.636, 0.636, 0.636, 0.636, 0.454, 0.454, 0.818, 0.818, 0.818, 0.545, 1, 0.684, 0.686, 0.698, 0.771, 0.632, 0.575, 0.775, 0.751, 0.421, 0.455, 0.693, 0.557, 0.843, 0.748, 0.787, 0.603, 0.787, 0.695, 0.684, 0.616, 0.732, 0.684, 0.989, 0.685, 0.615, 0.685, 0.454, 0.454, 0.454, 0.818, 0.636, 0.636, 0.601, 0.623, 0.521, 0.623, 0.596, 0.352, 0.623, 0.633, 0.274, 0.344, 0.592, 0.274, 0.973, 0.633, 0.607, 0.623, 0.623, 0.427, 0.521, 0.394, 0.633, 0.592, 0.818, 0.592, 0.592, 0.525, 0.635, 0.454, 0.635, 0.818],
    bold: [0.342, 0.402, 0.587, 0.867, 0.711, 1.272, 0.862, 0.332, 0.543, 0.543, 0.711, 0.867, 0.361, 0.48, 0.361, 0.689, 0.711, 0.711, 0.711, 0.711, 0.711, 0.711, 0.711, 0.711, 0.711, 0.711, 0.402, 0.402, 0.867, 0.867, 0.867, 0.617, 0.964, 0.776, 0.762, 0.724, 0.83, 0.683, 0.65, 0.811, 0.837, 0.546, 0.555, 0.771, 0.637, 0.948, 0.847, 0.85, 0.733, 0.85, 0.782, 0.71, 0.682, 0.812, 0.764, 1.128, 0.764, 0.737, 0.692, 0.543, 0.689, 0.543, 0.867, 0.711, 0.711, 0.668, 0.699, 0.588, 0.699, 0.664, 0.422, 0.699, 0.712, 0.342, 0.403, 0.671, 0.342, 1.058, 0.712, 0.687, 0.699, 0.699, 0.497, 0.593, 0.456, 0.712, 0.65, 0.979, 0.669, 0.651, 0.597, 0.711, 0.543, 0.711, 0.867]
  },
  "Arial Black": {
    normal: [0.333, 0.333, 0.5, 0.66, 0.667, 1, 0.889, 0.278, 0.389, 0.389, 0.556, 0.66, 0.333, 0.333, 0.333, 0.278, 0.667, 0.667, 0.667, 0.667, 0.667, 0.667, 0.667, 0.667, 0.667, 0.667, 0.333, 0.333, 0.66, 0.66, 0.66, 0.611, 0.74, 0.778, 0.778, 0.778, 0.778, 0.722, 0.667, 0.833, 0.833, 0.389, 0.667, 0.833, 0.667, 0.944, 0.833, 0.833, 0.722, 0.833, 0.778, 0.722, 0.722, 0.833, 0.778, 1, 0.778, 0.778, 0.722, 0.389, 0.278, 0.389, 0.66, 0.5, 0.333, 0.667, 0.667, 0.667, 0.667, 0.667, 0.389, 0.667, 0.667, 0.333, 0.333, 0.667, 0.333, 1, 0.667, 0.667, 0.667, 0.667, 0.444, 0.611, 0.444, 0.667, 0.611, 0.944, 0.667, 0.611, 0.556, 0.389, 0.278, 0.389, 0.66],
    bold: [0.333, 0.333, 0.5, 0.66, 0.667, 1, 0.889, 0.278, 0.389, 0.389, 0.556, 0.66, 0.333, 0.333, 0.333, 0.278, 0.667, 0.667, 0.667, 0.667, 0.667, 0.667, 0.667, 0.667, 0.667, 0.667, 0.333, 0.333, 0.66, 0.66, 0.66, 0.611, 0.74, 0.778, 0.778, 0.778, 0.778, 0.722, 0.667, 0.833, 0.833, 0.389, 0.667, 0.833, 0.667, 0.944, 0.833, 0.833, 0.722, 0.833, 0.778, 0.722, 0.722, 0.833, 0.778, 1, 0.778, 0.778, 0.722, 0.389, 0.278, 0.389, 0.66, 0.5, 0.333, 0.667, 0.667, 0.667, 0.667, 0.667, 0.389, 0.667, 0.667, 0.333, 0.333, 0.667, 0.333, 1, 0.667, 0.667, 0.667, 0.667, 0.444, 0.611, 0.444, 0.667, 0.611, 0.944, 0.667, 0.611, 0.556, 0.389, 0.278, 0.389, 0.66]
  },
  "Georgia": {
    normal: [0.241, 0.331, 0.412, 0.643, 0.61, 0.817, 0.71, 0.215, 0.375, 0.375, 0.472, 0.643, 0.27, 0.374, 0.27, 0.469, 0.614, 0.43, 0.559, 0.552, 0.565, 0.528, 0.566, 0.502, 0.596, 0.566, 0.313, 0.313, 0.643, 0.643, 0.643, 0.479, 0.929, 0.671, 0.654, 0.642, 0.749, 0.653, 0.599, 0.725, 0.815, 0.39, 0.518, 0.694, 0.604, 0.927, 0.767, 0.744, 0.61, 0.744, 0.702, 0.561, 0.619, 0.756, 0.667, 0.976, 0.71, 0.615, 0.602, 0.375, 0.469, 0.375, 0.643, 0.643, 0.5, 0.504, 0.56, 0.454, 0.574, 0.483, 0.325, 0.509, 0.582, 0.293, 0.292, 0.536, 0.286, 0.881, 0.591, 0.539, 0.571, 0.56, 0.41, 0.432, 0.345, 0.575, 0.497, 0.737, 0.505, 0.492, 0.444, 0.43, 0.375, 0.43, 0.643],
    bold: [0.254, 0.376, 0.51, 0.703, 0.641, 0.879, 0.799, 0.269, 0.447, 0.447, 0.482, 0.703, 0.328, 0.379, 0.328, 0.472, 0.701, 0.49, 0.626, 0.625, 0.649, 0.599, 0.648, 0.554, 0.676, 0.648, 0.367, 0.367, 0.703, 0.703, 0.703, 0.548, 0.967, 0.758, 0.757, 0.715, 0.834, 0.721, 0.671, 0.807, 0.913, 0.446, 0.595, 0.817, 0.686, 1.023, 0.839, 0.82, 0.701, 0.82, 0.797, 0.649, 0.684, 0.833, 0.762, 1.126, 0.809, 0.732, 0.689, 0.447, 0.472, 0.447, 0.703, 0.703, 0.5, 0.596, 0.646, 0.531, 0.663, 0.572, 0.393, 0.577, 0.68, 0.354, 0.346, 0.632, 0.344, 1.016, 0.69, 0.636, 0.658, 0.648, 0.52, 0.513, 0.397, 0.677, 0.567, 0.863, 0.588, 0.562, 0.525, 0.5, 0.388, 0.5, 0.703]
  },
  "Comic Sans MS": {
    normal: [0.299, 0.238, 0.424, 0.843, 0.693, 0.82, 0.654, 0.388, 0.366, 0.366, 0.53, 0.48, 0.277, 0.417, 0.249, 0.512, 0.61, 0.45, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61, 0.299, 0.299, 0.381, 0.51, 0.381, 0.524, 0.931, 0.731, 0.63, 0.603, 0.722, 0.625, 0.607, 0.68, 0.768, 0.546, 0.665, 0.611, 0.551, 0.883, 0.797, 0.798, 0.521, 0.876, 0.628, 0.693, 0.68, 0.737, 0.65, 1.04, 0.724, 0.635, 0.693, 0.376, 0.55, 0.376, 0.581, 0.627, 0.556, 0.512, 0.593, 0.514, 0.587, 0.548, 0.508, 0.531, 0.578, 0.28, 0.403, 0.54, 0.274, 0.777, 0.523, 0.526, 0.535, 0.52, 0.48, 0.487, 0.471, 0.52, 0.486, 0.684, 0.59, 0.521, 0.538, 0.366, 0.421, 0.366, 0.598],
    bold: [0.434, 0.238, 0.438, 0.843, 0.693, 0.82, 0.654, 0.434, 0.366, 0.366, 0.53, 0.61, 0.434, 0.61, 0.434, 0.512, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61, 0.61, 0.434, 0.434, 0.61, 0.61, 0.61, 0.566, 0.931, 0.731, 0.63, 0.619, 0.722, 0.625, 0.607, 0.68, 0.768, 0.546, 0.665, 0.611, 0.551, 0.883, 0.813, 0.798, 0.533, 0.876, 0.64, 0.693, 0.696, 0.737, 0.675, 1.04, 0.724, 0.635, 0.693, 0.376, 0.55, 0.376, 0.61, 0.627, 0.556, 0.556, 0.593, 0.514, 0.587, 0.559, 0.508, 0.531, 0.578, 0.28, 0.403, 0.54, 0.274, 0.777, 0.523, 0.526, 0.535, 0.52, 0.48, 0.487, 0.471, 0.52, 0.486, 0.684, 0.59, 0.553, 0.538, 0.366, 0.421, 0.366, 0.61]
  },
  "Chalkboard SE": {
    normal: [0.382, 0.255, 0.453, 0.798, 0.579, 0.811, 0.708, 0.193, 0.315, 0.315, 0.498, 0.539, 0.255, 0.476, 0.295, 0.545, 0.569, 0.569, 0.569, 0.569, 0.569, 0.569, 0.569, 0.569, 0.569, 0.569, 0.285, 0.362, 0.425, 0.487, 0.442, 0.45, 0.817, 0.645, 0.57, 0.587, 0.636, 0.547, 0.501, 0.664, 0.622, 0.443, 0.55, 0.585, 0.518, 0.828, 0.656, 0.726, 0.579, 0.76, 0.624, 0.588, 0.569, 0.657, 0.646, 0.988, 0.655, 0.587, 0.656, 0.31, 0.519, 0.298, 0.483, 0.635, 0.295, 0.536, 0.559, 0.493, 0.514, 0.526, 0.432, 0.527, 0.544, 0.25, 0.388, 0.528, 0.301, 0.737, 0.51, 0.487, 0.528, 0.516, 0.438, 0.431, 0.457, 0.528, 0.465, 0.72, 0.557, 0.536, 0.535, 0.344, 0.252, 0.351, 0.639],
    bold: [0.414, 0.299, 0.497, 0.842, 0.623, 0.855, 0.752, 0.238, 0.359, 0.359, 0.543, 0.583, 0.299, 0.52, 0.339, 0.589, 0.613, 0.613, 0.613, 0.613, 0.613, 0.613, 0.613, 0.613, 0.613, 0.613, 0.329, 0.407, 0.47, 0.531, 0.486, 0.494, 0.861, 0.667, 0.592, 0.609, 0.659, 0.569, 0.523, 0.686, 0.644, 0.465, 0.572, 0.607, 0.54, 0.85, 0.678, 0.748, 0.601, 0.782, 0.646, 0.61, 0.591, 0.68, 0.669, 1.01, 0.677, 0.609, 0.678, 0.355, 0.564, 0.343, 0.527, 0.68, 0.339, 0.558, 0.581, 0.515, 0.6, 0.548, 0.454, 0.549, 0.566, 0.272, 0.41, 0.55, 0.323, 0.759, 0.533, 0.509, 0.55, 0.538, 0.46, 0.453, 0.48, 0.55, 0.487, 0.743, 0.579, 0.558, 0.557, 0.388, 0.296, 0.396, 0.683]
  },
  "Marker Felt": {
    normal: [0.25, 0.2, 0.31, 0.568, 0.53, 0.7, 0.56, 0.16, 0.26, 0.26, 0.465, 0.44, 0.19, 0.37, 0.19, 0.52, 0.57, 0.57, 0.57, 0.57, 0.57, 0.57, 0.57, 0.57, 0.57, 0.57, 0.23, 0.19, 0.38, 0.39, 0.38, 0.41, 0.906, 0.62, 0.49, 0.45, 0.49, 0.43, 0.42, 0.49, 0.5, 0.24, 0.43, 0.56, 0.42, 0.93, 0.6, 0.54, 0.45, 0.58, 0.57, 0.49, 0.48, 0.54, 0.54, 0.95, 0.61, 0.59, 0.6, 0.39, 0.522, 0.39, 0.3, 0.49, 0.21, 0.46, 0.43, 0.38, 0.43, 0.38, 0.36, 0.42, 0.47, 0.2, 0.21, 0.48, 0.2, 0.72, 0.49, 0.41, 0.43, 0.43, 0.38, 0.37, 0.36, 0.41, 0.44, 0.72, 0.41, 0.47, 0.48, 0.39, 0.204, 0.39, 0.33],
    bold: [0.25, 0.22, 0.45, 0.75, 0.434, 0.63, 0.63, 0.22, 0.33, 0.33, 0.59, 0.54, 0.3, 0.49, 0.19, 0.61, 0.65, 0.65, 0.65, 0.65, 0.65, 0.65, 0.65, 0.65, 0.65, 0.65, 0.21, 0.21, 0.439, 0.51, 0.456, 0.48, 0.862, 0.66, 0.55, 0.54, 0.54, 0.48, 0.48, 0.58, 0.6, 0.24, 0.51, 0.57, 0.48, 0.94, 0.62, 0.63, 0.52, 0.61, 0.6, 0.51, 0.57, 0.57, 0.59, 0.88, 0.67, 0.65, 0.64, 0.46, 0.56, 0.46, 0.42, 0.76, 0.28, 0.51, 0.5, 0.45, 0.53, 0.45, 0.38, 0.46, 0.5, 0.24, 0.26, 0.51, 0.23, 0.79, 0.5, 0.48, 0.53, 0.5, 0.4, 0.41, 0.4, 0.5, 0.5, 0.7, 0.56, 0.56, 0.51, 0.38, 0.21, 0.38, 0.46]
  },
  "-apple-system": {
    normal: [0.25, 0.333, 0.408, 0.5, 0.5, 0.833, 0.778, 0.18, 0.333, 0.333, 0.5, 0.564, 0.25, 0.333, 0.25, 0.278, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.278, 0.278, 0.564, 0.564, 0.564, 0.444, 0.921, 0.722, 0.667, 0.667, 0.722, 0.611, 0.556, 0.722, 0.722, 0.333, 0.389, 0.722, 0.611, 0.889, 0.722, 0.722, 0.556, 0.722, 0.667, 0.556, 0.611, 0.722, 0.722, 0.944, 0.722, 0.722, 0.611, 0.333, 0.278, 0.333, 0.469, 0.5, 0.333, 0.444, 0.5, 0.444, 0.5, 0.444, 0.333, 0.5, 0.5, 0.278, 0.278, 0.5, 0.278, 0.778, 0.5, 0.5, 0.5, 0.5, 0.333, 0.389, 0.278, 0.5, 0.5, 0.722, 0.5, 0.5, 0.444, 0.48, 0.2, 0.48, 0.541],
    bold: [0.25, 0.333, 0.555, 0.5, 0.5, 1, 0.833, 0.278, 0.333, 0.333, 0.5, 0.57, 0.25, 0.333, 0.25, 0.278, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.333, 0.333, 0.57, 0.57, 0.57, 0.5, 0.93, 0.722, 0.667, 0.722, 0.722, 0.667, 0.611, 0.778, 0.778, 0.389, 0.5, 0.778, 0.667, 0.944, 0.722, 0.778, 0.611, 0.778, 0.722, 0.556, 0.667, 0.722, 0.722, 1, 0.722, 0.722, 0.667, 0.333, 0.278, 0.333, 0.581, 0.5, 0.333, 0.5, 0.556, 0.444, 0.556, 0.444, 0.333, 0.5, 0.556, 0.278, 0.333, 0.556, 0.278, 0.833, 0.556, 0.5, 0.556, 0.556, 0.444, 0.389, 0.333, 0.556, 0.5, 0.722, 0.5, 0.5, 0.444, 0.394, 0.22, 0.394, 0.52]
  },
  "BlinkMacSystemFont": {
    normal: [0.205, 0.267, 0.403, 0.604, 0.604, 0.808, 0.669, 0.254, 0.322, 0.322, 0.4, 0.604, 0.215, 0.429, 0.215, 0.279, 0.606, 0.443, 0.566, 0.592, 0.604, 0.585, 0.617, 0.547, 0.6, 0.617, 0.215, 0.215, 0.604, 0.604, 0.604, 0.489, 0.875, 0.635, 0.604, 0.686, 0.679, 0.552, 0.528, 0.707, 0.699, 0.225, 0.495, 0.601, 0.524, 0.831, 0.699, 0.731, 0.578, 0.731, 0.599, 0.593, 0.581, 0.696, 0.631, 0.924, 0.635, 0.612, 0.617, 0.322, 0.279, 0.322, 0.604, 0.527, 0.5, 0.502, 0.554, 0.501, 0.554, 0.512, 0.304, 0.549, 0.539, 0.206, 0.205, 0.485, 0.204, 0.803, 0.527, 0.531, 0.549, 0.549, 0.308, 0.465, 0.301, 0.527, 0.483, 0.715, 0.468, 0.486, 0.468, 0.322, 0.216, 0.322, 0.604],
    bold: [0.198, 0.316, 0.456, 0.639, 0.647, 0.89, 0.702, 0.27, 0.382, 0.382, 0.449, 0.647, 0.241, 0.441, 0.241, 0.303, 0.656, 0.48, 0.603, 0.63, 0.647, 0.625, 0.652, 0.572, 0.649, 0.652, 0.241, 0.241, 0.647, 0.647, 0.647, 0.534, 0.888, 0.692, 0.64, 0.712, 0.7, 0.573, 0.548, 0.727, 0.729, 0.265, 0.558, 0.653, 0.543, 0.861, 0.714, 0.752, 0.618, 0.752, 0.64, 0.631, 0.602, 0.708, 0.678, 0.965, 0.686, 0.665, 0.631, 0.382, 0.303, 0.382, 0.647, 0.576, 0.5, 0.547, 0.597, 0.545, 0.596, 0.555, 0.356, 0.593, 0.584, 0.241, 0.24, 0.538, 0.242, 0.863, 0.576, 0.573, 0.593, 0.593, 0.364, 0.515, 0.355, 0.576, 0.528, 0.79, 0.528, 0.539, 0.505, 0.382, 0.242, 0.382, 0.647]
  },
  "system-ui": {
    normal: [0.205, 0.267, 0.403, 0.604, 0.604, 0.808, 0.669, 0.254, 0.322, 0.322, 0.4, 0.604, 0.215, 0.429, 0.215, 0.279, 0.606, 0.443, 0.566, 0.592, 0.604, 0.585, 0.617, 0.547, 0.6, 0.617, 0.215, 0.215, 0.604, 0.604, 0.604, 0.489, 0.875, 0.635, 0.604, 0.686, 0.679, 0.552, 0.528, 0.707, 0.699, 0.225, 0.495, 0.601, 0.524, 0.831, 0.699, 0.731, 0.578, 0.731, 0.599, 0.593, 0.581, 0.696, 0.631, 0.924, 0.635, 0.612, 0.617, 0.322, 0.279, 0.322, 0.604, 0.527, 0.5, 0.502, 0.554, 0.501, 0.554, 0.512, 0.304, 0.549, 0.539, 0.206, 0.205, 0.485, 0.204, 0.803, 0.527, 0.531, 0.549, 0.549, 0.308, 0.465, 0.301, 0.527, 0.483, 0.715, 0.468, 0.486, 0.468, 0.322, 0.216, 0.322, 0.604],
    bold: [0.198, 0.316, 0.456, 0.639, 0.647, 0.89, 0.702, 0.27, 0.382, 0.382, 0.449, 0.647, 0.241, 0.441, 0.241, 0.303, 0.656, 0.48, 0.603, 0.63, 0.647, 0.625, 0.652, 0.572, 0.649, 0.652, 0.241, 0.241, 0.647, 0.647, 0.647, 0.534, 0.888, 0.692, 0.64, 0.712, 0.7, 0.573, 0.548, 0.727, 0.729, 0.265, 0.558, 0.653, 0.543, 0.861, 0.714, 0.752, 0.618, 0.752, 0.64, 0.631, 0.602, 0.708, 0.678, 0.965, 0.686, 0.665, 0.631, 0.382, 0.303, 0.382, 0.647, 0.576, 0.5, 0.547, 0.597, 0.545, 0.596, 0.555, 0.356, 0.593, 0.584, 0.241, 0.24, 0.538, 0.242, 0.863, 0.576, 0.573, 0.593, 0.593, 0.364, 0.515, 0.355, 0.576, 0.528, 0.79, 0.528, 0.539, 0.505, 0.382, 0.242, 0.382, 0.647]
  },
  "sans-serif": {
    normal: [0.278, 0.278, 0.355, 0.556, 0.556, 0.889, 0.667, 0.191, 0.333, 0.333, 0.389, 0.584, 0.278, 0.333, 0.278, 0.278, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.278, 0.278, 0.584, 0.584, 0.584, 0.556, 1.015, 0.667, 0.667, 0.722, 0.722, 0.667, 0.611, 0.778, 0.722, 0.278, 0.5, 0.667, 0.556, 0.833, 0.722, 0.778, 0.667, 0.778, 0.722, 0.667, 0.611, 0.722, 0.667, 0.944, 0.667, 0.667, 0.611, 0.278, 0.278, 0.278, 0.469, 0.556, 0.333, 0.556, 0.556, 0.5, 0.556, 0.556, 0.278, 0.556, 0.556, 0.222, 0.222, 0.5, 0.222, 0.833, 0.556, 0.556, 0.556, 0.556, 0.333, 0.5, 0.278, 0.556, 0.5, 0.722, 0.5, 0.5, 0.5, 0.334, 0.26, 0.334, 0.584],
    bold: [0.278, 0.333, 0.474, 0.556, 0.556, 0.889, 0.722, 0.238, 0.333, 0.333, 0.389, 0.584, 0.278, 0.333, 0.278, 0.278, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.556, 0.333, 0.333, 0.584, 0.584, 0.584, 0.611, 0.975, 0.722, 0.722, 0.722, 0.722, 0.667, 0.611, 0.778, 0.722, 0.278, 0.556, 0.722, 0.611, 0.833, 0.722, 0.778, 0.667, 0.778, 0.722, 0.667, 0.611, 0.722, 0.667, 0.944, 0.667, 0.667, 0.611, 0.333, 0.278, 0.333, 0.584, 0.556, 0.333, 0.556, 0.611, 0.556, 0.611, 0.556, 0.333, 0.611, 0.611, 0.278, 0.278, 0.556, 0.278, 0.889, 0.611, 0.611, 0.611, 0.611, 0.389, 0.556, 0.333, 0.611, 0.556, 0.778, 0.556, 0.556, 0.5, 0.389, 0.28, 0.389, 0.584]
  },
  "serif": {
    normal: [0.25, 0.333, 0.408, 0.5, 0.5, 0.833, 0.778, 0.18, 0.333, 0.333, 0.5, 0.564, 0.25, 0.333, 0.25, 0.278, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.278, 0.278, 0.564, 0.564, 0.564, 0.444, 0.921, 0.722, 0.667, 0.667, 0.722, 0.611, 0.556, 0.722, 0.722, 0.333, 0.389, 0.722, 0.611, 0.889, 0.722, 0.722, 0.556, 0.722, 0.667, 0.556, 0.611, 0.722, 0.722, 0.944, 0.722, 0.722, 0.611, 0.333, 0.278, 0.333, 0.469, 0.5, 0.333, 0.444, 0.5, 0.444, 0.5, 0.444, 0.333, 0.5, 0.5, 0.278, 0.278, 0.5, 0.278, 0.778, 0.5, 0.5, 0.5, 0.5, 0.333, 0.389, 0.278, 0.5, 0.5, 0.722, 0.5, 0.5, 0.444, 0.48, 0.2, 0.48, 0.541],
    bold: [0.25, 0.333, 0.555, 0.5, 0.5, 1, 0.833, 0.278, 0.333, 0.333, 0.5, 0.57, 0.25, 0.333, 0.25, 0.278, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.333, 0.333, 0.57, 0.57, 0.57, 0.5, 0.93, 0.722, 0.667, 0.722, 0.722, 0.667, 0.611, 0.778, 0.778, 0.389, 0.5, 0.778, 0.667, 0.944, 0.722, 0.778, 0.611, 0.778, 0.722, 0.556, 0.667, 0.722, 0.722, 1, 0.722, 0.722, 0.667, 0.333, 0.278, 0.333, 0.581, 0.5, 0.333, 0.5, 0.556, 0.444, 0.556, 0.444, 0.333, 0.5, 0.556, 0.278, 0.333, 0.556, 0.278, 0.833, 0.556, 0.5, 0.556, 0.556, 0.444, 0.389, 0.333, 0.556, 0.5, 0.722, 0.5, 0.5, 0.444, 0.394, 0.22, 0.394, 0.52]
  },
  "cursive": {
    normal: [0.278, 0.256, 0.38, 0.556, 0.388, 0.734, 0.885, 0.207, 0.34, 0.34, 0.446, 0.556, 0.207, 0.362, 0.207, 0.434, 0.516, 0.431, 0.559, 0.461, 0.618, 0.483, 0.567, 0.509, 0.517, 0.567, 0.207, 0.207, 0.556, 0.556, 0.556, 0.364, 0.692, 0.717, 0.721, 0.623, 0.843, 0.731, 0.701, 0.662, 0.847, 0.457, 0.455, 0.801, 0.64, 0.991, 0.882, 0.686, 0.669, 0.692, 0.787, 0.525, 0.762, 0.854, 0.69, 0.898, 0.701, 0.645, 0.589, 0.316, 0.349, 0.316, 0.556, 0.556, 0.446, 0.513, 0.485, 0.383, 0.513, 0.372, 0.312, 0.466, 0.532, 0.296, 0.266, 0.462, 0.267, 0.789, 0.564, 0.429, 0.498, 0.485, 0.417, 0.355, 0.354, 0.561, 0.451, 0.627, 0.501, 0.542, 0.412, 0.348, 0.204, 0.348, 0.556],
    bold: [0.278, 0.256, 0.38, 0.556, 0.388, 0.734, 0.885, 0.207, 0.34, 0.34, 0.446, 0.556, 0.207, 0.362, 0.207, 0.434, 0.516, 0.431, 0.559, 0.461, 0.618, 0.483, 0.567, 0.509, 0.517, 0.567, 0.207, 0.207, 0.556, 0.556, 0.556, 0.364, 0.692, 0.717, 0.721, 0.623, 0.843, 0.731, 0.701, 0.662, 0.847, 0.457, 0.455, 0.801, 0.64, 0.991, 0.882, 0.686, 0.669, 0.692, 0.787, 0.525, 0.762, 0.854, 0.69, 0.898, 0.701, 0.645, 0.589, 0.316, 0.349, 0.316, 0.556, 0.556, 0.446, 0.513, 0.485, 0.383, 0.513, 0.372, 0.312, 0.466, 0.532, 0.296, 0.266, 0.462, 0.267, 0.789, 0.564, 0.429, 0.498, 0.485, 0.417, 0.355, 0.354, 0.561, 0.451, 0.627, 0.501, 0.542, 0.412, 0.348, 0.204, 0.348, 0.556]
  }
};

// src/core/text-width.ts
var isCJK = (code) => code >= 12288 && code <= 12351 || code >= 13312 && code <= 40959 || code >= 63744 && code <= 64255 || code >= 65280 && code <= 65519;
var families = /* @__PURE__ */ new Map();
function knownFamily(font) {
  const stack = font ?? "sans-serif";
  if (families.has(stack)) return families.get(stack);
  let known;
  for (const entry of stack.split(",")) {
    const family = entry.trim().replace(/^['"]|['"]$/g, "");
    if (TEXT_WIDTHS[family]) {
      known = family;
      break;
    }
  }
  families.set(stack, known);
  return known;
}
var measured = /* @__PURE__ */ new Map();
var MEASURED_LIMIT = 2e4;
function textWidth(text, fontSize, font, weight = "normal") {
  return emMeasurer(font, weight)(text) * fontSize;
}
function emMeasurer(font, weight) {
  const family = knownFamily(font);
  const bold = weight === "bold" || Number(weight) >= 600;
  const key = `${family ?? ""}|${bold}`;
  let byText = measured.get(key);
  if (!byText) measured.set(key, byText = /* @__PURE__ */ new Map());
  const cache = byText;
  const widths = family ? TEXT_WIDTHS[family][bold ? "bold" : "normal"] : void 0;
  return (text) => {
    let em = cache.get(text);
    if (em === void 0) {
      em = 0;
      for (const char of text) {
        const code = char.charCodeAt(0);
        em += isCJK(code) ? 1 : widths && code >= 32 && code < 127 ? widths[code - 32] : 0.62;
      }
      if (cache.size >= MEASURED_LIMIT) cache.clear();
      cache.set(text, em);
    }
    return em;
  };
}
var tableTextMeasurer = (fontSize, font, weight) => {
  const em = emMeasurer(font, weight);
  return (text) => em(text) * fontSize;
};

// src/core/calendar-labels.ts
var MONTHS2 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function calendarLabels(values) {
  if (values.length < 2) return void 0;
  const times = [];
  for (const value of values) {
    const time = snapshotTime(value);
    if (time === void 0) return void 0;
    times.push(time);
  }
  const dates = times.map((time) => new Date(time));
  const midnight = dates.every((d) => d.getUTCHours() === 0 && d.getUTCMinutes() === 0 && d.getUTCSeconds() === 0 && d.getUTCMilliseconds() === 0);
  if (!midnight) return void 0;
  const monthly = dates.every((d) => d.getUTCDate() === 1);
  if (monthly && dates.every((d) => d.getUTCMonth() === 0)) return void 0;
  const chronological = times.every((time, i) => i === 0 || time > times[i - 1]);
  return dates.map((d, i) => {
    const year = d.getUTCFullYear();
    const opensYear = !chronological || i === 0 || dates[i - 1].getUTCFullYear() !== year;
    const month = MONTHS2[d.getUTCMonth()];
    const name = monthly ? month : `${month} ${d.getUTCDate()}`;
    return opensYear ? [name, String(year)] : [name];
  });
}
function widestLines(names2, widthOf) {
  return Math.max(0, ...names2.flatMap((lines) => lines.map(widthOf)));
}
function crowdedCalendarLabels(values, band, fontSize) {
  if (!(band > 0) || !(fontSize > 0)) return void 0;
  const calendar = calendarLabels(values);
  if (!calendar) return void 0;
  const widthOf = (text) => textWidth(text, fontSize);
  const gap = Math.max(6, fontSize / 2);
  if (Math.max(0, ...values.map(widthOf)) + gap <= band) return void 0;
  return widestLines(calendar, widthOf) + gap <= band ? calendar : void 0;
}

// src/core/natural-shape.ts
var NATURAL_MIN_SPREAD = 1.25;
var FALLBACK_WIDEN = 1.5;
function naturalAspectRange(base, stretch, override = {}) {
  const centre = override.centre && override.centre > 0 ? override.centre : base.width / Math.max(1, base.height);
  if (override.spread && override.spread >= 1) return { lo: centre / override.spread, hi: centre * override.spread };
  return {
    lo: centre / Math.max(NATURAL_MIN_SPREAD, stretch.y),
    hi: centre * Math.max(NATURAL_MIN_SPREAD, stretch.x)
  };
}
function widenRange(range, factor) {
  return { lo: range.lo / factor, hi: range.hi * factor };
}
function shapeDivergence(shape, range) {
  if (shape.lo > range.hi) return shape.lo / range.hi;
  if (shape.hi < range.lo) return shape.hi / range.lo;
  return 1;
}

// src/core/plot-shape.ts
function askedBounds(asked) {
  if (!asked) return void 0;
  const min = asked.min !== void 0 && asked.min > 0 ? asked.min : 0;
  const max = asked.max !== void 0 && asked.max > 0 ? asked.max : Infinity;
  if (min === 0 && max === Infinity) return void 0;
  return { lo: Math.min(min, max), hi: Math.max(min, max) };
}

// src/core/compute-layout.ts
var VL_SHORT_DISCRETE_CATEGORY_COUNT = 4;
var VL_SHORT_DISCRETE_LABEL_MAX_LEN = 8;
var APPROX_CHAR_WIDTH_RATIO = 0.62;
var SPARSE_FIT_BAND_CEILING = 100;
var SPARSE_FILL_SHARE = 0.85;
var SPARSE_FILL_BAR_CAP = 200;
var SPARSE_FILL_POINT_CAP = 360;
var DEFAULT_MIN_STEP = 8;
function computeDiscreteLabelStats(field, table) {
  if (!field) return null;
  const uniques = /* @__PURE__ */ new Set();
  for (const row of table) {
    const v = row[field];
    if (v == null || v === "") continue;
    uniques.add(String(v));
  }
  if (uniques.size === 0) return null;
  const labels = [...uniques];
  return {
    count: labels.length,
    maxLen: Math.max(...labels.map((s) => s.length)),
    meanLen: labels.reduce((sum, s) => sum + s.length, 0) / labels.length,
    allNumeric: labels.every((s) => s.trim() !== "" && isFinite(Number(s)))
  };
}
function discreteYAxisShouldUseHorizontalLabels(field, channelType, table) {
  if (!field) return false;
  if (channelType === "quantitative") return true;
  const stats = computeDiscreteLabelStats(field, table);
  if (!stats) return false;
  if (stats.count > VL_SHORT_DISCRETE_CATEGORY_COUNT) return false;
  return stats.maxLen <= VL_SHORT_DISCRETE_LABEL_MAX_LEN;
}
function resolveStretchCaps(options) {
  const def = options.maxStretch ?? DEFAULT_MAX_STRETCH;
  return {
    x: Math.max(1, options.maxStretchX ?? def),
    y: Math.max(1, options.maxStretchY ?? def)
  };
}
var DEFAULT_BASE_SIZE = { width: 400, height: 320 };
var CALENDAR_COST = 0.05;
function flatCalendarFit(lines, at) {
  const span = Math.max(1, at.baseSpan);
  const count = lines.length;
  let best;
  for (let size = at.stated; size >= at.floor - 1e-9; size -= 0.5) {
    const widthOf = at.measure(size);
    const gap = at.gapEm !== void 0 ? at.gapEm * size : Math.max(6, size / 2);
    const needed = Math.max(0, ...lines.flat().map(widthOf)) + gap;
    const band = Math.max(at.step, needed);
    if (band > at.step && band * count > span + 1e-9) continue;
    const cost = SHRINK_COST * (at.stated - size) / at.stated + EXPANSION_COST * Math.max(0, band * count - at.step * count) / span;
    if (!best || cost < best.cost) best = { step: "fit", trimmed: false, fontSize: size, angle: 0, band, needed, cost };
  }
  return best;
}
var AXIS_LABEL_LIMIT = 180;
function planBandLabels(context, options = {}) {
  const { layout, canvasSize, channelSemantics } = context;
  const assembleOptions = context.assembleOptions ?? {};
  const caps = resolveStretchCaps(assembleOptions);
  for (const channel of ["x", "y"]) {
    const semantics = channelSemantics[channel];
    const discrete = channel === "x" ? layout.xNominalCount > 0 : layout.yNominalCount > 0;
    if (!discrete || !semantics?.field || !["nominal", "ordinal"].includes(semantics.type)) continue;
    if (options.skip?.(channel)) continue;
    const labels = [...new Set(context.table.map((row) => row[semantics.field]).filter((value) => value != null).map(String))];
    const numeric = labels.every((label) => label.trim() !== "" && Number.isFinite(Number(label)));
    if (!labels.length || numeric && !(channel === "x" && options.sequence)) continue;
    const sizing = channel === "x" ? layout.xLabel : layout.yLabel;
    const step = channel === "x" ? layout.xStep : layout.yStep;
    const panels = channel === "x" ? layout.facet?.columns ?? 1 : layout.facet?.rows ?? 1;
    const fixed = channel === "x" ? assembleOptions.facetFixedPadding?.width ?? 0 : assembleOptions.facetFixedPadding?.height ?? 0;
    const canvasSpan = channel === "x" ? canvasSize.width : canvasSize.height;
    const subplotSpan = channel === "x" ? layout.subplotWidth : layout.subplotHeight;
    const maxSpan = (canvasSpan * caps[channel] - fixed) / panels - layout.effectiveFacetGap;
    const baseSpan = Math.min(subplotSpan, (canvasSpan - fixed) / panels - layout.effectiveFacetGap);
    const stated = options.fontSize ?? (channel === "x" ? Math.max(sizing.fontSize, BASE_TICK_FONT_SIZE) : sizing.fontSize);
    const shown = labels.map((label) => applyTextCase(label, options.textCase));
    const givenRowWidth = channel === "y" ? assembleOptions.canvasTreatment?.rowNames : void 0;
    const ownGutter = rowLabelLimit(options.fit, canvasSize.width, layout.subplotWidth);
    const fitAt = (fontSize2, stretchToFit = false, compareBaseline = true, gutterLimit = givenRowWidth ?? ownGutter, texts = shown) => computeBandLabelLayout({
      labels: texts,
      axis: channel,
      fontSize: fontSize2,
      step,
      baseSpan,
      maxSpan,
      gutterLimit,
      baselineLimit: sizing.labelLimit,
      elasticity: assembleOptions.elasticity ?? 0.5,
      ...options.measure ? { measure: options.measure(fontSize2) } : {},
      ...stretchToFit ? { stretchToFit } : {},
      ...compareBaseline ? {} : { compareBaseline }
    });
    if (channel === "x") {
      const sequence = options.overflow ?? (options.sequence ? DEFAULT_SEQUENCE_OVERFLOW : DEFAULT_LABEL_OVERFLOW);
      const floor = Math.min(stated, Math.max(options.minFontSize ?? 0, stated * 0.75));
      const measure2 = options.measure ?? ((fontSize2) => (text) => text.length * fontSize2 * APPROX_CHAR_WIDTH_RATIO);
      const choiceInput = {
        values: labels,
        shown,
        stated,
        floor,
        measure: measure2,
        step,
        fillStep: Math.floor(baseSpan / labels.length),
        baseSpan,
        wrapAt: (fontSize2, stretch) => fitAt(fontSize2, stretch, false),
        steps: sequence,
        ...options.sequence ? { sequence: options.sequence } : {},
        ...assembleOptions.locale ? { locale: assembleOptions.locale } : {},
        noTrim: options.noLimit === true,
        thresholds: labelFitThresholds(options.fit, layout.subplotHeight)
      };
      let choice = chooseXLabels(choiceInput);
      if (!choice) continue;
      let calendar;
      if ((choice.step !== "fit" || choice.fontSize < stated) && isDateField(semantics.semanticAnnotation?.semanticType, labels)) {
        const order = semantics.ordinalSortOrder?.map(String);
        const axisOrder = order && labels.every((label) => order.includes(label)) ? order.filter((value) => labels.includes(value)) : labels;
        const named = calendarLabels(axisOrder);
        if (named) {
          const byValue = new Map(axisOrder.map((value, index) => [value, named[index]]));
          const lines = labels.map((label) => (byValue.get(label) ?? [label]).map((line) => applyTextCase(line, options.textCase)));
          const alt = flatCalendarFit(lines, {
            stated,
            floor,
            measure: measure2,
            step,
            baseSpan,
            gapEm: labelFitThresholds(options.fit, layout.subplotHeight).gapEm
          });
          if (alt && alt.cost + CALENDAR_COST < choice.cost) {
            choice = alt;
            calendar = lines;
          }
        }
      }
      layout.xStep = choice.band;
      const flat = choice.angle === 0;
      Object.assign(sizing, {
        fontSize: choice.fontSize,
        labelAngle: choice.angle,
        labelAlign: flat ? "center" : "right",
        labelBaseline: flat ? "top" : choice.angle === -90 ? "middle" : "top",
        labelLimit: choice.limit !== void 0 ? choice.limit + 2 : flat ? Math.ceil(Math.max(choice.needed, Math.min(choice.needed * 1.15, choice.band - 4))) + 2 : options.noLimit ? 0 : sizing.labelLimit,
        ...choice.lines ? { labelValues: labels, labelLines: choice.lines, labelLineHeight: choice.lineHeight } : calendar ? {
          labelValues: labels,
          labelLines: calendar,
          labelLineHeight: calendar.some((lines) => lines.length > 1) ? Math.ceil(choice.fontSize * 1.2) : void 0
        } : { labelValues: void 0, labelLines: void 0, labelLineHeight: void 0 },
        labelForm: calendar ? "calendar" : void 0,
        ...choice.fontSize < stated ? { fittedFontSize: choice.fontSize } : { fittedFontSize: void 0 },
        ...choice.step === "fit" ? { overflow: void 0 } : {
          overflow: {
            step: choice.step,
            trimmed: choice.trimmed,
            needed: choice.needed,
            band: choice.band,
            ...choice.shown ? { shown: choice.shown } : {}
          }
        }
      });
      continue;
    }
    const whole = (laid, size) => {
      if (!laid || givenRowWidth === void 0) return laid;
      const widthOf2 = options.measure?.(size) ?? ((text) => text.length * size * APPROX_CHAR_WIDTH_RATIO);
      return laid.lines.every((row) => row.length <= 2 && row.every((line) => widthOf2(line) <= laid.width + 1)) ? laid : null;
    };
    let fontSize = stated;
    let fit = whole(fitAt(stated, false, givenRowWidth === void 0), stated);
    if (!fit && givenRowWidth !== void 0) {
      const floor = Math.min(stated, Math.max(options.minFontSize ?? 0, stated * 0.75), sizing.fontSize);
      for (let size = stated - 1; !fit && size >= floor; size--) {
        fit = whole(fitAt(size, false, false), size);
        fontSize = size;
      }
      if (!fit) {
        fontSize = stated;
        fit = fitAt(stated, false, true, ownGutter);
      }
    }
    const widthOf = options.measure?.(fontSize) ?? ((text) => text.length * fontSize * APPROX_CHAR_WIDTH_RATIO);
    const widest = fit ? Math.max(...fit.lines.flat().map(widthOf)) : Math.max(...shown.map(widthOf));
    let cut = false;
    let cap;
    if (!options.rowCodes) {
      const baseSoft = rowNameCap(layout.subplotWidth, fontSize);
      const ceiling = Math.max(baseSoft, layout.subplotWidth - ROW_NAME_TICK_ROOM);
      const explicitFloor = options.fit?.rowLimit !== void 0 ? ownGutter : void 0;
      const softFloor = explicitFloor !== void 0 ? Math.min(ceiling, Math.max(baseSoft, explicitFloor)) : baseSoft;
      const wrappedAtSoft = widest > softFloor + 1 ? fitAt(fontSize, false, false, softFloor) : null;
      const wrapsWhole = Boolean(wrappedAtSoft && wrappedAtSoft.lines.every((row) => row.length <= 2 && row.every((line) => widthOf(line) <= wrappedAtSoft.width + 1)));
      if (wrapsWhole && wrappedAtSoft) {
        fit = wrappedAtSoft;
      } else {
        cap = adaptiveRowNameCap(shown.map(widthOf), layout.subplotWidth, fontSize, {
          ...options.noLimit ? { noLimit: true } : {},
          ...explicitFloor !== void 0 ? { floor: explicitFloor } : {}
        });
        if (widest > cap + 1) {
          const capped = fitAt(fontSize, false, false, cap);
          if (!capped) {
            Object.assign(sizing, {
              fontSize,
              labelAngle: 0,
              labelAlign: "right",
              labelBaseline: "middle",
              labelLimit: Math.floor(cap),
              labelCut: true,
              labelValues: void 0,
              labelLines: void 0,
              labelLineHeight: void 0
            });
            continue;
          }
          fit = capped;
          cut = !capped.lines.every((row) => row.length <= 2 && row.every((line) => widthOf(line) <= capped.width + 1));
        }
      }
    }
    if (!fit) continue;
    layout.yStep = fit.step;
    Object.assign(sizing, {
      fontSize,
      labelAngle: 0,
      labelAlign: "right",
      labelBaseline: "middle",
      labelLimit: cut ? Math.floor(cap) : Math.ceil(fit.width) + 2,
      labelValues: labels,
      labelLines: fit.lines,
      labelLineHeight: fit.lineHeight,
      ...cut ? { labelCut: true } : {}
    });
  }
}
function rowNameCap(plotWidth, fontSize) {
  return Math.max(ROW_NAME_CAP_EM * fontSize, plotWidth * ROW_NAME_CAP_SHARE - ROW_NAME_TICK_ROOM);
}
var ROW_NAME_CAP_EM = 12;
function adaptiveRowNameCap(widths, plotWidth, fontSize, options) {
  const baseSoft = rowNameCap(plotWidth, fontSize);
  const ceiling = Math.max(baseSoft, plotWidth - ROW_NAME_TICK_ROOM);
  const soft = options?.floor !== void 0 ? Math.min(ceiling, Math.max(baseSoft, options.floor)) : baseSoft;
  if (!widths.length) return soft;
  const maxWidth = Math.max(...widths);
  if (maxWidth <= soft) return soft;
  const candidates = [soft, ceiling];
  for (const width of widths) {
    if (width > soft && width < ceiling) candidates.push(width);
  }
  if (ceiling > soft + 1) {
    for (let step = 1; step < ROW_NAME_INTERIOR_STEPS; step++) {
      candidates.push(soft + (ceiling - soft) * step / ROW_NAME_INTERIOR_STEPS);
    }
  }
  candidates.sort((a, b) => a - b);
  const n = widths.length;
  const cutWeight = options?.noLimit ? ROW_NAME_NO_LIMIT_WEIGHT : 1;
  const plotCost = (cap) => {
    const extra = Math.max(0, cap - soft);
    if (extra <= 0) return 0;
    const share = extra / Math.max(1, plotWidth);
    const remaining = plotWidth - extra;
    const squeeze = remaining < ROW_NAME_PLOT_COMFORT ? (ROW_NAME_PLOT_COMFORT - remaining) / ROW_NAME_PLOT_COMFORT : 0;
    return (share / ROW_NAME_EXTRA_SCALE) ** 2 + ROW_NAME_SQUEEZE_WEIGHT * squeeze ** 2;
  };
  const cutCost = (cap) => {
    let count = 0;
    let loss = 0;
    for (const width of widths) {
      if (width > cap + 0.5) {
        count++;
        loss += Math.min(2, (width - cap) / Math.max(1, soft));
      }
    }
    if (count === 0) return 0;
    return cutWeight * (ROW_NAME_CUT_BASE + ROW_NAME_CUT_SHARE * (count / n) + ROW_NAME_CUT_LOSS * (loss / n));
  };
  let bestCap = soft;
  let bestCost = Infinity;
  for (const candidate of candidates) {
    const cost = plotCost(candidate) + cutCost(candidate);
    if (cost < bestCost - 1e-9) {
      bestCost = cost;
      bestCap = candidate;
    }
  }
  return bestCap;
}
var ROW_NAME_PLOT_COMFORT = 240;
var ROW_NAME_EXTRA_SCALE = 0.2;
var ROW_NAME_SQUEEZE_WEIGHT = 4;
var ROW_NAME_CUT_BASE = 0.08;
var ROW_NAME_CUT_SHARE = 1.4;
var ROW_NAME_CUT_LOSS = 1.5;
var ROW_NAME_NO_LIMIT_WEIGHT = 1.35;
var ROW_NAME_INTERIOR_STEPS = 4;
var ROW_NAME_CAP_SHARE = 0.6;
var ROW_NAME_TICK_ROOM = 10;
var BASE_TICK_FONT_SIZE = 10;
function labelFitThresholds(fit, plotHeight) {
  const turned = fit?.turnedLimit ?? "40%";
  const turnedLimit = typeof turned === "number" ? turned : Math.max(30, Number.parseFloat(turned) / 100 * Math.max(1, plotHeight));
  return { minChars: fit?.minChars ?? 4, turnedLimit, ...fit?.gap !== void 0 ? { gapEm: fit.gap } : {} };
}
function rowLabelLimit(fit, canvasWidth, plotWidth) {
  const width = Math.min(canvasWidth, plotWidth || canvasWidth);
  const stated = fit?.rowLimit;
  if (typeof stated === "number") return stated;
  if (typeof stated === "string") return Number.parseFloat(stated) / 100 * canvasWidth;
  return Math.max(AXIS_LABEL_LIMIT, width / 4);
}
var DEFAULT_MAX_STRETCH = 1.5;
function resolveBaseSize(specBaseSize, ceiling) {
  const base = specBaseSize ?? { ...DEFAULT_BASE_SIZE };
  if (!ceiling) return { width: base.width, height: base.height };
  return {
    width: Math.min(base.width, ceiling.width),
    height: Math.min(base.height, ceiling.height)
  };
}
function facetPanelLength(canvas, panels, cap, elasticity, fixed, gap) {
  const stretch = Math.min(cap, Math.pow(panels, elasticity));
  return (canvas * stretch - fixed) / panels - gap;
}
function resolveFacetColumnsOption(chartProperties) {
  const raw = chartProperties?.facetColumns;
  if (raw == null) return void 0;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : void 0;
}
function deriveStretchCaps(baseSize, ceiling, options) {
  const def = options.maxStretch ?? DEFAULT_MAX_STRETCH;
  return {
    maxStretchX: ceiling ? Math.max(1, ceiling.width / baseSize.width) : def,
    maxStretchY: ceiling ? Math.max(1, ceiling.height / baseSize.height) : def
  };
}
var CELL_BAND_SIZE = 28;
var SQUARE_CELL_TOLERANCE = 1.5;
var CELL_GROWTH_MAX = 2;
var LABEL_ROOM_SHARE = 0.3;
var LABEL_ROOM_FLOOR = 40;
var VALUE_LABEL_CHARS = [3, 6];
var TICK_ROOM = 6;
var BALANCE_STEP_GROWTH = 2;
var BALANCE_SIDE_FLOOR = 0.5;
function computeLayout(channelSemantics, declaration, table, canvasSize, options = {}, facetGrid, pinnedPlot) {
  const {
    elasticity: elasticityVal = 0.5,
    facetElasticity: facetElasticityVal = 0.3,
    minStep: minStepVal = DEFAULT_MIN_STEP,
    minSubplotSize: minSubplotVal = 60,
    stepPadding: stepPaddingVal = 0.1,
    bandStepFit: bandStepFitVal = 0,
    maintainContinuousAxisRatio = false,
    continuousMarkCrossSection,
    facetAspectRatioResistance = 0
  } = options;
  const { x: maxStretchX, y: maxStretchY } = resolveStretchCaps(options);
  const defaultChartWidth = canvasSize.width;
  const defaultChartHeight = canvasSize.height;
  const fixW = options.facetFixedPadding?.width ?? 0;
  const fixH = options.facetFixedPadding?.height ?? 0;
  const gapX = options.facetGapColumn ?? options.facetGap ?? 0;
  const gapY = options.facetGapRow ?? options.facetGap ?? 0;
  const baseRefSize = 300;
  const sizeRatio = Math.max(defaultChartWidth, defaultChartHeight) / baseRefSize;
  const baseBandSize = options.defaultBandSize ?? 20;
  const defaultStepSize = Math.round(baseBandSize * Math.max(1, sizeRatio));
  const r1 = (value) => Math.round(value * 10) / 10;
  const trace = { width: [], height: [], xStep: [], yStep: [] };
  const stage = (key, rule, value, read, note) => {
    trace[key].push({ rule, value: typeof value === "number" ? r1(value) : value, ...read ? { read } : {}, ...note ? { note } : {} });
  };
  stage("width", "canvas", defaultChartWidth, { base: canvasSize.width, stretchCap: r1(maxStretchX) }, "the base width; the plot may stretch past it up to the cap");
  stage("height", "canvas", defaultChartHeight, { base: canvasSize.height, stretchCap: r1(maxStretchY) }, "the base height; the plot may stretch past it up to the cap");
  for (const key of ["xStep", "yStep"]) {
    stage(key, "house band", defaultStepSize, { band: baseBandSize, sizeRatio: r1(sizeRatio) }, "the band one category gets, scaled with the canvas past 300 px");
  }
  const isDiscreteType = (t) => t === "nominal" || t === "ordinal";
  const effectiveTypes = {};
  for (const [ch, cs] of Object.entries(channelSemantics)) {
    effectiveTypes[ch] = declaration.resolvedTypes?.[ch] || cs.type;
  }
  const axisFlags = declaration.axisFlags || {};
  const xBanded = axisFlags.x?.banded ?? false;
  const yBanded = axisFlags.y?.banded ?? false;
  const effectiveBandStepFit = xBanded && yBanded ? 0 : bandStepFitVal;
  const maxBandSize = options.maxBandSize == null ? effectiveBandStepFit > 0 ? Math.max(baseBandSize, SPARSE_FIT_BAND_CEILING) : baseBandSize : Math.max(baseBandSize, options.maxBandSize);
  const maxStepSize = options.maxBandSize == null && effectiveBandStepFit > 0 ? Math.max(defaultStepSize, SPARSE_FIT_BAND_CEILING) : Math.round(maxBandSize * Math.max(1, sizeRatio));
  const rowNamesAbove = Boolean(options.rowNamesAbove);
  const rowRoom = options.rowNamesAbove?.room ?? 0;
  const yDefaultStep = defaultStepSize + rowRoom;
  const yMinStep = Math.max(minStepVal + rowRoom, options.rowNamesAbove?.minStep ?? 0);
  const yMaxStep = maxStepSize + rowRoom;
  const nominalCount = {
    x: 0,
    y: 0,
    column: 0,
    row: 0,
    group: 0
  };
  for (const channel of ["x", "y", "column", "row", "color"]) {
    const cs = channelSemantics[channel];
    if (!cs?.field) continue;
    const effectiveType = effectiveTypes[channel] || cs.type;
    if (!isDiscreteType(effectiveType)) continue;
    const uniqueValues = [...new Set(table.map((r) => r[cs.field]))];
    nominalCount[channel] = uniqueValues.length;
  }
  let groupField = channelSemantics.group?.field;
  if (!groupField && declaration.colorActsAsGroup) {
    const colorCS = channelSemantics.color;
    const colorType = effectiveTypes.color ?? colorCS?.type;
    const axisField = isDiscreteType(effectiveTypes.x ?? channelSemantics.x?.type) ? channelSemantics.x?.field : channelSemantics.y?.field;
    if (colorCS?.field && isDiscreteType(colorType) && colorCS.field !== axisField) {
      groupField = colorCS.field;
    }
  }
  if (groupField) {
    const groupAxisField = isDiscreteType(effectiveTypes.x ?? channelSemantics.x?.type) ? channelSemantics.x?.field : channelSemantics.y?.field;
    if (groupAxisField === groupField) {
      groupField = void 0;
    } else if (groupAxisField && planBandDodge(table, groupAxisField, groupField).maxPerBand <= 1) {
      groupField = void 0;
    }
  }
  let groupAxis;
  if (groupField) {
    nominalCount.group = declaration.groupLaneCount ?? new Set(table.map((r) => r[groupField])).size;
    if (isDiscreteType(effectiveTypes.x ?? channelSemantics.x?.type)) groupAxis = "x";
    else if (isDiscreteType(effectiveTypes.y ?? channelSemantics.y?.type)) groupAxis = "y";
  }
  const xGroupMultiplier = groupAxis === "x" && nominalCount.group > 1 ? nominalCount.group : 1;
  const yGroupMultiplier = groupAxis === "y" && nominalCount.group > 1 ? nominalCount.group : 1;
  const xTotalNominalCount = nominalCount.x * xGroupMultiplier;
  const yTotalNominalCount = nominalCount.y * yGroupMultiplier;
  const MIN_GROUP_GAP_PX = 3;
  let xContinuousAsDiscrete = 0;
  let yContinuousAsDiscrete = 0;
  for (const axis of ["x", "y"]) {
    const cs = channelSemantics[axis];
    if (!cs?.field) continue;
    const effectiveType = effectiveTypes[axis] || cs.type;
    if (isDiscreteType(effectiveType)) continue;
    const isBanded = axis === "x" ? xBanded : yBanded;
    const isBinned = declaration.binnedAxes?.[axis];
    if (!isBanded && !isBinned) continue;
    let count;
    if (isBinned) {
      const binDef = declaration.binnedAxes[axis];
      count = typeof binDef === "object" && binDef.maxbins ? binDef.maxbins : 10;
    } else {
      count = new Set(table.map((r) => r[cs.field])).size;
    }
    if (count <= 1) continue;
    if (axis === "x") {
      xContinuousAsDiscrete = count;
    } else {
      yContinuousAsDiscrete = count;
    }
  }
  let facetCols = 1;
  let facetRows = 1;
  if (facetGrid) {
    facetCols = facetGrid.columns;
    facetRows = facetGrid.rows;
  } else {
    if (nominalCount.column > 0) facetCols = nominalCount.column;
    if (nominalCount.row > 0) facetRows = nominalCount.row;
  }
  const panelSide = (width, height) => facetCols * facetRows > 1 ? Math.min(width, height) : Math.sqrt(width * height);
  const LOG_PX_PER_DECADE = 40;
  let logBoostX = 0;
  let logBoostY = 0;
  for (const axis of ["x", "y"]) {
    const cs = channelSemantics[axis];
    if (!cs?.field || !cs.scaleType) continue;
    if (cs.scaleType !== "log" && cs.scaleType !== "symlog") continue;
    const vals = table.map((r) => r[cs.field]).filter((v) => typeof v === "number" && v > 0 && isFinite(v));
    if (vals.length < 2) continue;
    const decades = Math.log10(Math.max(...vals)) - Math.log10(Math.min(...vals));
    const needed = Math.ceil(Math.max(1, decades)) * LOG_PX_PER_DECADE;
    if (axis === "x") logBoostX = needed;
    else logBoostY = needed;
  }
  const minContinuousSize = Math.max(10, minStepVal);
  const minContinuousSizeX = Math.max(minContinuousSize, logBoostX);
  const minContinuousSizeY = Math.max(minContinuousSize, logBoostY);
  let subplotWidth;
  if (facetCols > 1) {
    subplotWidth = Math.round(Math.max(
      minContinuousSizeX,
      facetPanelLength(defaultChartWidth, facetCols, maxStretchX, facetElasticityVal, fixW, gapX)
    ));
  } else {
    subplotWidth = defaultChartWidth;
  }
  let subplotHeight;
  if (facetRows > 1) {
    subplotHeight = Math.round(Math.max(
      minContinuousSizeY,
      facetPanelLength(defaultChartHeight, facetRows, maxStretchY, facetElasticityVal, fixH, gapY)
    ));
  } else {
    subplotHeight = defaultChartHeight;
  }
  if (facetCols > 1) stage("width", "facet panel", subplotWidth, { columns: facetCols, allowance: fixW, gap: gapX, elasticity: facetElasticityVal }, "the canvas stretched a little for its columns, less the allowance, shared between them");
  if (facetRows > 1) stage("height", "facet panel", subplotHeight, { rows: facetRows, allowance: fixH, gap: gapY, elasticity: facetElasticityVal }, "the canvas stretched a little for its rows, less the allowance, shared between them");
  const xIsContinuousNonBanded = xTotalNominalCount === 0 && xContinuousAsDiscrete === 0;
  const yIsContinuousNonBanded = yTotalNominalCount === 0 && yContinuousAsDiscrete === 0;
  const bothContinuousNonBanded = xIsContinuousNonBanded && yIsContinuousNonBanded;
  let idealAspect;
  let lockAspect = false;
  if (facetAspectRatioResistance > 0 && !bothContinuousNonBanded && (facetCols > 1 || facetRows > 1)) {
    const baseAR = defaultChartWidth / defaultChartHeight;
    const facetAR = subplotWidth / subplotHeight;
    const arDrift = facetAR / baseAR;
    if (arDrift < 1) {
      subplotHeight = Math.round(
        Math.max(minContinuousSizeY, subplotHeight * Math.pow(arDrift, facetAspectRatioResistance))
      );
    } else if (arDrift > 1) {
      subplotWidth = Math.round(
        Math.max(minContinuousSizeX, subplotWidth * Math.pow(1 / arDrift, facetAspectRatioResistance))
      );
    }
  }
  if (bothContinuousNonBanded) {
    const xCS = channelSemantics.x;
    const yCS = channelSemantics.y;
    if (xCS?.field && yCS?.field) {
      const isTempX = (effectiveTypes.x || xCS.type) === "temporal";
      const isTempY = (effectiveTypes.y || yCS.type) === "temporal";
      const xNumeric = [];
      const yNumeric = [];
      for (const row of table) {
        let xv = row[xCS.field];
        let yv = row[yCS.field];
        if (xv == null || yv == null) continue;
        if (isTempX) xv = +new Date(xv);
        else xv = +xv;
        if (isTempY) yv = +new Date(yv);
        else yv = +yv;
        if (isNaN(xv) || isNaN(yv)) continue;
        xNumeric.push(xv);
        yNumeric.push(yv);
      }
      if (xNumeric.length > 1) {
        const xMin = Math.min(...xNumeric);
        const xMax = Math.max(...xNumeric);
        const yMin = Math.min(...yNumeric);
        const yMax = Math.max(...yNumeric);
        const xDomain = [xMin, xMax];
        const yDomain = [yMin, yMax];
        if (xCS.zero?.zero) {
          if (xDomain[0] > 0) xDomain[0] = 0;
          if (xDomain[1] < 0) xDomain[1] = 0;
        }
        if (yCS.zero?.zero) {
          if (yDomain[0] > 0) yDomain[0] = 0;
          if (yDomain[1] < 0) yDomain[1] = 0;
        }
        const xDataCoverage = xDomain[1] - xDomain[0] > 0 ? (xMax - xMin) / (xDomain[1] - xDomain[0]) : 1;
        const yDataCoverage = yDomain[1] - yDomain[0] > 0 ? (yMax - yMin) / (yDomain[1] - yDomain[0]) : 1;
        const BANKING_COVERAGE_THRESHOLD = 0.2;
        let gasPressureParams = DEFAULT_GAS_PRESSURE_PARAMS;
        if (continuousMarkCrossSection != null) {
          if (typeof continuousMarkCrossSection === "number") {
            gasPressureParams = { ...DEFAULT_GAS_PRESSURE_PARAMS, markCrossSection: continuousMarkCrossSection };
          } else {
            const maxCS = Math.max(continuousMarkCrossSection.x, continuousMarkCrossSection.y);
            gasPressureParams = {
              ...DEFAULT_GAS_PRESSURE_PARAMS,
              markCrossSection: maxCS,
              markCrossSectionX: continuousMarkCrossSection.x,
              markCrossSectionY: continuousMarkCrossSection.y,
              ...continuousMarkCrossSection.elasticity != null && { elasticity: continuousMarkCrossSection.elasticity },
              ...continuousMarkCrossSection.maxStretch != null && { maxStretch: continuousMarkCrossSection.maxStretch }
            };
            if (continuousMarkCrossSection.seriesCountAxis) {
              const resolvedAxis = continuousMarkCrossSection.seriesCountAxis === "auto" ? "y" : continuousMarkCrossSection.seriesCountAxis;
              const nSeries = countDistinctSeries(channelSemantics, table);
              if (resolvedAxis === "y") {
                gasPressureParams.yItemCountOverride = nSeries;
              } else {
                gasPressureParams.xItemCountOverride = nSeries;
              }
            }
          }
        }
        const perSubplotCanvasW = facetCols > 1 ? Math.max(
          minContinuousSizeX,
          (defaultChartWidth * Math.min(maxStretchX, Math.pow(facetCols, facetElasticityVal)) - fixW) / facetCols - gapX
        ) : defaultChartWidth;
        const perSubplotCanvasH = facetRows > 1 ? Math.max(
          minContinuousSizeY,
          (defaultChartHeight * Math.min(maxStretchY, Math.pow(facetRows, facetElasticityVal)) - fixH) / facetRows - gapY
        ) : defaultChartHeight;
        const idealResult = computeGasPressure(
          xNumeric,
          yNumeric,
          xDomain,
          yDomain,
          perSubplotCanvasW,
          perSubplotCanvasH,
          gasPressureParams
        );
        const isConnected = typeof continuousMarkCrossSection === "object" && !!continuousMarkCrossSection.seriesCountAxis;
        const useBanking = xDataCoverage >= BANKING_COVERAGE_THRESHOLD && yDataCoverage >= BANKING_COVERAGE_THRESHOLD;
        let idealW;
        let idealH;
        const rawW = perSubplotCanvasW * idealResult.rawStretchX;
        const rawH = perSubplotCanvasH * idealResult.rawStretchY;
        if (options.equalAxes && !isConnected) {
          const xSpan = xDomain[1] - xDomain[0];
          const ySpan = yDomain[1] - yDomain[0];
          const equalAR = xSpan > 0 && ySpan > 0 ? Math.min(3, Math.max(1 / 3, xSpan / ySpan)) : 1;
          idealAspect = equalAR;
          lockAspect = true;
          const rawArea = rawW * rawH;
          const maxArea = perSubplotCanvasW * perSubplotCanvasH * Math.max(maxStretchX, maxStretchY);
          const area = Math.min(rawArea, maxArea);
          idealW = Math.sqrt(area * equalAR);
          idealH = Math.sqrt(area / equalAR);
        } else if (useBanking) {
          const seriesFields = [];
          for (const field of [channelSemantics.column?.field, channelSemantics.row?.field]) {
            if (field && !seriesFields.includes(field)) seriesFields.push(field);
          }
          const colorField = channelSemantics.color?.field;
          const detailField = channelSemantics.detail?.field;
          if (colorField) seriesFields.push(colorField);
          if (detailField && detailField !== colorField) seriesFields.push(detailField);
          const perPointSeriesKeys = new Array(xNumeric.length);
          if (seriesFields.length === 0) {
            perPointSeriesKeys.fill("");
          } else {
            let idx = 0;
            for (const row of table) {
              const xv = xCS?.field ? row[xCS.field] : void 0;
              const yv = yCS?.field ? row[yCS.field] : void 0;
              if (xv == null || yv == null) continue;
              const xn = isTempX ? +new Date(xv) : +xv;
              const yn = isTempY ? +new Date(yv) : +yv;
              if (isNaN(xn) || isNaN(yn)) continue;
              perPointSeriesKeys[idx++] = seriesFields.map((f) => String(row[f] ?? "")).join("\0");
            }
          }
          const bankingAR = computeBankingAR(
            xNumeric,
            yNumeric,
            xDomain,
            yDomain,
            perPointSeriesKeys,
            isConnected
          );
          idealAspect = bankingAR;
          const BANKING_BLEND = 0.5;
          const gasAR = rawW / rawH;
          const blendedAR = gasAR > 0 && bankingAR > 0 ? Math.exp((1 - BANKING_BLEND) * Math.log(gasAR) + BANKING_BLEND * Math.log(bankingAR)) : bankingAR;
          const rawArea = rawW * rawH;
          const maxArea = perSubplotCanvasW * perSubplotCanvasH * Math.max(maxStretchX, maxStretchY);
          const area = Math.min(rawArea, maxArea);
          idealW = Math.sqrt(area * blendedAR);
          idealH = Math.sqrt(area / blendedAR);
        } else {
          idealW = rawW;
          idealH = rawH;
        }
        const availW = facetCols > 1 ? Math.max(minContinuousSizeX, (defaultChartWidth * maxStretchX - fixW) / facetCols - gapX) : defaultChartWidth * maxStretchX;
        const availH = facetRows > 1 ? Math.max(minContinuousSizeY, (defaultChartHeight * maxStretchY - fixH) / facetRows - gapY) : defaultChartHeight * maxStretchY;
        const scaleX = idealW > availW ? availW / idealW : 1;
        const scaleY = idealH > availH ? availH / idealH : 1;
        const fitScale = Math.min(scaleX, scaleY);
        let finalW = idealW * fitScale;
        let finalH = idealH * fitScale;
        finalW = Math.max(finalW, minContinuousSizeX);
        finalH = Math.max(finalH, minContinuousSizeY);
        subplotWidth = Math.round(finalW);
        subplotHeight = Math.round(finalH);
        stage("width", "crowding", subplotWidth, { points: xNumeric.length, stretchX: r1(idealResult.rawStretchX), banked: useBanking, budget: r1(availW) }, "both axes continuous: the points press the plot wider by their crowding, the shape is banked toward readable slopes, then fitted to the stretch budget");
        stage("height", "crowding", subplotHeight, { points: yNumeric.length, stretchY: r1(idealResult.rawStretchY), banked: useBanking, budget: r1(availH) }, "both axes continuous: the points press the plot taller by their crowding, the shape is banked toward readable slopes, then fitted to the stretch budget");
      }
    }
  } else if (xIsContinuousNonBanded || yIsContinuousNonBanded) {
    const contAxis = xIsContinuousNonBanded ? "x" : "y";
    const otherAxisHasDiscreteItems = contAxis === "x" ? yTotalNominalCount > 0 || yContinuousAsDiscrete > 0 : xTotalNominalCount > 0 || xContinuousAsDiscrete > 0;
    let seriesStretchApplied = false;
    if (typeof continuousMarkCrossSection === "object" && continuousMarkCrossSection.seriesCountAxis) {
      const resolvedAxis = continuousMarkCrossSection.seriesCountAxis === "auto" ? contAxis : continuousMarkCrossSection.seriesCountAxis;
      if (resolvedAxis === contAxis) {
        const sigmaPerSeries = contAxis === "x" ? continuousMarkCrossSection.x : continuousMarkCrossSection.y;
        const baseDim = contAxis === "x" ? subplotWidth : subplotHeight;
        const nSeries = countDistinctSeries(channelSemantics, table);
        const pressure = nSeries * sigmaPerSeries / baseDim;
        const elast = continuousMarkCrossSection.elasticity ?? DEFAULT_GAS_PRESSURE_PARAMS.elasticity;
        const maxS = continuousMarkCrossSection.maxStretch ?? DEFAULT_GAS_PRESSURE_PARAMS.maxStretch;
        if (pressure > 1) {
          const stretch = Math.min(maxS, Math.pow(pressure, elast));
          if (contAxis === "x") {
            subplotWidth = Math.round(subplotWidth * stretch);
          } else {
            subplotHeight = Math.round(subplotHeight * stretch);
          }
        }
        seriesStretchApplied = true;
      }
    }
    if (!seriesStretchApplied && !otherAxisHasDiscreteItems) {
      const contCS = channelSemantics[contAxis];
      if (contCS?.field) {
        const isTemporal2 = (effectiveTypes[contAxis] || contCS.type) === "temporal";
        const contValues = [];
        for (const row of table) {
          let v = row[contCS.field];
          if (v == null) continue;
          if (isTemporal2) v = +new Date(v);
          else v = +v;
          if (!isNaN(v)) contValues.push(v);
        }
        const sigma1d = Math.sqrt(DEFAULT_GAS_PRESSURE_PARAMS.markCrossSection);
        const baseDim = contAxis === "x" ? subplotWidth : subplotHeight;
        const pressure1d = contValues.length * sigma1d / baseDim;
        if (pressure1d > 1) {
          const stretch1d = Math.min(
            DEFAULT_GAS_PRESSURE_PARAMS.maxStretch,
            Math.pow(pressure1d, DEFAULT_GAS_PRESSURE_PARAMS.elasticity)
          );
          if (contAxis === "x") {
            subplotWidth = Math.round(subplotWidth * stretch1d);
          } else {
            subplotHeight = Math.round(subplotHeight * stretch1d);
          }
        }
      }
    }
  }
  if (!bothContinuousNonBanded && (xIsContinuousNonBanded || yIsContinuousNonBanded)) {
    const key = xIsContinuousNonBanded ? "width" : "height";
    const value = xIsContinuousNonBanded ? subplotWidth : subplotHeight;
    const last = trace[key][trace[key].length - 1];
    if (last.value !== r1(value)) stage(key, "crowding", value, { rows: table.length }, "the values along the continuous axis press it longer, by a power of their crowding");
  }
  const elasticParamsX = {
    elasticity: elasticityVal,
    maxStretch: maxStretchX,
    defaultStepSize,
    bandStepFit: effectiveBandStepFit,
    bandStepFitCapacity: Math.max(
      1,
      (options.bandStepFitCapacityX ?? defaultChartWidth) / defaultChartWidth
    ),
    minStep: minStepVal
  };
  const elasticParamsY = {
    elasticity: elasticityVal,
    maxStretch: maxStretchY,
    defaultStepSize: yDefaultStep,
    bandStepFit: effectiveBandStepFit,
    bandStepFitCapacity: Math.max(
      1,
      (options.bandStepFitCapacityY ?? defaultChartHeight) / defaultChartHeight
    ),
    minStep: yMinStep
  };
  const xAxis = computeAxisStep(xTotalNominalCount, xContinuousAsDiscrete, subplotWidth, elasticParamsX);
  const yAxis = computeAxisStep(yTotalNominalCount, yContinuousAsDiscrete, subplotHeight, elasticParamsY);
  const xIsDiscrete = xTotalNominalCount > 0;
  const yIsDiscrete = yTotalNominalCount > 0;
  const xHasGrouping = groupAxis === "x" && nominalCount.group > 0;
  const yHasGrouping = groupAxis === "y" && nominalCount.group > 0;
  let xStepSize;
  let yStepSize;
  let xStepUnit;
  let yStepUnit;
  let xStepFitted = false;
  let yStepFitted = false;
  if (xIsDiscrete && xHasGrouping) {
    const itemsPerGroup = nominalCount.group;
    const defaultGroupStep = itemsPerGroup * maxStepSize;
    const minGroupStep = Math.max(Math.ceil(MIN_GROUP_GAP_PX / stepPaddingVal), 2 * itemsPerGroup);
    const groupElasticX = {
      ...elasticParamsX,
      defaultStepSize: elasticParamsX.defaultStepSize * itemsPerGroup
    };
    const groupAxis2 = computeAxisStep(nominalCount.x, 0, subplotWidth, groupElasticX);
    const groupStep = Math.max(minGroupStep, Math.min(defaultGroupStep, groupAxis2.step));
    xStepSize = groupStep;
    xStepUnit = "group";
    xStepFitted = groupAxis2.fitted;
  } else if (xIsDiscrete || xContinuousAsDiscrete > 0) {
    xStepSize = Math.max(minStepVal, Math.min(maxStepSize, xAxis.step));
    xStepFitted = xAxis.fitted;
  } else {
    xStepSize = defaultStepSize;
  }
  if (yIsDiscrete && yHasGrouping) {
    const itemsPerGroup = nominalCount.group;
    const defaultGroupStep = itemsPerGroup * maxStepSize;
    const minGroupStep = Math.max(Math.ceil(MIN_GROUP_GAP_PX / stepPaddingVal), 2 * itemsPerGroup);
    const groupElasticY = {
      ...elasticParamsY,
      defaultStepSize: elasticParamsY.defaultStepSize * itemsPerGroup
    };
    const groupAxis2 = computeAxisStep(nominalCount.y, 0, subplotHeight, groupElasticY);
    const groupStep = Math.max(minGroupStep, Math.min(defaultGroupStep, groupAxis2.step));
    yStepSize = groupStep;
    yStepUnit = "group";
    yStepFitted = groupAxis2.fitted;
  } else if (yIsDiscrete || yContinuousAsDiscrete > 0) {
    yStepSize = Math.max(yMinStep, Math.min(yMaxStep, yAxis.step));
    yStepFitted = yAxis.fitted;
  } else {
    yStepSize = defaultStepSize;
  }
  for (const axis of ["x", "y"]) {
    const key = axis === "x" ? "xStep" : "yStep";
    const items = axis === "x" ? xTotalNominalCount || xContinuousAsDiscrete : yTotalNominalCount || yContinuousAsDiscrete;
    const step = axis === "x" ? xStepSize : yStepSize;
    if (items <= 0) {
      stage(key, "no bands", step, {}, "the axis is continuous: no step sizes it");
      continue;
    }
    const grouped = axis === "x" ? xIsDiscrete && xHasGrouping : yIsDiscrete && yHasGrouping;
    const span = axis === "x" ? subplotWidth : subplotHeight;
    const decision = axis === "x" ? xAxis : yAxis;
    if (grouped) {
      stage(key, "group step", step, { groups: axis === "x" ? nominalCount.x : nominalCount.y, lanes: nominalCount.group, span }, "one step holds a group of lanes: a house band per lane, held within the room the groups share");
      continue;
    }
    const perBand = span / items;
    const pressed = decision.step < defaultStepSize;
    const stretched = decision.budget > span + 0.5;
    stage(
      key,
      "bands in the span",
      decision.step,
      { bands: items, span, spanPerBand: r1(perBand), budget: r1(decision.budget), stretch: r1(decision.budget / span), fitted: decision.fitted },
      pressed && stretched ? "the house band would overrun the span: the span stretches by a power of the pressure, to its cap, and the step shrinks to share it" : pressed ? "the house band would overrun the span and the cap allows no stretch, so the step is the span per band" : decision.fitted ? "sparse bands grow toward the room the canvas leaves" : "the house band fits the span and keeps its size"
    );
    if (step !== decision.step) stage(key, "clamped", step, axis === "y" ? { min: yMinStep, max: yMaxStep } : { min: minStepVal, max: maxStepSize }, "held between the smallest readable step and the widest a band may be");
  }
  const fill = options.sparseFill;
  if (fill && true && facetCols === 1 && xTotalNominalCount > 0 && yTotalNominalCount === 0 && yContinuousAsDiscrete === 0) {
    const tuning = typeof fill === "object" ? fill : {};
    const share = Math.max(0, Math.min(1, tuning.share ?? SPARSE_FILL_SHARE));
    const room = options.bandStepFitCapacityX ?? defaultChartWidth;
    const tick = computeFontSizing(panelSide(subplotWidth, subplotHeight), { baseLabelFontSize: options.baseLabelFontSize, baseTitleFontSize: options.baseTitleFontSize }).tickBase;
    const gutter = VALUE_LABEL_CHARS[1] * tick * APPROX_CHAR_WIDTH_RATIO + TICK_ROOM;
    const grouped = xIsDiscrete && xHasGrouping;
    const bands = grouped ? nominalCount.x : xTotalNominalCount;
    const lanes = grouped ? nominalCount.group : 1;
    const cap = (options.sparseFillBars === false ? tuning.pointCap ?? SPARSE_FILL_POINT_CAP : tuning.barCap ?? SPARSE_FILL_BAR_CAP) * lanes;
    const want = Math.floor(Math.min(cap, Math.max(0, share * room - gutter) / bands));
    if (want > xStepSize) {
      const from = xStepSize;
      xStepSize = want;
      stage("xStep", "sparse fill", xStepSize, { from, bands, room: r1(room), gutter: r1(gutter), share, cap }, "few bands thicken until the drawing spans a share of the room the canvas leaves it, each band no wider than one mark reads");
    }
  }
  for (const axis of ["x", "y"]) {
    const need = options.labelStep?.[axis];
    const banded = axis === "x" ? xIsDiscrete || xContinuousAsDiscrete > 0 : yIsDiscrete || yContinuousAsDiscrete > 0;
    const step = axis === "x" ? xStepSize : yStepSize;
    if (!need || !banded || need <= step) continue;
    if (axis === "x") xStepSize = need;
    else yStepSize = need;
    stage(axis === "x" ? "xStep" : "yStep", "widened for value labels", need, { from: step }, "each band widens to hold its value label, into the room the canvas has");
  }
  for (const axis of ["x", "y"]) {
    const count = axis === "x" ? xContinuousAsDiscrete : yContinuousAsDiscrete;
    if (count <= 0) continue;
    const stepSize = axis === "x" ? xStepSize : yStepSize;
    const continuousSize = Math.round(stepSize * (count + 1));
    if (axis === "x") {
      subplotWidth = continuousSize;
    } else {
      subplotHeight = continuousSize;
    }
  }
  const maxSubplotW = (defaultChartWidth * maxStretchX - fixW) / facetCols - gapX;
  const maxSubplotH = (defaultChartHeight * maxStretchY - fixH) / facetRows - gapY;
  const budgetNote = "the plot may stretch only to the cap times the base, less the allowance; the bands share that";
  if (xTotalNominalCount > 0) {
    const divisor = xStepUnit === "group" ? nominalCount.x : xTotalNominalCount;
    const cap = Math.max(minStepVal, Math.floor(maxSubplotW / divisor));
    if (xStepSize > cap) {
      xStepSize = cap;
      stage("xStep", "stretch budget", cap, { budget: r1(maxSubplotW), bands: divisor, stretchCap: r1(maxStretchX), allowance: fixW }, budgetNote);
    }
  }
  if (xContinuousAsDiscrete > 0) {
    const cap = Math.max(minStepVal, Math.floor(maxSubplotW / (xContinuousAsDiscrete + 1)));
    if (xStepSize > cap) {
      xStepSize = cap;
      stage("xStep", "stretch budget", cap, { budget: r1(maxSubplotW), bands: xContinuousAsDiscrete + 1, stretchCap: r1(maxStretchX), allowance: fixW }, budgetNote);
    }
  }
  let rowNamesAboveFit;
  if (yTotalNominalCount > 0) {
    const divisor = yStepUnit === "group" ? nominalCount.y : yTotalNominalCount;
    if (rowNamesAbove) rowNamesAboveFit = Math.floor(maxSubplotH / divisor) >= yMinStep;
    const cap = Math.max(yStepUnit === "group" ? minStepVal : yMinStep, Math.floor(maxSubplotH / divisor));
    if (yStepSize > cap) {
      yStepSize = cap;
      stage("yStep", "stretch budget", cap, { budget: r1(maxSubplotH), bands: divisor, stretchCap: r1(maxStretchY), allowance: fixH }, budgetNote);
    }
  }
  if (yContinuousAsDiscrete > 0) {
    const cap = Math.max(minStepVal, Math.floor(maxSubplotH / (yContinuousAsDiscrete + 1)));
    if (yStepSize > cap) {
      yStepSize = cap;
      stage("yStep", "stretch budget", cap, { budget: r1(maxSubplotH), bands: yContinuousAsDiscrete + 1, stretchCap: r1(maxStretchY), allowance: fixH }, budgetNote);
    }
  }
  for (const axis of ["x", "y"]) {
    const count = axis === "x" ? xContinuousAsDiscrete : yContinuousAsDiscrete;
    if (count <= 0) continue;
    const stepSize = axis === "x" ? xStepSize : yStepSize;
    if (axis === "x") subplotWidth = Math.round(stepSize * (count + 1));
    else subplotHeight = Math.round(stepSize * (count + 1));
    stage(axis === "x" ? "width" : "height", "banded values", Math.round(stepSize * (count + 1)), { values: count, step: r1(stepSize) }, "a continuous field drawn in bands spans one step per value, plus one");
  }
  const isConnectedMark = typeof continuousMarkCrossSection === "object" && !!continuousMarkCrossSection.seriesCountAxis;
  const bothDiscreteConnected = isConnectedMark && xTotalNominalCount > 0 && yTotalNominalCount > 0 && !xHasGrouping && !yHasGrouping;
  if (bothDiscreteConnected && typeof continuousMarkCrossSection === "object") {
    const csX = continuousMarkCrossSection.x ?? 0;
    const csY = continuousMarkCrossSection.y ?? 0;
    if (csX > 0 && csY > 0) {
      const RUN_AR_CAP = 2;
      const runIsX = csX >= csY;
      const crossCS = runIsX ? csY : csX;
      const runBudget = runIsX ? Math.floor(maxSubplotW / xTotalNominalCount) : Math.floor(maxSubplotH / yTotalNominalCount);
      const cross = Math.max(
        minStepVal,
        Math.min(runIsX ? yStepSize : xStepSize, crossCS)
      );
      const ratio = Math.min(RUN_AR_CAP, Math.max(1, Math.max(csX, csY) / Math.min(csX, csY)));
      const run = Math.max(
        runIsX ? xStepSize : yStepSize,
        Math.min(runBudget, Math.round(cross * ratio))
      );
      if (runIsX) {
        xStepSize = run;
        yStepSize = cross;
      } else {
        yStepSize = run;
        xStepSize = cross;
      }
    }
  }
  let squaredCells = false;
  if (xTotalNominalCount > 0 && yTotalNominalCount > 0 && !xHasGrouping && !yHasGrouping && !bothDiscreteConnected) {
    const capX = Math.floor(maxSubplotW / xTotalNominalCount);
    const capY = Math.floor(maxSubplotH / yTotalNominalCount);
    const fill2 = Math.min(defaultChartWidth / xTotalNominalCount, defaultChartHeight / yTotalNominalCount);
    const growth = Math.min(1, Math.max(0, options.cellGrowth ?? 0));
    const generous = CELL_BAND_SIZE + Math.max(0, Math.min(fill2, CELL_BAND_SIZE * CELL_GROWTH_MAX) - CELL_BAND_SIZE) * growth;
    const wanted = Math.max(generous, Math.min(xStepSize, yStepSize));
    const square = Math.min(capX, capY, wanted);
    const widest = Math.max(xStepSize, yStepSize);
    if (square >= minStepVal && square * SQUARE_CELL_TOLERANCE >= widest) {
      xStepSize = square;
      yStepSize = square;
      squaredCells = true;
      for (const key of ["xStep", "yStep"]) stage(key, "square cells", square, { wanted, capX, capY }, "both axes banded: the marks are cells, pulled to one size so tones compare by area");
    }
  }
  if (subplotWidth > Math.round(maxSubplotW)) stage("width", "stretch budget", Math.round(maxSubplotW), { stretchCap: r1(maxStretchX), allowance: fixW, columns: facetCols, gap: gapX }, "held to the cap times the base, less the allowance and the gaps, shared by the columns");
  if (subplotHeight > Math.round(maxSubplotH)) stage("height", "stretch budget", Math.round(maxSubplotH), { stretchCap: r1(maxStretchY), allowance: fixH, rows: facetRows, gap: gapY }, "held to the cap times the base, less the allowance and the gaps, shared by the rows");
  subplotWidth = Math.min(subplotWidth, Math.round(maxSubplotW));
  subplotHeight = Math.min(subplotHeight, Math.round(maxSubplotH));
  if (xContinuousAsDiscrete > 0) xStepSize = Math.min(xStepSize, subplotWidth / (xContinuousAsDiscrete + 1));
  if (yContinuousAsDiscrete > 0) yStepSize = Math.min(yStepSize, subplotHeight / (yContinuousAsDiscrete + 1));
  const targetBandAR = options.targetBandAR;
  if (targetBandAR && targetBandAR > 0) {
    const xIsBanded = xTotalNominalCount > 0 || xContinuousAsDiscrete > 0;
    const yIsBanded = yTotalNominalCount > 0 || yContinuousAsDiscrete > 0;
    if (xIsBanded && !yIsBanded) {
      const actualBandAR = subplotHeight / xStepSize;
      if (actualBandAR > targetBandAR) {
        const idealH = xStepSize * targetBandAR;
        const blendedH = Math.exp(
          0.5 * Math.log(subplotHeight) + 0.5 * Math.log(idealH)
        );
        subplotHeight = Math.round(
          Math.max(minContinuousSizeY, Math.min(blendedH, subplotHeight))
        );
        stage("height", "band shape", subplotHeight, { bandRatio: r1(actualBandAR), target: targetBandAR, step: r1(xStepSize), ideal: r1(idealH) }, "bars taller than the target ratio of their step blend halfway toward it, in log space");
      }
    } else if (yIsBanded && !xIsBanded) {
      const actualBandAR = subplotWidth / yStepSize;
      if (actualBandAR > targetBandAR) {
        const idealW = yStepSize * targetBandAR;
        const blendedW = Math.exp(
          0.5 * Math.log(subplotWidth) + 0.5 * Math.log(idealW)
        );
        subplotWidth = Math.round(
          Math.max(minContinuousSizeX, Math.min(blendedW, subplotWidth))
        );
        stage("width", "band shape", subplotWidth, { bandRatio: r1(actualBandAR), target: targetBandAR, step: r1(yStepSize), ideal: r1(idealW) }, "bars longer than the target ratio of their step blend halfway toward it, in log space");
      }
    }
  }
  {
    const xBands = xTotalNominalCount > 0 && xContinuousAsDiscrete === 0 ? xStepUnit === "group" ? nominalCount.x : xTotalNominalCount : 0;
    const yBands = yTotalNominalCount > 0 && yContinuousAsDiscrete === 0 ? yStepUnit === "group" ? nominalCount.y : yTotalNominalCount : 0;
    const oneBanded = xBands > 0 && !yBands && yIsContinuousNonBanded || yBands > 0 && !xBands && xIsContinuousNonBanded;
    if (options.bandBalance !== false && true && oneBanded) {
      const xStats = xBands ? computeDiscreteLabelStats(channelSemantics.x?.field, table) : null;
      const yStats = yBands && !rowNamesAbove ? computeDiscreteLabelStats(channelSemantics.y?.field, table) : null;
      const plotW = (z) => xBands ? z.xStep * xBands : z.w;
      const plotH = (z) => yBands ? z.yStep * yBands : z.h;
      const gridW = (z) => facetCols * plotW(z) + (facetCols - 1) * gapX;
      const gridH = (z) => facetRows * plotH(z) + (facetRows - 1) * gapY;
      const fontsOf = (z) => computeFontSizing(panelSide(plotW(z), plotH(z)), { baseLabelFontSize: options.baseLabelFontSize, baseTitleFontSize: options.baseTitleFontSize });
      const nameFont = (step, z) => computeLabelSizing(step, true, { baseFont: fontsOf(z).tickBase, minFont: 6 });
      const px = (chars, font) => chars * font * APPROX_CHAR_WIDTH_RATIO;
      const titleLine = (z) => fontsOf(z).titleFontSize * 1.25 + 4;
      const beside = (z) => {
        const tick = fontsOf(z).tickBase;
        let lo = px(VALUE_LABEL_CHARS[0], tick), hi = px(VALUE_LABEL_CHARS[1], tick);
        if (yStats) {
          const font = nameFont(z.yStep, z).fontSize;
          const cap = Math.max(LABEL_ROOM_FLOOR, LABEL_ROOM_SHARE * plotW(z));
          lo = Math.min(cap, px(yStats.meanLen, font));
          hi = Math.min(cap, px(yStats.maxLen, font));
        }
        return { lo: lo + TICK_ROOM, hi: hi + TICK_ROOM + titleLine(z) + (facetRows > 1 ? titleLine(z) : 0) };
      };
      const below = (z) => {
        let lo = fontsOf(z).tickBase * 1.25, hi = lo;
        if (xStats) {
          const sizing = nameFont(z.xStep, z);
          const line = sizing.fontSize * 1.25;
          const cap = Math.max(LABEL_ROOM_FLOOR, LABEL_ROOM_SHARE * plotH(z));
          const mean = px(xStats.meanLen, sizing.fontSize), longest = px(xStats.maxLen, sizing.fontSize);
          if (sizing.labelAngle === -90) {
            lo = Math.min(cap, mean);
            hi = Math.min(cap, longest);
          } else {
            lo = mean <= z.xStep ? line : 2 * line;
            hi = longest <= z.xStep ? line : Math.max(2 * line, Math.min(cap, longest));
          }
        }
        return { lo: lo + TICK_ROOM, hi: hi + TICK_ROOM + titleLine(z) + (facetCols > 1 ? titleLine(z) : 0) };
      };
      const shapeOf = (z) => {
        const b = beside(z), u = below(z);
        return { lo: (gridW(z) + b.lo) / (gridH(z) + u.hi), hi: (gridW(z) + b.hi) / (gridH(z) + u.lo) };
      };
      const off = (z, range) => Math.abs(Math.log(shapeDivergence(shapeOf(z), range))) > 0.01;
      const panel = (total, n, gap) => (total - (n - 1) * gap) / n;
      const stepCeiling = (bands, budget, rows = false) => Math.min(
        Math.floor(budget / bands),
        Math.max(maxStepSize, Math.round(defaultStepSize * BALANCE_STEP_GROWTH)) + (rows ? rowRoom : 0)
      );
      const floorW = Math.max(Math.round(defaultChartWidth * BALANCE_SIDE_FLOOR / facetCols), minContinuousSizeX);
      const floorH = Math.max(Math.round(defaultChartHeight * BALANCE_SIDE_FLOOR / facetRows), minContinuousSizeY);
      const lean = (range, from) => {
        const z = { ...from };
        const wide = shapeDivergence(shapeOf(z), range) > 1;
        if (wide) {
          const wantH = () => panel((gridW(z) + beside(z).lo) / range.hi - below(z).hi, facetRows, gapY);
          if (yBands) z.yStep = Math.max(z.yStep, Math.min(stepCeiling(yBands, maxSubplotH, true), Math.ceil(wantH() / yBands)));
          else z.h = Math.max(z.h, Math.min(Math.round(maxSubplotH), Math.ceil(wantH())));
          if (yBands && off(z, range)) z.w = Math.min(z.w, Math.max(floorW, Math.floor(panel(range.hi * (gridH(z) + below(z).hi) - beside(z).lo, facetCols, gapX))));
        } else {
          const wantW = () => panel(range.lo * (gridH(z) + below(z).lo) - beside(z).hi, facetCols, gapX);
          if (xBands) z.xStep = Math.max(z.xStep, Math.min(stepCeiling(xBands, maxSubplotW), Math.ceil(wantW() / xBands)));
          else z.w = Math.max(z.w, Math.min(Math.round(maxSubplotW), Math.ceil(wantW())));
          if (xBands && off(z, range)) z.h = Math.min(z.h, Math.max(floorH, Math.floor(panel((gridW(z) + beside(z).hi) / range.lo - below(z).lo, facetRows, gapY))));
        }
        return z;
      };
      const natural = naturalAspectRange(
        { width: defaultChartWidth, height: defaultChartHeight },
        { x: maxStretchX, y: maxStretchY },
        { centre: options.targetAspect, spread: options.aspectTolerance }
      );
      const start = { w: subplotWidth, h: subplotHeight, xStep: xStepSize, yStep: yStepSize };
      if (off(start, natural)) {
        let range = natural;
        let tier = "its own range";
        let next = lean(natural, start);
        if (off(next, natural)) {
          range = widenRange(natural, FALLBACK_WIDEN);
          tier = "the looser range round its base";
          next = lean(range, start);
        }
        const shape = shapeOf(start);
        const read = { shape: `${r1(shape.lo)}\u2013${r1(shape.hi)}`, range: `${r1(range.lo)}\u2013${r1(range.hi)}`, columns: facetCols, rows: facetRows };
        const note = `with the labels it cannot drop, the chart fell outside the shapes its base takes on its own; it leans back to the nearer end of ${tier}, by its free sides`;
        if (next.xStep !== xStepSize) {
          xStepSize = next.xStep;
          stage("xStep", "band balance", xStepSize, read, note);
        }
        if (next.yStep !== yStepSize) {
          yStepSize = next.yStep;
          stage("yStep", "band balance", yStepSize, read, note);
        }
        if (next.w !== subplotWidth) {
          subplotWidth = next.w;
          stage("width", "band balance", subplotWidth, read, note);
        }
        if (next.h !== subplotHeight) {
          subplotHeight = next.h;
          stage("height", "band balance", subplotHeight, read, note);
        }
      }
    }
  }
  const given = options.canvasTreatment?.plotSpace;
  if (given && true && facetCols === 1 && facetRows === 1) {
    const note = "the room the box leaves once what is around the chart is settled";
    if (given.width && xIsContinuousNonBanded) {
      subplotWidth = Math.max(minContinuousSizeX, Math.round(given.width));
      stage("width", "given space", subplotWidth, { given: r1(given.width) }, note);
    }
    if (given.height && yIsContinuousNonBanded) {
      subplotHeight = Math.max(minContinuousSizeY, Math.round(given.height));
      stage("height", "given space", subplotHeight, { given: r1(given.height) }, note);
    }
  }
  if (idealAspect !== void 0 && true && facetCols === 1 && facetRows === 1 && xIsContinuousNonBanded && yIsContinuousNonBanded) {
    const SOFT_AR_MARGIN = 1.15;
    const refitted = Boolean(options.canvasTreatment?.contain || options.canvasTreatment?.plotSpace);
    if (lockAspect) {
      const lockedW = Math.min(subplotWidth, subplotHeight * idealAspect);
      const nextW = Math.max(minContinuousSizeX, Math.round(lockedW));
      const nextH = Math.max(minContinuousSizeY, Math.round(lockedW / idealAspect));
      if (nextW !== subplotWidth) {
        subplotWidth = nextW;
        stage("width", "equal axes", subplotWidth, { aspect: r1(idealAspect) }, "equal axes lock the plot to equal pixels per data unit");
      }
      if (nextH !== subplotHeight) {
        subplotHeight = nextH;
        stage("height", "equal axes", subplotHeight, { aspect: r1(idealAspect) }, "equal axes lock the plot to equal pixels per data unit");
      }
    } else if (refitted) {
      const baseAR = options.boxAspect ?? defaultChartWidth / Math.max(1, defaultChartHeight);
      const currentAR = subplotWidth / Math.max(1, subplotHeight);
      const maxAR = Math.max(idealAspect, baseAR) * SOFT_AR_MARGIN;
      const minAR = Math.min(idealAspect, baseAR) / SOFT_AR_MARGIN;
      if (currentAR > maxAR) {
        const nextW = Math.max(minContinuousSizeX, Math.round(subplotHeight * maxAR));
        if (nextW !== subplotWidth) {
          subplotWidth = nextW;
          stage("width", "aspect guard", subplotWidth, { idealAspect: r1(idealAspect), baseAR: r1(baseAR), maxAR: r1(maxAR) }, "holds the plot within its banked-to-canvas aspect band after furniture refit");
        }
      } else if (currentAR < minAR) {
        const nextH = Math.max(minContinuousSizeY, Math.round(subplotWidth / minAR));
        if (nextH !== subplotHeight) {
          subplotHeight = nextH;
          stage("height", "aspect guard", subplotHeight, { idealAspect: r1(idealAspect), baseAR: r1(baseAR), minAR: r1(minAR) }, "holds the plot within its banked-to-canvas aspect band after furniture refit");
        }
      }
    }
  }
  const statedShape = askedBounds(options.plotAspect);
  const holdShape = (bounds, grows, rule, note) => {
    const xFree = xIsContinuousNonBanded, yFree = yIsContinuousNonBanded;
    const bandsOf = (total, unit, groups) => unit === "group" ? groups : total;
    const xBands = xFree || xContinuousAsDiscrete > 0 ? 0 : bandsOf(xTotalNominalCount, xStepUnit, nominalCount.x);
    const yBands = yFree || yContinuousAsDiscrete > 0 ? 0 : bandsOf(yTotalNominalCount, yStepUnit, nominalCount.y);
    const xLength = xBands ? xStepSize * xBands : subplotWidth;
    const yLength = yBands ? yStepSize * yBands : subplotHeight;
    if (!(xLength > 0) || !(yLength > 0)) return;
    const ratio = xLength / yLength;
    const read = { ratio: r1(ratio), min: r1(bounds.lo), max: bounds.hi === Infinity ? "open" : r1(bounds.hi) };
    const restep = (step, first, length, bands) => first !== void 0 && step > first ? Math.max(first, Math.floor(length / bands)) : step;
    if (ratio > bounds.hi) {
      if (xFree) subplotWidth = Math.max(minContinuousSizeX, Math.round(yLength * bounds.hi));
      else if (grows && yFree) subplotHeight = Math.min(Math.round(maxSubplotH), Math.max(subplotHeight, Math.ceil(xLength / bounds.hi)));
      else if (xBands) xStepSize = restep(xStepSize, bounds.xStep, yLength * bounds.hi, xBands);
    } else if (ratio < bounds.lo) {
      if (yFree) subplotHeight = Math.max(minContinuousSizeY, Math.round(xLength / bounds.lo));
      else if (grows && xFree) subplotWidth = Math.min(Math.round(maxSubplotW), Math.max(subplotWidth, Math.ceil(yLength * bounds.lo)));
      else if (yBands) yStepSize = restep(yStepSize, bounds.yStep, xLength / bounds.lo, yBands);
    }
    if (subplotWidth !== xLength && xFree) stage("width", rule, subplotWidth, read, note);
    if (subplotHeight !== yLength && yFree) stage("height", rule, subplotHeight, read, note);
    if (xBands && xStepSize * xBands !== xLength) stage("xStep", rule, xStepSize, read, note);
    if (yBands && yStepSize * yBands !== yLength) stage("yStep", rule, yStepSize, read, note);
  };
  if (!lockAspect) {
    if (statedShape) holdShape(statedShape, true, "stated shape", "held inside the plot shape the author or house states, by the plot's free sides");
    else if (options.shapeHold) holdShape(options.shapeHold, false, "shape hold", "laid out again for its measured furniture, the plot keeps the shape of its first layout or its base; the room it frees is left unused");
  }
  const xRuler = xTotalNominalCount === 0 && (effectiveTypes.x === "temporal" || effectiveTypes.x === "quantitative");
  const xHasDiscreteItems = !declaration.binnedAxes?.x && !xRuler && (xTotalNominalCount > 0 || xContinuousAsDiscrete > 0);
  const yHasDiscreteItems = !declaration.binnedAxes?.y && (yTotalNominalCount > 0 || yContinuousAsDiscrete > 0);
  const fontSizing = computeFontSizing(panelSide(subplotWidth, subplotHeight), {
    baseLabelFontSize: options.baseLabelFontSize,
    baseTitleFontSize: options.baseTitleFontSize
  });
  const labelOpts = { baseFont: fontSizing.tickBase, minFont: options.minLabelFontSize ?? 6 };
  let xLabel = computeLabelSizing(xStepSize, xHasDiscreteItems, labelOpts);
  let yLabel = computeLabelSizing(yStepSize, yHasDiscreteItems, labelOpts);
  if (xHasDiscreteItems) {
    const xf = channelSemantics.x?.field;
    const xt = effectiveTypes.x || channelSemantics.x?.type;
    const stats = computeDiscreteLabelStats(xf, table);
    if (stats) {
      const numericLike = xt === "quantitative" || stats.allNumeric;
      let labelPx = stats.maxLen * xLabel.fontSize * APPROX_CHAR_WIDTH_RATIO;
      const fewShortStrings = !numericLike && stats.count <= VL_SHORT_DISCRETE_CATEGORY_COUNT && stats.maxLen <= VL_SHORT_DISCRETE_LABEL_MAX_LEN;
      if (fewShortStrings || numericLike && labelPx <= xStepSize) {
        if (labelPx > xStepSize) {
          const desiredStep = Math.ceil(labelPx) + 6;
          const cap = Math.max(minStepVal, Math.floor(maxSubplotW / stats.count));
          if (desiredStep <= cap) {
            xStepSize = Math.max(xStepSize, desiredStep);
            stage("xStep", "room for names", xStepSize, { widestName: r1(labelPx), wanted: desiredStep, cap }, "a few short names read straight, so the band widens to hold the widest with a gap, within the stretch budget");
            if (squaredCells && yStepSize < xStepSize && xStepSize <= Math.floor(maxSubplotH / yTotalNominalCount)) {
              yStepSize = xStepSize;
              stage("yStep", "square cells", yStepSize, { columns: xStepSize }, "the columns widened for their names, so the rows widen with them and the cells stay square");
            }
            xLabel = computeLabelSizing(xStepSize, xHasDiscreteItems, labelOpts);
            labelPx = stats.maxLen * xLabel.fontSize * APPROX_CHAR_WIDTH_RATIO;
          }
        }
        if (labelPx <= xStepSize) {
          xLabel = {
            ...xLabel,
            labelAngle: 0,
            labelAlign: "center",
            labelBaseline: "top"
          };
        } else {
          xLabel = {
            ...xLabel,
            labelAngle: -90,
            labelAlign: "right",
            labelBaseline: "middle"
          };
        }
      } else if (numericLike && labelPx > xStepSize && xLabel.labelAngle === void 0) {
        xLabel = {
          ...xLabel,
          labelAngle: -90,
          labelAlign: "right",
          labelBaseline: "middle"
        };
      }
    }
  }
  if (yHasDiscreteItems) {
    const yf = channelSemantics.y?.field;
    const yt = effectiveTypes.y || channelSemantics.y?.type;
    if (discreteYAxisShouldUseHorizontalLabels(yf, yt, table)) {
      yLabel = {
        ...yLabel,
        labelAngle: 0,
        labelAlign: "right",
        labelBaseline: "middle"
      };
    }
  }
  const unifiedTickFont = Math.min(xLabel.fontSize, yLabel.fontSize);
  if (xLabel.fontSize !== unifiedTickFont) xLabel = { ...xLabel, fontSize: unifiedTickFont };
  if (yLabel.fontSize !== unifiedTickFont) yLabel = { ...yLabel, fontSize: unifiedTickFont };
  return {
    subplotWidth,
    subplotHeight,
    xStep: xStepSize,
    yStep: yStepSize,
    ...rowNamesAboveFit !== void 0 ? { rowNamesAboveFit } : {},
    ...idealAspect !== void 0 ? { idealAspect } : {},
    xStepUnit,
    yStepUnit,
    xStepFitted,
    yStepFitted,
    xContinuousAsDiscrete,
    yContinuousAsDiscrete,
    xNominalCount: xTotalNominalCount,
    yNominalCount: yTotalNominalCount,
    xLabel,
    yLabel,
    titleFontSize: fontSizing.titleFontSize,
    legendFontSize: fontSizing.legendFontSize,
    tickBase: fontSizing.tickBase,
    stepPadding: stepPaddingVal,
    facet: facetCols > 1 || facetRows > 1 ? {
      columns: facetCols,
      rows: facetRows,
      subplotWidth,
      subplotHeight
    } : void 0,
    effectiveFacetGap: gapX,
    truncations: [],
    // Overflow truncations are handled by filterOverflow
    trace
  };
}
function countDistinctSeries(channelSemantics, data) {
  const seriesFields = [];
  const colorField = channelSemantics.color?.field;
  const detailField = channelSemantics.detail?.field;
  if (colorField) seriesFields.push(colorField);
  if (detailField && detailField !== colorField) seriesFields.push(detailField);
  if (seriesFields.length === 0) return 1;
  const seriesKeys = /* @__PURE__ */ new Set();
  for (const row of data) {
    const key = seriesFields.map((f) => String(row[f] ?? "")).join("\0");
    seriesKeys.add(key);
  }
  return seriesKeys.size;
}
function computeBankingAR(xValues, yValues, xDomain, yDomain, seriesKeys, isConnected) {
  const MIN_AR = 0.5;
  const MAX_AR = 3;
  const xRange = xDomain[1] - xDomain[0];
  const yRange = yDomain[1] - yDomain[0];
  if (xRange <= 0 || yRange <= 0) return 1;
  if (!isConnected) {
    const n = xValues.length;
    let sumX = 0, sumY = 0;
    for (let i = 0; i < n; i++) {
      sumX += (xValues[i] - xDomain[0]) / xRange;
      sumY += (yValues[i] - yDomain[0]) / yRange;
    }
    const meanX = sumX / n;
    const meanY = sumY / n;
    let varX = 0, varY = 0;
    for (let i = 0; i < n; i++) {
      const dx = (xValues[i] - xDomain[0]) / xRange - meanX;
      const dy = (yValues[i] - yDomain[0]) / yRange - meanY;
      varX += dx * dx;
      varY += dy * dy;
    }
    const sdX = Math.sqrt(varX / n);
    const sdY = Math.sqrt(varY / n);
    if (sdY <= 0) return MAX_AR;
    if (sdX <= 0) return MIN_AR;
    const sdRatio = sdX / sdY;
    const ar2 = sdRatio > 1 ? 1 + (sdRatio - 1) * 0.3 : 1 - (1 - sdRatio) * 0.3;
    return Math.min(MAX_AR, Math.max(MIN_AR, ar2));
  }
  const seriesMap = /* @__PURE__ */ new Map();
  for (let i = 0; i < xValues.length; i++) {
    const key = seriesKeys[i];
    let arr = seriesMap.get(key);
    if (!arr) {
      arr = [];
      seriesMap.set(key, arr);
    }
    arr.push({ x: xValues[i], y: yValues[i] });
  }
  for (const pts of seriesMap.values()) {
    pts.sort((a, b) => a.x - b.x);
  }
  const scaleMedians = [];
  let maxSeriesLen = 0;
  for (const pts of seriesMap.values()) {
    if (pts.length > maxSeriesLen) maxSeriesLen = pts.length;
  }
  const maxScale = Math.max(0, Math.floor(Math.log2(maxSeriesLen)) - 1);
  for (let scale = 0; scale <= maxScale; scale++) {
    const windowSize = 1 << scale;
    const absSlopes = [];
    for (const pts of seriesMap.values()) {
      const n = pts.length;
      if (n < 2) continue;
      const smoothed = [];
      for (let i = 0; i < n; i += windowSize) {
        const end = Math.min(i + windowSize, n);
        let sx = 0, sy = 0;
        for (let j = i; j < end; j++) {
          sx += pts[j].x;
          sy += pts[j].y;
        }
        const cnt = end - i;
        smoothed.push({ x: sx / cnt, y: sy / cnt });
      }
      for (let i = 1; i < smoothed.length; i++) {
        const dx = (smoothed[i].x - smoothed[i - 1].x) / xRange;
        const dy = (smoothed[i].y - smoothed[i - 1].y) / yRange;
        if (dx === 0) continue;
        absSlopes.push(Math.abs(dy / dx));
      }
    }
    if (absSlopes.length === 0) continue;
    absSlopes.sort((a, b) => a - b);
    const mid = absSlopes.length >> 1;
    const median = absSlopes.length % 2 === 1 ? absSlopes[mid] : (absSlopes[mid - 1] + absSlopes[mid]) / 2;
    if (median > 0) {
      scaleMedians.push(median);
    }
  }
  if (scaleMedians.length === 0) return 1;
  let logSum = 0;
  for (const m of scaleMedians) {
    logSum += Math.log(m);
  }
  const combinedSlope = Math.exp(logSum / scaleMedians.length);
  if (combinedSlope <= 0) return MAX_AR;
  const ar = Math.max(1, combinedSlope);
  return Math.min(MAX_AR, Math.max(MIN_AR, ar));
}
function computeChannelBudgets(channelSemantics, declaration, data, canvasSize, options) {
  const {
    minStep: minStepVal = DEFAULT_MIN_STEP,
    stepPadding: stepPaddingVal = 0.1,
    maxColorValues: maxColorVal = 24
  } = options;
  const { x: maxStretchX, y: maxStretchY } = resolveStretchCaps(options);
  const fixW = options.facetFixedPadding?.width ?? 0;
  const fixH = options.facetFixedPadding?.height ?? 0;
  const gap = options.facetGap ?? 0;
  const isDiscreteType = (t) => t === "nominal" || t === "ordinal";
  const effectiveType = (ch) => declaration.resolvedTypes?.[ch] ?? channelSemantics[ch]?.type;
  const facetGrid = computeFacetGrid(
    channelSemantics,
    declaration,
    data,
    canvasSize,
    options
  );
  const facetCols = facetGrid?.columns ?? 1;
  const facetRows = facetGrid?.rows ?? 1;
  const maxSubplotW = Math.max(
    options.minSubplotSize ?? 60,
    (canvasSize.width * maxStretchX - fixW) / facetCols - gap
  );
  const maxSubplotH = Math.max(
    options.minSubplotSize ?? 60,
    (canvasSize.height * maxStretchY - fixH) / facetRows - gap
  );
  const groupField = channelSemantics.group?.field;
  let groupCount = 0;
  let groupAxis;
  if (groupField) {
    groupCount = new Set(data.map((r) => r[groupField])).size;
    if (isDiscreteType(effectiveType("x"))) groupAxis = "x";
    else if (isDiscreteType(effectiveType("y"))) groupAxis = "y";
  }
  const xGroupMultiplier = groupAxis === "x" && groupCount > 1 ? groupCount : 1;
  const yGroupMultiplier = groupAxis === "y" && groupCount > 1 ? groupCount : 1;
  const MIN_GROUP_GAP_PX = 3;
  const xMinGroupStep = xGroupMultiplier > 1 ? Math.max(Math.ceil(MIN_GROUP_GAP_PX / stepPaddingVal), 2 * xGroupMultiplier) : minStepVal;
  const yMinGroupStep = yGroupMultiplier > 1 ? Math.max(Math.ceil(MIN_GROUP_GAP_PX / stepPaddingVal), 2 * yGroupMultiplier) : minStepVal;
  let maxXToKeep = Math.floor(maxSubplotW / xMinGroupStep);
  let maxYToKeep = Math.floor(maxSubplotH / yMinGroupStep);
  if (facetGrid) {
    const canvasXCap = Math.max(1, Math.floor(canvasSize.width / xMinGroupStep));
    const canvasYCap = Math.max(1, Math.floor(canvasSize.height / yMinGroupStep));
    if (maxXToKeep > canvasXCap || maxYToKeep > canvasYCap) {
      maxXToKeep = Math.min(maxXToKeep, canvasXCap);
      maxYToKeep = Math.min(maxYToKeep, canvasYCap);
      const colField = channelSemantics.column?.field;
      const rowField = channelSemantics.row?.field;
      const colCount = colField ? new Set(data.map((r) => r[colField])).size : 0;
      if (colCount > 1 && !rowField) {
        const tighterW = Math.max(
          options.minSubplotSize ?? 60,
          maxXToKeep * xMinGroupStep
        );
        const totalW = canvasSize.width * maxStretchX - fixW;
        const totalH = canvasSize.height * maxStretchY - fixH;
        const revisedMaxCols = Math.max(1, Math.floor(
          totalW / (tighterW + gap)
        ));
        const revisedMaxRows = Math.max(1, Math.floor(
          totalH / ((options.minSubplotSize ?? 60) + gap)
        ));
        const maxTotal = revisedMaxCols * revisedMaxRows;
        const effectiveCount = Math.min(colCount, maxTotal);
        const visRows = Math.ceil(effectiveCount / revisedMaxCols);
        const visCols = Math.ceil(effectiveCount / visRows);
        facetGrid.columns = visCols;
        facetGrid.rows = visRows;
        facetGrid.maxColumnValues = maxTotal;
      }
    }
  }
  const maxValues = {
    x: maxXToKeep,
    y: maxYToKeep,
    column: facetGrid?.maxColumnValues ?? Infinity,
    row: facetGrid?.maxRowValues ?? Infinity,
    color: maxColorVal
  };
  return { maxValues, facetGrid };
}
function computeFacetGrid(channelSemantics, declaration, data, canvasSize, options) {
  const { x: msX, y: msY } = resolveStretchCaps(options);
  const fixW = options.facetFixedPadding?.width ?? 0;
  const fixH = options.facetFixedPadding?.height ?? 0;
  const gap = options.facetGap ?? 0;
  const minStep = options.minStep ?? DEFAULT_MIN_STEP;
  const stepPadding = options.stepPadding ?? 0.1;
  const baseMinSubplot = options.minSubplotSize ?? 60;
  const isDiscreteType = (t) => t === "nominal" || t === "ordinal";
  const maxW = canvasSize.width * msX - fixW;
  const maxH = canvasSize.height * msY - fixH;
  const MIN_GROUP_GAP_PX = 3;
  const groupField = channelSemantics.group?.field;
  let groupCount = 0;
  let groupAxis;
  if (groupField) {
    groupCount = new Set(data.map((r) => r[groupField])).size;
    const xType = declaration.resolvedTypes?.x ?? channelSemantics.x?.type;
    const yType = declaration.resolvedTypes?.y ?? channelSemantics.y?.type;
    if (isDiscreteType(xType)) groupAxis = "x";
    else if (isDiscreteType(yType)) groupAxis = "y";
  }
  let minSubplotWidth = baseMinSubplot;
  let minSubplotHeight = baseMinSubplot;
  const LOG_PX_PER_DECADE_FACET = 40;
  for (const axis of ["x", "y"]) {
    const cs = channelSemantics[axis];
    if (!cs?.field || !cs.scaleType) continue;
    if (cs.scaleType !== "log" && cs.scaleType !== "symlog") continue;
    const vals = data.map((r) => r[cs.field]).filter((v) => typeof v === "number" && v > 0 && isFinite(v));
    if (vals.length < 2) continue;
    const decades = Math.log10(Math.max(...vals)) - Math.log10(Math.min(...vals));
    const needed = Math.ceil(Math.max(1, decades)) * LOG_PX_PER_DECADE_FACET;
    if (axis === "x") minSubplotWidth = Math.max(minSubplotWidth, needed);
    else minSubplotHeight = Math.max(minSubplotHeight, needed);
  }
  for (const axis of ["x", "y"]) {
    const cs = channelSemantics[axis];
    if (!cs?.field) continue;
    const effectiveType = declaration.resolvedTypes?.[axis] ?? cs.type;
    const isBanded = declaration.axisFlags?.[axis]?.banded === true;
    if (!isDiscreteType(effectiveType) && !isBanded) continue;
    const valueCount = new Set(data.map((r) => r[cs.field])).size;
    const axisGroupCount = groupAxis === axis && groupCount > 1 ? groupCount : 1;
    const maxDim = axis === "x" ? maxW : maxH;
    let perCategoryStep;
    if (axisGroupCount > 1) {
      const minGroupStep = Math.max(
        Math.ceil(MIN_GROUP_GAP_PX / stepPadding),
        2 * axisGroupCount
      );
      perCategoryStep = Math.max(minStep * axisGroupCount, minGroupStep);
    } else {
      perCategoryStep = minStep;
    }
    const dataDrivenMin = Math.min(perCategoryStep * valueCount, maxDim);
    const minDim = Math.max(baseMinSubplot, dataDrivenMin);
    if (axis === "x") {
      minSubplotWidth = minDim;
    } else {
      minSubplotHeight = minDim;
    }
  }
  const xIsCont = (() => {
    const cs = channelSemantics.x;
    if (!cs?.field) return false;
    const t = declaration.resolvedTypes?.x ?? cs.type;
    return !isDiscreteType(t) && !(declaration.axisFlags?.x?.banded === true);
  })();
  const yIsCont = (() => {
    const cs = channelSemantics.y;
    if (!cs?.field) return false;
    const t = declaration.resolvedTypes?.y ?? cs.type;
    return !isDiscreteType(t) && !(declaration.axisFlags?.y?.banded === true);
  })();
  if (xIsCont && yIsCont) {
    const xCS = channelSemantics.x;
    const yCS = channelSemantics.y;
    if (xCS?.field && yCS?.field) {
      const isTempX = (declaration.resolvedTypes?.x ?? xCS.type) === "temporal";
      const isTempY = (declaration.resolvedTypes?.y ?? yCS.type) === "temporal";
      const cmcs = options.continuousMarkCrossSection;
      const isConn = typeof cmcs === "object" && !!cmcs.seriesCountAxis;
      const xNum = [];
      const yNum = [];
      const sKeys = [];
      const sFields = [];
      const colF = channelSemantics.column?.field;
      const rowF = channelSemantics.row?.field;
      if (colF) sFields.push(colF);
      if (rowF) sFields.push(rowF);
      const cf = channelSemantics.color?.field;
      const df = channelSemantics.detail?.field;
      if (cf) sFields.push(cf);
      if (df && df !== cf) sFields.push(df);
      for (const row of data) {
        const xv = row[xCS.field];
        const yv = row[yCS.field];
        if (xv == null || yv == null) continue;
        const xn = isTempX ? +new Date(xv) : +xv;
        const yn = isTempY ? +new Date(yv) : +yv;
        if (isNaN(xn) || isNaN(yn)) continue;
        xNum.push(xn);
        yNum.push(yn);
        sKeys.push(sFields.length > 0 ? sFields.map((f) => String(row[f] ?? "")).join("\0") : "");
      }
      if (xNum.length > 1) {
        const xMin = Math.min(...xNum);
        const xMax = Math.max(...xNum);
        const yMin = Math.min(...yNum);
        const yMax = Math.max(...yNum);
        const xDom = [xMin, xMax];
        const yDom = [yMin, yMax];
        if (xCS.zero?.zero) {
          if (xDom[0] > 0) xDom[0] = 0;
          if (xDom[1] < 0) xDom[1] = 0;
        }
        if (yCS.zero?.zero) {
          if (yDom[0] > 0) yDom[0] = 0;
          if (yDom[1] < 0) yDom[1] = 0;
        }
        const ar = computeBankingAR(xNum, yNum, xDom, yDom, sKeys, isConn);
        if (ar >= 1) {
          minSubplotWidth = Math.max(
            minSubplotWidth,
            Math.round(baseMinSubplot * Math.min(ar, msX))
          );
          minSubplotHeight = Math.max(minSubplotHeight, baseMinSubplot);
        } else {
          minSubplotWidth = Math.max(minSubplotWidth, baseMinSubplot);
          minSubplotHeight = Math.max(
            minSubplotHeight,
            Math.round(baseMinSubplot * Math.min(1 / ar, msY))
          );
        }
      }
    }
  }
  const effectiveW = maxW;
  const effectiveH = maxH;
  const maxFacetColumns = Math.max(1, Math.floor(
    effectiveW / (minSubplotWidth + gap)
  ));
  const maxFacetRows = Math.max(1, Math.floor(
    effectiveH / (minSubplotHeight + gap)
  ));
  const colField = channelSemantics.column?.field;
  const rowField = channelSemantics.row?.field;
  if (!colField && !rowField) return void 0;
  const colCount = colField ? new Set(data.map((r) => r[colField])).size : 0;
  const rowCount = rowField ? new Set(data.map((r) => r[rowField])).size : 0;
  if (colCount === 0 && rowCount === 0) return void 0;
  const forcedCols = options.facetColumns != null && options.facetColumns >= 1 ? Math.min(Math.max(1, Math.floor(options.facetColumns)), Math.max(1, colCount)) : void 0;
  if (colCount > 0 && rowCount === 0) {
    if (forcedCols != null) {
      const nRows2 = Math.ceil(colCount / forcedCols);
      return {
        columns: forcedCols,
        rows: nRows2,
        maxColumnValues: forcedCols * nRows2,
        maxRowValues: Math.max(maxFacetRows, nRows2)
      };
    }
    if (colCount <= maxFacetColumns) {
      return {
        columns: colCount,
        rows: 1,
        maxColumnValues: colCount,
        maxRowValues: maxFacetRows
      };
    }
    let nCols = maxFacetColumns;
    let nRows = Math.ceil(colCount / nCols);
    while (nCols > 2 && colCount % nCols === 1) {
      nCols--;
      nRows = Math.ceil(colCount / nCols);
    }
    const visRows = Math.min(nRows, maxFacetRows);
    const maxTotal = nCols * visRows;
    return {
      columns: nCols,
      rows: visRows,
      maxColumnValues: maxTotal,
      maxRowValues: maxFacetRows
    };
  }
  return {
    columns: Math.max(1, Math.min(colCount, maxFacetColumns)),
    rows: Math.max(1, Math.min(rowCount, maxFacetRows)),
    maxColumnValues: maxFacetColumns,
    maxRowValues: maxFacetRows
  };
}

// src/core/title-fit.ts
var MIN_HEADLINE_SCALE = 0.82;
function fullestLines(text, count, block, shortest, fontSize, measure2) {
  const words = text.split(/\s+/).filter(Boolean);
  const n = words.length;
  if (count < 1 || count > n) return void 0;
  const widths = /* @__PURE__ */ new Map();
  const widthOf = (from2, to) => {
    const key = `${from2}:${to}`;
    let width = widths.get(key);
    if (width === void 0) widths.set(key, width = measure2(words.slice(from2, to).join(" "), fontSize));
    return width;
  };
  const cost = Array.from({ length: count + 1 }, () => new Array(n + 1).fill(Infinity));
  const from = Array.from({ length: count + 1 }, () => new Array(n + 1).fill(-1));
  cost[0][0] = 0;
  for (let k = 1; k <= count; k++) {
    const last = k === count;
    for (let j = last ? n : k; j <= n - (count - k); j++) {
      for (let i = k - 1; i < j; i++) {
        if (cost[k - 1][i] === Infinity) continue;
        const width = widthOf(i, j);
        if (width > block || last && width < shortest) continue;
        const c = cost[k - 1][i] + (last ? 0 : (block - width) ** 2);
        if (c < cost[k][j]) {
          cost[k][j] = c;
          from[k][j] = i;
        }
      }
    }
  }
  if (cost[count][n] === Infinity) return void 0;
  const out = [];
  for (let k = count, j = n; k > 0; j = from[k][j], k--) out.unshift(words.slice(from[k][j], j).join(" "));
  return out;
}
function filledLines(text, block, fontSize, measure2) {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [text];
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && measure2(candidate, fontSize) > block) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  const shortest = block * WIDOW_SHARE;
  if (lines.length >= 2 && measure2(lines[lines.length - 1], fontSize) < shortest) {
    return fullestLines(text, lines.length, block, shortest, fontSize, measure2) ?? lines;
  }
  return lines;
}
var WIDOW_SHARE = 1 / 3;
var MIN_PLOT_HEIGHT = 80;
function plotHeightAfter(height, px) {
  return Math.max(MIN_PLOT_HEIGHT, height - px);
}
function fitHeadlineText(text, block, fontSize, deckFontSize, measure2) {
  if (measure2(text, fontSize) <= block) return void 0;
  const smaller = Math.max(Math.round(fontSize * MIN_HEADLINE_SCALE), deckFontSize + 1);
  if (smaller < fontSize && measure2(text, smaller) <= block) return { smaller, fontSize: smaller, taken: 0 };
  const own = filledLines(text, block, fontSize, measure2);
  const down = smaller < fontSize ? filledLines(text, block, smaller, measure2) : own;
  const size = down.length < own.length ? smaller : fontSize;
  const lines = size === fontSize ? own : down;
  if (lines.length < 2) return void 0;
  return { smaller, ...size < fontSize ? { fontSize: size } : {}, lines, taken: Math.round((lines.length - 1) * size * 1.3) };
}
function fitDeckText(text, block, fontSize, measure2) {
  if (measure2(text, fontSize) <= block) return void 0;
  const lines = filledLines(text, block, fontSize, measure2);
  if (lines.length < 2) return void 0;
  return { lines, taken: Math.round((lines.length - 1) * fontSize * 1.3) };
}

// src/core/ruler.ts
var E10 = Math.sqrt(50);
var E5 = Math.sqrt(10);
var E2 = Math.SQRT2;
function tickIncrement(start, stop, count) {
  const step = (stop - start) / Math.max(0, count);
  const power = Math.floor(Math.log10(step));
  const error = step / 10 ** power;
  const factor = error >= E10 ? 10 : error >= E5 ? 5 : error >= E2 ? 2 : 1;
  return power >= 0 ? factor * 10 ** power : -(10 ** -power) / factor;
}
function niceTicks(start, stop, count) {
  if (!(count > 0)) return [];
  if (start === stop) return [start];
  const step = tickIncrement(start, stop, count);
  if (!Number.isFinite(step) || step === 0) return [];
  return multiples(start, stop, step);
}
function multiples(start, stop, step) {
  const out = [];
  if (step < 0) {
    const inc = -step;
    let i1 = Math.round(start * inc);
    let i2 = Math.round(stop * inc);
    if (i1 / inc < start) i1 += 1;
    if (i2 / inc > stop) i2 -= 1;
    for (let i = i1; i <= i2; i += 1) out.push(i / inc);
  } else {
    let i1 = Math.round(start / step);
    let i2 = Math.round(stop / step);
    if (i1 * step < start) i1 += 1;
    if (i2 * step > stop) i2 -= 1;
    for (let i = i1; i <= i2; i += 1) out.push(i * step);
  }
  return out;
}

// src/core/header-gaps.ts
var KEY_STACK_GAP_EM = 0.6;
var KEY_ROW_GAP_EM = 2.25;
var EASE = { from: 100, to: 500, least: 0.7, most: 1.3 };
var GAP_FLOOR = 4;
function gapEase(plotSide) {
  if (!plotSide || !Number.isFinite(plotSide)) return 1;
  const t = Math.min(1, Math.max(0, (plotSide - EASE.from) / (EASE.to - EASE.from)));
  return EASE.least + (EASE.most - EASE.least) * t * t * (3 - 2 * t);
}
function gapPx(em, labelFontSize, plotSide, floor = GAP_FLOOR, scale = 1) {
  return Math.max(floor, Math.round(em * labelFontSize * gapEase(plotSide) * scale));
}
function keyStackGap(labelFontSize, plotSide, spec, scale = 1) {
  return gapPx(spec?.stack ?? KEY_STACK_GAP_EM, labelFontSize, plotSide, GAP_FLOOR, scale);
}
function keyRowGap(labelFontSize, plotSide, spec, scale = 1) {
  return gapPx(spec?.row ?? KEY_ROW_GAP_EM, labelFontSize, plotSide, GAP_FLOOR, scale);
}

// src/core/layout-costs.ts
var LAYOUT_COSTS = {
  /** Where keys stand, and how several share an edge. */
  keys: {
    /** A key moved off its preferred edge, to the left, or to an edge its house did not rank. */
    otherEdge: 0.25,
    leftEdge: 0.45,
    unrankedEdge: 0.75,
    /**
     * A key's title set against the house's stated position. Where the house states none, either
     * seat costs nothing: the title stays on its entries' line where the row holds it, a line saved.
     */
    offSeat: 0.3,
    quietInlineTop: 0,
    /**
     * A row of keys where some titles stand above and others do not: one key reads as wrapped
     * and the other not, so a row seats its titles alike, or the keys stack.
     */
    mixedSeats: 1.2,
    /**
     * Several keys too wide to stand at the house's anchor, which moves them (`keys-anchor-moved`).
     * Less than a key moved to another edge: keys standing apart are worse than a moved anchor.
     */
    offAnchor: 0.2,
    /** Keys standing against the house's stated arrangement. */
    offArrangement: 0.6,
    /** Each extra row of keys above or below the plot, where the house did not ask for a stack. */
    stackedRow: 0.5,
    /** Each edge beyond the first that holds keys: keys split across edges are read in two places. */
    extraEdge: 0.3,
    /** Keys running past their edge's budget, per share past it: across the plot, beside it. */
    overflowAcross: 20,
    overflowBeside: 4,
    /** The share of its edge's budget the keys take. */
    edgeShare: 0.15
  },
  /** How a key's entries are set: their columns, widths and line breaks. */
  keyEntries: {
    /** Entries running past their budget, per share past it: in height; in width across the plot, beside it. */
    overflowHeight: 10,
    overflowAcross: 10,
    overflowBeside: 2,
    /** The share of the room the entries' width takes: across the plot, beside it. */
    widthAcross: 0.12,
    widthBeside: 1,
    /** A name broken onto a second line, and each line past the second, on average over the names. */
    wrapped: 0.6,
    extraLine: 1.4,
    /** How unevenly the names fill their columns. */
    imbalance: 0.25,
    /** The share of a name cut, on average, and any cut at all. */
    cut: 4,
    anyCut: 0.25,
    /** The share of the height budget a row of entries takes above or below the plot. */
    rowHeight: 0.6,
    /** Each column, so the fewest that hold win a tie. */
    column: 5e-3
  }};

// src/core/legend-layout.ts
var TITLE_PADDING = 5;
var GRADIENT_FLOOR = 60;
var GRADIENT_FLOOR_LINES = 5;
var INLINE_TITLE_GAP = 1.5;
var K = LAYOUT_COSTS.keys;
var E = LAYOUT_COSTS.keyEntries;
var KEY_LINE_EM = 1.6;
var SHARE_FRACTIONS = [1, 0.65, 0.5, 0.35];
var SIDE_KEY_SHARE = 0.6;
var DEPARTURE_GAIN = 1.2;
var greedyLines = (text, width, maxLines, widthOf) => {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && widthOf(next) > width && lines.length < maxLines - 1) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  return [...lines, line];
};
var BALANCE_PRECISION = 2;
var wrapLines = (text, width, maxLines, widthOf, whole = false) => {
  if (text.includes("\n")) return text.split("\n");
  const filled = greedyLines(text, width, maxLines, widthOf);
  if (filled.length >= 2 && whole && filled.some((line) => widthOf(line) > width)) return [text];
  if (filled.length < 2 || filled.some((line) => widthOf(line) > width)) return filled;
  const holds = (at) => {
    const lines = greedyLines(text, at, maxLines, widthOf);
    return lines.length <= filled.length && lines.every((line) => widthOf(line) <= at);
  };
  let narrow = Math.max(...filled.map(widthOf)) / filled.length;
  let wide = width;
  while (wide - narrow > BALANCE_PRECISION) {
    const middle = (narrow + wide) / 2;
    if (holds(middle)) wide = middle;
    else narrow = middle;
  }
  return greedyLines(text, wide, maxLines, widthOf);
};
function symbolGridWidth(key, columns, symbol, labelWidthFallback, labelWidth) {
  const s = key.style;
  const texts = s.labelsStated ? void 0 : key.labels ?? key.valueLabels;
  if (!texts?.length) return columns * (labelWidthFallback + symbol + 4);
  const widths = new Array(Math.min(columns, texts.length)).fill(0);
  texts.forEach((text, index) => {
    const column = index % widths.length;
    widths[column] = Math.max(widths[column], Math.min(s.labelLimit || Infinity, labelWidth(text)));
  });
  const gap = s.columnPadding ?? 10;
  return widths.reduce((sum, width) => sum + symbol + (s.labelOffset ?? 4) + width, 0) + gap * (widths.length - 1);
}
function fitKey(key, at, block, plotHeight, measure2, budget) {
  const s = key.style;
  const fontSize = s.labelFontSize;
  const titleFontSize = s.titleFontSize;
  const measureLabel = measure2(fontSize, s.labelFont, s.labelFontWeight, s.labelFontStyle);
  const labelWidth = (text) => measureLabel(applyTextCase(text, s.labelCase));
  const measureTitle = measure2(titleFontSize, s.titleFont, s.titleFontWeight, s.titleFontStyle);
  const sideWidth = fontSize * 18;
  const horizontal = ["top", "bottom"].includes(at.orient) && at.direction !== "vertical";
  const inlineTitle = horizontal && ["left", "right"].includes(at.titleOrient ?? "");
  const titleWidth = horizontal ? inlineTitle ? block / 3 : block : sideWidth;
  const layout = {
    orient: at.orient,
    moved: false,
    inlineTitle: false,
    labelsFitted: false,
    titleFitted: false,
    ...at.direction !== void 0 ? { direction: at.direction } : {},
    ...at.titleOrient !== void 0 ? { titleOrient: at.titleOrient } : {},
    labelFontSize: fontSize,
    labelLimit: s.labelLimit ?? 0,
    rowPadding: s.rowPadding ?? 2,
    width: 0,
    height: 0,
    ...s.symbolSize !== void 0 ? { symbolSize: s.symbolSize } : {}
  };
  let titleLines;
  if (typeof key.title === "string" && s.titleLimit === void 0) {
    layout.titleFitted = true;
    const lines = wrapLines(key.title, titleWidth, 3, measureTitle);
    if (lines.length > 1) {
      titleLines = lines;
      layout.titleLines = lines;
      layout.titleLineHeight = Math.ceil(titleFontSize * 1.2);
    }
  }
  const titleTexts = titleLines ?? (key.title ? [key.title] : []);
  let titleExtent = 0;
  if (inlineTitle && key.title) {
    const gap = s.titlePadding ?? Math.round(INLINE_TITLE_GAP * (s.columnPadding ?? 10));
    layout.titlePadding = gap;
    titleExtent = Math.min(s.titleLimit || Infinity, Math.max(...titleTexts.map(measureTitle))) + gap;
  }
  const titleCount = titleTexts.length;
  const titleHeight = inlineTitle ? 0 : titleCount * Math.ceil(titleFontSize * 1.2) + (titleCount ? s.titlePadding ?? TITLE_PADDING : 0);
  const count = key.count;
  const nativeRows = Math.ceil(count / (s.columns || (horizontal ? count : 1)));
  const nativeSymbol = Math.sqrt(s.symbolSize ?? key.largestSymbol ?? 100) + 2;
  const nativeLabelWidth = s.labelLimit ?? Math.min(sideWidth, Math.max(fontSize * 4, ...(key.labels ?? key.valueLabels ?? []).map(labelWidth)));
  let gradientLength = s.gradientLength ?? 200;
  if (key.gradient && !horizontal) {
    const room = (budget?.height ?? plotHeight) - titleHeight - 2 * s.padding;
    const floor = Math.max(GRADIENT_FLOOR, Math.ceil(fontSize * 1.2 * GRADIENT_FLOOR_LINES));
    const fitted = Math.max(floor, Math.min(gradientLength, Math.floor(room)));
    if (fitted < gradientLength) {
      gradientLength = fitted;
      layout.gradientLength = fitted;
    }
  }
  if ((key.gradient || key.bar) && s.gradientThickness !== void 0) layout.gradientThickness = s.gradientThickness;
  const nativeColumns = s.columns || (horizontal ? count : 1);
  const ramp = key.gradient || key.bar === true && horizontal;
  let box = {
    width: titleExtent + (ramp ? horizontal ? gradientLength : (s.gradientThickness ?? 16) + nativeLabelWidth + 6 : symbolGridWidth(key, nativeColumns, nativeSymbol, nativeLabelWidth, labelWidth)) + 2 * s.padding,
    height: titleHeight + (ramp ? horizontal ? (s.gradientThickness ?? 16) + fontSize * 1.5 : gradientLength : nativeRows * (Math.max(fontSize * 1.2, nativeSymbol) + (s.rowPadding ?? 2))) + 2 * s.padding,
    fontSize,
    cost: 0,
    entryRows: ramp ? 1 : nativeRows,
    entryLines: 1,
    layout
  };
  if (horizontal && !key.gradient && !key.bar && !key.labels?.length && s.columns === void 0) {
    const room = (budget?.width ?? block) - titleExtent - 2 * s.padding;
    const gridWidth = (columns2) => symbolGridWidth(key, columns2, nativeSymbol, nativeLabelWidth, labelWidth);
    let columns = nativeColumns;
    while (columns > 1 && gridWidth(columns) > room) columns--;
    if (columns < nativeColumns) {
      const rows = Math.ceil(count / columns);
      layout.columns = columns;
      box = {
        ...box,
        width: titleExtent + gridWidth(columns) + 2 * s.padding,
        height: titleHeight + rows * (Math.max(fontSize * 1.2, nativeSymbol) + (s.rowPadding ?? 2)) + 2 * s.padding,
        entryRows: rows
      };
    }
  }
  const labels = key.labels ?? [];
  if (!key.gradient && labels.length && !s.labelsStated && s.labelLimit === void 0) {
    layout.labelsFitted = true;
    const gap = s.columnPadding ?? 10;
    const symbol = Math.sqrt(s.symbolSize ?? 100) + (s.labelOffset ?? 4);
    const available = Math.max(1, (budget?.width ?? (horizontal ? block : sideWidth + symbol)) - titleExtent - 2 * s.padding);
    const heightBudget = budget?.height ?? (horizontal ? Math.max(48, plotHeight * 0.4) : plotHeight);
    const rowHeightScale = Math.max(48, plotHeight * 0.4);
    const rowGap = s.rowPadding ?? 6;
    let bestCost = Infinity;
    let columns = 1;
    let selectedLines;
    let selectedLimit = 0;
    let selectedCut = 0;
    const columnCounts = typeof s.columns === "number" ? [s.columns > 0 ? Math.min(s.columns, labels.length) : labels.length] : Array.from({ length: labels.length }, (_, index) => index + 1);
    const naturalWidth = Math.max(...labels.map(labelWidth));
    const lineHeight2 = Math.ceil(fontSize * 1.2);
    const headingWidth = inlineTitle || !key.title ? 0 : Math.min(s.titleLimit || Infinity, Math.max(...titleTexts.map(measureTitle)));
    const ellipsis = labelWidth("\u2026");
    const wrapped = /* @__PURE__ */ new Map();
    const wrapAll = (width, maxLines) => {
      const at2 = `${width}|${maxLines}`;
      let wrapping = wrapped.get(at2);
      if (!wrapping) {
        const lines = labels.map((label) => wrapLines(applyTextCase(label, s.labelCase), width, maxLines, measureLabel, horizontal));
        wrapping = {
          lines,
          rowLines: Math.max(...lines.map((entry) => entry.length)),
          heights: lines.map((entry) => Math.max(Math.sqrt(s.symbolSize ?? 100) + 2, lineHeight2 * entry.length))
        };
        wrapped.set(at2, wrapping);
      }
      return wrapping;
    };
    const settle = (wrapping, width) => {
      if (wrapping.widths === void 0) {
        const { lines } = wrapping;
        wrapping.widths = lines.map((entry) => Math.max(...entry.map((line) => Math.min(width, labelWidth(line)))));
        wrapping.loss = lines.reduce((total, entry, index) => total + entry.reduce((lost, line) => lost + (labelWidth(line) > width ? labelWidth(line) - Math.max(0, width - ellipsis) : 0), 0) / Math.max(1, labelWidth(labels[index])), 0) / labels.length;
        wrapping.wrappingCost = lines.reduce((sum, entry) => sum + (entry.length > 1 ? E.wrapped : 0) + Math.max(0, entry.length - 2) * E.extraLine, 0) / labels.length;
      }
      return wrapping;
    };
    for (const columnCount of columnCounts) {
      const limit = columnCount === labels.length ? available - symbol : (available - gap * (columnCount - 1)) / columnCount - symbol;
      if (limit < fontSize * 4 && columnCount > 1) continue;
      const startWidth = Math.max(Math.min(naturalWidth, fontSize * 4), Math.min(naturalWidth, limit));
      const minWidth = Math.min(startWidth, fontSize * 4);
      const steps = startWidth > minWidth ? 24 : 0;
      for (let step = 0; step <= steps; step++) {
        const textWidth2 = startWidth - (startWidth - minWidth) * step / Math.max(1, steps);
        let wrapping;
        let height = 0;
        for (let maxLines = 3; maxLines >= 1; maxLines--) {
          wrapping = wrapAll(textWidth2, maxLines);
          const { lines: entryLines, rowLines, heights } = wrapping;
          const rowCount2 = Math.ceil(labels.length / columnCount);
          height = titleHeight + Math.max(0, rowCount2 - 1) * rowGap + 2 * s.padding;
          for (let row = 0; row < rowCount2; row++) {
            const own = Math.max(...entryLines.slice(row * columnCount, (row + 1) * columnCount).map((entry) => entry.length));
            height += horizontal && rowLines > 1 ? Math.max(fontSize + (own - 1) * lineHeight2, Math.sqrt(s.symbolSize ?? 100)) + 4 : Math.max(...heights.slice(row * columnCount, (row + 1) * columnCount));
          }
          if (height <= heightBudget) break;
        }
        const { lines, widths, loss, wrappingCost } = settle(wrapping, textWidth2);
        const rowCount = Math.ceil(labels.length / columnCount);
        const widest = Math.max(...widths, 1);
        const columnWidths = Array.from({ length: columnCount }, (_, column) => Math.max(...widths.filter((_2, index) => index % columnCount === column)));
        const extent = columnWidths.reduce((sum, column) => sum + column + symbol, 0) + gap * (columnCount - 1);
        const width = Math.max(extent + titleExtent, headingWidth) + 2 * s.padding;
        const imbalance = (widest - widths.reduce((sum, value) => sum + value, 0) / widths.length) / widest;
        const overflow = Math.max(0, height / heightBudget - 1) * E.overflowHeight + Math.max(0, extent / available - 1) * (horizontal ? E.overflowAcross : E.overflowBeside);
        const widthCost = (horizontal ? E.widthAcross : E.widthBeside) * width / (available + titleExtent + 2 * s.padding);
        const rowHeightCost = horizontal ? E.rowHeight * height / rowHeightScale : 0;
        const edgeRowHeightCost = horizontal ? E.rowHeight * height / heightBudget : 0;
        const cost = overflow + widthCost + wrappingCost + E.imbalance * imbalance + E.cut * loss + (loss ? E.anyCut : 0) + rowHeightCost + E.column * columnCount;
        if (cost < bestCost) {
          bestCost = cost;
          columns = columnCount;
          selectedLines = lines;
          selectedLimit = loss ? textWidth2 : 0;
          selectedCut = loss ? lines.filter((entry) => entry.some((line) => labelWidth(line) > textWidth2)).length : 0;
          box = {
            width,
            height,
            fontSize,
            cost: cost - overflow - widthCost - rowHeightCost + edgeRowHeightCost,
            entryRows: rowCount,
            entryLines: Math.max(...lines.map((entry) => entry.length)),
            layout
          };
        }
      }
    }
    if (s.columns === void 0 && (!horizontal || columns < labels.length)) layout.columns = columns;
    layout.labelLimit = selectedLimit;
    layout.rowPadding = rowGap;
    if (selectedCut) layout.cut = selectedCut;
    if (selectedLines?.some((lines) => lines.length > 1)) layout.labelLines = selectedLines;
  }
  if (key.title) {
    const measuredTitleWidth = Math.min(s.titleLimit || Infinity, Math.max(...titleTexts.map(measureTitle)));
    if (!inlineTitle) box.width = Math.max(box.width, measuredTitleWidth + 2 * s.padding);
    else box.height = Math.max(box.height, titleTexts.length * Math.ceil(titleFontSize * 1.2) + 2 * s.padding);
  }
  layout.width = box.width;
  layout.height = box.height;
  if (!ramp) {
    layout.rows = box.entryRows;
    layout.lines = box.entryLines;
  }
  return box;
}
function planKeyLayout(keys, plot, measure2, preferences = {}) {
  const laid = keys.map((key, index) => ({ key, index })).filter((entry) => Boolean(entry.key));
  const out = { keys: keys.map(() => void 0), edges: [], footprint: [], overflow: [], plot, notes: [] };
  if (!laid.length) return out;
  const labelSize = laid[0].key.style.labelFontSize;
  const sideHeight = plot.height + (preferences.align === "center" || preferences.align === "end" ? 0 : Math.max(0, preferences.belowPlot ?? 0) + Math.max(0, preferences.besideAbove ?? 0));
  const sideHeightOf = (key) => key.gradient ? plot.height : sideHeight;
  const nativeSide = labelSize * 24 + 14;
  const sides = laid.map(({ key }) => {
    if (key.gradient || !key.labels?.length || key.style.labelsStated || key.style.labelLimit !== void 0) return { text: 0, swatch: 0, wrapped: 0 };
    const widthOf = measure2(key.style.labelFontSize, key.style.labelFont, key.style.labelFontWeight, key.style.labelFontStyle);
    const text = Math.max(...key.labels.map((label) => widthOf(applyTextCase(label, key.style.labelCase))));
    const swatch2 = Math.sqrt(key.style.symbolSize ?? 100) + (key.style.labelOffset ?? 4) + 2 * key.style.padding;
    return { text, swatch: swatch2, wrapped: text / 3 * 1.25 + swatch2 };
  });
  const phrases = sides.some((side) => side.text > labelSize * 18);
  const swatch = Math.max(0, ...sides.map((side) => side.swatch));
  const wrappedSide = Math.max(0, ...sides.map((side) => side.wrapped));
  const narrowSide = Math.max(labelSize * 12 + swatch, plot.width * SIDE_KEY_SHARE);
  const standsWhole = (width) => {
    let height = 0;
    for (const { key } of laid) {
      const style = key.style;
      const lineHeight2 = Math.ceil(style.labelFontSize * 1.2);
      const symbol = Math.sqrt(style.symbolSize ?? 100) + 2;
      const titleHeight = key.title ? Math.ceil(style.titleFontSize * 1.2) + (style.titlePadding ?? TITLE_PADDING) : 0;
      if (key.gradient || !key.labels?.length || style.labelsStated || style.labelLimit !== void 0) {
        height += titleHeight + key.count * (symbol + (style.rowPadding ?? 2));
        continue;
      }
      const widthOf = measure2(style.labelFontSize, style.labelFont, style.labelFontWeight, style.labelFontStyle);
      const room = width - (Math.sqrt(style.symbolSize ?? 100) + (style.labelOffset ?? 4) + 2 * style.padding);
      if (room <= 0) return false;
      for (const label of key.labels) {
        const lines = Math.ceil(widthOf(applyTextCase(label, style.labelCase)) * 1.15 / room);
        if (lines > 3) return false;
        height += Math.max(symbol, lines * lineHeight2) + (style.rowPadding ?? 2);
      }
      height += titleHeight + 2 * style.padding;
    }
    return height <= sideHeight;
  };
  const widen = (width) => {
    for (let at = Math.round(width); at < nativeSide; at += 8) if (standsWhole(at)) return at;
    return nativeSide;
  };
  const narrowBudget = preferences.sideWidth !== void 0 ? widen(Math.max(preferences.sideWidth, Math.min(nativeSide, wrappedSide))) : phrases && narrowSide < nativeSide ? widen(Math.max(narrowSide, Math.min(nativeSide, wrappedSide))) : nativeSide;
  const layoutAt = (sideBudget) => {
    const out2 = { keys: keys.map(() => void 0), edges: [], footprint: [], overflow: [], plot, notes: [] };
    const spare = preferences.room ? {
      width: preferences.room.box.width - plot.width - preferences.room.around.width,
      height: preferences.room.box.height - plot.height - preferences.room.around.height
    } : void 0;
    const horizontalBudget = Math.max(48, plot.height * 0.4);
    const drawnRow = plot.width + (preferences.frame === "plot" && preferences.align !== "center" && preferences.align !== "end" ? 0 : preferences.besidePlot?.start ?? 0) + (preferences.besidePlot?.end ?? 0);
    const rowWidth = preferences.frame === "content" && (preferences.align ?? "start") === "start" ? Math.max(drawnRow, preferences.block ?? 0) : drawnRow;
    const plotSide = Math.min(plot.width, plot.height);
    const edgeGap = keyRowGap(laid[0].key.style.labelFontSize, plotSide, preferences.gaps, preferences.gapScale);
    const stackGap = keyStackGap(laid[0].key.style.labelFontSize, plotSide, preferences.gaps, preferences.gapScale);
    const houseAnchor = preferences.align === "center" ? "middle" : preferences.align === "end" ? "end" : "start";
    const fitsAnchor = (width) => {
      const start = preferences.besidePlot?.start ?? 0;
      const end = preferences.besidePlot?.end ?? 0;
      if (houseAnchor === "start" && preferences.frame === "content") return width <= Math.max(plot.width + start + end, preferences.block ?? 0);
      return houseAnchor === "start" ? width <= plot.width + end : houseAnchor === "end" ? width <= plot.width + start : (width - plot.width) / 2 <= Math.min(start, end);
    };
    const candidatesOf = laid.map(({ key }) => {
      const candidates = [];
      const fitted = /* @__PURE__ */ new Map();
      const symbolLines = key.largestSymbol === void 0 ? 0 : Math.max(0, Math.round(Math.sqrt(key.style.symbolSize ?? key.largestSymbol) / (key.style.labelFontSize * KEY_LINE_EM)) - 1);
      const preferred = key.orient;
      const orients = key.fixed ? [preferred] : key.moveTo ? [key.moveTo] : [.../* @__PURE__ */ new Set([preferred, ...key.edges ?? [], "right", "bottom", "top", "left"])];
      const outgrowsSide = spare !== void 0 && !key.fixed && !key.moveTo && (() => {
        const at = { orient: "right", direction: key.ownDirection ?? "vertical", titleOrient: key.ownTitleOrient ?? "top" };
        return fitKey(key, at, plot.width, plot.height, measure2, { width: sideBudget, height: sideHeightOf(key) }).width + edgeGap > spare.width;
      })();
      const rowBudget = outgrowsSide ? Math.max(horizontalBudget, spare.height - edgeGap) : horizontalBudget;
      for (const orient of orients) {
        const horizontal = orient === "top" || orient === "bottom";
        const directions = orient === preferred && horizontal && !key.ownDirection && key.direction === "vertical" ? ["vertical", "horizontal"] : [void 0];
        for (const fraction of laid.length > 1 ? SHARE_FRACTIONS : [1]) {
          for (const turned of directions) for (const inline of horizontal && !key.fixedTitle ? [false, true] : [false]) {
            const at = orient === preferred ? { orient, direction: key.ownDirection ?? turned ?? key.direction, titleOrient: key.ownTitleOrient ?? key.titleOrient } : { orient, direction: key.ownDirection ?? (horizontal ? "horizontal" : "vertical"), titleOrient: key.ownTitleOrient ?? "top" };
            if (inline) at.titleOrient = "left";
            const budget = {
              width: horizontal ? rowWidth * fraction : sideBudget,
              height: horizontal ? rowBudget : sideHeightOf(key) * fraction
            };
            const fit = `${horizontal}|${at.direction}|${at.titleOrient}|${budget.width}|${budget.height}`;
            let shared = fitted.get(fit);
            if (!shared) fitted.set(fit, shared = fitKey(key, at, horizontal ? rowWidth : plot.width, plot.height, measure2, budget));
            const box = { ...shared, layout: { ...shared.layout, orient } };
            box.layout.moved = orient !== preferred;
            box.layout.inlineTitle = inline;
            if (inline && (box.entryRows !== 1 || box.entryLines !== 1 || box.width > (horizontal ? rowWidth : plot.width) * fraction || (box.layout.titleLines?.length ?? 1) > 1)) continue;
            const edge = orient === preferred ? 0 : key.edges && !key.edges.includes(orient) ? K.unrankedEdge : orient === "left" ? K.leftEdge : K.otherEdge;
            const seat = !horizontal || !key.title || key.fixedTitle ? 0 : preferences.titlePosition ? inline === (preferences.titlePosition === "inline") ? 0 : K.offSeat : orient === "top" && inline ? K.quietInlineTop : 0;
            const offDirection = turned !== void 0 && turned !== key.direction ? K.offArrangement : 0;
            candidates.push({ ...box, orient, preference: edge + seat + offDirection, titleAbove: Boolean(key.title) && !inline && at.titleOrient !== "left", symbolLines: symbolLines * Math.max(1, box.entryRows), forced: Boolean(key.moveTo), rowBudget });
          }
        }
      }
      const allowed = (orient) => !key.edges?.length || orient === preferred || key.edges.includes(orient);
      const besideFits = candidates.some((candidate) => ["left", "right"].includes(candidate.orient) && allowed(candidate.orient) && candidate.width <= sideBudget && candidate.height <= sideHeightOf(key));
      const outgrown = outgrowsSide && candidates.some((candidate) => ["top", "bottom"].includes(candidate.orient) && candidate.height + edgeGap <= spare.height);
      const fittingSide = besideFits && !outgrown;
      const kept = !key.fixed && fittingSide ? candidates.filter((candidate) => !["top", "bottom"].includes(candidate.orient) || candidate.entryRows <= 2 && candidate.entryLines <= 2) : candidates;
      if (!key.edges?.length || key.fixed || key.moveTo) return kept;
      const holds = (candidate) => ["top", "bottom"].includes(candidate.orient) ? candidate.width <= rowWidth + 0.5 && candidate.height <= candidate.rowBudget && (candidate.orient === preferred && candidate.layout.direction === "vertical" && key.direction === "vertical" || candidate.entryRows <= 2 && candidate.entryLines <= 2) : candidate.width <= sideBudget && candidate.height <= sideHeightOf(key);
      if (kept.some((candidate) => allowed(candidate.orient) && holds(candidate))) return kept.filter((candidate) => allowed(candidate.orient));
      if (spare === void 0) return kept;
      const plotLeft = (candidate) => ["top", "bottom"].includes(candidate.orient) ? plot.width * Math.max(0, plot.height - Math.max(0, candidate.height + edgeGap - spare.height)) : Math.max(0, plot.width - Math.max(0, candidate.width + edgeGap - spare.width)) * plot.height;
      const staying = Math.max(0, ...kept.filter((candidate) => allowed(candidate.orient)).map(plotLeft));
      const leaving = kept.filter((candidate) => !allowed(candidate.orient) && plotLeft(candidate) >= staying * DEPARTURE_GAIN);
      return leaving.length ? leaving : kept;
    });
    const footprint = (choices) => {
      const edges = [...new Set(choices.map((choice) => choice.orient))].map((orient) => {
        const entries = choices.filter((choice) => choice.orient === orient);
        const horizontal = orient === "top" || orient === "bottom";
        const widthBudget = horizontal ? rowWidth : sideBudget;
        const heightBudget = horizontal ? Math.max(...entries.map((entry) => entry.rowBudget)) : sideHeight;
        const shared = entries.length > 1;
        const asked = horizontal && shared ? preferences.arrangement : void 0;
        const alternatives = ["vertical", "horizontal"].map((direction) => {
          const width = direction === "vertical" ? Math.max(...entries.map((entry) => entry.width)) : entries.reduce((sum, entry) => sum + entry.width, 0) + edgeGap * (entries.length - 1);
          const height = direction === "horizontal" ? Math.max(...entries.map((entry) => entry.height)) : entries.reduce((sum, entry) => sum + entry.height, 0) + (horizontal ? stackGap : edgeGap) * (entries.length - 1);
          const overflow = Math.max(0, width / widthBudget - 1) + Math.max(0, height / heightBudget - 1);
          const row = direction === "horizontal";
          const rows = entries.map((entry) => Math.max(1, entry.entryRows) * Math.max(1, entry.entryLines));
          const lines = row ? Math.max(...rows) : rows.reduce((sum, count) => sum + count, 0);
          const natural = !row && asked === "stack" ? entries.length : 1;
          const tall = entries.map((entry) => entry.symbolLines);
          const taller = row ? Math.max(...tall) : tall.reduce((sum, count) => sum + count, 0);
          const stacked = horizontal && shared ? Math.max(0, lines + taller - natural) * K.stackedRow : 0;
          const arrangement = asked && row !== (asked === "row") ? K.offArrangement : 0;
          const seats = horizontal && row && shared && entries.some((entry) => entry.titleAbove) && entries.some((entry) => !entry.titleAbove) ? K.mixedSeats : 0;
          const anchored = horizontal && shared && !fitsAnchor(width) ? K.offAnchor : 0;
          return {
            orient,
            direction,
            width,
            height,
            widthBudget,
            heightBudget,
            overflow,
            asked,
            count: entries.length,
            cost: stacked + arrangement + seats + anchored + Math.max(0, height / heightBudget - 1) * K.overflowAcross + Math.max(0, width / widthBudget - 1) * (horizontal ? K.overflowAcross : K.overflowBeside) + K.edgeShare * (horizontal ? height / heightBudget : width / widthBudget)
          };
        });
        return alternatives.sort((first, second) => first.cost - second.cost)[0];
      });
      const split = choices.some((choice) => choice.forced) ? 0 : Math.max(0, edges.length - 1) * K.extraEdge;
      const cost = edges.reduce((sum, edge) => sum + edge.cost, 0) + choices.reduce((sum, choice) => sum + choice.cost + choice.preference, 0) + split;
      return { cost, edges };
    };
    let plans = [{ choices: [], cost: 0 }];
    for (const candidates of candidatesOf) {
      plans = plans.flatMap((plan) => candidates.map((candidate) => {
        const choices = [...plan.choices, candidate];
        return { choices, cost: footprint(choices).cost };
      })).sort((first, second) => first.cost - second.cost).slice(0, 32);
    }
    const chosen = plans[0].choices;
    const result = footprint(chosen);
    laid.forEach(({ index }, position) => {
      out2.keys[index] = chosen[position].layout;
    });
    laid.forEach(({ key }, position) => {
      const at = chosen[position].orient;
      if (!key.edges?.length || key.fixed || key.moveTo || at === key.orient || key.edges.includes(at)) return;
      out2.notes.push({
        path: "legend.placement",
        code: "key-placement-departed",
        message: `the ${key.title ? `\u201C${key.title}\u201D ` : ""}key stands at the ${at}: none of the house's edges (${key.edges.join(", ")}) holds it`
      });
    });
    const anchor = preferences.align === "center" ? "middle" : preferences.align === "end" ? "end" : "start";
    const beside = (side) => result.edges.filter((edge) => edge.orient === side).reduce((sum, edge) => sum + edge.width + edgeGap, 0);
    const room = {
      start: (preferences.besidePlot?.start ?? 0) + beside("left"),
      end: (preferences.besidePlot?.end ?? 0) + beside("right")
    };
    const anchorOf = (edge) => {
      if (edge.orient !== "top" && edge.orient !== "bottom") return anchor;
      if (anchor === "start" && preferences.frame) return anchor;
      const width = edge.width;
      const leftOver = (at) => at === "start" ? 0 : at === "end" ? Math.max(0, width - (plot.width + room.start)) : Math.max(0, (width - plot.width) / 2 - room.start);
      const rightOver = (at) => at === "end" ? 0 : at === "start" ? Math.max(0, width - (plot.width + room.end)) : Math.max(0, (width - plot.width) / 2 - room.end);
      const totalOver = (at) => leftOver(at) + rightOver(at);
      const currentOver = totalOver(anchor);
      if (currentOver === 0) return anchor;
      const nearest = anchor === "middle" ? room.start >= room.end ? ["end", "start"] : ["start", "end"] : anchor === "start" ? ["middle", "end"] : ["middle", "start"];
      const LEFT_MARGIN_TOLERANCE = 4;
      const moved = nearest.find((at) => totalOver(at) === 0) ?? nearest.reduce((best, at) => {
        if (leftOver(at) > LEFT_MARGIN_TOLERANCE) return best;
        const over2 = totalOver(at);
        const bestOver = best ? totalOver(best) : currentOver;
        return over2 < bestOver - 1 ? at : best;
      }, void 0);
      if (!moved) return anchor;
      out2.notes.push({ path: "legend.align", code: "keys-anchor-moved", message: `the ${edge.orient} keys stand at the ${moved === "middle" ? "middle" : moved} of the plot rather than its ${anchor === "middle" ? "middle" : anchor} \u2014 ${Math.round(width)}px wide, they would run past the drawing's edge there` });
      return moved;
    };
    out2.edges = result.edges.map((edge) => ({ edge, anchor: anchorOf(edge) })).filter(({ edge, anchor: at }) => edge.count >= 2 || at !== "start").map(({ edge, anchor: anchor2 }) => {
      const horizontal = edge.orient === "top" || edge.orient === "bottom";
      const entries = chosen.filter((choice) => choice.orient === edge.orient);
      const along = horizontal === (edge.direction === "horizontal");
      let gap = edge.direction === "vertical" && horizontal ? stackGap : edgeGap;
      if (preferences.align === "spread" && along && entries.length > 1) {
        const extent = (entry) => horizontal ? entry.width : entry.height;
        const spare2 = (horizontal ? plot.width : plot.height) - entries.reduce((sum, entry) => sum + extent(entry), 0);
        if (spare2 / (entries.length - 1) >= Math.min(...entries.map(extent))) gap = Math.floor(spare2 / (entries.length - 1));
        else out2.notes.push({ path: "legend.align", code: "keys-spread-gave-way", message: `the ${edge.orient} keys stand together rather than spread \u2014 ${Math.round(spare2)}px left over would read as a gap, not a spread` });
      }
      if (edge.asked && edge.direction === "horizontal" !== (edge.asked === "row")) {
        out2.notes.push({ path: "legend.arrangement", code: "keys-arrangement-gave-way", message: `the ${edge.orient} keys ${edge.direction === "horizontal" ? "share a row" : "stand one above another"} \u2014 ${edge.asked === "row" ? "a row" : "a stack"} would overflow the edge` });
      }
      return { orient: edge.orient, direction: edge.direction, anchor: anchor2, gap };
    });
    out2.footprint = result.edges.map(({ orient, width, height }) => ({ orient, width, height }));
    out2.overflow = result.edges.filter((edge) => edge.overflow > 0).map(({ orient, width, height, widthBudget, heightBudget }) => ({ orient, width, height, widthBudget, heightBudget }));
    return out2;
  };
  const narrowed = layoutAt(narrowBudget);
  if (narrowBudget >= nativeSide) return narrowed;
  const cuts = (planned) => planned.keys.some((key) => key && (key.orient === "left" || key.orient === "right") && key.labelsFitted && key.labelLimit > 0);
  if (!cuts(narrowed)) return narrowed;
  const native = layoutAt(nativeSide);
  return cuts(native) ? narrowed : native;
}

// src/core/axis-title-fit.ts
function fitAxisTitle(text, length, widthOf, fontSize) {
  if (!text || !(length > 0) || widthOf(text) <= length) return void 0;
  const lineHeight2 = Math.ceil(fontSize * 1.2);
  const limit = Math.floor(length);
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 2) return { lines: [text], limit, cut: true, lineHeight: lineHeight2 };
  let best;
  for (let at2 = 1; at2 < words.length; at2++) {
    const lines = [words.slice(0, at2).join(" "), words.slice(at2).join(" ")];
    const widest = Math.max(...lines.map(widthOf));
    if (!best || widest < best.widest) best = { lines, widest };
  }
  if (best && best.widest <= length) return { lines: best.lines, limit, cut: false, lineHeight: lineHeight2 };
  let at = 1;
  while (at < words.length && widthOf(words.slice(0, at + 1).join(" ")) <= length) at++;
  return { lines: [words.slice(0, at).join(" "), words.slice(at).join(" ")], limit, cut: true, lineHeight: lineHeight2 };
}

// src/core/canvas-fit.ts
var CANVAS_FIT_LIMITS = {
  /** The share of the drawing's height or width the title, keys and chrome may take. */
  around: 0.4,
  /** The share of a panel's width (or height) its own y (or x) labels may take. */
  labels: 0.4,
  /** How far what is around the chart may stretch the drawing's shape from its box's, as a ratio of aspects. */
  stretch: 1.35,
  /** The smallest a host may shrink the drawing to enter its box before its text is too small. */
  scale: 0.7,
  /** A single plot's widest shape either way, as a ratio of its sides. */
  aspect: 3,
  /** A single plot's shortest side, as shown. */
  minSide: 100
};
var HEADER_ALLOWANCE = 0.25;
var SIDE_ALLOWANCE = 0.33;
var DRAWING_PADDING = 5;
var over = (value, limit) => Math.max(0, value - limit) / limit;
var ESTIMATE_MARGIN = 0.95;
function judgeCanvas(parts) {
  const { panel, grid, reserve, chrome, box } = parts;
  const p = reserve.parts;
  const gridWidth = (panel.width + (grid.everyColumn ?? 0)) * grid.columns + grid.gapX * Math.max(0, grid.columns - 1) + (grid.rowHeaders ?? 0);
  const gridHeight = (panel.height + (grid.everyRow ?? 0)) * grid.rows + (grid.gapY + (grid.betweenRows ?? 0)) * Math.max(0, grid.rows - 1);
  const yOwn = (p.yLabels ?? 0) + (p.yTitle ?? 0);
  const xOwn = (p.xLabels ?? 0) + (p.xTitle ?? 0);
  const area = { width: gridWidth + yOwn, height: gridHeight + xOwn + (p.facetHeaders ?? 0) + (p.rulerTop ?? 0) };
  const aroundWidth = (p.sideKeys ?? 0) + (p.seriesEnd ?? 0);
  const aroundHeight = (p.title ?? 0) + (p.flatYTitle ?? 0) + (p.stackedKeys ?? 0) + chrome.top + chrome.bottom;
  const pad2 = parts.padding ?? DRAWING_PADDING;
  const drawing = {
    width: Math.max(area.width + aroundWidth, parts.keyRowWidth ?? 0, parts.titleWidth ?? 0) + 2 * pad2,
    height: area.height + aroundHeight + 2 * pad2
  };
  const around = { height: aroundHeight / (drawing.height || 1), width: aroundWidth / (drawing.width || 1) };
  const labels = { y: yOwn / (yOwn + panel.width || 1), x: xOwn / (xOwn + panel.height || 1) };
  const aspect = (size) => size.width / (size.height || 1);
  const shaped = {
    width: area.width + Math.max(0, drawing.width - area.width - area.width * SIDE_ALLOWANCE),
    height: area.height + Math.max(0, drawing.height - area.height - area.height * HEADER_ALLOWANCE)
  };
  const fromBox = (size) => Math.log(aspect(size) / aspect(box));
  const drawn = fromBox(shaped);
  const stretch = Math.exp(Math.sign(drawn) * Math.max(0, Math.abs(drawn) - Math.abs(fromBox(area))));
  const scale = Math.min(1, box.width / (drawing.width || 1), box.height / (drawing.height || 1));
  const strict = (limit) => limit * ESTIMATE_MARGIN;
  const L = {
    ...CANVAS_FIT_LIMITS,
    around: strict(CANVAS_FIT_LIMITS.around),
    labels: strict(CANVAS_FIT_LIMITS.labels),
    // The shape, padding and all, runs a little large in the estimate already: no margin on it.
    stretch: CANVAS_FIT_LIMITS.stretch,
    scale: CANVAS_FIT_LIMITS.scale / ESTIMATE_MARGIN
  };
  const flags = [];
  const kinds = [];
  let excess = 0;
  const flag = (amount, message, kind) => {
    if (amount <= 0) return;
    flags.push(message);
    kinds.push(kind);
    excess += amount;
  };
  const pct = (value) => `${Math.round(value * 100)}%`;
  ({ width: box.width / (drawing.width || 1), height: box.height / (drawing.height || 1) });
  ({
    width: Math.max(0, drawing.width - box.width) / (gridWidth || 1),
    height: Math.max(0, drawing.height - box.height) / (gridHeight || 1)
  });
  const heldBy = { width: scale < 0.99, height: scale < 0.99 } ;
  const held = heldBy.width || heldBy.height;
  const designedHeight = (parts.designed ?? panel).height;
  const takenFromPlot = (designedHeight - panel.height) / (designedHeight || 1) > TAKEN_FROM_PLOT;
  flag(heldBy.height || takenFromPlot ? over(around.height, L.around) : 0, `title, keys and chrome take ${pct(around.height)} of the height`, "height");
  flag(heldBy.width ? over(around.width, L.around) : 0, `keys take ${pct(around.width)} of the width`, "width");
  const yLabelRelax = Math.min(1, Math.max(0, (panel.width - 240) / 100));
  const yLabelLimit = L.labels + (strict(0.5) - L.labels) * yLabelRelax;
  flag(over(labels.y, yLabelLimit), `y labels take ${pct(labels.y)} of the plot's width`, "yLabels");
  flag(over(labels.x, L.labels), `x labels take ${pct(labels.x)} of the plot's height`, "xLabels");
  const stretchExcess = held ? Math.max(0, Math.abs(Math.log(stretch)) - Math.log(L.stretch)) / Math.log(L.stretch) : 0;
  flag(stretchExcess, `what is around the chart stretches the drawing ${(stretch > 1 ? stretch : 1 / stretch).toFixed(1)}\xD7 ${stretch > 1 ? "wider" : "taller"} than its box`, stretch > 1 ? "wider" : "taller");
  flag(scale < L.scale ? 3 * (L.scale - scale) / L.scale : 0, `shrunk to ${pct(scale)} to fit its box`, "shrunk");
  const plotFlags = [];
  let plotExcess = 0;
  if (grid.columns * grid.rows === 1) {
    const plotFlag = (amount, message) => {
      if (amount <= 0) return;
      plotFlags.push(message);
      plotExcess += amount;
    };
    const shape = aspect(panel);
    plotFlag(Math.max(0, Math.abs(Math.log(shape)) - Math.log(L.aspect)) / Math.log(L.aspect), `the plot is ${shape.toFixed(1)}:1`);
    const side = Math.min(panel.width, panel.height) * scale;
    plotFlag(side < L.minSide ? (L.minSide - side) / L.minSide : 0, `the plot's short side shows ${Math.round(side)}px`);
  }
  return {
    drawing,
    panel,
    designed: parts.designed ?? panel,
    area,
    around,
    labels,
    stretch,
    scale,
    flags,
    kinds,
    plotFlags,
    plotExcess,
    excess: excess + plotExcess,
    parts: { reserve: p, chrome, padding: pad2, box }
  };
}
var TAKEN_FROM_PLOT = 0.1;
function plotFitScale(estimate, box) {
  const furniture = { width: estimate.drawing.width - estimate.area.width, height: estimate.drawing.height - estimate.area.height };
  if (estimate.scale >= CANVAS_FIT_LIMITS.scale / ESTIMATE_MARGIN) return void 0;
  const scale = Math.min((box.width - furniture.width) / estimate.area.width, (box.height - furniture.height) / estimate.area.height) * 0.93;
  if (!(scale < 0.97)) return void 0;
  return Math.max(PLOT_SCALE_FLOOR, Math.round(scale * 100) / 100);
}
var PLOT_SCALE_FLOOR = 0.6;

// src/core/line-density.ts
var MIN_DENSE_STROKE = 0.75;
var LINE_INK_SHARE = 0.15;
function panelCount(rows, channelSemantics) {
  let panels = 1;
  for (const field of [channelSemantics.column?.field, channelSemantics.row?.field]) {
    if (field) panels *= Math.max(1, new Set(rows.map((row) => row?.[field]).filter((value) => value != null)).size);
  }
  return panels;
}
function linesPerPanel(rows, channelSemantics) {
  const seriesFields = ["color", "detail", "strokeDash"].map((channel) => channelSemantics[channel]?.field).filter((field) => !!field);
  if (seriesFields.length === 0 || rows.length === 0) return 0;
  const facetFields = [channelSemantics.column?.field, channelSemantics.row?.field].filter((field) => !!field);
  const keys = new Set(rows.map((row) => [...facetFields, ...seriesFields].map((field) => String(row?.[field])).join("\0")));
  return keys.size / panelCount(rows, channelSemantics);
}
function denseLineWidth(base, lines, plotHeight) {
  if (!(plotHeight > 0) || !(lines > 0)) return void 0;
  const width = Math.max(MIN_DENSE_STROKE, Math.min(base, Math.round(plotHeight * LINE_INK_SHARE / lines * 100) / 100));
  return width < base ? width : void 0;
}

// src/core/plan.ts
var IDENTIFIER_TYPES = /* @__PURE__ */ new Set(["ID", "ZipCode"]);
function xLabelOverflow(theme, chartProperties, channelSemantics) {
  const semanticType = channelSemantics.x?.semanticAnnotation?.semanticType;
  const sequence = sequenceKindOf(semanticType);
  const code = IDENTIFIER_TYPES.has(semanticType);
  const overflow = resolveLabelOverflow(theme?.labels, chartProperties?.labelOverflow, sequence ? "sequence" : "names").filter((step) => !(channelSemantics.x?.snapshots && step === "skip"));
  return {
    overflow,
    ...sequence ? { sequence } : {},
    ...code ? { noLimit: true } : {},
    ...code ? { codes: true } : {},
    ...IDENTIFIER_TYPES.has(channelSemantics.y?.semanticAnnotation?.semanticType) ? { rowCodes: true } : {},
    ...{}
  };
}

// src/core/backend-frame.ts
var BACKEND_MIN_LABEL_SIZE = 10;
function lineHeightOf(style) {
  return Math.ceil(style.fontSize * (style.lineHeight ?? 1.2));
}
function planTitleBlock(text, width, style, measure2 = tableTextMeasurer) {
  const headlineText = text.title?.trim();
  const deckText = text.subtitle?.trim();
  if (!headlineText && !deckText) return void 0;
  const titleMeasure = (s) => (value, fontSize) => measure2(fontSize, s.font ?? "sans-serif", s.fontWeight ?? "normal", "normal")(value);
  const block = Math.max(40, width);
  let headline;
  if (headlineText) {
    const m = titleMeasure(style.headline);
    const fit = fitHeadlineText(headlineText, block, style.headline.fontSize, style.deck.fontSize, m);
    const fontSize = fit?.fontSize ?? style.headline.fontSize;
    const lines = fit?.lines ?? [headlineText];
    headline = {
      text: headlineText,
      lines,
      fontSize,
      lineHeight: lineHeightOf({ ...style.headline, fontSize }),
      width: Math.max(...lines.map((line) => m(line, fontSize)))
    };
  }
  let deck;
  if (deckText) {
    const m = titleMeasure(style.deck);
    const fit = fitDeckText(deckText, block, style.deck.fontSize, m);
    const lines = fit?.lines ?? [deckText];
    deck = {
      text: deckText,
      lines,
      fontSize: style.deck.fontSize,
      lineHeight: lineHeightOf(style.deck),
      width: Math.max(...lines.map((line) => m(line, style.deck.fontSize)))
    };
  }
  const linesHeight = (part) => part ? part.lines.length * part.lineHeight : 0;
  const height = linesHeight(headline) + linesHeight(deck) + (headline && deck ? style.gap : 0);
  const broken = (headline ? (headline.lines.length - 1) * headline.lineHeight : 0) + (deck ? (deck.lines.length - 1) * deck.lineHeight : 0);
  return { headline, deck, height, broken, width: Math.max(headline?.width ?? 0, deck?.width ?? 0) };
}
function widestLine(labels, widthOf) {
  let widest = 0;
  for (const label of labels) {
    for (const line of typeof label === "string" ? [label] : label) widest = Math.max(widest, widthOf(line));
  }
  return widest;
}
function cutToWidth(text, limit, widthOf) {
  if (!(limit && limit > 0) || widthOf(text) <= limit) return text;
  let end = text.length;
  while (end > 1 && widthOf(`${text.slice(0, end).trimEnd()}\u2026`) > limit) end--;
  return `${text.slice(0, end).trimEnd()}\u2026`;
}
function onNiceTick(value, domain, count = 5) {
  const [lo, hi] = domain;
  if (!Number.isFinite(value) || !(hi > lo)) return true;
  return niceTicks(lo, hi, count).some((tick) => Math.abs(tick - value) <= (hi - lo) * 1e-9);
}
function valueTickLabels(domain, count = 5, format = (v) => v.toLocaleString("en-US")) {
  const [lo, hi] = domain;
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return [];
  if (lo === hi) return [format(lo)];
  return niceTicks(Math.min(lo, hi), Math.max(lo, hi), count).map(format);
}
function fitBox(baseSize, canvasSize, maxStretch) {
  const stretch = maxStretch ?? DEFAULT_MAX_STRETCH;
  return canvasSize ?? { width: baseSize.width * stretch, height: baseSize.height * stretch };
}
function judgeBackendCanvas(chrome) {
  const parts = chrome.parts;
  const width = Object.entries(parts).filter(([k]) => ["yLabels", "yTitle", "sideKeys", "seriesEnd"].includes(k)).reduce((s, [, v]) => s + (v ?? 0), 0);
  const height = Object.entries(parts).filter(([k]) => !["yLabels", "yTitle", "sideKeys", "seriesEnd"].includes(k)).reduce((s, [, v]) => s + (v ?? 0), 0);
  const estimate = judgeCanvas({
    panel: chrome.plot,
    ...chrome.designed ? { designed: chrome.designed } : {},
    grid: chrome.grid ?? { columns: 1, rows: 1, gapX: 0, gapY: 0 },
    reserve: { width, height, parts },
    chrome: chrome.chrome ?? { top: 0, bottom: 0 },
    ...chrome.keyRowWidth !== void 0 ? { keyRowWidth: chrome.keyRowWidth } : {},
    ...chrome.padding !== void 0 ? { padding: chrome.padding } : {},
    box: chrome.box});
  return { estimate, plotScale: plotFitScale(estimate, chrome.box), stackedKeys: (parts.stackedKeys ?? 0) > 0, box: chrome.box };
}
function canvasFitSummary(estimate, box, treatment) {
  return {
    box,
    drawing: { width: Math.round(estimate.drawing.width), height: Math.round(estimate.drawing.height) },
    scale: Math.round(estimate.scale * 100) / 100,
    flags: estimate.flags,
    excess: Math.round(estimate.excess * 1e3) / 1e3,
    ...treatment?.plotScale !== void 0 ? { plotScale: treatment.plotScale } : {},
    ...treatment ? { treatment } : {}
  };
}
var REFIT_MARGIN = 0.01;
var SHORT_KEY_NAMES = { keyWidth: 120 };
var SHORTER_KEY_NAMES = { keyWidth: 90 };
var HOST_SCALE_TARGET = 0.9;
function fitScore(fit) {
  return fit.excess + Math.max(0, HOST_SCALE_TARGET - fit.scale);
}
function refitCanvas(judged, options, reassemble) {
  if (options?.canvasFit === "off" || options?.canvasTreatment) return void 0;
  const kinds = judged.estimate.kinds;
  const held = judged.estimate.scale < HOST_SCALE_TARGET;
  const keysWide = held || kinds.includes("width") || kinds.includes("wider") || kinds.includes("shrunk");
  const keysTall = judged.stackedKeys === true && (held || kinds.includes("height") || kinds.includes("taller") || kinds.includes("shrunk"));
  const plotScale = judged.plotScale;
  const smaller = { keyScale: KEY_SCALE };
  const smallType = { keyScale: KEY_SCALE, labelScale: LABEL_SCALE, titleScale: TITLE_SCALE };
  const short = { names: SHORT_KEY_NAMES };
  const tries = [
    ...keysTall ? [{ keys: "side" }, { keys: "side", ...short }, { keys: "side", ...short, ...smaller }] : [],
    ...keysTall && held ? [{ keys: "side", names: SHORTER_KEY_NAMES, ...smaller }] : [],
    ...keysWide ? [short, { keys: "bottom" }, { ...short, ...smaller }] : [],
    ...keysWide && held ? [{ names: SHORTER_KEY_NAMES, ...smaller }, { ...short, ...smallType }] : [],
    ...keysTall && held ? [{ keys: "side", ...short, ...smallType }] : [],
    ...held && !keysWide && !keysTall ? [smallType] : [],
    ...plotScale ? [{ plotScale }] : [],
    ...keysWide && plotScale ? [{ ...short, plotScale }, { keys: "bottom", plotScale }] : []
  ];
  let best;
  let bestScore = fitScore(judged.estimate) - REFIT_MARGIN;
  for (const treatment of tries) {
    const refit = reassemble(treatment);
    const fit = refit?._canvasFit;
    if (!fit) continue;
    if (treatment.labelScale && fit.scale * treatment.labelScale < judged.estimate.scale - 5e-3) continue;
    const score = fitScore(fit) + treatmentPenalty(treatment);
    if (score < bestScore) {
      best = refit;
      bestScore = score - REFIT_MARGIN;
    }
  }
  return best;
}
var KEY_SCALE = 0.84;
var LABEL_SCALE = 0.84;
var TITLE_SCALE = 0.85;
function treatmentPenalty(t) {
  return (t.keyScale ? 0.01 : 0) + (t.labelScale ? 0.03 : 0) + (t.titleScale ? 0.02 : 0) + (t.names ? t.names.keyWidth < 120 ? 0.02 : 5e-3 : 0) + (t.plotScale ? 0.02 : 0);
}
function treatedKeyFontSize(size, options) {
  const scale = options?.canvasTreatment?.keyScale;
  return scale ? Math.max(BACKEND_MIN_LABEL_SIZE, Math.min(size, Math.round(size * scale * 2) / 2)) : size;
}
function withTreatment(input, treatment, box) {
  const base = resolveBaseSize(input.chart_spec.baseSize, input.chart_spec.canvasSize);
  const scale = treatment.plotScale;
  return {
    ...input,
    chart_spec: {
      ...input.chart_spec,
      ...scale ? { baseSize: { width: Math.round(base.width * scale), height: Math.round(base.height * scale) }, canvasSize: box } : {}
    },
    options: { ...input.options ?? {}, canvasTreatment: { ...input.options?.canvasTreatment ?? {}, ...treatment } }
  };
}
function treatedKeyEdge(options) {
  const keys = options?.canvasTreatment?.keys;
  return keys === "top" || keys === "bottom" ? keys : void 0;
}
function treatedKeySide(options, key) {
  const names2 = options?.canvasTreatment?.names?.keyWidth;
  return names2 === void 0 ? void 0 : names2 + key.lead + 2 * key.pad.x;
}

// src/core/backend-profile.ts
function keyBlock(g, input) {
  const { entries, fontSize, widthOf } = input;
  const titleLines = input.title?.lines ?? [];
  const titleWidth = titleLines.length ? Math.max(...titleLines.map(input.title.widthOf)) : 0;
  const titleHeight = titleLines.length ? titleLines.length * input.title.fontSize * g.lineHeight : 0;
  const heights = entries.map((lines) => g.entryHeight(fontSize, Math.max(1, lines.length)));
  const widths = entries.map((lines) => g.lead + Math.max(0, ...lines.map(widthOf)));
  const inset = g.pad.y + Math.max(0, (g.entryHeight(fontSize, 1) - fontSize * g.lineHeight) / 2);
  if (!entries.length) return { width: 0, height: 0, rows: 0, inset: 0 };
  const inlineTitle = titleHeight > 0 && g.rowTitle === "start" ? titleWidth + g.titleGap : 0;
  const room = Math.max(1, (input.room ?? Infinity) - 2 * g.pad.x);
  const oneRow = widths.reduce((sum, w) => sum + w, 0) + g.gap * (widths.length - 1) < room;
  const widest = Math.max(...widths);
  const cell = (w) => g.wrap === "grid" && !oneRow ? widest : w;
  let rows = 1;
  let run = 0;
  let rowHeight = 0;
  let height = 0;
  let rowWidth = 0;
  entries.forEach((_, i) => {
    const w = cell(widths[i]);
    const end = run + (run > 0 ? g.gap : 0) + w;
    const past = g.breakAt === "reach" ? end >= room : g.breakAt === "overWithGap" ? end + g.gap > room : end > room;
    if (run > 0 && past) {
      rows += 1;
      height += rowHeight + g.rowGap;
      rowWidth = Math.max(rowWidth, run);
      run = w;
      rowHeight = heights[i];
    } else {
      run = end;
      rowHeight = Math.max(rowHeight, heights[i]);
    }
  });
  height += rowHeight;
  rowWidth = Math.max(rowWidth, run);
  const top = titleHeight && g.rowTitle === "top" ? titleHeight + g.titleRowGap : 0;
  return {
    width: Math.ceil(inlineTitle + rowWidth + 2 * g.pad.x),
    height: Math.ceil(Math.max(height, g.rowTitle === "start" ? titleHeight : 0) + top + 2 * g.pad.y),
    rows,
    inset: top ? g.pad.y : inset
  };
}
function keyPlanStyle(g) {
  return {
    symbolSize: g.symbol * g.symbol,
    labelOffset: Math.max(0, g.lead - g.symbol),
    padding: Math.max(g.pad.x, g.pad.y),
    rowPadding: g.rowGap,
    columnPadding: g.gap,
    ...g.sideColumns === "one" ? { columns: 1 } : {}
  };
}

// src/chartjs/profile.ts
var CJS_FONT = "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif";
var lineHeight = 1.2;
var CHARTJS_PROFILE = {
  key: {
    lead: 40 + 6,
    symbol: 12,
    gap: 10,
    rowGap: 10,
    pad: { x: 10, y: 10 },
    entryHeight: (fontSize, lines) => lines > 1 ? lines * fontSize * lineHeight : fontSize,
    lineHeight,
    wrap: "flow",
    breakAt: "over",
    rowTitle: "top",
    titleGap: 0,
    titleRowGap: 0,
    // A legend beside the chart area wraps into more columns where it overruns the height.
    sideColumns: "many"
  }};
function cjsKeyGeometry(labels, fontSize) {
  const base = CHARTJS_PROFILE.key;
  const box = labels?.boxWidth ?? 40;
  const boxHeight = labels?.boxHeight ?? fontSize;
  const padding = labels?.padding ?? 10;
  return {
    ...base,
    lead: box + fontSize / 2,
    symbol: Math.max(box, boxHeight),
    gap: padding,
    rowGap: padding,
    pad: { x: padding, y: padding },
    entryHeight: (size, lines) => lines > 1 ? lines * size * lineHeight : Math.max(size, boxHeight)
  };
}

// src/chartjs/frame.ts
var FONT = CJS_FONT;
var CJS_TITLE = {
  padding: 10,
  gap: 4,
  headline: { fontSize: 12, fontWeight: "bold", font: FONT, lineHeight: 1.2 },
  deck: { fontSize: 12, fontWeight: "normal", font: FONT, lineHeight: 1.2 }
};
var TICK = 8;
var TICK_PADDING = 3;
var SCALE_TITLE_PADDING = 8;
var END_ROOM = 12;
var STATED_LEGEND = 96;
var CJS_LINE_WIDTH = 3;
var measure = (fontSize, weight = "normal") => tableTextMeasurer(fontSize, FONT, weight);
var fontSizeOf = (font, fallback = 12) => typeof font?.size === "number" ? font.size : fallback;
function categoryValues(config, scale, channel) {
  const type = scale?.type ?? (channel === (config.options?.indexAxis === "y" ? "y" : "x") ? "category" : "linear");
  if (type !== "category") return void 0;
  const labels = scale.labels ?? config.data?.labels;
  return Array.isArray(labels) ? labels.map((label) => String(label)) : void 0;
}
function bandTexts(values, sizing, fontSize) {
  const widthOf = measure(fontSize);
  const lines = new Map((sizing.labelValues ?? []).map((value, index) => [value, sizing.labelLines?.[index]]));
  const limit = sizing.labelLimit > 0 && sizing.labelForm !== "calendar" ? sizing.labelLimit : void 0;
  return new Map(values.map((value) => [value, (lines.get(value) ?? [value]).map((line) => cutToWidth(line, limit, widthOf))]));
}
function realizeBandLabels(config, scale, channel, sizing) {
  const values = categoryValues(config, scale, channel);
  if (!values) return;
  const ticks = scale.ticks ?? (scale.ticks = {});
  if (sizing.fontSize) ticks.font = { ...ticks.font ?? {}, size: sizing.fontSize };
  const texts = bandTexts(values, sizing, fontSizeOf(ticks.font));
  const shown = channel === "x" && sizing.overflow?.step === "skip" && sizing.overflow.shown ? new Set(sizing.overflow.shown) : void 0;
  const rewritten = Boolean(shown) || [...texts].some(([value, lines]) => lines.length !== 1 || lines[0] !== value);
  if (rewritten) {
    ticks.callback = function(value) {
      const label = typeof this?.getLabelForValue === "function" ? String(this.getLabelForValue(value)) : String(value);
      if (shown && !shown.has(label)) return null;
      const lines = texts.get(label) ?? [label];
      return lines.length > 1 ? lines : lines[0];
    };
  } else if (ticks.callback?._flintCalendar) {
    delete ticks.callback;
    ticks.minRotation = 0;
    ticks.maxRotation = 0;
  }
  ticks.autoSkip = false;
  if (channel === "x") {
    const angle = Math.abs(sizing.labelAngle ?? 0);
    ticks.minRotation = angle;
    ticks.maxRotation = angle;
  }
}
function datasetExtent(config, channel, stacked) {
  let lo = Infinity;
  let hi = -Infinity;
  const sums = [];
  for (const dataset of config.data?.datasets ?? []) {
    (dataset?.data ?? []).forEach((item, i) => {
      const raw = item && typeof item === "object" ? item[channel] : item;
      const value = Array.isArray(raw) ? raw[1] : raw;
      if (typeof value !== "number" || !Number.isFinite(value)) return;
      lo = Math.min(lo, value);
      hi = Math.max(hi, value);
      if (stacked) sums[i] = (sums[i] ?? 0) + value;
    });
  }
  for (const sum of sums) if (sum !== void 0) {
    lo = Math.min(lo, sum);
    hi = Math.max(hi, sum);
  }
  return Number.isFinite(lo) ? [lo, hi] : void 0;
}
function printedLabels(config, scale, channel) {
  if (!scale || scale.display === false || scale.ticks?.display === false) return [];
  const callback = scale.ticks?.callback;
  const format = (value, index = 0) => {
    if (typeof callback === "function") {
      try {
        const out = callback.call({ getLabelForValue: (v) => v }, value, index, []);
        if (out == null) return [];
        return Array.isArray(out) ? out.map(String) : [String(out)];
      } catch {
      }
    }
    return [typeof value === "number" ? value.toLocaleString("en-US") : String(value)];
  };
  const values = categoryValues(config, scale, channel);
  if (values) return values.map((value, index) => format(value, index)).filter((lines) => lines.length);
  if (scale.type === "time" || scale.type === "timeseries") return [["Sep 2024"]];
  const extent = datasetExtent(config, channel, Boolean(scale.stacked));
  if (!extent) return [];
  const min = typeof scale.min === "number" ? scale.min : scale.beginAtZero === false ? extent[0] : Math.min(0, extent[0]);
  const max = typeof scale.max === "number" ? scale.max : Math.max(0, extent[1]);
  return valueTickLabels([min, max]).map((text) => format(Number(text.replace(/,/g, ""))));
}
function labelRun(config, scale, channel) {
  const labels = printedLabels(config, scale, channel);
  if (!labels.length) return 0;
  const fontSize = fontSizeOf(scale.ticks?.font);
  const widest = widestLine(labels, measure(fontSize));
  const lineHeight2 = Math.ceil(fontSize * 1.2);
  const lines = Math.max(1, ...labels.map((l) => l.length));
  const angle = (Number(scale.ticks?.minRotation) || 0) * Math.PI / 180;
  if (channel === "y") return Math.ceil(widest);
  return angle ? Math.ceil(Math.sin(angle) * widest + Math.cos(angle) * lines * lineHeight2) : lines * lineHeight2;
}
function fitScaleTitle(scale, length) {
  const title = scale?.title;
  if (!title?.display || !title.text) return 0;
  const text = Array.isArray(title.text) ? title.text.join(" ") : String(title.text);
  const fontSize = fontSizeOf(title.font);
  const widthOf = measure(fontSize);
  const fit = fitAxisTitle(text, length, widthOf, fontSize);
  if (fit) title.text = fit.lines.map((line) => cutToWidth(line, fit.limit, widthOf));
  const lines = fit?.lines.length ?? 1;
  return Math.ceil(lines * fontSize * 1.2) + SCALE_TITLE_PADDING;
}
function hidePaddedEnds(scale) {
  if (!scale || typeof scale.min !== "number" || typeof scale.max !== "number") return;
  if (onNiceTick(scale.min, [scale.min, scale.max]) && onNiceTick(scale.max, [scale.min, scale.max])) return;
  const ticks = scale.ticks ?? (scale.ticks = {});
  if (ticks.includeBounds == null) ticks.includeBounds = false;
}
function shownLegend(config) {
  const legend = config.options?.plugins?.legend;
  if (!legend || legend.display === false) return void 0;
  if (legend.display !== true && (config.data?.datasets?.length ?? 0) < 2 && !["pie", "doughnut", "polarArea"].includes(config.type)) return void 0;
  return legend;
}
function legendNames(config) {
  const pie = ["pie", "doughnut", "polarArea"].includes(config.type);
  const names2 = pie ? config.data?.labels ?? [] : (config.data?.datasets ?? []).map((d) => d?.label);
  return names2.map((name) => String(name ?? "")).filter(Boolean);
}
function placeLegend(config, plot, canvasWidth, sideHeight, sideWidth, sideCap, moveTo) {
  const legend = shownLegend(config);
  if (!legend || legend.position && legend.position !== "right") return void 0;
  if (legend.labels?.generateLabels || legend.labels?.filter) return { right: STATED_LEGEND };
  const names2 = legendNames(config);
  if (!names2.length) return void 0;
  const labels = legend.labels ?? (legend.labels = {});
  const fontSize = fontSizeOf(labels.font);
  const geometry = cjsKeyGeometry(labels, fontSize);
  const box = labels.boxWidth ?? 40;
  const padding = geometry.pad.x;
  const key = {
    gradient: false,
    labels: names2,
    count: names2.length,
    title: legend.title?.display && legend.title.text ? String(legend.title.text) : null,
    style: {
      labelFont: FONT,
      labelFontSize: fontSize,
      labelFontWeight: "normal",
      labelFontStyle: "normal",
      titleFont: FONT,
      titleFontSize: fontSizeOf(legend.title?.font, fontSize),
      titleFontWeight: "bold",
      titleFontStyle: "normal",
      // Chart.js wraps a side legend into more columns, as the planner does by default.
      ...keyPlanStyle(geometry),
      titlePadding: 4
    },
    orient: "right",
    edges: ["right", "bottom"],
    fixed: false,
    fixedTitle: true,
    ...moveTo ? { moveTo: "bottom" } : {}
  };
  const laid = planKeyLayout([key], plot, tableTextMeasurer, Number.isFinite(sideWidth) ? { sideWidth } : {}).keys[0];
  if (!laid) return void 0;
  const widthOf = measure(fontSize);
  const bottom = laid.orient === "bottom" || laid.orient === "top";
  const lines = new Map(names2.map((name, index) => [name, laid.labelLines?.[index] ?? [name]]));
  const room = sideWidth - box - fontSize / 2 - 2 * padding;
  const limit = Math.min(laid.labelLimit > 0 ? laid.labelLimit : Infinity, bottom ? Infinity : room);
  const textOf = (name) => {
    const own = lines.get(name) ?? [name];
    if (bottom) return cutToWidth(own.join(" "), Number.isFinite(limit) ? limit : Math.max(...own.map(widthOf)) + 1, widthOf);
    const cut = own.map((line) => cutToWidth(line, Number.isFinite(limit) ? limit : void 0, widthOf));
    return cut.length > 1 ? cut : cut[0];
  };
  const changes = names2.some((name) => {
    const text = textOf(name);
    return Array.isArray(text) || text !== name;
  });
  if (changes) {
    const stated = labels.generateLabels;
    labels.generateLabels = function(chart) {
      const Chart = chart?.constructor;
      const base = stated ?? Chart?.overrides?.[chart?.config?.type]?.plugins?.legend?.labels?.generateLabels ?? Chart?.defaults?.plugins?.legend?.labels?.generateLabels;
      const items = base ? base.call(this, chart) : [];
      return items.map((item) => ({ ...item, text: textOf(String(item.text)) }));
    };
  }
  if (bottom) {
    legend.position = "bottom";
    const block = keyBlock(geometry, {
      entries: names2.map((name) => [String(textOf(name))]),
      fontSize,
      widthOf,
      room: canvasWidth
    });
    return { bottom: block.height };
  }
  legend.position = "right";
  const itemHeight = geometry.entryHeight(fontSize, 1);
  const entries = names2.map((name) => {
    const text = textOf(name);
    const lines2 = Array.isArray(text) ? text : [text];
    return { width: geometry.lead + Math.max(...lines2.map(widthOf)), height: geometry.entryHeight(fontSize, lines2.length) };
  });
  const titleHeight = legend.title?.display ? Math.ceil(fontSizeOf(legend.title.font, fontSize) * 1.2) + 2 * (legend.title.padding ?? 0) : 0;
  const columnRoom = Math.max(itemHeight, sideHeight - titleHeight);
  let width = padding;
  let used = 0;
  let column = 0;
  entries.forEach((entry, index) => {
    if (index > 0 && used + entry.height + 2 * padding > columnRoom) {
      width += column + padding;
      used = 0;
      column = 0;
    }
    used += entry.height + padding;
    column = Math.max(column, entry.width);
  });
  width += column + 10;
  return { right: Math.ceil(Math.min(width, sideCap)) };
}
function writeTitle(config, block) {
  var _a;
  const plugins = (_a = config.options ?? (config.options = {})).plugins ?? (_a.plugins = {});
  const lines = (part) => part.lines.length > 1 ? part.lines : part.lines[0];
  if (block.headline) {
    plugins.title = {
      ...plugins.title ?? {},
      display: true,
      text: lines(block.headline),
      font: { ...plugins.title?.font ?? {}, size: block.headline.fontSize, weight: "bold", lineHeight: CJS_TITLE.headline.lineHeight },
      padding: { top: CJS_TITLE.padding, bottom: block.deck ? CJS_TITLE.gap : CJS_TITLE.padding }
    };
  }
  if (block.deck) {
    plugins.subtitle = {
      ...plugins.subtitle ?? {},
      display: true,
      text: lines(block.deck),
      font: { ...plugins.subtitle?.font ?? {}, size: block.deck.fontSize, lineHeight: CJS_TITLE.deck.lineHeight },
      padding: { top: block.headline ? 0 : CJS_TITLE.padding, bottom: CJS_TITLE.padding }
    };
  }
}
function titleRoom(block) {
  return block.height - (block.headline && block.deck ? CJS_TITLE.gap : 0) + (block.headline ? CJS_TITLE.padding + (block.deck ? CJS_TITLE.gap : CJS_TITLE.padding) : 0) + (block.deck ? (block.headline ? 0 : CJS_TITLE.padding) + CJS_TITLE.padding : 0);
}
function thinLines(config, context, plotHeight) {
  const lines = (config.data?.datasets ?? []).filter((d) => (d?.type ?? config.type) === "line");
  if (lines.length < 2) return;
  const width = denseLineWidth(CJS_LINE_WIDTH, Math.max(lines.length, linesPerPanel(context.table, context.channelSemantics)), plotHeight);
  if (width === void 0) return;
  for (const dataset of lines) {
    if (dataset.borderWidth != null && dataset.borderWidth !== CJS_LINE_WIDTH) continue;
    dataset.borderWidth = width;
  }
}
function cjsFitFrame(config, context, text, planned, titleWidth = 0) {
  const { layout } = context;
  const scales = config.options?.scales;
  const x = scales?.x;
  const y = scales?.y;
  const cartesian = Boolean(x && y && config._plot && config.type !== "radar" && config.type !== "polarArea");
  const parts = {};
  const width0 = Number(config._width) || context.canvasSize.width;
  const height0 = Number(config._height) || context.canvasSize.height;
  if (!cartesian) {
    const block2 = planTitleBlock(text, width0 - 2 * CJS_TITLE.padding, CJS_TITLE);
    if (block2) {
      writeTitle(config, block2);
      const room = titleRoom(block2);
      config._height = Math.round(height0 + room);
      parts.title = room;
    }
    delete config._plot;
    const plot2 = { width: width0, height: height0 };
    return { plot: plot2, designed: plot2, parts, ...block2 ? { title: block2 } : {} };
  }
  const plot = { width: Number(config._plot.width), height: Number(config._plot.height) };
  delete config._plot;
  const designed = { ...plot };
  if (planned.x) realizeBandLabels(config, x, "x", layout.xLabel);
  if (planned.y) realizeBandLabels(config, y, "y", layout.yLabel);
  hidePaddedEnds(x);
  hidePaddedEnds(y);
  const yLabels = labelRun(config, y, "y") + TICK_PADDING + TICK;
  const yTitle = fitScaleTitle(y, plot.height);
  const xLabels = labelRun(config, x, "x") + TICK_PADDING + TICK;
  const xTitle = fitScaleTitle(x, plot.width);
  const capped = (plot.width + yLabels + yTitle) / 3;
  const shown = shownLegend(config);
  if (shown && context.assembleOptions?.canvasTreatment?.keyScale) {
    const labels = shown.labels ?? (shown.labels = {});
    labels.font = { ...labels.font ?? {}, size: treatedKeyFontSize(fontSizeOf(labels.font), context.assembleOptions) };
  }
  const legend = placeLegend(config, plot, plot.width + yLabels + yTitle + END_ROOM, plot.height + xLabels + xTitle, Math.min(capped, treatedKeySide(context.assembleOptions, cjsKeyGeometry(shown?.labels ?? {}, fontSizeOf(shown?.labels?.font))) ?? Infinity), capped, treatedKeyEdge(context.assembleOptions));
  const right = legend?.right ?? END_ROOM;
  const foot = legend?.bottom ?? 0;
  const left = yLabels + yTitle;
  const block = planTitleBlock(text, Math.max(plot.width + left + right, titleWidth) - 2 * CJS_TITLE.padding, CJS_TITLE);
  if (block) plot.width = Math.max(plot.width, Math.ceil(block.width + 2 * CJS_TITLE.padding - left - right));
  const width = plot.width + left + right;
  let top = END_ROOM;
  if (block) {
    writeTitle(config, block);
    top = titleRoom(block) + END_ROOM / 2;
    if (!categoryValues(config, y, "y") && block.broken > 0) plot.height = plotHeightAfter(plot.height, block.broken);
  }
  thinLines(config, context, plot.height);
  config._width = Math.round(width);
  config._height = Math.round(plot.height + top + xLabels + xTitle + foot);
  config._planned = { plot: { width: Math.round(plot.width), height: Math.round(plot.height) }, left: Math.round(left), right: Math.round(right), top: Math.round(top), bottom: Math.round(xLabels + xTitle + foot) };
  Object.assign(parts, {
    yLabels,
    ...yTitle ? { yTitle } : {},
    xLabels,
    ...xTitle ? { xTitle } : {},
    title: top,
    sideKeys: right,
    ...foot ? { stackedKeys: foot } : {}
  });
  return { plot, designed, parts, ...block ? { title: block } : {} };
}

// src/core/color-decisions.ts
function inferColorChannelPrimary(channel, chartType) {
  if (channel === "color" || channel === "group") return true;
  return false;
}
function decideSchemeTypeFromChannel(channel, cs) {
  const hint = cs?.colorScheme;
  if (hint) {
    if (hint.type === "diverging") {
      return {
        schemeType: "diverging",
        // resolve-semantics 里用 domainMid 表示 diverging 中点
        divergingMidpoint: hint.domainMid
      };
    }
    if (hint.type === "cyclic") {
      return { schemeType: "cyclic" };
    }
    if (hint.type === "sequential") {
      return { schemeType: "sequential" };
    }
    if (hint.type === "categorical") {
      const semType2 = cs?.semanticAnnotation?.semanticType;
      const isRankLike = semType2 === "Rank";
      if (isRankLike) {
        return { schemeType: "sequential" };
      }
      if (cs?.type === "temporal" && channel === "color") {
        return { schemeType: "sequential" };
      }
      return { schemeType: "categorical" };
    }
  }
  const encType = cs?.type;
  const semType = cs?.semanticAnnotation?.semanticType;
  if (semType === "Correlation") {
    return { schemeType: "diverging", divergingMidpoint: 0 };
  }
  if (encType === "quantitative" || encType === "temporal") {
    return { schemeType: "sequential" };
  }
  return { schemeType: "categorical" };
}
function countDistinctValues(table, field) {
  if (!field) return void 0;
  const set = /* @__PURE__ */ new Set();
  for (const row of table) {
    if (row == null) continue;
    set.add(row[field]);
  }
  return set.size;
}
function decideColorForChannel(channel, ctx) {
  const encoding = ctx.encodings[channel];
  const cs = ctx.channelSemantics[channel];
  if (!encoding || !cs?.field) return void 0;
  const dataDriven = true;
  const primary = inferColorChannelPrimary(channel);
  const named = schemeName(encoding.scheme);
  if (named && named !== "default") {
    const distinct2 = countDistinctValues(ctx.table, cs.field);
    const { schemeType: schemeType2 } = decideSchemeTypeFromChannel(channel, cs);
    return {
      channel,
      schemeType: schemeType2,
      schemeId: named,
      categoryCount: distinct2,
      primary,
      dataDriven
    };
  }
  const { schemeType, divergingMidpoint } = decideSchemeTypeFromChannel(channel, cs);
  const distinct = countDistinctValues(ctx.table, cs.field);
  return {
    channel,
    schemeType,
    divergingMidpoint,
    categoryCount: distinct,
    primary,
    dataDriven
  };
}
function decideColorMaps(ctx) {
  const result = {
    color: void 0,
    group: void 0,
    fill: void 0,
    stroke: void 0
  };
  const channels = ["color", "group"];
  for (const ch of channels) {
    const decision = decideColorForChannel(ch, ctx);
    if (decision) {
      result[ch] = decision;
    }
  }
  return result;
}

// src/chartjs/instantiate-spec.ts
function cjsApplyLayoutToSpec(config, context, warnings) {
  const { channelSemantics, layout, canvasSize } = context;
  const hasAxes = !!(config.options?.scales?.x || config.options?.scales?.y);
  config.type === "radar";
  if (hasAxes && !config._width) {
    const PADDING = 80;
    const xIsDiscrete = layout.xNominalCount > 0 || layout.xContinuousAsDiscrete > 0;
    const yIsDiscrete = layout.yNominalCount > 0 || layout.yContinuousAsDiscrete > 0;
    let plotWidth;
    let plotHeight;
    if (xIsDiscrete && layout.xStepUnit !== "group") {
      const xItemCount = layout.xNominalCount || layout.xContinuousAsDiscrete || 0;
      plotWidth = xItemCount > 0 ? layout.xStep * xItemCount : layout.subplotWidth || canvasSize.width;
    } else {
      plotWidth = layout.subplotWidth || canvasSize.width;
    }
    if (yIsDiscrete && layout.yStepUnit !== "group") {
      const yItemCount = layout.yNominalCount || layout.yContinuousAsDiscrete || 0;
      plotHeight = yItemCount > 0 ? layout.yStep * yItemCount : layout.subplotHeight || canvasSize.height;
    } else {
      plotHeight = layout.subplotHeight || canvasSize.height;
    }
    const legendGutter = cjsLegendLikelyVisible(config) ? 96 : 0;
    config._width = plotWidth + PADDING + legendGutter;
    config._height = plotHeight + PADDING;
    config._plot = { width: plotWidth, height: plotHeight };
  }
  if (config.data?.datasets) {
    const barDatasets = config.data.datasets.filter(
      (ds) => config.type === "bar" || ds.type === "bar"
    );
    if (barDatasets.length > 0 && hasAxes) {
      const bandPadding = layout.stepPadding;
      const categoryPct = 1 - bandPadding;
      for (const ds of barDatasets) {
        if (ds.categoryPercentage == null) {
          ds.categoryPercentage = categoryPct;
        }
      }
    }
  }
  if (hasAxes && config.options?.scales?.x && layout.xLabel) {
    if (!config.options.scales.x.ticks) config.options.scales.x.ticks = {};
    if (layout.xLabel.labelAngle && layout.xLabel.labelAngle !== 0) {
      config.options.scales.x.ticks.maxRotation = Math.abs(layout.xLabel.labelAngle);
      config.options.scales.x.ticks.minRotation = Math.abs(layout.xLabel.labelAngle);
    }
    if (layout.xLabel.fontSize) {
      config.options.scales.x.ticks.font = {
        ...config.options.scales.x.ticks.font || {},
        size: layout.xLabel.fontSize
      };
    }
    const xcs = channelSemantics.x;
    const labels = config.data?.labels;
    if (Array.isArray(labels) && xcs?.field && (xcs.type === "nominal" || xcs.type === "ordinal") && (config.options.scales.x.type ?? "category") === "category") {
      const values = labels.map((label) => String(label));
      const named = isDateField(toTypeString(context.semanticTypes?.[xcs.field]), values) ? crowdedCalendarLabels(values, layout.xStep, layout.xLabel.fontSize ?? 12) : void 0;
      if (named) {
        const byValue = new Map(values.map((value, index) => [value, named[index]]));
        const ticks = config.options.scales.x.ticks;
        ticks.callback = function(value) {
          const label = String(this.getLabelForValue(value));
          const lines = byValue.get(label);
          return lines ? lines.length > 1 ? lines : lines[0] : label;
        };
        ticks.callback._flintCalendar = true;
        ticks.minRotation = 0;
        ticks.maxRotation = 0;
      }
    }
    if (config.options.scales.x.title?.display) {
      config.options.scales.x.title.font = {
        ...config.options.scales.x.title.font || {},
        size: layout.titleFontSize
      };
    }
  }
  if (hasAxes && config.options?.scales?.y && layout.yLabel) {
    if (!config.options.scales.y.ticks) config.options.scales.y.ticks = {};
    if (layout.yLabel.fontSize) {
      config.options.scales.y.ticks.font = {
        ...config.options.scales.y.ticks.font || {},
        size: layout.yLabel.fontSize
      };
    }
    if (config.options.scales.y.title?.display) {
      config.options.scales.y.title.font = {
        ...config.options.scales.y.title.font || {},
        size: layout.titleFontSize
      };
    }
  }
  if (config.options?.plugins?.legend) {
    const legend = config.options.plugins.legend;
    if (!legend.labels) legend.labels = {};
    legend.labels.font = { ...legend.labels.font || {}, size: layout.legendFontSize };
  }
  if (config.options?.plugins?.title?.display) {
    config.options.plugins.title.font = {
      ...config.options.plugins.title.font || {},
      size: layout.titleFontSize
    };
  }
  if (layout.truncations && layout.truncations.length > 0) {
    for (const trunc of layout.truncations) {
      warnings.push({
        severity: "warning",
        code: "overflow",
        message: trunc.message,
        channel: trunc.channel,
        field: trunc.field
      });
      if (config.data?.labels && Array.isArray(config.data.labels)) {
        config.data.labels.push(trunc.placeholder);
      }
    }
  }
  cjsApplyLegendRightColumn(config);
}
function cjsLegendLikelyVisible(config) {
  const legend = config.options?.plugins?.legend;
  if (legend?.display === false) return false;
  if (legend?.display === true) return true;
  const n = config.data?.datasets?.length ?? 0;
  return n > 1;
}
function cjsLegendEntryCount(config) {
  const t = config.type;
  if (t === "pie" || t === "doughnut") {
    return config.data?.labels?.length ?? 0;
  }
  return config.data?.datasets?.length ?? 0;
}
function cjsApplyLegendRightColumn(config) {
  if (!cjsLegendLikelyVisible(config)) return;
  if (!config.options) config.options = {};
  if (!config.options.plugins) config.options.plugins = {};
  const prev = config.options.plugins.legend ?? {};
  const prevLabels = prev.labels ?? {};
  const prevFont = prevLabels.font ?? {};
  const entryCount = cjsLegendEntryCount(config);
  const highCardinality = entryCount >= 16;
  const fontSize = prevFont.size ?? (highCardinality ? 8 : 10);
  const boxW = prevLabels.boxWidth ?? (highCardinality ? 8 : 10);
  const boxH = prevLabels.boxHeight ?? (highCardinality ? 8 : 10);
  config.options.plugins.legend = {
    ...prev,
    position: "right",
    labels: {
      ...prevLabels,
      font: {
        ...prevFont,
        size: fontSize
      },
      boxWidth: boxW,
      boxHeight: boxH
    }
  };
}
function cjsApplyTooltips(config) {
  if (!config.options) config.options = {};
  if (!config.options.plugins) config.options.plugins = {};
  if (!config.options.plugins.tooltip) {
    config.options.plugins.tooltip = { enabled: true };
  }
}

// src/core/static-series.ts
var STATIC_SERIES_KEY_COLUMN = "__flint_series_key";
var STATIC_SERIES_VALUE_COLUMN = "__flint_series_value";
var MEASURE_CHANNELS = /* @__PURE__ */ new Set(["x", "y"]);
function coerceEncodingValue(value) {
  if (typeof value === "string") {
    return { field: value };
  }
  if (Array.isArray(value)) {
    return value.map((entry) => typeof entry === "string" ? { field: entry } : entry);
  }
  return value;
}
function normalizeEncodingShorthand(encodings) {
  const out = {};
  for (const [channel, value] of Object.entries(encodings)) {
    out[channel] = coerceEncodingValue(value);
  }
  return out;
}
function normalizeChartEncodingAliases(chartType, encodings) {
  if (chartType !== "Grouped Bar Chart" || encodings.group || !encodings.color) {
    return encodings;
  }
  const normalized = { ...encodings, group: encodings.color };
  delete normalized.color;
  return normalized;
}
function normalizeStaticSeries(rawEncodings, data, semanticTypes, chartType = "") {
  const encodings = normalizeChartEncodingAliases(
    chartType,
    normalizeEncodingShorthand(rawEncodings)
  );
  const arrayChannels = [];
  for (const [channel2, enc] of Object.entries(encodings)) {
    if (Array.isArray(enc)) {
      arrayChannels.push({ channel: channel2, entries: enc });
    }
  }
  if (arrayChannels.length === 0) {
    return {
      encodings,
      data
    };
  }
  if (arrayChannels.length > 1) {
    const channelNames = arrayChannels.map((c) => c.channel).join(", ");
    throw new Error(
      `Static series (array encoding) found on multiple channels: ${channelNames}. Only one channel may use array encoding at a time.`
    );
  }
  const { channel, entries } = arrayChannels[0];
  if (!MEASURE_CHANNELS.has(channel)) {
    throw new Error(
      `Static series (array encoding) is only allowed on measure channels (${[...MEASURE_CHANNELS].join(", ")}), not "${channel}".`
    );
  }
  if (entries.length < 2) {
    throw new Error(
      `Static series requires at least 2 fields, got ${entries.length} on channel "${channel}".`
    );
  }
  const fields = [];
  for (const entry of entries) {
    if (!entry.field) {
      throw new Error(
        `Each static series entry must have a "field" property.`
      );
    }
    fields.push(entry.field);
  }
  const fieldSet = new Set(fields);
  if (fieldSet.size !== fields.length) {
    throw new Error(
      `Static series contains duplicate fields. Each field must be unique.`
    );
  }
  if (data.length > 0) {
    const dataColumns = new Set(Object.keys(data[0]));
    for (const field of fields) {
      if (!dataColumns.has(field)) {
        throw new Error(
          `Static series field "${field}" not found in data columns. Available columns: ${[...dataColumns].join(", ")}`
        );
      }
    }
  }
  for (const entry of entries) {
    const field = entry.field;
    const explicitType = entry.type;
    if (explicitType === "nominal" || explicitType === "ordinal") {
      throw new Error(
        `Static series field "${field}" has type "${explicitType}" \u2014 only quantitative or temporal fields are allowed in static series.`
      );
    }
    if (!explicitType && data.length > 0) {
      const semType = semanticTypes[field];
      const semTypeStr = typeof semType === "string" ? semType : semType?.semanticType || "";
      const fromRegistry = semTypeStr ? getVisCategory(semTypeStr) : null;
      const inferred = fromRegistry ?? inferVisCategory(data.map((r) => r[field]));
      if (inferred === "nominal" || inferred === "ordinal") {
        throw new Error(
          `Static series field "${field}" infers as "${inferred}" from data \u2014 only quantitative or temporal fields are allowed in static series.`
        );
      }
    }
  }
  const colorEnc = encodings.color;
  if (colorEnc && !Array.isArray(colorEnc) && colorEnc.field) {
    throw new Error(
      `Cannot use static series on "${channel}" when the color channel is already bound to field "${colorEnc.field}". Static series implicitly uses the color channel for series discrimination.`
    );
  }
  const foldedData = foldData(data, fields);
  const normalizedEncodings = {};
  for (const [ch, enc] of Object.entries(encodings)) {
    if (ch === channel) {
      normalizedEncodings[ch] = { field: STATIC_SERIES_VALUE_COLUMN, type: "quantitative" };
    } else if (Array.isArray(enc)) {
      normalizedEncodings[ch] = enc[0];
    } else {
      normalizedEncodings[ch] = enc;
    }
  }
  const colorScheme = !Array.isArray(colorEnc) && colorEnc?.scheme ? colorEnc.scheme : void 0;
  normalizedEncodings.color = {
    field: STATIC_SERIES_KEY_COLUMN,
    type: "nominal",
    ...colorScheme ? { scheme: colorScheme } : {}
  };
  const metadata = {
    channel,
    fields,
    keyColumn: STATIC_SERIES_KEY_COLUMN,
    valueColumn: STATIC_SERIES_VALUE_COLUMN
  };
  return {
    encodings: normalizedEncodings,
    data: foldedData,
    staticSeries: metadata
  };
}
function foldData(data, fields) {
  const fieldSet = new Set(fields);
  const result = [];
  for (const row of data) {
    const baseRow = {};
    for (const [key, value] of Object.entries(row)) {
      if (!fieldSet.has(key)) {
        baseRow[key] = value;
      }
    }
    for (const field of fields) {
      const value = row[field];
      if (value == null) continue;
      result.push({
        ...baseRow,
        [STATIC_SERIES_KEY_COLUMN]: field,
        [STATIC_SERIES_VALUE_COLUMN]: value
      });
    }
  }
  return result;
}

// src/core/normalize-properties.ts
function sameOptionValue(option, value) {
  if (option === value) return true;
  return Array.isArray(option) && Array.isArray(value) && option.length === value.length && option.every((entry, index) => entry === value[index]);
}
function normalizeChartProperties(properties, chartProperties) {
  const warnings = [];
  if (!properties || !chartProperties) {
    return { chartProperties, warnings };
  }
  let result;
  const ensureCopy = () => {
    if (!result) result = { ...chartProperties };
    return result;
  };
  for (const def of properties) {
    if (def.type !== "discrete") continue;
    if (!(def.key in chartProperties)) continue;
    const value = chartProperties[def.key];
    if (value == null) continue;
    if (def.options.some((o) => sameOptionValue(o.value, value))) continue;
    if (def.accepts?.(value)) continue;
    const byLabel = typeof value === "string" ? def.options.find(
      (o) => o.label != null && o.label.toLowerCase() === value.trim().toLowerCase()
    ) : void 0;
    if (byLabel) {
      ensureCopy()[def.key] = byLabel.value;
      warnings.push({
        severity: "info",
        code: "coerced-option-label",
        message: `chartProperties.${def.key}: '${value}' is a display label; using the accepted value '${byLabel.value}' instead.`
      });
      continue;
    }
    const accepted = def.options.map((o) => o.value == null ? "(default)" : `'${o.value}'`).join(", ");
    const shown = typeof value === "object" ? JSON.stringify(value).slice(0, 80) : `'${value}'`;
    const copy = ensureCopy();
    delete copy[def.key];
    warnings.push({
      severity: "warning",
      code: "invalid-option-value",
      message: `chartProperties.${def.key}: ${shown} is not a valid option (accepted: ${accepted}${def.acceptsLabel ? `, or ${def.acceptsLabel}` : ""}). Falling back to the default.`
    });
  }
  return { chartProperties: result ?? chartProperties, warnings };
}

// src/chartjs/assemble.ts
function applyFieldDisplayNames(config, names2) {
  if (!names2) return;
  const displayName = (value) => typeof value === "string" ? names2[value] ?? value : value;
  for (const scale of Object.values(config.options?.scales ?? {})) {
    if (scale?.title?.text) scale.title.text = displayName(scale.title.text);
  }
  for (const dataset of config.data?.datasets ?? []) {
    if (dataset?.label) dataset.label = displayName(dataset.label);
  }
}
function assembleChartjs(input) {
  const chartType = input.chart_spec.chartType;
  const semanticTypes = withEncodingColorAnnotations(input.semantic_types ?? {}, input.chart_spec.encodings);
  const sizeCeiling = input.chart_spec.canvasSize;
  const baseSize = resolveBaseSize(input.chart_spec.baseSize, sizeCeiling);
  const canvasSize = baseSize;
  const options = input.options ?? {};
  let chartTemplate = cjsGetTemplateDef(chartType);
  if (!chartTemplate) {
    throw new Error(`Unknown Chart.js chart type: ${chartType}. Use cjsAllTemplateDefs to see available types.`);
  }
  const warnings = [...localeWarnings(input.options?.locale)];
  const normalizedProps = normalizeChartProperties(
    chartTemplate.properties,
    input.chart_spec.chartProperties
  );
  const chartProperties = normalizedProps.chartProperties;
  warnings.push(...normalizedProps.warnings);
  const rawData = input.data.values ?? [];
  const sortRepair = repairEncodingSorts(input.chart_spec.encodings, rawData, { fieldSort: false });
  warnings.push(...sortRepair.warnings);
  const normalized = normalizeStaticSeries(
    sortRepair.encodings,
    rawData,
    semanticTypes,
    chartType
  );
  let data = normalized.data;
  const staticSeries = normalized.staticSeries;
  const prelimConvertedData = convertTemporalData(data, semanticTypes);
  const prelimSemantics = resolveChannelSemantics(
    normalized.encodings,
    data,
    semanticTypes,
    prelimConvertedData,
    { chartType: chartTemplate.chart, locale: input.options?.locale }
  );
  const typedRawEncodings = {};
  for (const [ch, enc] of Object.entries(normalized.encodings)) {
    typedRawEncodings[ch] = enc.type ? enc : { ...enc, type: prelimSemantics[ch]?.type };
  }
  const authoredTemplate = chartTemplate;
  const transformed = applyTransform(chartTemplate, typedRawEncodings, data, chartProperties, cjsGetTemplateDef);
  if (transformed.chartType && transformed.chartType !== chartType) {
    const swapped = cjsGetTemplateDef(transformed.chartType);
    if (swapped) chartTemplate = swapped;
  }
  const overridden = applyEncodingOverrides(chartTemplate, transformed.encodings, chartProperties);
  const implicit = resolveImplicitAggregation(chartTemplate.chart, overridden, data, semanticTypes);
  const encodings = implicit.encodings;
  warnings.push(...implicit.warnings);
  data = applyAggregation(encodings, data);
  const tplMark = chartTemplate.template?.mark;
  const templateMarkType = typeof tplMark === "string" ? tplMark : tplMark?.type;
  const convertedData = convertTemporalData(data, semanticTypes);
  const channelSemantics = resolveChannelSemantics(
    encodings,
    data,
    semanticTypes,
    convertedData,
    { chartType: chartTemplate.chart, locale: input.options?.locale }
  );
  const effectiveMarkType = zeroMarkType(chartTemplate.chart, templateMarkType);
  for (const [channel, cs] of Object.entries(channelSemantics)) {
    if ((channel === "x" || channel === "y") && cs.type === "quantitative") {
      const numericValues = data.map((r) => r[cs.field]).filter((v) => v != null && typeof v === "number" && !isNaN(v));
      cs.zero = computeZeroDecision(
        zeroSemanticType(
          cs.semanticAnnotation.semanticType,
          data,
          cs.field,
          channelSemantics[channel === "y" ? "x" : "y"]?.field,
          channelSemantics.color?.field ?? channelSemantics.detail?.field,
          effectiveMarkType
        ),
        channel,
        effectiveMarkType,
        numericValues
      );
    }
  }
  const declaration = chartTemplate.declareLayoutMode ? chartTemplate.declareLayoutMode(channelSemantics, data, chartProperties) : {};
  const effectiveOptions = {
    // Chart.js fills its canvas natively — a wider default band size
    // matches its generous category spacing behavior.
    defaultBandSize: 30,
    // Chart.js categories natively fill the available chart area.
    bandStepFit: 1,
    // Chart.js has no default maxBarThickness, so sparse bars fill the
    // canvas. Allow bands to expand past the base to match, capped so a
    // couple of bars don't span the whole canvas.
    maxBandSize: 100,
    // Chart.js native font default (12 for ticks, legend, and title).
    baseLabelFontSize: 12,
    baseTitleFontSize: 12,
    ...options,
    ...declaration.paramOverrides || {}
  };
  Object.assign(effectiveOptions, deriveStretchCaps(baseSize, sizeCeiling, effectiveOptions));
  effectiveOptions.bandStepFitCapacityX = sizeCeiling?.width ?? baseSize.width;
  effectiveOptions.bandStepFitCapacityY = sizeCeiling?.height ?? baseSize.height;
  effectiveOptions.facetColumns = resolveFacetColumnsOption(input.chart_spec.chartProperties);
  const {
    addTooltips: addTooltipsOpt = false
  } = effectiveOptions;
  const allMarkTypes = /* @__PURE__ */ new Set();
  if (templateMarkType) allMarkTypes.add(templateMarkType);
  const budgets = computeChannelBudgets(
    channelSemantics,
    declaration,
    convertedData,
    canvasSize,
    effectiveOptions
  );
  const facetGridResult = budgets.facetGrid;
  const overflowResult = filterOverflow(
    channelSemantics,
    declaration,
    encodings,
    convertedData,
    budgets,
    allMarkTypes
  );
  const values = overflowResult.filteredData;
  warnings.push(...overflowResult.warnings);
  const layoutResult = computeLayout(
    channelSemantics,
    declaration,
    values,
    canvasSize,
    effectiveOptions,
    facetGridResult
  );
  layoutResult.truncations = overflowResult.truncations;
  const resolvedEncodings = {};
  for (const [channel, encoding] of Object.entries(encodings)) {
    const cs = channelSemantics[channel];
    if (cs) {
      resolvedEncodings[channel] = {
        field: cs.field,
        type: cs.type,
        aggregate: encoding.aggregate
      };
    }
  }
  const instantiateContext = {
    channelSemantics,
    layout: layoutResult,
    table: values,
    fullTable: convertedData,
    resolvedEncodings,
    encodings,
    chartProperties,
    staticSeries,
    canvasSize,
    semanticTypes,
    chartType,
    assembleOptions: effectiveOptions,
    colorDecisions: decideColorMaps({
      encodings,
      channelSemantics,
      table: values})
  };
  const labelsBefore = { x: JSON.stringify(layoutResult.xLabel), y: JSON.stringify(layoutResult.yLabel) };
  planBandLabels(instantiateContext, {
    measure: (fontSize) => tableTextMeasurer(fontSize, CJS_FONT, "normal"),
    minFontSize: BACKEND_MIN_LABEL_SIZE,
    ...xLabelOverflow(void 0, chartProperties, channelSemantics)
  });
  const plannedLabels = {
    x: JSON.stringify(layoutResult.xLabel) !== labelsBefore.x,
    y: JSON.stringify(layoutResult.yLabel) !== labelsBefore.y
  };
  const colField = channelSemantics.column?.field;
  const rowField = channelSemantics.row?.field;
  const hasFacet = !!(colField || rowField);
  const hasAxes = chartTemplate.channels.includes("x") || chartTemplate.channels.includes("y");
  let cjsConfig;
  if (hasFacet && hasAxes) {
    const colValues = colField ? [...new Set(values.map((r) => String(r[colField])))] : [""];
    const rowValues = rowField ? [...new Set(values.map((r) => String(r[rowField])))] : [""];
    const facetLegend = [];
    const yField = channelSemantics.y?.field;
    const colorField = channelSemantics.color?.field;
    let sharedYDomain;
    if (yField) {
      const nums = values.map((r) => r[yField]).filter((v) => typeof v === "number" && Number.isFinite(v));
      if (nums.length > 0) {
        const rawMin = Math.min(...nums);
        const rawMax = Math.max(...nums);
        const forceZero = !!channelSemantics.y?.zero?.zero;
        const min = forceZero ? Math.min(0, rawMin) : rawMin;
        const max = forceZero ? Math.max(0, rawMax) : rawMax;
        sharedYDomain = niceBounds(min, max);
      }
    }
    const axisGutter = sharedYDomain ? estimateYAxisGutter(sharedYDomain) : 0;
    const maxColsPerRow = colField && !rowField ? facetGridResult?.columns ?? colValues.length : colValues.length;
    const wrapColumnOnly = !!colField && !rowField && maxColsPerRow < colValues.length;
    const gridRows = [];
    if (wrapColumnOnly) {
      for (let i = 0; i < colValues.length; i += maxColsPerRow) {
        gridRows.push(
          colValues.slice(i, i + maxColsPerRow).map((cv) => ({ colVal: cv, rowVal: "" }))
        );
      }
    } else {
      for (let ri = 0; ri < rowValues.length; ri++) {
        gridRows.push(colValues.map((cv) => ({ colVal: cv, rowVal: rowValues[ri] })));
      }
    }
    const panelRows = [];
    for (let ri = 0; ri < gridRows.length; ri++) {
      const rowPanels = [];
      const cells = gridRows[ri];
      for (let ci = 0; ci < cells.length; ci++) {
        const { colVal, rowVal } = cells[ci];
        const panelData = values.filter((r) => {
          if (colField && String(r[colField]) !== colVal) return false;
          if (rowField && String(r[rowField]) !== rowVal) return false;
          return true;
        });
        const panelConfig = structuredClone(chartTemplate.template);
        const panelContext = {
          ...instantiateContext,
          table: panelData,
          layout: layoutResult
        };
        chartTemplate.instantiate(panelConfig, panelContext);
        if (!panelConfig.options) panelConfig.options = {};
        if (!panelConfig.options.plugins) panelConfig.options.plugins = {};
        panelConfig.options.plugins.legend = {
          ...panelConfig.options.plugins.legend || {},
          display: false,
          position: "right"
        };
        cjsApplyLayoutToSpec(panelConfig, panelContext, []);
        delete panelConfig._plot;
        if (addTooltipsOpt) cjsApplyTooltips(panelConfig);
        if (chartTemplate.postProcess) chartTemplate.postProcess(panelConfig, panelContext);
        if (ci > 0 && panelConfig.options?.scales?.y) {
          const yScale = panelConfig.options.scales.y;
          yScale.ticks = { ...yScale.ticks || {}, display: false };
          yScale.title = { ...yScale.title || {}, display: false };
          yScale.border = { ...yScale.border || {}, display: false };
          if (typeof panelConfig._width === "number") {
            panelConfig._width = Math.max(40, panelConfig._width - axisGutter);
          }
        }
        const xScale = panelConfig.options?.scales?.x;
        if (xScale && typeof xScale.ticks?.callback === "function") {
          xScale.ticks = { ...xScale.ticks || {}, align: "inner" };
        }
        if (facetLegend.length === 0 && colorField && Array.isArray(panelConfig.data?.datasets)) {
          for (const ds of panelConfig.data.datasets) {
            const label = String(ds?.label ?? "").trim();
            if (!label) continue;
            const color = String(ds?.borderColor ?? ds?.backgroundColor ?? "#666");
            facetLegend.push({ label, color });
          }
        }
        rowPanels.push({
          key: `${ri}:${ci}`,
          rowIndex: ri,
          colIndex: ci,
          rowHeader: rowField ? rowVal : void 0,
          colHeader: colField ? colVal : void 0,
          config: panelConfig
        });
      }
      panelRows.push(rowPanels);
    }
    cjsConfig = cjsCombineFacetPanels(
      panelRows,
      !!colField,
      !!rowField,
      sharedYDomain,
      axisGutter,
      wrapColumnOnly
    );
    cjsConfig._facetLegend = facetLegend;
  } else {
    cjsConfig = structuredClone(chartTemplate.template);
    chartTemplate.instantiate(cjsConfig, instantiateContext);
    cjsApplyLayoutToSpec(cjsConfig, instantiateContext, warnings);
    if (addTooltipsOpt) cjsApplyTooltips(cjsConfig);
    if (chartTemplate.postProcess) chartTemplate.postProcess(cjsConfig, instantiateContext);
  }
  if (warnings.length > 0) {
    cjsConfig._warnings = warnings;
  }
  if (overflowResult.viewports.length > 0) {
    cjsConfig._viewports = overflowResult.viewports;
  }
  applyFieldDisplayNames(cjsConfig, input.field_display_names);
  if (!(hasFacet && hasAxes)) {
    const frame = cjsFitFrame(
      cjsConfig,
      instantiateContext,
      { title: input.chart_spec.title, subtitle: input.chart_spec.subtitle },
      plannedLabels,
      fitBox(baseSize, sizeCeiling, options.maxStretch).width
    );
    const box = fitBox(baseSize, sizeCeiling, options.maxStretch);
    const judged = judgeBackendCanvas({ plot: frame.plot, designed: frame.designed, parts: frame.parts, padding: 0, box});
    const refit = refitCanvas(judged, options, (treatment) => assembleChartjs(withTreatment(input, treatment, box)));
    if (refit) return refit;
    cjsConfig._canvasFit = canvasFitSummary(judged.estimate, box, options.canvasTreatment);
  }
  cjsConfig._dataLength = values.length;
  if (transformed.surface) {
    cjsConfig._transform = transformed.surface;
  }
  const legacyPivot = applyPivot(authoredTemplate, typedRawEncodings, data, chartProperties, cjsGetTemplateDef);
  if (legacyPivot.surface) {
    cjsConfig._pivot = legacyPivot.surface;
  }
  return noteSpecUpdates(cjsConfig, input);
}
function getChartjsPivot(input) {
  const spec = assembleChartjs(input);
  return spec && spec._pivot ? spec._pivot : void 0;
}
function getChartjsTransform(input) {
  const spec = assembleChartjs(input);
  return spec && spec._transform ? spec._transform : void 0;
}
function niceBounds(min, max, targetTicks = 5) {
  if (!(Number.isFinite(min) && Number.isFinite(max)) || max <= min) {
    return { min, max };
  }
  const niceNum = (range, round) => {
    const exp = Math.floor(Math.log10(range));
    const frac = range / 10 ** exp;
    let niceFrac;
    if (round) {
      niceFrac = frac < 1.5 ? 1 : frac < 3 ? 2 : frac < 7 ? 5 : 10;
    } else {
      niceFrac = frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 5 ? 5 : 10;
    }
    return niceFrac * 10 ** exp;
  };
  const step = niceNum(niceNum(max - min, false) / Math.max(1, targetTicks - 1), true);
  return {
    min: Math.floor(min / step) * step,
    max: Math.ceil(max / step) * step
  };
}
function estimateYAxisGutter(domain) {
  const fmt = (v) => {
    const r = Math.round(v);
    return Math.abs(r) >= 1e3 ? r.toLocaleString("en-US") : String(r);
  };
  const chars = Math.max(fmt(domain.min).length, fmt(domain.max).length);
  return Math.ceil(chars * 6.5) + 30;
}
function cjsCombineFacetPanels(panelRows, hasColHeader, hasRowHeader, sharedYDomain, axisGutter = 0, colHeaderPerRow = false) {
  const rows = panelRows.length;
  const cols = Math.max(1, ...panelRows.map((r) => r.length));
  const ref = panelRows[0]?.[0]?.config;
  const panelH = ref?._height || 300;
  const gap = 16;
  const colHeaderH = hasColHeader ? 22 : 0;
  const rowHeaderW = hasRowHeader ? 28 : 0;
  const colWidths = Array.from(
    { length: cols },
    (_, ci) => panelRows[0]?.[ci]?.config?._width || ref?._width || 400
  );
  const totalPanelsW = colWidths.reduce((a, b) => a + b, 0);
  const headerBands = colHeaderPerRow ? rows : hasColHeader ? 1 : 0;
  return {
    _facet: true,
    _facetPanels: panelRows,
    _facetRows: rows,
    _facetCols: cols,
    _facetSharedYDomain: sharedYDomain,
    _facetAxisGutter: axisGutter,
    _facetColHeaderPerRow: colHeaderPerRow,
    _width: rowHeaderW + totalPanelsW + (cols - 1) * gap,
    _height: headerBands * colHeaderH + rows * panelH + (rows - 1) * gap
  };
}

// src/core/recommendation.ts
var FAMILY_XY_STANDARD = {
  x: "category",
  y: "measure",
  color: "series",
  opacity: "auxiliary",
  size: "auxiliary",
  shape: "auxiliary",
  detail: "auxiliary",
  group: "series",
  column: "facetCol",
  row: "facetRow"
};
var FAMILY_XY_HORIZONTAL = {
  y: "category",
  x: "measure",
  color: "series",
  opacity: "auxiliary",
  size: "auxiliary",
  shape: "auxiliary",
  detail: "auxiliary",
  group: "series",
  column: "facetCol",
  row: "facetRow"
};
var FAMILY_PIE = {
  color: "category",
  size: "measure",
  column: "facetCol",
  row: "facetRow"
};
var FAMILY_ROSE = {
  x: "category",
  y: "measure",
  color: "series",
  column: "facetCol",
  row: "facetRow"
};
var FAMILY_RADAR = {
  x: "category",
  y: "measure",
  color: "series",
  column: "facetCol",
  row: "facetRow"
};
var FAMILY_MAP = {
  latitude: "geo",
  longitude: "geo",
  color: "series",
  size: "auxiliary",
  opacity: "auxiliary"
};
var FAMILY_CHOROPLETH = {
  id: "geo",
  color: "measure",
  detail: "auxiliary"
};
var FAMILY_CANDLESTICK = {
  x: "category",
  open: "price",
  high: "price",
  low: "price",
  close: "price",
  column: "facetCol",
  row: "facetRow"
};
var FAMILY_HISTOGRAM = {
  x: "measure",
  color: "series",
  column: "facetCol",
  row: "facetRow"
};
var FAMILY_DENSITY = {
  x: "measure",
  color: "series",
  column: "facetCol",
  row: "facetRow"
};
var FAMILY_DENSITY_2D = {
  x: "measure",
  y: "measure2",
  column: "facetCol",
  row: "facetRow"
};
var FAMILY_HEATMAP = {
  x: "category",
  y: "category",
  color: "measure",
  column: "facetCol",
  row: "facetRow"
};
var FAMILY_GAUGE = {
  size: "measure",
  column: "facetCol"
};
var FAMILY_FUNNEL = {
  y: "category",
  size: "measure"
};
var FAMILY_TREEMAP = {
  color: "category",
  size: "measure",
  detail: "auxiliary",
  group: "auxiliary"
};
var FAMILY_SANKEY = {
  x: "category",
  y: "category",
  size: "measure"
};
var FAMILY_GANTT = {
  y: "category",
  x: "measure",
  x2: "measure2",
  color: "series",
  detail: "auxiliary",
  column: "facetCol",
  row: "facetRow"
};
var FAMILY_BULLET = {
  y: "category",
  x: "measure",
  goal: "measure2",
  color: "series",
  column: "facetCol",
  row: "facetRow"
};
var CHART_ROLE_MAP = {
  // Axis-based (x/y standard)
  "Bar Chart": FAMILY_XY_STANDARD,
  "Pyramid Chart": FAMILY_XY_HORIZONTAL,
  "Grouped Bar Chart": FAMILY_XY_STANDARD,
  "Stacked Bar Chart": FAMILY_XY_STANDARD,
  "Lollipop Chart": FAMILY_XY_STANDARD,
  "Waterfall Chart": FAMILY_XY_STANDARD,
  "Gantt Chart": FAMILY_GANTT,
  "Bullet Chart": FAMILY_BULLET,
  "Bar Table": FAMILY_XY_HORIZONTAL,
  "Line Chart": FAMILY_XY_STANDARD,
  "Bump Chart": FAMILY_XY_STANDARD,
  "Area Chart": FAMILY_XY_STANDARD,
  "Streamgraph": FAMILY_XY_STANDARD,
  "Scatter Plot": FAMILY_XY_STANDARD,
  "Connected Scatter Plot": FAMILY_XY_STANDARD,
  "Regression": FAMILY_XY_STANDARD,
  "Ranged Dot Plot": FAMILY_XY_STANDARD,
  "Boxplot": FAMILY_XY_STANDARD,
  "Strip Plot": FAMILY_XY_STANDARD,
  // Pie-like
  "Pie Chart": FAMILY_PIE,
  // Polar
  "Rose Chart": FAMILY_ROSE,
  "Radar Chart": FAMILY_RADAR,
  // Heatmap
  "Heatmap": FAMILY_HEATMAP,
  // Histogram / Density
  "Histogram": FAMILY_HISTOGRAM,
  "Density Plot": FAMILY_DENSITY,
  "Ridgeline Plot": FAMILY_DENSITY,
  "Marginal Plot": FAMILY_XY_STANDARD,
  "Density Contour": FAMILY_DENSITY_2D,
  // Geographic
  "Map": FAMILY_MAP,
  "Choropleth": FAMILY_CHOROPLETH,
  // Financial
  "Candlestick Chart": FAMILY_CANDLESTICK,
  // ECharts-only
  "Gauge Chart": FAMILY_GAUGE,
  "Funnel Chart": FAMILY_FUNNEL,
  "Treemap": FAMILY_TREEMAP,
  "Sunburst Chart": FAMILY_TREEMAP,
  "Sankey Diagram": FAMILY_SANKEY
};
function getChannelRole(chartType, channel) {
  const roleMap = CHART_ROLE_MAP[chartType];
  if (roleMap && channel in roleMap) return roleMap[channel];
  if (channel === "column") return "facetCol";
  if (channel === "row") return "facetRow";
  return "auxiliary";
}
function findChannelsByRole(chartType, templateChannels, role) {
  return templateChannels.filter((ch) => getChannelRole(chartType, ch) === role);
}
var FALLBACK_CHAIN = {
  measure2: ["measure", "auxiliary"],
  series: ["auxiliary"],
  category: ["series", "auxiliary"],
  measure: ["auxiliary"],
  geo: ["category"],
  price: ["measure", "auxiliary"]
};
var ROLE_PRIORITY = {
  category: 0,
  measure: 1,
  series: 2,
  facetCol: 3,
  facetRow: 4,
  measure2: 5,
  auxiliary: 6,
  geo: 7,
  price: 8
};
function adaptChannels(sourceType, targetType, targetChannels, encodings, data, semanticTypes, recommendFn) {
  if (data && data.length > 0) {
    return adaptViaRecommendation(sourceType, targetType, targetChannels, encodings, data, semanticTypes ?? {});
  }
  return adaptViaRoles(sourceType, targetType, targetChannels, encodings);
}
function adaptViaRecommendation(sourceType, targetType, targetChannels, encodings, data, semanticTypes, _recommendFn) {
  const FACET_CHANNELS = ["column", "row"];
  let facetedData = data;
  const prePinned = {};
  const prePinnedFields = /* @__PURE__ */ new Set();
  for (const ch of FACET_CHANNELS) {
    const field = encodings[ch];
    if (field && targetChannels.includes(ch)) {
      prePinned[ch] = field;
      prePinnedFields.add(field);
      if (facetedData.length > 0) {
        const firstVal = facetedData[0][field];
        facetedData = facetedData.filter((row) => row[field] === firstVal);
      }
    }
  }
  const tv = buildTableView(facetedData, semanticTypes);
  const isFieldCompatibleWithRole = (role, field) => {
    const ft = tv.fieldType[field] ?? "nominal";
    const st = tv.fieldSemanticType[field] ?? "";
    const card = tv.fieldLevels[field]?.length ?? 0;
    switch (role) {
      // 'category' is for true discrete axes (nominal/ordinal/temporal).
      // Quantitative fields — even low-cardinality ones — must NOT
      // satisfy this role, otherwise a measure can land on the
      // category axis (e.g. Bar Table y) and push the real discrete
      // field onto color.
      case "category":
        return !isQuantitativeField(ft, st) && isDiscreteLike(ft, st, card);
      case "measure":
        return isQuantitativeField(ft, st);
      case "series":
        return isDiscreteLike(ft, st, card);
      case "geo":
        return isGeoCoordinateType(st) || ft === "quantitative";
      case "facetCol":
      case "facetRow":
        return isDiscreteLike(ft, st, card);
      case "auxiliary":
        return true;
      default:
        return true;
    }
  };
  const assignCost = (srcCh, field, targetCh) => {
    const targetRole = getChannelRole(targetType, targetCh);
    if (!isFieldCompatibleWithRole(targetRole, field)) return Infinity;
    const srcRole = getChannelRole(sourceType, srcCh);
    if (srcCh === targetCh && srcRole === targetRole) return 0;
    if (srcRole === targetRole) return 0.5;
    if (srcCh === targetCh) return 1;
    return 1;
  };
  const COST_DROP = 1.5;
  const entries = Object.entries(encodings).filter(([ch, f]) => f && !FACET_CHANNELS.includes(ch) && !prePinnedFields.has(f));
  const availableTargets = targetChannels.filter((ch) => !(ch in prePinned));
  let bestCost = Infinity;
  let bestAssignment = {};
  const usedTargets = /* @__PURE__ */ new Set();
  function solve(idx, currentCost, assignment) {
    if (currentCost >= bestCost) return;
    if (idx === entries.length) {
      bestCost = currentCost;
      bestAssignment = { ...assignment };
      return;
    }
    const [srcCh, field] = entries[idx];
    for (const tch of availableTargets) {
      if (usedTargets.has(tch)) continue;
      const cost = assignCost(srcCh, field, tch);
      if (cost === Infinity) continue;
      usedTargets.add(tch);
      assignment[tch] = field;
      solve(idx + 1, currentCost + cost, assignment);
      delete assignment[tch];
      usedTargets.delete(tch);
    }
    solve(idx + 1, currentCost + COST_DROP, assignment);
  }
  solve(0, 0, {});
  const result = { ...prePinned, ...bestAssignment };
  return result;
}
function adaptViaRoles(sourceType, targetType, targetChannels, encodings) {
  const result = {};
  const filledEncodings = [];
  for (const [ch, field] of Object.entries(encodings)) {
    if (field) {
      filledEncodings.push({ channel: ch, role: getChannelRole(sourceType, ch), field });
    }
  }
  filledEncodings.sort((a, b) => ROLE_PRIORITY[a.role] - ROLE_PRIORITY[b.role]);
  const assigned = /* @__PURE__ */ new Set();
  for (const { channel: srcCh, role: srcRole, field } of filledEncodings) {
    let placed = false;
    if (targetChannels.includes(srcCh) && !assigned.has(srcCh)) {
      if (getChannelRole(targetType, srcCh) === srcRole) {
        result[srcCh] = field;
        assigned.add(srcCh);
        placed = true;
      }
    }
    if (!placed) {
      placed = tryAssign(srcRole, field, targetType, targetChannels, result, assigned, srcCh);
    }
    if (!placed) {
      const chain = FALLBACK_CHAIN[srcRole];
      if (chain) {
        for (const fallbackRole of chain) {
          placed = tryAssign(fallbackRole, field, targetType, targetChannels, result, assigned, srcCh);
          if (placed) break;
        }
      }
    }
  }
  return result;
}
function tryAssign(role, field, targetType, targetChannels, result, assigned, preferredName) {
  const candidates = findChannelsByRole(targetType, targetChannels, role).filter((ch) => !assigned.has(ch));
  if (candidates.length === 0) return false;
  const best = preferredName && candidates.includes(preferredName) ? preferredName : candidates[0];
  result[best] = field;
  assigned.add(best);
  return true;
}
function buildTableView(data, semanticTypes) {
  const names2 = data.length > 0 ? Object.keys(data[0]) : [];
  const fieldType = {};
  const fieldSemanticType = {};
  const fieldLevels = {};
  for (const name of names2) {
    const values = data.map((r) => r[name]);
    const semanticType = semanticTypes[name] || "";
    fieldType[name] = semanticType && getVisCategory(semanticType) || inferVisCategory(values);
    fieldSemanticType[name] = semanticType;
    fieldLevels[name] = [...new Set(data.map((r) => r[name]).filter((v) => v != null))];
  }
  return { names: names2, fieldType, fieldSemanticType, fieldLevels, rows: data };
}
var Pref = { STRONG: 3, OK: 2, WEAK: 1, EXCLUDE: -Infinity };
function resolveAssignment(tv, used, channelPrefs) {
  const candidates = tv.names.filter((n) => !used.has(n) && (!isLikelyIdentifierOrRank(n) || tv.preferredFields?.has(n)));
  const C = channelPrefs.length;
  const F = candidates.length;
  if (F < C) return {};
  const scores = [];
  for (let ci = 0; ci < C; ci++) {
    scores[ci] = [];
    for (let fi = 0; fi < F; fi++) {
      const name = candidates[fi];
      const type = tv.fieldType[name] ?? "nominal";
      const st = tv.fieldSemanticType[name] ?? "";
      const card = tv.fieldLevels[name]?.length ?? 0;
      scores[ci][fi] = channelPrefs[ci].pref(name, type, st, card, card > 0);
    }
  }
  let bestScore = -Infinity;
  let bestAssign;
  const perm = new Array(C);
  const usedF = new Uint8Array(F);
  function search(depth, totalScore) {
    if (depth === C) {
      if (totalScore > bestScore) {
        bestScore = totalScore;
        bestAssign = [...perm];
      }
      return;
    }
    for (let fi = 0; fi < F; fi++) {
      if (usedF[fi]) continue;
      const s = scores[depth][fi];
      if (s === -Infinity) continue;
      if (totalScore + s <= bestScore - (C - depth - 1) * Pref.STRONG) continue;
      perm[depth] = fi;
      usedF[fi] = 1;
      search(depth + 1, totalScore + s);
      usedF[fi] = 0;
    }
  }
  search(0, 0);
  if (!bestAssign) return {};
  const result = {};
  for (let ci = 0; ci < C; ci++) {
    const fieldName = candidates[bestAssign[ci]];
    result[channelPrefs[ci].channel] = fieldName;
    used.add(fieldName);
  }
  return result;
}
function isTemporalField(type, semanticType) {
  return type === "temporal" || isTimeSeriesType(semanticType);
}
function isQuantitativeField(type, semanticType) {
  if (isTemporalField(type, semanticType)) return false;
  if (type !== "quantitative") return false;
  if (isNonMeasureNumeric(semanticType)) return false;
  return isMeasureType(semanticType) || semanticType === "";
}
function isOrdinalField(type, semanticType, hasLevels) {
  if (hasLevels) return true;
  return isOrdinalType(semanticType);
}
function isCategoricalFieldCheck(type, semanticType) {
  if (isTemporalField(type, semanticType)) return false;
  if (isQuantitativeField(type, semanticType)) return false;
  return type === "nominal" || isCategoricalType(semanticType);
}
function isDiscreteLike(type, semanticType, cardinality, maxCard = 50) {
  if (isCategoricalFieldCheck(type, semanticType)) return true;
  if (isTemporalField(type, semanticType)) return true;
  if (isOrdinalType(semanticType)) return true;
  if (type === "quantitative" && cardinality > 0 && cardinality <= maxCard) return true;
  return false;
}
function nameMatches(name, patterns) {
  const lower = name.toLowerCase();
  return patterns.some((p) => lower === p) || patterns.some((p) => lower.includes(p));
}
function isLikelyIdentifierOrRank(name) {
  const lower = name.toLowerCase();
  const idPatterns = ["rank", "id", "index", "idx", "row", "order", "position", "pos"];
  return idPatterns.some((p) => lower === p || lower.endsWith("_" + p) || lower.endsWith(p));
}
function pick(tv, used, predicate) {
  const candidates = [];
  for (const name of tv.names) {
    if (used.has(name)) continue;
    const type = tv.fieldType[name] ?? "nominal";
    const semanticType = tv.fieldSemanticType[name] ?? "";
    const cardinality = tv.fieldLevels[name]?.length ?? 0;
    const hasLevels = cardinality > 0;
    if (predicate(name, type, semanticType, cardinality, hasLevels)) {
      candidates.push(name);
    }
  }
  if (candidates.length === 0) return void 0;
  if (tv.preferredFields) {
    const preferred = candidates.filter((n) => tv.preferredFields.has(n));
    if (preferred.length > 0) {
      const chosen2 = preferred[0];
      used.add(chosen2);
      return chosen2;
    }
  }
  const chosen = candidates[0];
  used.add(chosen);
  return chosen;
}
var pickQuantitative = (tv, u) => pick(tv, u, (name, ty, st) => isQuantitativeField(ty, st) && (!isLikelyIdentifierOrRank(name) || !!tv.preferredFields?.has(name)));
var pickTemporal = (tv, u) => pick(tv, u, (_n, ty, st) => isTemporalField(ty, st));
var pickNominal = (tv, u) => pick(tv, u, (_n, ty, st) => isCategoricalFieldCheck(ty, st));
var pickLowCardNominal = (tv, u, maxCard = 30) => pick(tv, u, (_n, ty, st, card) => isCategoricalFieldCheck(ty, st) && card > 0 && card <= maxCard);
var pickOrdinal = (tv, u) => pick(tv, u, (_n, ty, st, _card, hasLevels) => isOrdinalField(ty, st, hasLevels));
var pickDiscrete = (tv, u) => pick(tv, u, (name, ty, st, card) => isDiscreteLike(ty, st, card) && (!isLikelyIdentifierOrRank(name) || !!tv.preferredFields?.has(name)));
var pickLowCardDiscrete = (tv, u, maxCard = 30) => pick(
  tv,
  u,
  (name, ty, st, card) => isDiscreteLike(ty, st, card, maxCard) && card > 0 && card <= maxCard && (!isLikelyIdentifierOrRank(name) || !!tv.preferredFields?.has(name))
);
var pickSeriesAxis = (tv, u) => pickTemporal(tv, u) ?? pickOrdinal(tv, u) ?? pickNominal(tv, u);
var pickQuantitativeByName = (tv, u, patterns) => pick(tv, u, (name, ty, st) => isQuantitativeField(ty, st) && nameMatches(name, patterns));
function pickAllQuantitative(tv, used) {
  const result = [];
  for (const name of tv.names) {
    if (used.has(name)) continue;
    const type = tv.fieldType[name] ?? "nominal";
    const semanticType = tv.fieldSemanticType[name] ?? "";
    if (isQuantitativeField(type, semanticType) && (!isLikelyIdentifierOrRank(name) || tv.preferredFields?.has(name))) {
      result.push(name);
    }
  }
  for (const name of result) used.add(name);
  return result;
}
function hasMultipleValuesPerField(tv, fieldName) {
  if (!fieldName || !tv.rows || tv.rows.length === 0) return false;
  const seen = /* @__PURE__ */ new Set();
  for (const row of tv.rows) {
    const val = row[fieldName];
    if (seen.has(val)) return true;
    seen.add(val);
  }
  return false;
}
function isValidGroupingField(tv, xField, colorField) {
  if (!xField || !colorField || !tv.rows || tv.rows.length === 0) return false;
  const seen = /* @__PURE__ */ new Set();
  for (const row of tv.rows) {
    const key = `${row[xField]}|||${row[colorField]}`;
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return true;
}
function lowestCardinality(tv, candidates) {
  let best = candidates[0];
  let bestCard = tv.fieldLevels[best]?.length ?? Infinity;
  for (let i = 1; i < candidates.length; i++) {
    const card = tv.fieldLevels[candidates[i]]?.length ?? Infinity;
    if (card < bestCard) {
      best = candidates[i];
      bestCard = card;
    }
  }
  return best;
}
function pickValidGroupingField(tv, used, xField, maxCard = 20) {
  const candidates = [];
  for (const name of tv.names) {
    if (used.has(name)) continue;
    const type = tv.fieldType[name] ?? "nominal";
    const semanticType = tv.fieldSemanticType[name] ?? "";
    const cardinality = tv.fieldLevels[name]?.length ?? 0;
    if (!isDiscreteLike(type, semanticType, cardinality, maxCard)) continue;
    if (cardinality <= 0 || cardinality > maxCard) continue;
    if (isLikelyIdentifierOrRank(name) && !tv.preferredFields?.has(name)) continue;
    if (isValidGroupingField(tv, xField, name)) candidates.push(name);
  }
  if (candidates.length === 0) return void 0;
  if (tv.preferredFields) {
    const preferred = candidates.filter((n) => tv.preferredFields.has(n));
    if (preferred.length > 0) {
      const chosen2 = lowestCardinality(tv, preferred);
      used.add(chosen2);
      return chosen2;
    }
  }
  const chosen = lowestCardinality(tv, candidates);
  used.add(chosen);
  return chosen;
}
function isValidLineSeriesData(tv, xField, colorField) {
  if (!tv.rows || tv.rows.length === 0) return false;
  const xColorCombinations = /* @__PURE__ */ new Set();
  const colorGroupCounts = /* @__PURE__ */ new Map();
  for (const row of tv.rows) {
    const xVal = row[xField];
    const colorVal = colorField ? row[colorField] : "__single__";
    const xColorKey = `${xVal}|||${colorVal}`;
    if (xColorCombinations.has(xColorKey)) return false;
    xColorCombinations.add(xColorKey);
    colorGroupCounts.set(colorVal, (colorGroupCounts.get(colorVal) ?? 0) + 1);
  }
  let validGroups = 0;
  let totalGroups = 0;
  for (const count of colorGroupCounts.values()) {
    totalGroups++;
    if (count >= 2) validGroups++;
  }
  return totalGroups > 0 && validGroups / totalGroups > 0.5;
}
function pickLineChartColorField(tv, used, xField, maxCard = 20) {
  const candidates = [];
  for (const name of tv.names) {
    if (used.has(name)) continue;
    const type = tv.fieldType[name] ?? "nominal";
    const semanticType = tv.fieldSemanticType[name] ?? "";
    const cardinality = tv.fieldLevels[name]?.length ?? 0;
    if (!isDiscreteLike(type, semanticType, cardinality, maxCard)) continue;
    if (cardinality <= 0 || cardinality > maxCard) continue;
    if (isLikelyIdentifierOrRank(name) && !tv.preferredFields?.has(name)) continue;
    if (isValidLineSeriesData(tv, xField, name)) candidates.push(name);
  }
  if (candidates.length === 0) return void 0;
  if (tv.preferredFields) {
    const preferred = candidates.filter((n) => tv.preferredFields.has(n));
    if (preferred.length > 0) {
      const chosen2 = lowestCardinality(tv, preferred);
      used.add(chosen2);
      return chosen2;
    }
  }
  const chosen = lowestCardinality(tv, candidates);
  used.add(chosen);
  return chosen;
}
function calculateMultiplicity(tv, xField, colorField) {
  if (!tv.rows || tv.rows.length === 0) return 1;
  const groups = /* @__PURE__ */ new Set();
  for (const row of tv.rows) {
    const key = colorField ? `${row[xField]}|||${row[colorField]}` : `${row[xField]}`;
    groups.add(key);
  }
  return tv.rows.length / groups.size;
}
function pickBestGroupingField(tv, used, xField, maxMultiplicity = 5) {
  const baseMultiplicity = calculateMultiplicity(tv, xField);
  if (baseMultiplicity <= 1) return void 0;
  let bestField;
  let bestMultiplicity = baseMultiplicity;
  for (const name of tv.names) {
    if (used.has(name)) continue;
    const type = tv.fieldType[name] ?? "nominal";
    const semanticType = tv.fieldSemanticType[name] ?? "";
    const cardinality = tv.fieldLevels[name]?.length ?? 0;
    if (!isDiscreteLike(type, semanticType, cardinality)) continue;
    if (isLikelyIdentifierOrRank(name) && !tv.preferredFields?.has(name)) continue;
    const multiplicity = calculateMultiplicity(tv, xField, name);
    if (multiplicity < bestMultiplicity) {
      bestMultiplicity = multiplicity;
      bestField = name;
      if (multiplicity <= 1) break;
    }
  }
  if (bestField && bestMultiplicity < baseMultiplicity && bestMultiplicity <= maxMultiplicity) {
    used.add(bestField);
    return bestField;
  }
  return void 0;
}
function recommendChannels(chartType, data, semanticTypes, recommendFn) {
  const fn = getRecommendation;
  return fn(chartType, buildTableView(data, semanticTypes));
}
function getRecommendation(chartType, tv) {
  const used = /* @__PURE__ */ new Set();
  const rec = {};
  const assign = (channel, fieldName) => {
    if (fieldName) rec[channel] = fieldName;
  };
  switch (chartType) {
    case "Scatter Plot": {
      const yField = pickQuantitative(tv, used) ?? pickTemporal(tv, used) ?? pickNominal(tv, used);
      const xField = pickQuantitative(tv, used) ?? pickTemporal(tv, used) ?? pickNominal(tv, used);
      if (!xField || !yField) return {};
      assign("x", xField);
      assign("y", yField);
      assign("color", pickLowCardNominal(tv, used));
      break;
    }
    case "Bar Chart":
    case "Stacked Bar Chart": {
      const xField = pickDiscrete(tv, used);
      const yField = pickQuantitative(tv, used);
      if (!xField || !yField) return {};
      assign("x", xField);
      assign("y", yField);
      if (hasMultipleValuesPerField(tv, xField)) {
        assign("color", pickBestGroupingField(tv, used, xField));
      }
      break;
    }
    case "Grouped Bar Chart": {
      const xField = pickDiscrete(tv, used);
      const yField = pickQuantitative(tv, used);
      if (!xField || !yField) return {};
      const seriesField = pickValidGroupingField(tv, used, xField, 20);
      if (!seriesField) return {};
      assign("x", xField);
      assign("y", yField);
      assign("group", seriesField);
      break;
    }
    case "Histogram": {
      const xField = pickQuantitative(tv, used);
      if (!xField) return {};
      assign("x", xField);
      break;
    }
    case "Heatmap": {
      const heatmapResult = resolveAssignment(tv, used, [
        {
          channel: "x",
          pref: (_n, ty, st, card) => {
            if (isTimeSeriesType(st)) return Pref.STRONG;
            if (isCategoricalType(st)) return Pref.OK;
            if (isOrdinalType(st)) return Pref.OK;
            if (isNonMeasureNumeric(st)) return Pref.OK;
            if (ty === "nominal") return Pref.OK;
            if (ty === "temporal") return Pref.STRONG;
            if (ty === "quantitative" && card > 0 && card <= 50) return Pref.WEAK;
            return Pref.EXCLUDE;
          }
        },
        {
          channel: "y",
          pref: (_n, ty, st, card) => {
            if (isCategoricalType(st)) return Pref.STRONG;
            if (isTimeSeriesType(st)) return Pref.OK;
            if (isOrdinalType(st)) return Pref.OK;
            if (isNonMeasureNumeric(st)) return Pref.OK;
            if (ty === "nominal") return Pref.STRONG;
            if (ty === "temporal") return Pref.OK;
            if (ty === "quantitative" && card > 0 && card <= 50) return Pref.WEAK;
            return Pref.EXCLUDE;
          }
        },
        {
          channel: "color",
          pref: (_n, ty, st) => {
            if (isMeasureType(st)) return Pref.STRONG;
            if (isOrdinalType(st)) return Pref.OK;
            if (ty === "quantitative" && !st) return Pref.STRONG;
            if (ty === "temporal") return Pref.WEAK;
            if (ty === "nominal") return Pref.WEAK;
            return Pref.EXCLUDE;
          }
        }
      ]);
      if (!heatmapResult["x"] || !heatmapResult["y"] || !heatmapResult["color"]) return {};
      assign("x", heatmapResult["x"]);
      assign("y", heatmapResult["y"]);
      assign("color", heatmapResult["color"]);
      break;
    }
    case "Line Chart": {
      const xField = pickSeriesAxis(tv, used);
      const yField = pickQuantitative(tv, used);
      if (!xField || !yField) return {};
      assign("x", xField);
      assign("y", yField);
      if (!isValidLineSeriesData(tv, xField, void 0)) {
        const colorField = pickLineChartColorField(tv, used, xField, 20) ?? pickLineChartColorField(tv, used, xField, 200);
        if (!colorField) return {};
        assign("color", colorField);
      }
      break;
    }
    case "Boxplot": {
      const xField = pickDiscrete(tv, used);
      const yField = pickQuantitative(tv, used);
      if (!xField || !yField) return {};
      assign("x", xField);
      assign("y", yField);
      break;
    }
    case "Pie Chart": {
      const sizeField = pickQuantitative(tv, used);
      const colorField = pickLowCardDiscrete(tv, used, 12);
      if (!sizeField || !colorField) return {};
      assign("size", sizeField);
      assign("color", colorField);
      break;
    }
    case "Area Chart": {
      const xField = pickSeriesAxis(tv, used);
      const yField = pickQuantitative(tv, used);
      if (!xField || !yField) return {};
      assign("x", xField);
      assign("y", yField);
      assign("color", pickLineChartColorField(tv, used, xField, 20));
      break;
    }
    case "Streamgraph": {
      const streamResult = resolveAssignment(tv, used, [
        {
          channel: "x",
          pref: (_n, ty, st, card) => {
            if (isTimeSeriesType(st)) return Pref.STRONG;
            if (isOrdinalType(st)) return Pref.OK;
            if (isCategoricalType(st)) return Pref.OK;
            if (isNonMeasureNumeric(st)) return Pref.OK;
            if (ty === "temporal") return Pref.STRONG;
            if (ty === "nominal") return Pref.OK;
            if (ty === "quantitative" && card > 0 && card <= 50) return Pref.OK;
            return Pref.EXCLUDE;
          }
        },
        {
          channel: "y",
          pref: (_n, ty, st, card) => {
            if (isMeasureType(st)) return Pref.STRONG;
            if (isTimeSeriesType(st)) return Pref.EXCLUDE;
            if (isCategoricalType(st)) return Pref.EXCLUDE;
            if (isNonMeasureNumeric(st)) return Pref.EXCLUDE;
            if (ty === "quantitative" && !st)
              return card > 20 ? Pref.STRONG : Pref.OK;
            return Pref.EXCLUDE;
          }
        },
        {
          channel: "color",
          pref: (_n, ty, st, card) => {
            if (isCategoricalType(st)) return Pref.STRONG;
            if (isOrdinalType(st)) return Pref.OK;
            if (isTimeSeriesType(st)) return Pref.OK;
            if (ty === "nominal") return Pref.STRONG;
            if (ty === "temporal" || ty === "ordinal") return Pref.OK;
            if (isDiscreteLike(ty, st, card, 20)) return Pref.WEAK;
            return Pref.EXCLUDE;
          }
        }
      ]);
      if (!streamResult["x"] || !streamResult["y"] || !streamResult["color"]) return {};
      assign("x", streamResult["x"]);
      assign("y", streamResult["y"]);
      assign("color", streamResult["color"]);
      break;
    }
    case "Radar Chart": {
      const xField = pickDiscrete(tv, used) ?? pickLowCardDiscrete(tv, used, 20);
      const yField = pickQuantitative(tv, used);
      if (!xField || !yField) return {};
      assign("x", xField);
      assign("y", yField);
      assign("color", pickLowCardDiscrete(tv, used, 20));
      break;
    }
    case "Candlestick Chart": {
      const xField = pickTemporal(tv, used) ?? pick(tv, used, (name) => nameMatches(name, ["date", "time", "day", "datetime", "timestamp", "period"])) ?? pickQuantitativeByName(tv, used, ["date", "time", "day"]) ?? pickDiscrete(tv, used);
      if (!xField) return {};
      assign("x", xField);
      const openField = pickQuantitativeByName(tv, used, ["open"]);
      const highField = pickQuantitativeByName(tv, used, ["high"]);
      const lowField = pickQuantitativeByName(tv, used, ["low"]);
      const closeField = pickQuantitativeByName(tv, used, ["close"]);
      if (openField && highField && lowField && closeField) {
        assign("open", openField);
        assign("high", highField);
        assign("low", lowField);
        assign("close", closeField);
      } else {
        const quants = pickAllQuantitative(tv, used);
        if (quants.length >= 4) {
          assign("open", quants[0]);
          assign("high", quants[1]);
          assign("low", quants[2]);
          assign("close", quants[3]);
        }
      }
      break;
    }
  }
  return rec;
}

// src/core/chart-type-recommendation.ts
var ID_NAME_PATTERNS = ["id", "index", "idx", "row", "order", "position", "pos"];
function looksLikeIdentifier(name) {
  const lower = name.toLowerCase();
  return ID_NAME_PATTERNS.some((p) => lower === p || lower.endsWith("_" + p));
}
function classifyRole(name, type, semanticType) {
  const st = semanticType;
  if (isGeoCoordinateType(st)) {
    if (st === "Latitude" || nameMatches(name, ["latitude", "lat"])) return "latitude";
    if (st === "Longitude" || nameMatches(name, ["longitude", "lon", "lng", "long"])) return "longitude";
    return "other";
  }
  if (isGeoLocationString(st)) return "geoPlace";
  if (type === "temporal" || isTimeSeriesType(st)) return "temporal";
  if (st === "ID" || looksLikeIdentifier(name)) return "identifier";
  if (type === "quantitative" && !isNonMeasureNumeric(st) && (isMeasureType(st) || st === "")) {
    return "measure";
  }
  if (isOrdinalType(st)) return "ordinal";
  if (type === "nominal" || isCategoricalType(st)) return "categorical";
  return "other";
}
function profileData(data, semanticTypes) {
  const tv = buildTableView(data, semanticTypes);
  const fields = tv.names.map((name) => ({
    name,
    type: tv.fieldType[name] ?? "nominal",
    semanticType: tv.fieldSemanticType[name] ?? "",
    cardinality: tv.fieldLevels[name]?.length ?? 0,
    role: classifyRole(name, tv.fieldType[name] ?? "nominal", tv.fieldSemanticType[name] ?? "")
  }));
  const by = (r) => fields.filter((f) => f.role === r);
  const categoricals = by("categorical");
  const ordinals = by("ordinal");
  const geoPlaces = by("geoPlace");
  const temporals = by("temporal");
  return {
    fields,
    measures: by("measure"),
    temporals,
    categoricals,
    ordinals,
    geoPlaces,
    latitudes: by("latitude"),
    longitudes: by("longitude"),
    identifiers: by("identifier"),
    dimensions: [...categoricals, ...ordinals, ...geoPlaces, ...temporals],
    rowCount: tv.rows.length
  };
}
var LOW_CARD_SERIES = 12;
var LOW_CARD_AXIS = 25;
var PIE_MAX_SLICES = 8;
var CHOROPLETH_SEMANTIC = /* @__PURE__ */ new Set(["Country", "State"]);
var CHOROPLETH_NAME_HINTS = ["country", "state", "province", "nation"];
function rankChartTypes(profile) {
  const {
    measures,
    temporals,
    categoricals,
    ordinals,
    geoPlaces,
    latitudes,
    longitudes,
    rowCount
  } = profile;
  const catLike = [...categoricals, ...ordinals, ...geoPlaces];
  const dims = profile.dimensions;
  const lowCardCatLike = catLike.filter((f) => f.cardinality >= 2 && f.cardinality <= LOW_CARD_SERIES);
  const lowCardDims = dims.filter((f) => f.cardinality >= 2 && f.cardinality <= LOW_CARD_AXIS);
  const hasMeasure = measures.length >= 1;
  const order = [];
  const acc = /* @__PURE__ */ new Map();
  const add = (chartType, score, reason) => {
    const cur = acc.get(chartType);
    if (!cur) {
      order.push(chartType);
      acc.set(chartType, { score, reasons: [reason] });
    } else {
      if (score > cur.score) cur.score = score;
      if (!cur.reasons.includes(reason)) cur.reasons.push(reason);
    }
  };
  if (latitudes.length >= 1 && longitudes.length >= 1) {
    add("Map", 96, "has latitude + longitude coordinates");
  }
  const choroGeo = geoPlaces.filter(
    (f) => CHOROPLETH_SEMANTIC.has(f.semanticType) || nameMatches(f.name, CHOROPLETH_NAME_HINTS)
  );
  if (choroGeo.length >= 1 && hasMeasure) {
    add("Choropleth", 92, "has a geographic region field + a measure");
  }
  if (temporals.length >= 1 && hasMeasure) {
    add("Line Chart", 88, "has a time field + a measure (trend over time)");
    add("Area Chart", 66, "has a time field + a measure");
  }
  if (measures.length >= 2) {
    add("Scatter Plot", 84, "has two or more measures (relationship)");
  }
  if (dims.length >= 1 && hasMeasure) {
    add("Bar Chart", 80, "has a category axis + a measure");
  }
  if (hasMeasure && dims.length === 0) {
    add("Histogram", 82, "has a measure with no category (distribution)");
  }
  if (catLike.length >= 2 && lowCardCatLike.length >= 1 && hasMeasure) {
    add("Grouped Bar Chart", 72, "has two categories + a measure");
    add("Stacked Bar Chart", 70, "has two categories + a measure");
  }
  if (lowCardDims.length >= 2 && hasMeasure) {
    add("Heatmap", 74, "has two discrete fields + a measure (matrix)");
  }
  if (catLike.length === 1 && temporals.length === 0 && hasMeasure) {
    const c = catLike[0];
    const oneRowPerCategory = rowCount <= c.cardinality * 1.5;
    if (c.cardinality >= 2 && c.cardinality <= PIE_MAX_SLICES && oneRowPerCategory) {
      add("Pie Chart", 64, "a few categories that sum to a whole");
    }
  }
  if (catLike.length >= 1 && hasMeasure && temporals.length === 0) {
    const smallest = catLike.reduce((a, b) => b.cardinality < a.cardinality ? b : a);
    if (smallest.cardinality >= 1 && rowCount >= smallest.cardinality * 2) {
      add("Boxplot", 58, "multiple measure values per group (spread)");
      add("Strip Plot", 52, "multiple measure values per group");
    }
  }
  if (!hasMeasure && dims.length >= 1) {
    add("Bar Chart", 60, "categories without a measure (counts)");
    if (lowCardDims.length >= 2) add("Heatmap", 55, "two discrete fields (cross-tab counts)");
  }
  if (order.length === 0) {
    if (measures.length >= 2) add("Scatter Plot", 20, "fallback for numeric data");
    else add("Bar Chart", 15, "fallback");
  }
  return order.map((chartType) => ({ chartType, score: acc.get(chartType).score, reasons: acc.get(chartType).reasons })).sort((a, b) => b.score - a.score);
}
function recommendChartTypesDetailed(data, semanticTypes, options = {}) {
  const profile = profileData(data, semanticTypes);
  let ranked = rankChartTypes(profile);
  if (options.supportedTypes) {
    const allowed = new Set(options.supportedTypes);
    ranked = ranked.filter((s) => allowed.has(s.chartType));
  }
  if (options.max != null) ranked = ranked.slice(0, options.max);
  return ranked;
}
function recommendChartTypes(data, semanticTypes, options = {}) {
  return recommendChartTypesDetailed(data, semanticTypes, options).map((s) => s.chartType);
}

// src/chartjs/recommendation.ts
function cjsAdaptChart(sourceType, targetType, encodings, data, semanticTypes) {
  const targetChannels = cjsGetTemplateChannels(targetType);
  return adaptChannels(sourceType, targetType, targetChannels, encodings, data, semanticTypes);
}
function cjsRecommendEncodings(chartType, data, semanticTypes) {
  const rec = recommendChannels(chartType, data, semanticTypes);
  const validChannels = cjsGetTemplateChannels(chartType);
  const result = {};
  for (const [ch, field] of Object.entries(rec)) {
    if (validChannels.includes(ch)) result[ch] = field;
  }
  return result;
}
var CJS_SUPPORTED_TYPES = cjsAllTemplateDefs.map((d) => d.chart);
function cjsRecommendChartTypes(data, semanticTypes, options = {}) {
  return recommendChartTypes(data, semanticTypes, { ...options, supportedTypes: CJS_SUPPORTED_TYPES });
}
function cjsRecommendCharts(data, semanticTypes, options = {}) {
  const { max, ...rest } = options;
  const charts = cjsRecommendChartTypes(data, semanticTypes, rest).map((chartType) => ({ chartType, encodings: cjsRecommendEncodings(chartType, data, semanticTypes) })).filter((s) => Object.keys(s.encodings).length > 0);
  return max != null ? charts.slice(0, max) : charts;
}

exports.assembleChartjs = assembleChartjs;
exports.cjsAdaptChart = cjsAdaptChart;
exports.cjsAllTemplateDefs = cjsAllTemplateDefs;
exports.cjsApplyLayoutToSpec = cjsApplyLayoutToSpec;
exports.cjsApplyTooltips = cjsApplyTooltips;
exports.cjsGetTemplateChannels = cjsGetTemplateChannels;
exports.cjsGetTemplateDef = cjsGetTemplateDef;
exports.cjsRecommendChartTypes = cjsRecommendChartTypes;
exports.cjsRecommendCharts = cjsRecommendCharts;
exports.cjsRecommendEncodings = cjsRecommendEncodings;
exports.cjsTemplateDefs = cjsTemplateDefs;
exports.getChartjsPivot = getChartjsPivot;
exports.getChartjsTransform = getChartjsTransform;

return exports; })();
const Chart = (() => { const module = { exports: {} }, exports = module.exports;
/*!
 * Chart.js v4.5.1
 * https://www.chartjs.org
 * (c) 2025 Chart.js Contributors
 * Released under the MIT License
 */
!function(t,e){"object"==typeof exports&&"undefined"!=typeof module?module.exports=e():"function"==typeof define&&define.amd?define(e):(t="undefined"!=typeof globalThis?globalThis:t||self).Chart=e()}(this,(function(){"use strict";var t=Object.freeze({__proto__:null,get Colors(){return Jo},get Decimation(){return ta},get Filler(){return ba},get Legend(){return Ma},get SubTitle(){return Pa},get Title(){return ka},get Tooltip(){return Na}});function e(){}const i=(()=>{let t=0;return()=>t++})();function s(t){return null==t}function n(t){if(Array.isArray&&Array.isArray(t))return!0;const e=Object.prototype.toString.call(t);return"[object"===e.slice(0,7)&&"Array]"===e.slice(-6)}function o(t){return null!==t&&"[object Object]"===Object.prototype.toString.call(t)}function a(t){return("number"==typeof t||t instanceof Number)&&isFinite(+t)}function r(t,e){return a(t)?t:e}function l(t,e){return void 0===t?e:t}const h=(t,e)=>"string"==typeof t&&t.endsWith("%")?parseFloat(t)/100:+t/e,c=(t,e)=>"string"==typeof t&&t.endsWith("%")?parseFloat(t)/100*e:+t;function d(t,e,i){if(t&&"function"==typeof t.call)return t.apply(i,e)}function u(t,e,i,s){let a,r,l;if(n(t))if(r=t.length,s)for(a=r-1;a>=0;a--)e.call(i,t[a],a);else for(a=0;a<r;a++)e.call(i,t[a],a);else if(o(t))for(l=Object.keys(t),r=l.length,a=0;a<r;a++)e.call(i,t[l[a]],l[a])}function f(t,e){let i,s,n,o;if(!t||!e||t.length!==e.length)return!1;for(i=0,s=t.length;i<s;++i)if(n=t[i],o=e[i],n.datasetIndex!==o.datasetIndex||n.index!==o.index)return!1;return!0}function g(t){if(n(t))return t.map(g);if(o(t)){const e=Object.create(null),i=Object.keys(t),s=i.length;let n=0;for(;n<s;++n)e[i[n]]=g(t[i[n]]);return e}return t}function p(t){return-1===["__proto__","prototype","constructor"].indexOf(t)}function m(t,e,i,s){if(!p(t))return;const n=e[t],a=i[t];o(n)&&o(a)?x(n,a,s):e[t]=g(a)}function x(t,e,i){const s=n(e)?e:[e],a=s.length;if(!o(t))return t;const r=(i=i||{}).merger||m;let l;for(let e=0;e<a;++e){if(l=s[e],!o(l))continue;const n=Object.keys(l);for(let e=0,s=n.length;e<s;++e)r(n[e],t,l,i)}return t}function b(t,e){return x(t,e,{merger:_})}function _(t,e,i){if(!p(t))return;const s=e[t],n=i[t];o(s)&&o(n)?b(s,n):Object.prototype.hasOwnProperty.call(e,t)||(e[t]=g(n))}const y={"":t=>t,x:t=>t.x,y:t=>t.y};function v(t){const e=t.split("."),i=[];let s="";for(const t of e)s+=t,s.endsWith("\\")?s=s.slice(0,-1)+".":(i.push(s),s="");return i}function M(t,e){const i=y[e]||(y[e]=function(t){const e=v(t);return t=>{for(const i of e){if(""===i)break;t=t&&t[i]}return t}}(e));return i(t)}function w(t){return t.charAt(0).toUpperCase()+t.slice(1)}const k=t=>void 0!==t,S=t=>"function"==typeof t,P=(t,e)=>{if(t.size!==e.size)return!1;for(const i of t)if(!e.has(i))return!1;return!0};function D(t){return"mouseup"===t.type||"click"===t.type||"contextmenu"===t.type}const C=Math.PI,O=2*C,A=O+C,T=Number.POSITIVE_INFINITY,L=C/180,E=C/2,R=C/4,I=2*C/3,z=Math.log10,F=Math.sign;function V(t,e,i){return Math.abs(t-e)<i}function B(t){const e=Math.round(t);t=V(t,e,t/1e3)?e:t;const i=Math.pow(10,Math.floor(z(t))),s=t/i;return(s<=1?1:s<=2?2:s<=5?5:10)*i}function W(t){const e=[],i=Math.sqrt(t);let s;for(s=1;s<i;s++)t%s==0&&(e.push(s),e.push(t/s));return i===(0|i)&&e.push(i),e.sort(((t,e)=>t-e)).pop(),e}function N(t){return!function(t){return"symbol"==typeof t||"object"==typeof t&&null!==t&&!(Symbol.toPrimitive in t||"toString"in t||"valueOf"in t)}(t)&&!isNaN(parseFloat(t))&&isFinite(t)}function H(t,e){const i=Math.round(t);return i-e<=t&&i+e>=t}function j(t,e,i){let s,n,o;for(s=0,n=t.length;s<n;s++)o=t[s][i],isNaN(o)||(e.min=Math.min(e.min,o),e.max=Math.max(e.max,o))}function $(t){return t*(C/180)}function Y(t){return t*(180/C)}function U(t){if(!a(t))return;let e=1,i=0;for(;Math.round(t*e)/e!==t;)e*=10,i++;return i}function X(t,e){const i=e.x-t.x,s=e.y-t.y,n=Math.sqrt(i*i+s*s);let o=Math.atan2(s,i);return o<-.5*C&&(o+=O),{angle:o,distance:n}}function q(t,e){return Math.sqrt(Math.pow(e.x-t.x,2)+Math.pow(e.y-t.y,2))}function K(t,e){return(t-e+A)%O-C}function G(t){return(t%O+O)%O}function J(t,e,i,s){const n=G(t),o=G(e),a=G(i),r=G(o-n),l=G(a-n),h=G(n-o),c=G(n-a);return n===o||n===a||s&&o===a||r>l&&h<c}function Z(t,e,i){return Math.max(e,Math.min(i,t))}function Q(t){return Z(t,-32768,32767)}function tt(t,e,i,s=1e-6){return t>=Math.min(e,i)-s&&t<=Math.max(e,i)+s}function et(t,e,i){i=i||(i=>t[i]<e);let s,n=t.length-1,o=0;for(;n-o>1;)s=o+n>>1,i(s)?o=s:n=s;return{lo:o,hi:n}}const it=(t,e,i,s)=>et(t,i,s?s=>{const n=t[s][e];return n<i||n===i&&t[s+1][e]===i}:s=>t[s][e]<i),st=(t,e,i)=>et(t,i,(s=>t[s][e]>=i));function nt(t,e,i){let s=0,n=t.length;for(;s<n&&t[s]<e;)s++;for(;n>s&&t[n-1]>i;)n--;return s>0||n<t.length?t.slice(s,n):t}const ot=["push","pop","shift","splice","unshift"];function at(t,e){t._chartjs?t._chartjs.listeners.push(e):(Object.defineProperty(t,"_chartjs",{configurable:!0,enumerable:!1,value:{listeners:[e]}}),ot.forEach((e=>{const i="_onData"+w(e),s=t[e];Object.defineProperty(t,e,{configurable:!0,enumerable:!1,value(...e){const n=s.apply(this,e);return t._chartjs.listeners.forEach((t=>{"function"==typeof t[i]&&t[i](...e)})),n}})})))}function rt(t,e){const i=t._chartjs;if(!i)return;const s=i.listeners,n=s.indexOf(e);-1!==n&&s.splice(n,1),s.length>0||(ot.forEach((e=>{delete t[e]})),delete t._chartjs)}function lt(t){const e=new Set(t);return e.size===t.length?t:Array.from(e)}const ht="undefined"==typeof window?function(t){return t()}:window.requestAnimationFrame;function ct(t,e){let i=[],s=!1;return function(...n){i=n,s||(s=!0,ht.call(window,(()=>{s=!1,t.apply(e,i)})))}}function dt(t,e){let i;return function(...s){return e?(clearTimeout(i),i=setTimeout(t,e,s)):t.apply(this,s),e}}const ut=t=>"start"===t?"left":"end"===t?"right":"center",ft=(t,e,i)=>"start"===t?e:"end"===t?i:(e+i)/2,gt=(t,e,i,s)=>t===(s?"left":"right")?i:"center"===t?(e+i)/2:e;function pt(t,e,i){const n=e.length;let o=0,a=n;if(t._sorted){const{iScale:r,vScale:l,_parsed:h}=t,c=t.dataset&&t.dataset.options?t.dataset.options.spanGaps:null,d=r.axis,{min:u,max:f,minDefined:g,maxDefined:p}=r.getUserBounds();if(g){if(o=Math.min(it(h,d,u).lo,i?n:it(e,d,r.getPixelForValue(u)).lo),c){const t=h.slice(0,o+1).reverse().findIndex((t=>!s(t[l.axis])));o-=Math.max(0,t)}o=Z(o,0,n-1)}if(p){let t=Math.max(it(h,r.axis,f,!0).hi+1,i?0:it(e,d,r.getPixelForValue(f),!0).hi+1);if(c){const e=h.slice(t-1).findIndex((t=>!s(t[l.axis])));t+=Math.max(0,e)}a=Z(t,o,n)-o}else a=n-o}return{start:o,count:a}}function mt(t){const{xScale:e,yScale:i,_scaleRanges:s}=t,n={xmin:e.min,xmax:e.max,ymin:i.min,ymax:i.max};if(!s)return t._scaleRanges=n,!0;const o=s.xmin!==e.min||s.xmax!==e.max||s.ymin!==i.min||s.ymax!==i.max;return Object.assign(s,n),o}class xt{constructor(){this._request=null,this._charts=new Map,this._running=!1,this._lastDate=void 0}_notify(t,e,i,s){const n=e.listeners[s],o=e.duration;n.forEach((s=>s({chart:t,initial:e.initial,numSteps:o,currentStep:Math.min(i-e.start,o)})))}_refresh(){this._request||(this._running=!0,this._request=ht.call(window,(()=>{this._update(),this._request=null,this._running&&this._refresh()})))}_update(t=Date.now()){let e=0;this._charts.forEach(((i,s)=>{if(!i.running||!i.items.length)return;const n=i.items;let o,a=n.length-1,r=!1;for(;a>=0;--a)o=n[a],o._active?(o._total>i.duration&&(i.duration=o._total),o.tick(t),r=!0):(n[a]=n[n.length-1],n.pop());r&&(s.draw(),this._notify(s,i,t,"progress")),n.length||(i.running=!1,this._notify(s,i,t,"complete"),i.initial=!1),e+=n.length})),this._lastDate=t,0===e&&(this._running=!1)}_getAnims(t){const e=this._charts;let i=e.get(t);return i||(i={running:!1,initial:!0,items:[],listeners:{complete:[],progress:[]}},e.set(t,i)),i}listen(t,e,i){this._getAnims(t).listeners[e].push(i)}add(t,e){e&&e.length&&this._getAnims(t).items.push(...e)}has(t){return this._getAnims(t).items.length>0}start(t){const e=this._charts.get(t);e&&(e.running=!0,e.start=Date.now(),e.duration=e.items.reduce(((t,e)=>Math.max(t,e._duration)),0),this._refresh())}running(t){if(!this._running)return!1;const e=this._charts.get(t);return!!(e&&e.running&&e.items.length)}stop(t){const e=this._charts.get(t);if(!e||!e.items.length)return;const i=e.items;let s=i.length-1;for(;s>=0;--s)i[s].cancel();e.items=[],this._notify(t,e,Date.now(),"complete")}remove(t){return this._charts.delete(t)}}var bt=new xt;
/*!
 * @kurkle/color v0.3.2
 * https://github.com/kurkle/color#readme
 * (c) 2023 Jukka Kurkela
 * Released under the MIT License
 */function _t(t){return t+.5|0}const yt=(t,e,i)=>Math.max(Math.min(t,i),e);function vt(t){return yt(_t(2.55*t),0,255)}function Mt(t){return yt(_t(255*t),0,255)}function wt(t){return yt(_t(t/2.55)/100,0,1)}function kt(t){return yt(_t(100*t),0,100)}const St={0:0,1:1,2:2,3:3,4:4,5:5,6:6,7:7,8:8,9:9,A:10,B:11,C:12,D:13,E:14,F:15,a:10,b:11,c:12,d:13,e:14,f:15},Pt=[..."0123456789ABCDEF"],Dt=t=>Pt[15&t],Ct=t=>Pt[(240&t)>>4]+Pt[15&t],Ot=t=>(240&t)>>4==(15&t);function At(t){var e=(t=>Ot(t.r)&&Ot(t.g)&&Ot(t.b)&&Ot(t.a))(t)?Dt:Ct;return t?"#"+e(t.r)+e(t.g)+e(t.b)+((t,e)=>t<255?e(t):"")(t.a,e):void 0}const Tt=/^(hsla?|hwb|hsv)\(\s*([-+.e\d]+)(?:deg)?[\s,]+([-+.e\d]+)%[\s,]+([-+.e\d]+)%(?:[\s,]+([-+.e\d]+)(%)?)?\s*\)$/;function Lt(t,e,i){const s=e*Math.min(i,1-i),n=(e,n=(e+t/30)%12)=>i-s*Math.max(Math.min(n-3,9-n,1),-1);return[n(0),n(8),n(4)]}function Et(t,e,i){const s=(s,n=(s+t/60)%6)=>i-i*e*Math.max(Math.min(n,4-n,1),0);return[s(5),s(3),s(1)]}function Rt(t,e,i){const s=Lt(t,1,.5);let n;for(e+i>1&&(n=1/(e+i),e*=n,i*=n),n=0;n<3;n++)s[n]*=1-e-i,s[n]+=e;return s}function It(t){const e=t.r/255,i=t.g/255,s=t.b/255,n=Math.max(e,i,s),o=Math.min(e,i,s),a=(n+o)/2;let r,l,h;return n!==o&&(h=n-o,l=a>.5?h/(2-n-o):h/(n+o),r=function(t,e,i,s,n){return t===n?(e-i)/s+(e<i?6:0):e===n?(i-t)/s+2:(t-e)/s+4}(e,i,s,h,n),r=60*r+.5),[0|r,l||0,a]}function zt(t,e,i,s){return(Array.isArray(e)?t(e[0],e[1],e[2]):t(e,i,s)).map(Mt)}function Ft(t,e,i){return zt(Lt,t,e,i)}function Vt(t){return(t%360+360)%360}function Bt(t){const e=Tt.exec(t);let i,s=255;if(!e)return;e[5]!==i&&(s=e[6]?vt(+e[5]):Mt(+e[5]));const n=Vt(+e[2]),o=+e[3]/100,a=+e[4]/100;return i="hwb"===e[1]?function(t,e,i){return zt(Rt,t,e,i)}(n,o,a):"hsv"===e[1]?function(t,e,i){return zt(Et,t,e,i)}(n,o,a):Ft(n,o,a),{r:i[0],g:i[1],b:i[2],a:s}}const Wt={x:"dark",Z:"light",Y:"re",X:"blu",W:"gr",V:"medium",U:"slate",A:"ee",T:"ol",S:"or",B:"ra",C:"lateg",D:"ights",R:"in",Q:"turquois",E:"hi",P:"ro",O:"al",N:"le",M:"de",L:"yello",F:"en",K:"ch",G:"arks",H:"ea",I:"ightg",J:"wh"},Nt={OiceXe:"f0f8ff",antiquewEte:"faebd7",aqua:"ffff",aquamarRe:"7fffd4",azuY:"f0ffff",beige:"f5f5dc",bisque:"ffe4c4",black:"0",blanKedOmond:"ffebcd",Xe:"ff",XeviTet:"8a2be2",bPwn:"a52a2a",burlywood:"deb887",caMtXe:"5f9ea0",KartYuse:"7fff00",KocTate:"d2691e",cSO:"ff7f50",cSnflowerXe:"6495ed",cSnsilk:"fff8dc",crimson:"dc143c",cyan:"ffff",xXe:"8b",xcyan:"8b8b",xgTMnPd:"b8860b",xWay:"a9a9a9",xgYF:"6400",xgYy:"a9a9a9",xkhaki:"bdb76b",xmagFta:"8b008b",xTivegYF:"556b2f",xSange:"ff8c00",xScEd:"9932cc",xYd:"8b0000",xsOmon:"e9967a",xsHgYF:"8fbc8f",xUXe:"483d8b",xUWay:"2f4f4f",xUgYy:"2f4f4f",xQe:"ced1",xviTet:"9400d3",dAppRk:"ff1493",dApskyXe:"bfff",dimWay:"696969",dimgYy:"696969",dodgerXe:"1e90ff",fiYbrick:"b22222",flSOwEte:"fffaf0",foYstWAn:"228b22",fuKsia:"ff00ff",gaRsbSo:"dcdcdc",ghostwEte:"f8f8ff",gTd:"ffd700",gTMnPd:"daa520",Way:"808080",gYF:"8000",gYFLw:"adff2f",gYy:"808080",honeyMw:"f0fff0",hotpRk:"ff69b4",RdianYd:"cd5c5c",Rdigo:"4b0082",ivSy:"fffff0",khaki:"f0e68c",lavFMr:"e6e6fa",lavFMrXsh:"fff0f5",lawngYF:"7cfc00",NmoncEffon:"fffacd",ZXe:"add8e6",ZcSO:"f08080",Zcyan:"e0ffff",ZgTMnPdLw:"fafad2",ZWay:"d3d3d3",ZgYF:"90ee90",ZgYy:"d3d3d3",ZpRk:"ffb6c1",ZsOmon:"ffa07a",ZsHgYF:"20b2aa",ZskyXe:"87cefa",ZUWay:"778899",ZUgYy:"778899",ZstAlXe:"b0c4de",ZLw:"ffffe0",lime:"ff00",limegYF:"32cd32",lRF:"faf0e6",magFta:"ff00ff",maPon:"800000",VaquamarRe:"66cdaa",VXe:"cd",VScEd:"ba55d3",VpurpN:"9370db",VsHgYF:"3cb371",VUXe:"7b68ee",VsprRggYF:"fa9a",VQe:"48d1cc",VviTetYd:"c71585",midnightXe:"191970",mRtcYam:"f5fffa",mistyPse:"ffe4e1",moccasR:"ffe4b5",navajowEte:"ffdead",navy:"80",Tdlace:"fdf5e6",Tive:"808000",TivedBb:"6b8e23",Sange:"ffa500",SangeYd:"ff4500",ScEd:"da70d6",pOegTMnPd:"eee8aa",pOegYF:"98fb98",pOeQe:"afeeee",pOeviTetYd:"db7093",papayawEp:"ffefd5",pHKpuff:"ffdab9",peru:"cd853f",pRk:"ffc0cb",plum:"dda0dd",powMrXe:"b0e0e6",purpN:"800080",YbeccapurpN:"663399",Yd:"ff0000",Psybrown:"bc8f8f",PyOXe:"4169e1",saddNbPwn:"8b4513",sOmon:"fa8072",sandybPwn:"f4a460",sHgYF:"2e8b57",sHshell:"fff5ee",siFna:"a0522d",silver:"c0c0c0",skyXe:"87ceeb",UXe:"6a5acd",UWay:"708090",UgYy:"708090",snow:"fffafa",sprRggYF:"ff7f",stAlXe:"4682b4",tan:"d2b48c",teO:"8080",tEstN:"d8bfd8",tomato:"ff6347",Qe:"40e0d0",viTet:"ee82ee",JHt:"f5deb3",wEte:"ffffff",wEtesmoke:"f5f5f5",Lw:"ffff00",LwgYF:"9acd32"};let Ht;function jt(t){Ht||(Ht=function(){const t={},e=Object.keys(Nt),i=Object.keys(Wt);let s,n,o,a,r;for(s=0;s<e.length;s++){for(a=r=e[s],n=0;n<i.length;n++)o=i[n],r=r.replace(o,Wt[o]);o=parseInt(Nt[a],16),t[r]=[o>>16&255,o>>8&255,255&o]}return t}(),Ht.transparent=[0,0,0,0]);const e=Ht[t.toLowerCase()];return e&&{r:e[0],g:e[1],b:e[2],a:4===e.length?e[3]:255}}const $t=/^rgba?\(\s*([-+.\d]+)(%)?[\s,]+([-+.e\d]+)(%)?[\s,]+([-+.e\d]+)(%)?(?:[\s,/]+([-+.e\d]+)(%)?)?\s*\)$/;const Yt=t=>t<=.0031308?12.92*t:1.055*Math.pow(t,1/2.4)-.055,Ut=t=>t<=.04045?t/12.92:Math.pow((t+.055)/1.055,2.4);function Xt(t,e,i){if(t){let s=It(t);s[e]=Math.max(0,Math.min(s[e]+s[e]*i,0===e?360:1)),s=Ft(s),t.r=s[0],t.g=s[1],t.b=s[2]}}function qt(t,e){return t?Object.assign(e||{},t):t}function Kt(t){var e={r:0,g:0,b:0,a:255};return Array.isArray(t)?t.length>=3&&(e={r:t[0],g:t[1],b:t[2],a:255},t.length>3&&(e.a=Mt(t[3]))):(e=qt(t,{r:0,g:0,b:0,a:1})).a=Mt(e.a),e}function Gt(t){return"r"===t.charAt(0)?function(t){const e=$t.exec(t);let i,s,n,o=255;if(e){if(e[7]!==i){const t=+e[7];o=e[8]?vt(t):yt(255*t,0,255)}return i=+e[1],s=+e[3],n=+e[5],i=255&(e[2]?vt(i):yt(i,0,255)),s=255&(e[4]?vt(s):yt(s,0,255)),n=255&(e[6]?vt(n):yt(n,0,255)),{r:i,g:s,b:n,a:o}}}(t):Bt(t)}class Jt{constructor(t){if(t instanceof Jt)return t;const e=typeof t;let i;var s,n,o;"object"===e?i=Kt(t):"string"===e&&(o=(s=t).length,"#"===s[0]&&(4===o||5===o?n={r:255&17*St[s[1]],g:255&17*St[s[2]],b:255&17*St[s[3]],a:5===o?17*St[s[4]]:255}:7!==o&&9!==o||(n={r:St[s[1]]<<4|St[s[2]],g:St[s[3]]<<4|St[s[4]],b:St[s[5]]<<4|St[s[6]],a:9===o?St[s[7]]<<4|St[s[8]]:255})),i=n||jt(t)||Gt(t)),this._rgb=i,this._valid=!!i}get valid(){return this._valid}get rgb(){var t=qt(this._rgb);return t&&(t.a=wt(t.a)),t}set rgb(t){this._rgb=Kt(t)}rgbString(){return this._valid?(t=this._rgb)&&(t.a<255?`rgba(${t.r}, ${t.g}, ${t.b}, ${wt(t.a)})`:`rgb(${t.r}, ${t.g}, ${t.b})`):void 0;var t}hexString(){return this._valid?At(this._rgb):void 0}hslString(){return this._valid?function(t){if(!t)return;const e=It(t),i=e[0],s=kt(e[1]),n=kt(e[2]);return t.a<255?`hsla(${i}, ${s}%, ${n}%, ${wt(t.a)})`:`hsl(${i}, ${s}%, ${n}%)`}(this._rgb):void 0}mix(t,e){if(t){const i=this.rgb,s=t.rgb;let n;const o=e===n?.5:e,a=2*o-1,r=i.a-s.a,l=((a*r==-1?a:(a+r)/(1+a*r))+1)/2;n=1-l,i.r=255&l*i.r+n*s.r+.5,i.g=255&l*i.g+n*s.g+.5,i.b=255&l*i.b+n*s.b+.5,i.a=o*i.a+(1-o)*s.a,this.rgb=i}return this}interpolate(t,e){return t&&(this._rgb=function(t,e,i){const s=Ut(wt(t.r)),n=Ut(wt(t.g)),o=Ut(wt(t.b));return{r:Mt(Yt(s+i*(Ut(wt(e.r))-s))),g:Mt(Yt(n+i*(Ut(wt(e.g))-n))),b:Mt(Yt(o+i*(Ut(wt(e.b))-o))),a:t.a+i*(e.a-t.a)}}(this._rgb,t._rgb,e)),this}clone(){return new Jt(this.rgb)}alpha(t){return this._rgb.a=Mt(t),this}clearer(t){return this._rgb.a*=1-t,this}greyscale(){const t=this._rgb,e=_t(.3*t.r+.59*t.g+.11*t.b);return t.r=t.g=t.b=e,this}opaquer(t){return this._rgb.a*=1+t,this}negate(){const t=this._rgb;return t.r=255-t.r,t.g=255-t.g,t.b=255-t.b,this}lighten(t){return Xt(this._rgb,2,t),this}darken(t){return Xt(this._rgb,2,-t),this}saturate(t){return Xt(this._rgb,1,t),this}desaturate(t){return Xt(this._rgb,1,-t),this}rotate(t){return function(t,e){var i=It(t);i[0]=Vt(i[0]+e),i=Ft(i),t.r=i[0],t.g=i[1],t.b=i[2]}(this._rgb,t),this}}function Zt(t){if(t&&"object"==typeof t){const e=t.toString();return"[object CanvasPattern]"===e||"[object CanvasGradient]"===e}return!1}function Qt(t){return Zt(t)?t:new Jt(t)}function te(t){return Zt(t)?t:new Jt(t).saturate(.5).darken(.1).hexString()}const ee=["x","y","borderWidth","radius","tension"],ie=["color","borderColor","backgroundColor"];const se=new Map;function ne(t,e,i){return function(t,e){e=e||{};const i=t+JSON.stringify(e);let s=se.get(i);return s||(s=new Intl.NumberFormat(t,e),se.set(i,s)),s}(e,i).format(t)}const oe={values:t=>n(t)?t:""+t,numeric(t,e,i){if(0===t)return"0";const s=this.chart.options.locale;let n,o=t;if(i.length>1){const e=Math.max(Math.abs(i[0].value),Math.abs(i[i.length-1].value));(e<1e-4||e>1e15)&&(n="scientific"),o=function(t,e){let i=e.length>3?e[2].value-e[1].value:e[1].value-e[0].value;Math.abs(i)>=1&&t!==Math.floor(t)&&(i=t-Math.floor(t));return i}(t,i)}const a=z(Math.abs(o)),r=isNaN(a)?1:Math.max(Math.min(-1*Math.floor(a),20),0),l={notation:n,minimumFractionDigits:r,maximumFractionDigits:r};return Object.assign(l,this.options.ticks.format),ne(t,s,l)},logarithmic(t,e,i){if(0===t)return"0";const s=i[e].significand||t/Math.pow(10,Math.floor(z(t)));return[1,2,3,5,10,15].includes(s)||e>.8*i.length?oe.numeric.call(this,t,e,i):""}};var ae={formatters:oe};const re=Object.create(null),le=Object.create(null);function he(t,e){if(!e)return t;const i=e.split(".");for(let e=0,s=i.length;e<s;++e){const s=i[e];t=t[s]||(t[s]=Object.create(null))}return t}function ce(t,e,i){return"string"==typeof e?x(he(t,e),i):x(he(t,""),e)}class de{constructor(t,e){this.animation=void 0,this.backgroundColor="rgba(0,0,0,0.1)",this.borderColor="rgba(0,0,0,0.1)",this.color="#666",this.datasets={},this.devicePixelRatio=t=>t.chart.platform.getDevicePixelRatio(),this.elements={},this.events=["mousemove","mouseout","click","touchstart","touchmove"],this.font={family:"'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",size:12,style:"normal",lineHeight:1.2,weight:null},this.hover={},this.hoverBackgroundColor=(t,e)=>te(e.backgroundColor),this.hoverBorderColor=(t,e)=>te(e.borderColor),this.hoverColor=(t,e)=>te(e.color),this.indexAxis="x",this.interaction={mode:"nearest",intersect:!0,includeInvisible:!1},this.maintainAspectRatio=!0,this.onHover=null,this.onClick=null,this.parsing=!0,this.plugins={},this.responsive=!0,this.scale=void 0,this.scales={},this.showLine=!0,this.drawActiveElementsOnTop=!0,this.describe(t),this.apply(e)}set(t,e){return ce(this,t,e)}get(t){return he(this,t)}describe(t,e){return ce(le,t,e)}override(t,e){return ce(re,t,e)}route(t,e,i,s){const n=he(this,t),a=he(this,i),r="_"+e;Object.defineProperties(n,{[r]:{value:n[e],writable:!0},[e]:{enumerable:!0,get(){const t=this[r],e=a[s];return o(t)?Object.assign({},e,t):l(t,e)},set(t){this[r]=t}}})}apply(t){t.forEach((t=>t(this)))}}var ue=new de({_scriptable:t=>!t.startsWith("on"),_indexable:t=>"events"!==t,hover:{_fallback:"interaction"},interaction:{_scriptable:!1,_indexable:!1}},[function(t){t.set("animation",{delay:void 0,duration:1e3,easing:"easeOutQuart",fn:void 0,from:void 0,loop:void 0,to:void 0,type:void 0}),t.describe("animation",{_fallback:!1,_indexable:!1,_scriptable:t=>"onProgress"!==t&&"onComplete"!==t&&"fn"!==t}),t.set("animations",{colors:{type:"color",properties:ie},numbers:{type:"number",properties:ee}}),t.describe("animations",{_fallback:"animation"}),t.set("transitions",{active:{animation:{duration:400}},resize:{animation:{duration:0}},show:{animations:{colors:{from:"transparent"},visible:{type:"boolean",duration:0}}},hide:{animations:{colors:{to:"transparent"},visible:{type:"boolean",easing:"linear",fn:t=>0|t}}}})},function(t){t.set("layout",{autoPadding:!0,padding:{top:0,right:0,bottom:0,left:0}})},function(t){t.set("scale",{display:!0,offset:!1,reverse:!1,beginAtZero:!1,bounds:"ticks",clip:!0,grace:0,grid:{display:!0,lineWidth:1,drawOnChartArea:!0,drawTicks:!0,tickLength:8,tickWidth:(t,e)=>e.lineWidth,tickColor:(t,e)=>e.color,offset:!1},border:{display:!0,dash:[],dashOffset:0,width:1},title:{display:!1,text:"",padding:{top:4,bottom:4}},ticks:{minRotation:0,maxRotation:50,mirror:!1,textStrokeWidth:0,textStrokeColor:"",padding:3,display:!0,autoSkip:!0,autoSkipPadding:3,labelOffset:0,callback:ae.formatters.values,minor:{},major:{},align:"center",crossAlign:"near",showLabelBackdrop:!1,backdropColor:"rgba(255, 255, 255, 0.75)",backdropPadding:2}}),t.route("scale.ticks","color","","color"),t.route("scale.grid","color","","borderColor"),t.route("scale.border","color","","borderColor"),t.route("scale.title","color","","color"),t.describe("scale",{_fallback:!1,_scriptable:t=>!t.startsWith("before")&&!t.startsWith("after")&&"callback"!==t&&"parser"!==t,_indexable:t=>"borderDash"!==t&&"tickBorderDash"!==t&&"dash"!==t}),t.describe("scales",{_fallback:"scale"}),t.describe("scale.ticks",{_scriptable:t=>"backdropPadding"!==t&&"callback"!==t,_indexable:t=>"backdropPadding"!==t})}]);function fe(){return"undefined"!=typeof window&&"undefined"!=typeof document}function ge(t){let e=t.parentNode;return e&&"[object ShadowRoot]"===e.toString()&&(e=e.host),e}function pe(t,e,i){let s;return"string"==typeof t?(s=parseInt(t,10),-1!==t.indexOf("%")&&(s=s/100*e.parentNode[i])):s=t,s}const me=t=>t.ownerDocument.defaultView.getComputedStyle(t,null);function xe(t,e){return me(t).getPropertyValue(e)}const be=["top","right","bottom","left"];function _e(t,e,i){const s={};i=i?"-"+i:"";for(let n=0;n<4;n++){const o=be[n];s[o]=parseFloat(t[e+"-"+o+i])||0}return s.width=s.left+s.right,s.height=s.top+s.bottom,s}const ye=(t,e,i)=>(t>0||e>0)&&(!i||!i.shadowRoot);function ve(t,e){if("native"in t)return t;const{canvas:i,currentDevicePixelRatio:s}=e,n=me(i),o="border-box"===n.boxSizing,a=_e(n,"padding"),r=_e(n,"border","width"),{x:l,y:h,box:c}=function(t,e){const i=t.touches,s=i&&i.length?i[0]:t,{offsetX:n,offsetY:o}=s;let a,r,l=!1;if(ye(n,o,t.target))a=n,r=o;else{const t=e.getBoundingClientRect();a=s.clientX-t.left,r=s.clientY-t.top,l=!0}return{x:a,y:r,box:l}}(t,i),d=a.left+(c&&r.left),u=a.top+(c&&r.top);let{width:f,height:g}=e;return o&&(f-=a.width+r.width,g-=a.height+r.height),{x:Math.round((l-d)/f*i.width/s),y:Math.round((h-u)/g*i.height/s)}}const Me=t=>Math.round(10*t)/10;function we(t,e,i,s){const n=me(t),o=_e(n,"margin"),a=pe(n.maxWidth,t,"clientWidth")||T,r=pe(n.maxHeight,t,"clientHeight")||T,l=function(t,e,i){let s,n;if(void 0===e||void 0===i){const o=t&&ge(t);if(o){const t=o.getBoundingClientRect(),a=me(o),r=_e(a,"border","width"),l=_e(a,"padding");e=t.width-l.width-r.width,i=t.height-l.height-r.height,s=pe(a.maxWidth,o,"clientWidth"),n=pe(a.maxHeight,o,"clientHeight")}else e=t.clientWidth,i=t.clientHeight}return{width:e,height:i,maxWidth:s||T,maxHeight:n||T}}(t,e,i);let{width:h,height:c}=l;if("content-box"===n.boxSizing){const t=_e(n,"border","width"),e=_e(n,"padding");h-=e.width+t.width,c-=e.height+t.height}h=Math.max(0,h-o.width),c=Math.max(0,s?h/s:c-o.height),h=Me(Math.min(h,a,l.maxWidth)),c=Me(Math.min(c,r,l.maxHeight)),h&&!c&&(c=Me(h/2));return(void 0!==e||void 0!==i)&&s&&l.height&&c>l.height&&(c=l.height,h=Me(Math.floor(c*s))),{width:h,height:c}}function ke(t,e,i){const s=e||1,n=Me(t.height*s),o=Me(t.width*s);t.height=Me(t.height),t.width=Me(t.width);const a=t.canvas;return a.style&&(i||!a.style.height&&!a.style.width)&&(a.style.height=`${t.height}px`,a.style.width=`${t.width}px`),(t.currentDevicePixelRatio!==s||a.height!==n||a.width!==o)&&(t.currentDevicePixelRatio=s,a.height=n,a.width=o,t.ctx.setTransform(s,0,0,s,0,0),!0)}const Se=function(){let t=!1;try{const e={get passive(){return t=!0,!1}};fe()&&(window.addEventListener("test",null,e),window.removeEventListener("test",null,e))}catch(t){}return t}();function Pe(t,e){const i=xe(t,e),s=i&&i.match(/^(\d+)(\.\d+)?px$/);return s?+s[1]:void 0}function De(t){return!t||s(t.size)||s(t.family)?null:(t.style?t.style+" ":"")+(t.weight?t.weight+" ":"")+t.size+"px "+t.family}function Ce(t,e,i,s,n){let o=e[n];return o||(o=e[n]=t.measureText(n).width,i.push(n)),o>s&&(s=o),s}function Oe(t,e,i,s){let o=(s=s||{}).data=s.data||{},a=s.garbageCollect=s.garbageCollect||[];s.font!==e&&(o=s.data={},a=s.garbageCollect=[],s.font=e),t.save(),t.font=e;let r=0;const l=i.length;let h,c,d,u,f;for(h=0;h<l;h++)if(u=i[h],null==u||n(u)){if(n(u))for(c=0,d=u.length;c<d;c++)f=u[c],null==f||n(f)||(r=Ce(t,o,a,r,f))}else r=Ce(t,o,a,r,u);t.restore();const g=a.length/2;if(g>i.length){for(h=0;h<g;h++)delete o[a[h]];a.splice(0,g)}return r}function Ae(t,e,i){const s=t.currentDevicePixelRatio,n=0!==i?Math.max(i/2,.5):0;return Math.round((e-n)*s)/s+n}function Te(t,e){(e||t)&&((e=e||t.getContext("2d")).save(),e.resetTransform(),e.clearRect(0,0,t.width,t.height),e.restore())}function Le(t,e,i,s){Ee(t,e,i,s,null)}function Ee(t,e,i,s,n){let o,a,r,l,h,c,d,u;const f=e.pointStyle,g=e.rotation,p=e.radius;let m=(g||0)*L;if(f&&"object"==typeof f&&(o=f.toString(),"[object HTMLImageElement]"===o||"[object HTMLCanvasElement]"===o))return t.save(),t.translate(i,s),t.rotate(m),t.drawImage(f,-f.width/2,-f.height/2,f.width,f.height),void t.restore();if(!(isNaN(p)||p<=0)){switch(t.beginPath(),f){default:n?t.ellipse(i,s,n/2,p,0,0,O):t.arc(i,s,p,0,O),t.closePath();break;case"triangle":c=n?n/2:p,t.moveTo(i+Math.sin(m)*c,s-Math.cos(m)*p),m+=I,t.lineTo(i+Math.sin(m)*c,s-Math.cos(m)*p),m+=I,t.lineTo(i+Math.sin(m)*c,s-Math.cos(m)*p),t.closePath();break;case"rectRounded":h=.516*p,l=p-h,a=Math.cos(m+R)*l,d=Math.cos(m+R)*(n?n/2-h:l),r=Math.sin(m+R)*l,u=Math.sin(m+R)*(n?n/2-h:l),t.arc(i-d,s-r,h,m-C,m-E),t.arc(i+u,s-a,h,m-E,m),t.arc(i+d,s+r,h,m,m+E),t.arc(i-u,s+a,h,m+E,m+C),t.closePath();break;case"rect":if(!g){l=Math.SQRT1_2*p,c=n?n/2:l,t.rect(i-c,s-l,2*c,2*l);break}m+=R;case"rectRot":d=Math.cos(m)*(n?n/2:p),a=Math.cos(m)*p,r=Math.sin(m)*p,u=Math.sin(m)*(n?n/2:p),t.moveTo(i-d,s-r),t.lineTo(i+u,s-a),t.lineTo(i+d,s+r),t.lineTo(i-u,s+a),t.closePath();break;case"crossRot":m+=R;case"cross":d=Math.cos(m)*(n?n/2:p),a=Math.cos(m)*p,r=Math.sin(m)*p,u=Math.sin(m)*(n?n/2:p),t.moveTo(i-d,s-r),t.lineTo(i+d,s+r),t.moveTo(i+u,s-a),t.lineTo(i-u,s+a);break;case"star":d=Math.cos(m)*(n?n/2:p),a=Math.cos(m)*p,r=Math.sin(m)*p,u=Math.sin(m)*(n?n/2:p),t.moveTo(i-d,s-r),t.lineTo(i+d,s+r),t.moveTo(i+u,s-a),t.lineTo(i-u,s+a),m+=R,d=Math.cos(m)*(n?n/2:p),a=Math.cos(m)*p,r=Math.sin(m)*p,u=Math.sin(m)*(n?n/2:p),t.moveTo(i-d,s-r),t.lineTo(i+d,s+r),t.moveTo(i+u,s-a),t.lineTo(i-u,s+a);break;case"line":a=n?n/2:Math.cos(m)*p,r=Math.sin(m)*p,t.moveTo(i-a,s-r),t.lineTo(i+a,s+r);break;case"dash":t.moveTo(i,s),t.lineTo(i+Math.cos(m)*(n?n/2:p),s+Math.sin(m)*p);break;case!1:t.closePath()}t.fill(),e.borderWidth>0&&t.stroke()}}function Re(t,e,i){return i=i||.5,!e||t&&t.x>e.left-i&&t.x<e.right+i&&t.y>e.top-i&&t.y<e.bottom+i}function Ie(t,e){t.save(),t.beginPath(),t.rect(e.left,e.top,e.right-e.left,e.bottom-e.top),t.clip()}function ze(t){t.restore()}function Fe(t,e,i,s,n){if(!e)return t.lineTo(i.x,i.y);if("middle"===n){const s=(e.x+i.x)/2;t.lineTo(s,e.y),t.lineTo(s,i.y)}else"after"===n!=!!s?t.lineTo(e.x,i.y):t.lineTo(i.x,e.y);t.lineTo(i.x,i.y)}function Ve(t,e,i,s){if(!e)return t.lineTo(i.x,i.y);t.bezierCurveTo(s?e.cp1x:e.cp2x,s?e.cp1y:e.cp2y,s?i.cp2x:i.cp1x,s?i.cp2y:i.cp1y,i.x,i.y)}function Be(t,e,i,s,n){if(n.strikethrough||n.underline){const o=t.measureText(s),a=e-o.actualBoundingBoxLeft,r=e+o.actualBoundingBoxRight,l=i-o.actualBoundingBoxAscent,h=i+o.actualBoundingBoxDescent,c=n.strikethrough?(l+h)/2:h;t.strokeStyle=t.fillStyle,t.beginPath(),t.lineWidth=n.decorationWidth||2,t.moveTo(a,c),t.lineTo(r,c),t.stroke()}}function We(t,e){const i=t.fillStyle;t.fillStyle=e.color,t.fillRect(e.left,e.top,e.width,e.height),t.fillStyle=i}function Ne(t,e,i,o,a,r={}){const l=n(e)?e:[e],h=r.strokeWidth>0&&""!==r.strokeColor;let c,d;for(t.save(),t.font=a.string,function(t,e){e.translation&&t.translate(e.translation[0],e.translation[1]),s(e.rotation)||t.rotate(e.rotation),e.color&&(t.fillStyle=e.color),e.textAlign&&(t.textAlign=e.textAlign),e.textBaseline&&(t.textBaseline=e.textBaseline)}(t,r),c=0;c<l.length;++c)d=l[c],r.backdrop&&We(t,r.backdrop),h&&(r.strokeColor&&(t.strokeStyle=r.strokeColor),s(r.strokeWidth)||(t.lineWidth=r.strokeWidth),t.strokeText(d,i,o,r.maxWidth)),t.fillText(d,i,o,r.maxWidth),Be(t,i,o,d,r),o+=Number(a.lineHeight);t.restore()}function He(t,e){const{x:i,y:s,w:n,h:o,radius:a}=e;t.arc(i+a.topLeft,s+a.topLeft,a.topLeft,1.5*C,C,!0),t.lineTo(i,s+o-a.bottomLeft),t.arc(i+a.bottomLeft,s+o-a.bottomLeft,a.bottomLeft,C,E,!0),t.lineTo(i+n-a.bottomRight,s+o),t.arc(i+n-a.bottomRight,s+o-a.bottomRight,a.bottomRight,E,0,!0),t.lineTo(i+n,s+a.topRight),t.arc(i+n-a.topRight,s+a.topRight,a.topRight,0,-E,!0),t.lineTo(i+a.topLeft,s)}function je(t,e=[""],i,s,n=(()=>t[0])){const o=i||t;void 0===s&&(s=ti("_fallback",t));const a={[Symbol.toStringTag]:"Object",_cacheable:!0,_scopes:t,_rootScopes:o,_fallback:s,_getTarget:n,override:i=>je([i,...t],e,o,s)};return new Proxy(a,{deleteProperty:(e,i)=>(delete e[i],delete e._keys,delete t[0][i],!0),get:(i,s)=>qe(i,s,(()=>function(t,e,i,s){let n;for(const o of e)if(n=ti(Ue(o,t),i),void 0!==n)return Xe(t,n)?Ze(i,s,t,n):n}(s,e,t,i))),getOwnPropertyDescriptor:(t,e)=>Reflect.getOwnPropertyDescriptor(t._scopes[0],e),getPrototypeOf:()=>Reflect.getPrototypeOf(t[0]),has:(t,e)=>ei(t).includes(e),ownKeys:t=>ei(t),set(t,e,i){const s=t._storage||(t._storage=n());return t[e]=s[e]=i,delete t._keys,!0}})}function $e(t,e,i,s){const a={_cacheable:!1,_proxy:t,_context:e,_subProxy:i,_stack:new Set,_descriptors:Ye(t,s),setContext:e=>$e(t,e,i,s),override:n=>$e(t.override(n),e,i,s)};return new Proxy(a,{deleteProperty:(e,i)=>(delete e[i],delete t[i],!0),get:(t,e,i)=>qe(t,e,(()=>function(t,e,i){const{_proxy:s,_context:a,_subProxy:r,_descriptors:l}=t;let h=s[e];S(h)&&l.isScriptable(e)&&(h=function(t,e,i,s){const{_proxy:n,_context:o,_subProxy:a,_stack:r}=i;if(r.has(t))throw new Error("Recursion detected: "+Array.from(r).join("->")+"->"+t);r.add(t);let l=e(o,a||s);r.delete(t),Xe(t,l)&&(l=Ze(n._scopes,n,t,l));return l}(e,h,t,i));n(h)&&h.length&&(h=function(t,e,i,s){const{_proxy:n,_context:a,_subProxy:r,_descriptors:l}=i;if(void 0!==a.index&&s(t))return e[a.index%e.length];if(o(e[0])){const i=e,s=n._scopes.filter((t=>t!==i));e=[];for(const o of i){const i=Ze(s,n,t,o);e.push($e(i,a,r&&r[t],l))}}return e}(e,h,t,l.isIndexable));Xe(e,h)&&(h=$e(h,a,r&&r[e],l));return h}(t,e,i))),getOwnPropertyDescriptor:(e,i)=>e._descriptors.allKeys?Reflect.has(t,i)?{enumerable:!0,configurable:!0}:void 0:Reflect.getOwnPropertyDescriptor(t,i),getPrototypeOf:()=>Reflect.getPrototypeOf(t),has:(e,i)=>Reflect.has(t,i),ownKeys:()=>Reflect.ownKeys(t),set:(e,i,s)=>(t[i]=s,delete e[i],!0)})}function Ye(t,e={scriptable:!0,indexable:!0}){const{_scriptable:i=e.scriptable,_indexable:s=e.indexable,_allKeys:n=e.allKeys}=t;return{allKeys:n,scriptable:i,indexable:s,isScriptable:S(i)?i:()=>i,isIndexable:S(s)?s:()=>s}}const Ue=(t,e)=>t?t+w(e):e,Xe=(t,e)=>o(e)&&"adapters"!==t&&(null===Object.getPrototypeOf(e)||e.constructor===Object);function qe(t,e,i){if(Object.prototype.hasOwnProperty.call(t,e)||"constructor"===e)return t[e];const s=i();return t[e]=s,s}function Ke(t,e,i){return S(t)?t(e,i):t}const Ge=(t,e)=>!0===t?e:"string"==typeof t?M(e,t):void 0;function Je(t,e,i,s,n){for(const o of e){const e=Ge(i,o);if(e){t.add(e);const o=Ke(e._fallback,i,n);if(void 0!==o&&o!==i&&o!==s)return o}else if(!1===e&&void 0!==s&&i!==s)return null}return!1}function Ze(t,e,i,s){const a=e._rootScopes,r=Ke(e._fallback,i,s),l=[...t,...a],h=new Set;h.add(s);let c=Qe(h,l,i,r||i,s);return null!==c&&((void 0===r||r===i||(c=Qe(h,l,r,c,s),null!==c))&&je(Array.from(h),[""],a,r,(()=>function(t,e,i){const s=t._getTarget();e in s||(s[e]={});const a=s[e];if(n(a)&&o(i))return i;return a||{}}(e,i,s))))}function Qe(t,e,i,s,n){for(;i;)i=Je(t,e,i,s,n);return i}function ti(t,e){for(const i of e){if(!i)continue;const e=i[t];if(void 0!==e)return e}}function ei(t){let e=t._keys;return e||(e=t._keys=function(t){const e=new Set;for(const i of t)for(const t of Object.keys(i).filter((t=>!t.startsWith("_"))))e.add(t);return Array.from(e)}(t._scopes)),e}function ii(t,e,i,s){const{iScale:n}=t,{key:o="r"}=this._parsing,a=new Array(s);let r,l,h,c;for(r=0,l=s;r<l;++r)h=r+i,c=e[h],a[r]={r:n.parse(M(c,o),h)};return a}const si=Number.EPSILON||1e-14,ni=(t,e)=>e<t.length&&!t[e].skip&&t[e],oi=t=>"x"===t?"y":"x";function ai(t,e,i,s){const n=t.skip?e:t,o=e,a=i.skip?e:i,r=q(o,n),l=q(a,o);let h=r/(r+l),c=l/(r+l);h=isNaN(h)?0:h,c=isNaN(c)?0:c;const d=s*h,u=s*c;return{previous:{x:o.x-d*(a.x-n.x),y:o.y-d*(a.y-n.y)},next:{x:o.x+u*(a.x-n.x),y:o.y+u*(a.y-n.y)}}}function ri(t,e="x"){const i=oi(e),s=t.length,n=Array(s).fill(0),o=Array(s);let a,r,l,h=ni(t,0);for(a=0;a<s;++a)if(r=l,l=h,h=ni(t,a+1),l){if(h){const t=h[e]-l[e];n[a]=0!==t?(h[i]-l[i])/t:0}o[a]=r?h?F(n[a-1])!==F(n[a])?0:(n[a-1]+n[a])/2:n[a-1]:n[a]}!function(t,e,i){const s=t.length;let n,o,a,r,l,h=ni(t,0);for(let c=0;c<s-1;++c)l=h,h=ni(t,c+1),l&&h&&(V(e[c],0,si)?i[c]=i[c+1]=0:(n=i[c]/e[c],o=i[c+1]/e[c],r=Math.pow(n,2)+Math.pow(o,2),r<=9||(a=3/Math.sqrt(r),i[c]=n*a*e[c],i[c+1]=o*a*e[c])))}(t,n,o),function(t,e,i="x"){const s=oi(i),n=t.length;let o,a,r,l=ni(t,0);for(let h=0;h<n;++h){if(a=r,r=l,l=ni(t,h+1),!r)continue;const n=r[i],c=r[s];a&&(o=(n-a[i])/3,r[`cp1${i}`]=n-o,r[`cp1${s}`]=c-o*e[h]),l&&(o=(l[i]-n)/3,r[`cp2${i}`]=n+o,r[`cp2${s}`]=c+o*e[h])}}(t,o,e)}function li(t,e,i){return Math.max(Math.min(t,i),e)}function hi(t,e,i,s,n){let o,a,r,l;if(e.spanGaps&&(t=t.filter((t=>!t.skip))),"monotone"===e.cubicInterpolationMode)ri(t,n);else{let i=s?t[t.length-1]:t[0];for(o=0,a=t.length;o<a;++o)r=t[o],l=ai(i,r,t[Math.min(o+1,a-(s?0:1))%a],e.tension),r.cp1x=l.previous.x,r.cp1y=l.previous.y,r.cp2x=l.next.x,r.cp2y=l.next.y,i=r}e.capBezierPoints&&function(t,e){let i,s,n,o,a,r=Re(t[0],e);for(i=0,s=t.length;i<s;++i)a=o,o=r,r=i<s-1&&Re(t[i+1],e),o&&(n=t[i],a&&(n.cp1x=li(n.cp1x,e.left,e.right),n.cp1y=li(n.cp1y,e.top,e.bottom)),r&&(n.cp2x=li(n.cp2x,e.left,e.right),n.cp2y=li(n.cp2y,e.top,e.bottom)))}(t,i)}const ci=t=>0===t||1===t,di=(t,e,i)=>-Math.pow(2,10*(t-=1))*Math.sin((t-e)*O/i),ui=(t,e,i)=>Math.pow(2,-10*t)*Math.sin((t-e)*O/i)+1,fi={linear:t=>t,easeInQuad:t=>t*t,easeOutQuad:t=>-t*(t-2),easeInOutQuad:t=>(t/=.5)<1?.5*t*t:-.5*(--t*(t-2)-1),easeInCubic:t=>t*t*t,easeOutCubic:t=>(t-=1)*t*t+1,easeInOutCubic:t=>(t/=.5)<1?.5*t*t*t:.5*((t-=2)*t*t+2),easeInQuart:t=>t*t*t*t,easeOutQuart:t=>-((t-=1)*t*t*t-1),easeInOutQuart:t=>(t/=.5)<1?.5*t*t*t*t:-.5*((t-=2)*t*t*t-2),easeInQuint:t=>t*t*t*t*t,easeOutQuint:t=>(t-=1)*t*t*t*t+1,easeInOutQuint:t=>(t/=.5)<1?.5*t*t*t*t*t:.5*((t-=2)*t*t*t*t+2),easeInSine:t=>1-Math.cos(t*E),easeOutSine:t=>Math.sin(t*E),easeInOutSine:t=>-.5*(Math.cos(C*t)-1),easeInExpo:t=>0===t?0:Math.pow(2,10*(t-1)),easeOutExpo:t=>1===t?1:1-Math.pow(2,-10*t),easeInOutExpo:t=>ci(t)?t:t<.5?.5*Math.pow(2,10*(2*t-1)):.5*(2-Math.pow(2,-10*(2*t-1))),easeInCirc:t=>t>=1?t:-(Math.sqrt(1-t*t)-1),easeOutCirc:t=>Math.sqrt(1-(t-=1)*t),easeInOutCirc:t=>(t/=.5)<1?-.5*(Math.sqrt(1-t*t)-1):.5*(Math.sqrt(1-(t-=2)*t)+1),easeInElastic:t=>ci(t)?t:di(t,.075,.3),easeOutElastic:t=>ci(t)?t:ui(t,.075,.3),easeInOutElastic(t){const e=.1125;return ci(t)?t:t<.5?.5*di(2*t,e,.45):.5+.5*ui(2*t-1,e,.45)},easeInBack(t){const e=1.70158;return t*t*((e+1)*t-e)},easeOutBack(t){const e=1.70158;return(t-=1)*t*((e+1)*t+e)+1},easeInOutBack(t){let e=1.70158;return(t/=.5)<1?t*t*((1+(e*=1.525))*t-e)*.5:.5*((t-=2)*t*((1+(e*=1.525))*t+e)+2)},easeInBounce:t=>1-fi.easeOutBounce(1-t),easeOutBounce(t){const e=7.5625,i=2.75;return t<1/i?e*t*t:t<2/i?e*(t-=1.5/i)*t+.75:t<2.5/i?e*(t-=2.25/i)*t+.9375:e*(t-=2.625/i)*t+.984375},easeInOutBounce:t=>t<.5?.5*fi.easeInBounce(2*t):.5*fi.easeOutBounce(2*t-1)+.5};function gi(t,e,i,s){return{x:t.x+i*(e.x-t.x),y:t.y+i*(e.y-t.y)}}function pi(t,e,i,s){return{x:t.x+i*(e.x-t.x),y:"middle"===s?i<.5?t.y:e.y:"after"===s?i<1?t.y:e.y:i>0?e.y:t.y}}function mi(t,e,i,s){const n={x:t.cp2x,y:t.cp2y},o={x:e.cp1x,y:e.cp1y},a=gi(t,n,i),r=gi(n,o,i),l=gi(o,e,i),h=gi(a,r,i),c=gi(r,l,i);return gi(h,c,i)}const xi=/^(normal|(\d+(?:\.\d+)?)(px|em|%)?)$/,bi=/^(normal|italic|initial|inherit|unset|(oblique( -?[0-9]?[0-9]deg)?))$/;function _i(t,e){const i=(""+t).match(xi);if(!i||"normal"===i[1])return 1.2*e;switch(t=+i[2],i[3]){case"px":return t;case"%":t/=100}return e*t}const yi=t=>+t||0;function vi(t,e){const i={},s=o(e),n=s?Object.keys(e):e,a=o(t)?s?i=>l(t[i],t[e[i]]):e=>t[e]:()=>t;for(const t of n)i[t]=yi(a(t));return i}function Mi(t){return vi(t,{top:"y",right:"x",bottom:"y",left:"x"})}function wi(t){return vi(t,["topLeft","topRight","bottomLeft","bottomRight"])}function ki(t){const e=Mi(t);return e.width=e.left+e.right,e.height=e.top+e.bottom,e}function Si(t,e){t=t||{},e=e||ue.font;let i=l(t.size,e.size);"string"==typeof i&&(i=parseInt(i,10));let s=l(t.style,e.style);s&&!(""+s).match(bi)&&(console.warn('Invalid font style specified: "'+s+'"'),s=void 0);const n={family:l(t.family,e.family),lineHeight:_i(l(t.lineHeight,e.lineHeight),i),size:i,style:s,weight:l(t.weight,e.weight),string:""};return n.string=De(n),n}function Pi(t,e,i,s){let o,a,r,l=!0;for(o=0,a=t.length;o<a;++o)if(r=t[o],void 0!==r&&(void 0!==e&&"function"==typeof r&&(r=r(e),l=!1),void 0!==i&&n(r)&&(r=r[i%r.length],l=!1),void 0!==r))return s&&!l&&(s.cacheable=!1),r}function Di(t,e,i){const{min:s,max:n}=t,o=c(e,(n-s)/2),a=(t,e)=>i&&0===t?0:t+e;return{min:a(s,-Math.abs(o)),max:a(n,o)}}function Ci(t,e){return Object.assign(Object.create(t),e)}function Oi(t,e,i){return t?function(t,e){return{x:i=>t+t+e-i,setWidth(t){e=t},textAlign:t=>"center"===t?t:"right"===t?"left":"right",xPlus:(t,e)=>t-e,leftForLtr:(t,e)=>t-e}}(e,i):{x:t=>t,setWidth(t){},textAlign:t=>t,xPlus:(t,e)=>t+e,leftForLtr:(t,e)=>t}}function Ai(t,e){let i,s;"ltr"!==e&&"rtl"!==e||(i=t.canvas.style,s=[i.getPropertyValue("direction"),i.getPropertyPriority("direction")],i.setProperty("direction",e,"important"),t.prevTextDirection=s)}function Ti(t,e){void 0!==e&&(delete t.prevTextDirection,t.canvas.style.setProperty("direction",e[0],e[1]))}function Li(t){return"angle"===t?{between:J,compare:K,normalize:G}:{between:tt,compare:(t,e)=>t-e,normalize:t=>t}}function Ei({start:t,end:e,count:i,loop:s,style:n}){return{start:t%i,end:e%i,loop:s&&(e-t+1)%i==0,style:n}}function Ri(t,e,i){if(!i)return[t];const{property:s,start:n,end:o}=i,a=e.length,{compare:r,between:l,normalize:h}=Li(s),{start:c,end:d,loop:u,style:f}=function(t,e,i){const{property:s,start:n,end:o}=i,{between:a,normalize:r}=Li(s),l=e.length;let h,c,{start:d,end:u,loop:f}=t;if(f){for(d+=l,u+=l,h=0,c=l;h<c&&a(r(e[d%l][s]),n,o);++h)d--,u--;d%=l,u%=l}return u<d&&(u+=l),{start:d,end:u,loop:f,style:t.style}}(t,e,i),g=[];let p,m,x,b=!1,_=null;const y=()=>b||l(n,x,p)&&0!==r(n,x),v=()=>!b||0===r(o,p)||l(o,x,p);for(let t=c,i=c;t<=d;++t)m=e[t%a],m.skip||(p=h(m[s]),p!==x&&(b=l(p,n,o),null===_&&y()&&(_=0===r(p,n)?t:i),null!==_&&v()&&(g.push(Ei({start:_,end:t,loop:u,count:a,style:f})),_=null),i=t,x=p));return null!==_&&g.push(Ei({start:_,end:d,loop:u,count:a,style:f})),g}function Ii(t,e){const i=[],s=t.segments;for(let n=0;n<s.length;n++){const o=Ri(s[n],t.points,e);o.length&&i.push(...o)}return i}function zi(t,e){const i=t.points,s=t.options.spanGaps,n=i.length;if(!n)return[];const o=!!t._loop,{start:a,end:r}=function(t,e,i,s){let n=0,o=e-1;if(i&&!s)for(;n<e&&!t[n].skip;)n++;for(;n<e&&t[n].skip;)n++;for(n%=e,i&&(o+=n);o>n&&t[o%e].skip;)o--;return o%=e,{start:n,end:o}}(i,n,o,s);if(!0===s)return Fi(t,[{start:a,end:r,loop:o}],i,e);return Fi(t,function(t,e,i,s){const n=t.length,o=[];let a,r=e,l=t[e];for(a=e+1;a<=i;++a){const i=t[a%n];i.skip||i.stop?l.skip||(s=!1,o.push({start:e%n,end:(a-1)%n,loop:s}),e=r=i.stop?a:null):(r=a,l.skip&&(e=a)),l=i}return null!==r&&o.push({start:e%n,end:r%n,loop:s}),o}(i,a,r<a?r+n:r,!!t._fullLoop&&0===a&&r===n-1),i,e)}function Fi(t,e,i,s){return s&&s.setContext&&i?function(t,e,i,s){const n=t._chart.getContext(),o=Vi(t.options),{_datasetIndex:a,options:{spanGaps:r}}=t,l=i.length,h=[];let c=o,d=e[0].start,u=d;function f(t,e,s,n){const o=r?-1:1;if(t!==e){for(t+=l;i[t%l].skip;)t-=o;for(;i[e%l].skip;)e+=o;t%l!=e%l&&(h.push({start:t%l,end:e%l,loop:s,style:n}),c=n,d=e%l)}}for(const t of e){d=r?d:t.start;let e,o=i[d%l];for(u=d+1;u<=t.end;u++){const r=i[u%l];e=Vi(s.setContext(Ci(n,{type:"segment",p0:o,p1:r,p0DataIndex:(u-1)%l,p1DataIndex:u%l,datasetIndex:a}))),Bi(e,c)&&f(d,u-1,t.loop,c),o=r,c=e}d<u-1&&f(d,u-1,t.loop,c)}return h}(t,e,i,s):e}function Vi(t){return{backgroundColor:t.backgroundColor,borderCapStyle:t.borderCapStyle,borderDash:t.borderDash,borderDashOffset:t.borderDashOffset,borderJoinStyle:t.borderJoinStyle,borderWidth:t.borderWidth,borderColor:t.borderColor}}function Bi(t,e){if(!e)return!1;const i=[],s=function(t,e){return Zt(e)?(i.includes(e)||i.push(e),i.indexOf(e)):e};return JSON.stringify(t,s)!==JSON.stringify(e,s)}function Wi(t,e,i){return t.options.clip?t[i]:e[i]}function Ni(t,e){const i=e._clip;if(i.disabled)return!1;const s=function(t,e){const{xScale:i,yScale:s}=t;return i&&s?{left:Wi(i,e,"left"),right:Wi(i,e,"right"),top:Wi(s,e,"top"),bottom:Wi(s,e,"bottom")}:e}(e,t.chartArea);return{left:!1===i.left?0:s.left-(!0===i.left?0:i.left),right:!1===i.right?t.width:s.right+(!0===i.right?0:i.right),top:!1===i.top?0:s.top-(!0===i.top?0:i.top),bottom:!1===i.bottom?t.height:s.bottom+(!0===i.bottom?0:i.bottom)}}var Hi=Object.freeze({__proto__:null,HALF_PI:E,INFINITY:T,PI:C,PITAU:A,QUARTER_PI:R,RAD_PER_DEG:L,TAU:O,TWO_THIRDS_PI:I,_addGrace:Di,_alignPixel:Ae,_alignStartEnd:ft,_angleBetween:J,_angleDiff:K,_arrayUnique:lt,_attachContext:$e,_bezierCurveTo:Ve,_bezierInterpolation:mi,_boundSegment:Ri,_boundSegments:Ii,_capitalize:w,_computeSegments:zi,_createResolver:je,_decimalPlaces:U,_deprecated:function(t,e,i,s){void 0!==e&&console.warn(t+': "'+i+'" is deprecated. Please use "'+s+'" instead')},_descriptors:Ye,_elementsEqual:f,_factorize:W,_filterBetween:nt,_getParentNode:ge,_getStartAndCountOfVisiblePoints:pt,_int16Range:Q,_isBetween:tt,_isClickEvent:D,_isDomSupported:fe,_isPointInArea:Re,_limitValue:Z,_longestText:Oe,_lookup:et,_lookupByKey:it,_measureText:Ce,_merger:m,_mergerIf:_,_normalizeAngle:G,_parseObjectDataRadialScale:ii,_pointInLine:gi,_readValueToProps:vi,_rlookupByKey:st,_scaleRangesChanged:mt,_setMinAndMaxByKey:j,_splitKey:v,_steppedInterpolation:pi,_steppedLineTo:Fe,_textX:gt,_toLeftRightCenter:ut,_updateBezierControlPoints:hi,addRoundedRectPath:He,almostEquals:V,almostWhole:H,callback:d,clearCanvas:Te,clipArea:Ie,clone:g,color:Qt,createContext:Ci,debounce:dt,defined:k,distanceBetweenPoints:q,drawPoint:Le,drawPointLegend:Ee,each:u,easingEffects:fi,finiteOrDefault:r,fontString:function(t,e,i){return e+" "+t+"px "+i},formatNumber:ne,getAngleFromPoint:X,getDatasetClipArea:Ni,getHoverColor:te,getMaximumSize:we,getRelativePosition:ve,getRtlAdapter:Oi,getStyle:xe,isArray:n,isFinite:a,isFunction:S,isNullOrUndef:s,isNumber:N,isObject:o,isPatternOrGradient:Zt,listenArrayEvents:at,log10:z,merge:x,mergeIf:b,niceNum:B,noop:e,overrideTextDirection:Ai,readUsedSize:Pe,renderText:Ne,requestAnimFrame:ht,resolve:Pi,resolveObjectKey:M,restoreTextDirection:Ti,retinaScale:ke,setsEqual:P,sign:F,splineCurve:ai,splineCurveMonotone:ri,supportsEventListenerOptions:Se,throttled:ct,toDegrees:Y,toDimension:c,toFont:Si,toFontString:De,toLineHeight:_i,toPadding:ki,toPercentage:h,toRadians:$,toTRBL:Mi,toTRBLCorners:wi,uid:i,unclipArea:ze,unlistenArrayEvents:rt,valueOrDefault:l});function ji(t,e,i,n){const{controller:o,data:a,_sorted:r}=t,l=o._cachedMeta.iScale,h=t.dataset&&t.dataset.options?t.dataset.options.spanGaps:null;if(l&&e===l.axis&&"r"!==e&&r&&a.length){const r=l._reversePixels?st:it;if(!n){const n=r(a,e,i);if(h){const{vScale:e}=o._cachedMeta,{_parsed:i}=t,a=i.slice(0,n.lo+1).reverse().findIndex((t=>!s(t[e.axis])));n.lo-=Math.max(0,a);const r=i.slice(n.hi).findIndex((t=>!s(t[e.axis])));n.hi+=Math.max(0,r)}return n}if(o._sharedOptions){const t=a[0],s="function"==typeof t.getRange&&t.getRange(e);if(s){const t=r(a,e,i-s),n=r(a,e,i+s);return{lo:t.lo,hi:n.hi}}}}return{lo:0,hi:a.length-1}}function $i(t,e,i,s,n){const o=t.getSortedVisibleDatasetMetas(),a=i[e];for(let t=0,i=o.length;t<i;++t){const{index:i,data:r}=o[t],{lo:l,hi:h}=ji(o[t],e,a,n);for(let t=l;t<=h;++t){const e=r[t];e.skip||s(e,i,t)}}}function Yi(t,e,i,s,n){const o=[];if(!n&&!t.isPointInArea(e))return o;return $i(t,i,e,(function(i,a,r){(n||Re(i,t.chartArea,0))&&i.inRange(e.x,e.y,s)&&o.push({element:i,datasetIndex:a,index:r})}),!0),o}function Ui(t,e,i,s,n,o){let a=[];const r=function(t){const e=-1!==t.indexOf("x"),i=-1!==t.indexOf("y");return function(t,s){const n=e?Math.abs(t.x-s.x):0,o=i?Math.abs(t.y-s.y):0;return Math.sqrt(Math.pow(n,2)+Math.pow(o,2))}}(i);let l=Number.POSITIVE_INFINITY;return $i(t,i,e,(function(i,h,c){const d=i.inRange(e.x,e.y,n);if(s&&!d)return;const u=i.getCenterPoint(n);if(!(!!o||t.isPointInArea(u))&&!d)return;const f=r(e,u);f<l?(a=[{element:i,datasetIndex:h,index:c}],l=f):f===l&&a.push({element:i,datasetIndex:h,index:c})})),a}function Xi(t,e,i,s,n,o){return o||t.isPointInArea(e)?"r"!==i||s?Ui(t,e,i,s,n,o):function(t,e,i,s){let n=[];return $i(t,i,e,(function(t,i,o){const{startAngle:a,endAngle:r}=t.getProps(["startAngle","endAngle"],s),{angle:l}=X(t,{x:e.x,y:e.y});J(l,a,r)&&n.push({element:t,datasetIndex:i,index:o})})),n}(t,e,i,n):[]}function qi(t,e,i,s,n){const o=[],a="x"===i?"inXRange":"inYRange";let r=!1;return $i(t,i,e,((t,s,l)=>{t[a]&&t[a](e[i],n)&&(o.push({element:t,datasetIndex:s,index:l}),r=r||t.inRange(e.x,e.y,n))})),s&&!r?[]:o}var Ki={evaluateInteractionItems:$i,modes:{index(t,e,i,s){const n=ve(e,t),o=i.axis||"x",a=i.includeInvisible||!1,r=i.intersect?Yi(t,n,o,s,a):Xi(t,n,o,!1,s,a),l=[];return r.length?(t.getSortedVisibleDatasetMetas().forEach((t=>{const e=r[0].index,i=t.data[e];i&&!i.skip&&l.push({element:i,datasetIndex:t.index,index:e})})),l):[]},dataset(t,e,i,s){const n=ve(e,t),o=i.axis||"xy",a=i.includeInvisible||!1;let r=i.intersect?Yi(t,n,o,s,a):Xi(t,n,o,!1,s,a);if(r.length>0){const e=r[0].datasetIndex,i=t.getDatasetMeta(e).data;r=[];for(let t=0;t<i.length;++t)r.push({element:i[t],datasetIndex:e,index:t})}return r},point:(t,e,i,s)=>Yi(t,ve(e,t),i.axis||"xy",s,i.includeInvisible||!1),nearest(t,e,i,s){const n=ve(e,t),o=i.axis||"xy",a=i.includeInvisible||!1;return Xi(t,n,o,i.intersect,s,a)},x:(t,e,i,s)=>qi(t,ve(e,t),"x",i.intersect,s),y:(t,e,i,s)=>qi(t,ve(e,t),"y",i.intersect,s)}};const Gi=["left","top","right","bottom"];function Ji(t,e){return t.filter((t=>t.pos===e))}function Zi(t,e){return t.filter((t=>-1===Gi.indexOf(t.pos)&&t.box.axis===e))}function Qi(t,e){return t.sort(((t,i)=>{const s=e?i:t,n=e?t:i;return s.weight===n.weight?s.index-n.index:s.weight-n.weight}))}function ts(t,e){const i=function(t){const e={};for(const i of t){const{stack:t,pos:s,stackWeight:n}=i;if(!t||!Gi.includes(s))continue;const o=e[t]||(e[t]={count:0,placed:0,weight:0,size:0});o.count++,o.weight+=n}return e}(t),{vBoxMaxWidth:s,hBoxMaxHeight:n}=e;let o,a,r;for(o=0,a=t.length;o<a;++o){r=t[o];const{fullSize:a}=r.box,l=i[r.stack],h=l&&r.stackWeight/l.weight;r.horizontal?(r.width=h?h*s:a&&e.availableWidth,r.height=n):(r.width=s,r.height=h?h*n:a&&e.availableHeight)}return i}function es(t,e,i,s){return Math.max(t[i],e[i])+Math.max(t[s],e[s])}function is(t,e){t.top=Math.max(t.top,e.top),t.left=Math.max(t.left,e.left),t.bottom=Math.max(t.bottom,e.bottom),t.right=Math.max(t.right,e.right)}function ss(t,e,i,s){const{pos:n,box:a}=i,r=t.maxPadding;if(!o(n)){i.size&&(t[n]-=i.size);const e=s[i.stack]||{size:0,count:1};e.size=Math.max(e.size,i.horizontal?a.height:a.width),i.size=e.size/e.count,t[n]+=i.size}a.getPadding&&is(r,a.getPadding());const l=Math.max(0,e.outerWidth-es(r,t,"left","right")),h=Math.max(0,e.outerHeight-es(r,t,"top","bottom")),c=l!==t.w,d=h!==t.h;return t.w=l,t.h=h,i.horizontal?{same:c,other:d}:{same:d,other:c}}function ns(t,e){const i=e.maxPadding;function s(t){const s={left:0,top:0,right:0,bottom:0};return t.forEach((t=>{s[t]=Math.max(e[t],i[t])})),s}return s(t?["left","right"]:["top","bottom"])}function os(t,e,i,s){const n=[];let o,a,r,l,h,c;for(o=0,a=t.length,h=0;o<a;++o){r=t[o],l=r.box,l.update(r.width||e.w,r.height||e.h,ns(r.horizontal,e));const{same:a,other:d}=ss(e,i,r,s);h|=a&&n.length,c=c||d,l.fullSize||n.push(r)}return h&&os(n,e,i,s)||c}function as(t,e,i,s,n){t.top=i,t.left=e,t.right=e+s,t.bottom=i+n,t.width=s,t.height=n}function rs(t,e,i,s){const n=i.padding;let{x:o,y:a}=e;for(const r of t){const t=r.box,l=s[r.stack]||{count:1,placed:0,weight:1},h=r.stackWeight/l.weight||1;if(r.horizontal){const s=e.w*h,o=l.size||t.height;k(l.start)&&(a=l.start),t.fullSize?as(t,n.left,a,i.outerWidth-n.right-n.left,o):as(t,e.left+l.placed,a,s,o),l.start=a,l.placed+=s,a=t.bottom}else{const s=e.h*h,a=l.size||t.width;k(l.start)&&(o=l.start),t.fullSize?as(t,o,n.top,a,i.outerHeight-n.bottom-n.top):as(t,o,e.top+l.placed,a,s),l.start=o,l.placed+=s,o=t.right}}e.x=o,e.y=a}var ls={addBox(t,e){t.boxes||(t.boxes=[]),e.fullSize=e.fullSize||!1,e.position=e.position||"top",e.weight=e.weight||0,e._layers=e._layers||function(){return[{z:0,draw(t){e.draw(t)}}]},t.boxes.push(e)},removeBox(t,e){const i=t.boxes?t.boxes.indexOf(e):-1;-1!==i&&t.boxes.splice(i,1)},configure(t,e,i){e.fullSize=i.fullSize,e.position=i.position,e.weight=i.weight},update(t,e,i,s){if(!t)return;const n=ki(t.options.layout.padding),o=Math.max(e-n.width,0),a=Math.max(i-n.height,0),r=function(t){const e=function(t){const e=[];let i,s,n,o,a,r;for(i=0,s=(t||[]).length;i<s;++i)n=t[i],({position:o,options:{stack:a,stackWeight:r=1}}=n),e.push({index:i,box:n,pos:o,horizontal:n.isHorizontal(),weight:n.weight,stack:a&&o+a,stackWeight:r});return e}(t),i=Qi(e.filter((t=>t.box.fullSize)),!0),s=Qi(Ji(e,"left"),!0),n=Qi(Ji(e,"right")),o=Qi(Ji(e,"top"),!0),a=Qi(Ji(e,"bottom")),r=Zi(e,"x"),l=Zi(e,"y");return{fullSize:i,leftAndTop:s.concat(o),rightAndBottom:n.concat(l).concat(a).concat(r),chartArea:Ji(e,"chartArea"),vertical:s.concat(n).concat(l),horizontal:o.concat(a).concat(r)}}(t.boxes),l=r.vertical,h=r.horizontal;u(t.boxes,(t=>{"function"==typeof t.beforeLayout&&t.beforeLayout()}));const c=l.reduce(((t,e)=>e.box.options&&!1===e.box.options.display?t:t+1),0)||1,d=Object.freeze({outerWidth:e,outerHeight:i,padding:n,availableWidth:o,availableHeight:a,vBoxMaxWidth:o/2/c,hBoxMaxHeight:a/2}),f=Object.assign({},n);is(f,ki(s));const g=Object.assign({maxPadding:f,w:o,h:a,x:n.left,y:n.top},n),p=ts(l.concat(h),d);os(r.fullSize,g,d,p),os(l,g,d,p),os(h,g,d,p)&&os(l,g,d,p),function(t){const e=t.maxPadding;function i(i){const s=Math.max(e[i]-t[i],0);return t[i]+=s,s}t.y+=i("top"),t.x+=i("left"),i("right"),i("bottom")}(g),rs(r.leftAndTop,g,d,p),g.x+=g.w,g.y+=g.h,rs(r.rightAndBottom,g,d,p),t.chartArea={left:g.left,top:g.top,right:g.left+g.w,bottom:g.top+g.h,height:g.h,width:g.w},u(r.chartArea,(e=>{const i=e.box;Object.assign(i,t.chartArea),i.update(g.w,g.h,{left:0,top:0,right:0,bottom:0})}))}};class hs{acquireContext(t,e){}releaseContext(t){return!1}addEventListener(t,e,i){}removeEventListener(t,e,i){}getDevicePixelRatio(){return 1}getMaximumSize(t,e,i,s){return e=Math.max(0,e||t.width),i=i||t.height,{width:e,height:Math.max(0,s?Math.floor(e/s):i)}}isAttached(t){return!0}updateConfig(t){}}class cs extends hs{acquireContext(t){return t&&t.getContext&&t.getContext("2d")||null}updateConfig(t){t.options.animation=!1}}const ds="$chartjs",us={touchstart:"mousedown",touchmove:"mousemove",touchend:"mouseup",pointerenter:"mouseenter",pointerdown:"mousedown",pointermove:"mousemove",pointerup:"mouseup",pointerleave:"mouseout",pointerout:"mouseout"},fs=t=>null===t||""===t;const gs=!!Se&&{passive:!0};function ps(t,e,i){t&&t.canvas&&t.canvas.removeEventListener(e,i,gs)}function ms(t,e){for(const i of t)if(i===e||i.contains(e))return!0}function xs(t,e,i){const s=t.canvas,n=new MutationObserver((t=>{let e=!1;for(const i of t)e=e||ms(i.addedNodes,s),e=e&&!ms(i.removedNodes,s);e&&i()}));return n.observe(document,{childList:!0,subtree:!0}),n}function bs(t,e,i){const s=t.canvas,n=new MutationObserver((t=>{let e=!1;for(const i of t)e=e||ms(i.removedNodes,s),e=e&&!ms(i.addedNodes,s);e&&i()}));return n.observe(document,{childList:!0,subtree:!0}),n}const _s=new Map;let ys=0;function vs(){const t=window.devicePixelRatio;t!==ys&&(ys=t,_s.forEach(((e,i)=>{i.currentDevicePixelRatio!==t&&e()})))}function Ms(t,e,i){const s=t.canvas,n=s&&ge(s);if(!n)return;const o=ct(((t,e)=>{const s=n.clientWidth;i(t,e),s<n.clientWidth&&i()}),window),a=new ResizeObserver((t=>{const e=t[0],i=e.contentRect.width,s=e.contentRect.height;0===i&&0===s||o(i,s)}));return a.observe(n),function(t,e){_s.size||window.addEventListener("resize",vs),_s.set(t,e)}(t,o),a}function ws(t,e,i){i&&i.disconnect(),"resize"===e&&function(t){_s.delete(t),_s.size||window.removeEventListener("resize",vs)}(t)}function ks(t,e,i){const s=t.canvas,n=ct((e=>{null!==t.ctx&&i(function(t,e){const i=us[t.type]||t.type,{x:s,y:n}=ve(t,e);return{type:i,chart:e,native:t,x:void 0!==s?s:null,y:void 0!==n?n:null}}(e,t))}),t);return function(t,e,i){t&&t.addEventListener(e,i,gs)}(s,e,n),n}class Ss extends hs{acquireContext(t,e){const i=t&&t.getContext&&t.getContext("2d");return i&&i.canvas===t?(function(t,e){const i=t.style,s=t.getAttribute("height"),n=t.getAttribute("width");if(t[ds]={initial:{height:s,width:n,style:{display:i.display,height:i.height,width:i.width}}},i.display=i.display||"block",i.boxSizing=i.boxSizing||"border-box",fs(n)){const e=Pe(t,"width");void 0!==e&&(t.width=e)}if(fs(s))if(""===t.style.height)t.height=t.width/(e||2);else{const e=Pe(t,"height");void 0!==e&&(t.height=e)}}(t,e),i):null}releaseContext(t){const e=t.canvas;if(!e[ds])return!1;const i=e[ds].initial;["height","width"].forEach((t=>{const n=i[t];s(n)?e.removeAttribute(t):e.setAttribute(t,n)}));const n=i.style||{};return Object.keys(n).forEach((t=>{e.style[t]=n[t]})),e.width=e.width,delete e[ds],!0}addEventListener(t,e,i){this.removeEventListener(t,e);const s=t.$proxies||(t.$proxies={}),n={attach:xs,detach:bs,resize:Ms}[e]||ks;s[e]=n(t,e,i)}removeEventListener(t,e){const i=t.$proxies||(t.$proxies={}),s=i[e];if(!s)return;({attach:ws,detach:ws,resize:ws}[e]||ps)(t,e,s),i[e]=void 0}getDevicePixelRatio(){return window.devicePixelRatio}getMaximumSize(t,e,i,s){return we(t,e,i,s)}isAttached(t){const e=t&&ge(t);return!(!e||!e.isConnected)}}function Ps(t){return!fe()||"undefined"!=typeof OffscreenCanvas&&t instanceof OffscreenCanvas?cs:Ss}var Ds=Object.freeze({__proto__:null,BasePlatform:hs,BasicPlatform:cs,DomPlatform:Ss,_detectPlatform:Ps});const Cs="transparent",Os={boolean:(t,e,i)=>i>.5?e:t,color(t,e,i){const s=Qt(t||Cs),n=s.valid&&Qt(e||Cs);return n&&n.valid?n.mix(s,i).hexString():e},number:(t,e,i)=>t+(e-t)*i};class As{constructor(t,e,i,s){const n=e[i];s=Pi([t.to,s,n,t.from]);const o=Pi([t.from,n,s]);this._active=!0,this._fn=t.fn||Os[t.type||typeof o],this._easing=fi[t.easing]||fi.linear,this._start=Math.floor(Date.now()+(t.delay||0)),this._duration=this._total=Math.floor(t.duration),this._loop=!!t.loop,this._target=e,this._prop=i,this._from=o,this._to=s,this._promises=void 0}active(){return this._active}update(t,e,i){if(this._active){this._notify(!1);const s=this._target[this._prop],n=i-this._start,o=this._duration-n;this._start=i,this._duration=Math.floor(Math.max(o,t.duration)),this._total+=n,this._loop=!!t.loop,this._to=Pi([t.to,e,s,t.from]),this._from=Pi([t.from,s,e])}}cancel(){this._active&&(this.tick(Date.now()),this._active=!1,this._notify(!1))}tick(t){const e=t-this._start,i=this._duration,s=this._prop,n=this._from,o=this._loop,a=this._to;let r;if(this._active=n!==a&&(o||e<i),!this._active)return this._target[s]=a,void this._notify(!0);e<0?this._target[s]=n:(r=e/i%2,r=o&&r>1?2-r:r,r=this._easing(Math.min(1,Math.max(0,r))),this._target[s]=this._fn(n,a,r))}wait(){const t=this._promises||(this._promises=[]);return new Promise(((e,i)=>{t.push({res:e,rej:i})}))}_notify(t){const e=t?"res":"rej",i=this._promises||[];for(let t=0;t<i.length;t++)i[t][e]()}}class Ts{constructor(t,e){this._chart=t,this._properties=new Map,this.configure(e)}configure(t){if(!o(t))return;const e=Object.keys(ue.animation),i=this._properties;Object.getOwnPropertyNames(t).forEach((s=>{const a=t[s];if(!o(a))return;const r={};for(const t of e)r[t]=a[t];(n(a.properties)&&a.properties||[s]).forEach((t=>{t!==s&&i.has(t)||i.set(t,r)}))}))}_animateOptions(t,e){const i=e.options,s=function(t,e){if(!e)return;let i=t.options;if(!i)return void(t.options=e);i.$shared&&(t.options=i=Object.assign({},i,{$shared:!1,$animations:{}}));return i}(t,i);if(!s)return[];const n=this._createAnimations(s,i);return i.$shared&&function(t,e){const i=[],s=Object.keys(e);for(let e=0;e<s.length;e++){const n=t[s[e]];n&&n.active()&&i.push(n.wait())}return Promise.all(i)}(t.options.$animations,i).then((()=>{t.options=i}),(()=>{})),n}_createAnimations(t,e){const i=this._properties,s=[],n=t.$animations||(t.$animations={}),o=Object.keys(e),a=Date.now();let r;for(r=o.length-1;r>=0;--r){const l=o[r];if("$"===l.charAt(0))continue;if("options"===l){s.push(...this._animateOptions(t,e));continue}const h=e[l];let c=n[l];const d=i.get(l);if(c){if(d&&c.active()){c.update(d,h,a);continue}c.cancel()}d&&d.duration?(n[l]=c=new As(d,t,l,h),s.push(c)):t[l]=h}return s}update(t,e){if(0===this._properties.size)return void Object.assign(t,e);const i=this._createAnimations(t,e);return i.length?(bt.add(this._chart,i),!0):void 0}}function Ls(t,e){const i=t&&t.options||{},s=i.reverse,n=void 0===i.min?e:0,o=void 0===i.max?e:0;return{start:s?o:n,end:s?n:o}}function Es(t,e){const i=[],s=t._getSortedDatasetMetas(e);let n,o;for(n=0,o=s.length;n<o;++n)i.push(s[n].index);return i}function Rs(t,e,i,s={}){const n=t.keys,o="single"===s.mode;let r,l,h,c;if(null===e)return;let d=!1;for(r=0,l=n.length;r<l;++r){if(h=+n[r],h===i){if(d=!0,s.all)continue;break}c=t.values[h],a(c)&&(o||0===e||F(e)===F(c))&&(e+=c)}return d||s.all?e:0}function Is(t,e){const i=t&&t.options.stacked;return i||void 0===i&&void 0!==e.stack}function zs(t,e,i){const s=t[e]||(t[e]={});return s[i]||(s[i]={})}function Fs(t,e,i,s){for(const n of e.getMatchingVisibleMetas(s).reverse()){const e=t[n.index];if(i&&e>0||!i&&e<0)return n.index}return null}function Vs(t,e){const{chart:i,_cachedMeta:s}=t,n=i._stacks||(i._stacks={}),{iScale:o,vScale:a,index:r}=s,l=o.axis,h=a.axis,c=function(t,e,i){return`${t.id}.${e.id}.${i.stack||i.type}`}(o,a,s),d=e.length;let u;for(let t=0;t<d;++t){const i=e[t],{[l]:o,[h]:d}=i;u=(i._stacks||(i._stacks={}))[h]=zs(n,c,o),u[r]=d,u._top=Fs(u,a,!0,s.type),u._bottom=Fs(u,a,!1,s.type);(u._visualValues||(u._visualValues={}))[r]=d}}function Bs(t,e){const i=t.scales;return Object.keys(i).filter((t=>i[t].axis===e)).shift()}function Ws(t,e){const i=t.controller.index,s=t.vScale&&t.vScale.axis;if(s){e=e||t._parsed;for(const t of e){const e=t._stacks;if(!e||void 0===e[s]||void 0===e[s][i])return;delete e[s][i],void 0!==e[s]._visualValues&&void 0!==e[s]._visualValues[i]&&delete e[s]._visualValues[i]}}}const Ns=t=>"reset"===t||"none"===t,Hs=(t,e)=>e?t:Object.assign({},t);class js{static defaults={};static datasetElementType=null;static dataElementType=null;constructor(t,e){this.chart=t,this._ctx=t.ctx,this.index=e,this._cachedDataOpts={},this._cachedMeta=this.getMeta(),this._type=this._cachedMeta.type,this.options=void 0,this._parsing=!1,this._data=void 0,this._objectData=void 0,this._sharedOptions=void 0,this._drawStart=void 0,this._drawCount=void 0,this.enableOptionSharing=!1,this.supportsDecimation=!1,this.$context=void 0,this._syncList=[],this.datasetElementType=new.target.datasetElementType,this.dataElementType=new.target.dataElementType,this.initialize()}initialize(){const t=this._cachedMeta;this.configure(),this.linkScales(),t._stacked=Is(t.vScale,t),this.addElements(),this.options.fill&&!this.chart.isPluginEnabled("filler")&&console.warn("Tried to use the 'fill' option without the 'Filler' plugin enabled. Please import and register the 'Filler' plugin and make sure it is not disabled in the options")}updateIndex(t){this.index!==t&&Ws(this._cachedMeta),this.index=t}linkScales(){const t=this.chart,e=this._cachedMeta,i=this.getDataset(),s=(t,e,i,s)=>"x"===t?e:"r"===t?s:i,n=e.xAxisID=l(i.xAxisID,Bs(t,"x")),o=e.yAxisID=l(i.yAxisID,Bs(t,"y")),a=e.rAxisID=l(i.rAxisID,Bs(t,"r")),r=e.indexAxis,h=e.iAxisID=s(r,n,o,a),c=e.vAxisID=s(r,o,n,a);e.xScale=this.getScaleForId(n),e.yScale=this.getScaleForId(o),e.rScale=this.getScaleForId(a),e.iScale=this.getScaleForId(h),e.vScale=this.getScaleForId(c)}getDataset(){return this.chart.data.datasets[this.index]}getMeta(){return this.chart.getDatasetMeta(this.index)}getScaleForId(t){return this.chart.scales[t]}_getOtherScale(t){const e=this._cachedMeta;return t===e.iScale?e.vScale:e.iScale}reset(){this._update("reset")}_destroy(){const t=this._cachedMeta;this._data&&rt(this._data,this),t._stacked&&Ws(t)}_dataCheck(){const t=this.getDataset(),e=t.data||(t.data=[]),i=this._data;if(o(e)){const t=this._cachedMeta;this._data=function(t,e){const{iScale:i,vScale:s}=e,n="x"===i.axis?"x":"y",o="x"===s.axis?"x":"y",a=Object.keys(t),r=new Array(a.length);let l,h,c;for(l=0,h=a.length;l<h;++l)c=a[l],r[l]={[n]:c,[o]:t[c]};return r}(e,t)}else if(i!==e){if(i){rt(i,this);const t=this._cachedMeta;Ws(t),t._parsed=[]}e&&Object.isExtensible(e)&&at(e,this),this._syncList=[],this._data=e}}addElements(){const t=this._cachedMeta;this._dataCheck(),this.datasetElementType&&(t.dataset=new this.datasetElementType)}buildOrUpdateElements(t){const e=this._cachedMeta,i=this.getDataset();let s=!1;this._dataCheck();const n=e._stacked;e._stacked=Is(e.vScale,e),e.stack!==i.stack&&(s=!0,Ws(e),e.stack=i.stack),this._resyncElements(t),(s||n!==e._stacked)&&(Vs(this,e._parsed),e._stacked=Is(e.vScale,e))}configure(){const t=this.chart.config,e=t.datasetScopeKeys(this._type),i=t.getOptionScopes(this.getDataset(),e,!0);this.options=t.createResolver(i,this.getContext()),this._parsing=this.options.parsing,this._cachedDataOpts={}}parse(t,e){const{_cachedMeta:i,_data:s}=this,{iScale:a,_stacked:r}=i,l=a.axis;let h,c,d,u=0===t&&e===s.length||i._sorted,f=t>0&&i._parsed[t-1];if(!1===this._parsing)i._parsed=s,i._sorted=!0,d=s;else{d=n(s[t])?this.parseArrayData(i,s,t,e):o(s[t])?this.parseObjectData(i,s,t,e):this.parsePrimitiveData(i,s,t,e);const a=()=>null===c[l]||f&&c[l]<f[l];for(h=0;h<e;++h)i._parsed[h+t]=c=d[h],u&&(a()&&(u=!1),f=c);i._sorted=u}r&&Vs(this,d)}parsePrimitiveData(t,e,i,s){const{iScale:n,vScale:o}=t,a=n.axis,r=o.axis,l=n.getLabels(),h=n===o,c=new Array(s);let d,u,f;for(d=0,u=s;d<u;++d)f=d+i,c[d]={[a]:h||n.parse(l[f],f),[r]:o.parse(e[f],f)};return c}parseArrayData(t,e,i,s){const{xScale:n,yScale:o}=t,a=new Array(s);let r,l,h,c;for(r=0,l=s;r<l;++r)h=r+i,c=e[h],a[r]={x:n.parse(c[0],h),y:o.parse(c[1],h)};return a}parseObjectData(t,e,i,s){const{xScale:n,yScale:o}=t,{xAxisKey:a="x",yAxisKey:r="y"}=this._parsing,l=new Array(s);let h,c,d,u;for(h=0,c=s;h<c;++h)d=h+i,u=e[d],l[h]={x:n.parse(M(u,a),d),y:o.parse(M(u,r),d)};return l}getParsed(t){return this._cachedMeta._parsed[t]}getDataElement(t){return this._cachedMeta.data[t]}applyStack(t,e,i){const s=this.chart,n=this._cachedMeta,o=e[t.axis];return Rs({keys:Es(s,!0),values:e._stacks[t.axis]._visualValues},o,n.index,{mode:i})}updateRangeFromParsed(t,e,i,s){const n=i[e.axis];let o=null===n?NaN:n;const a=s&&i._stacks[e.axis];s&&a&&(s.values=a,o=Rs(s,n,this._cachedMeta.index)),t.min=Math.min(t.min,o),t.max=Math.max(t.max,o)}getMinMax(t,e){const i=this._cachedMeta,s=i._parsed,n=i._sorted&&t===i.iScale,o=s.length,r=this._getOtherScale(t),l=((t,e,i)=>t&&!e.hidden&&e._stacked&&{keys:Es(i,!0),values:null})(e,i,this.chart),h={min:Number.POSITIVE_INFINITY,max:Number.NEGATIVE_INFINITY},{min:c,max:d}=function(t){const{min:e,max:i,minDefined:s,maxDefined:n}=t.getUserBounds();return{min:s?e:Number.NEGATIVE_INFINITY,max:n?i:Number.POSITIVE_INFINITY}}(r);let u,f;function g(){f=s[u];const e=f[r.axis];return!a(f[t.axis])||c>e||d<e}for(u=0;u<o&&(g()||(this.updateRangeFromParsed(h,t,f,l),!n));++u);if(n)for(u=o-1;u>=0;--u)if(!g()){this.updateRangeFromParsed(h,t,f,l);break}return h}getAllParsedValues(t){const e=this._cachedMeta._parsed,i=[];let s,n,o;for(s=0,n=e.length;s<n;++s)o=e[s][t.axis],a(o)&&i.push(o);return i}getMaxOverflow(){return!1}getLabelAndValue(t){const e=this._cachedMeta,i=e.iScale,s=e.vScale,n=this.getParsed(t);return{label:i?""+i.getLabelForValue(n[i.axis]):"",value:s?""+s.getLabelForValue(n[s.axis]):""}}_update(t){const e=this._cachedMeta;this.update(t||"default"),e._clip=function(t){let e,i,s,n;return o(t)?(e=t.top,i=t.right,s=t.bottom,n=t.left):e=i=s=n=t,{top:e,right:i,bottom:s,left:n,disabled:!1===t}}(l(this.options.clip,function(t,e,i){if(!1===i)return!1;const s=Ls(t,i),n=Ls(e,i);return{top:n.end,right:s.end,bottom:n.start,left:s.start}}(e.xScale,e.yScale,this.getMaxOverflow())))}update(t){}draw(){const t=this._ctx,e=this.chart,i=this._cachedMeta,s=i.data||[],n=e.chartArea,o=[],a=this._drawStart||0,r=this._drawCount||s.length-a,l=this.options.drawActiveElementsOnTop;let h;for(i.dataset&&i.dataset.draw(t,n,a,r),h=a;h<a+r;++h){const e=s[h];e.hidden||(e.active&&l?o.push(e):e.draw(t,n))}for(h=0;h<o.length;++h)o[h].draw(t,n)}getStyle(t,e){const i=e?"active":"default";return void 0===t&&this._cachedMeta.dataset?this.resolveDatasetElementOptions(i):this.resolveDataElementOptions(t||0,i)}getContext(t,e,i){const s=this.getDataset();let n;if(t>=0&&t<this._cachedMeta.data.length){const e=this._cachedMeta.data[t];n=e.$context||(e.$context=function(t,e,i){return Ci(t,{active:!1,dataIndex:e,parsed:void 0,raw:void 0,element:i,index:e,mode:"default",type:"data"})}(this.getContext(),t,e)),n.parsed=this.getParsed(t),n.raw=s.data[t],n.index=n.dataIndex=t}else n=this.$context||(this.$context=function(t,e){return Ci(t,{active:!1,dataset:void 0,datasetIndex:e,index:e,mode:"default",type:"dataset"})}(this.chart.getContext(),this.index)),n.dataset=s,n.index=n.datasetIndex=this.index;return n.active=!!e,n.mode=i,n}resolveDatasetElementOptions(t){return this._resolveElementOptions(this.datasetElementType.id,t)}resolveDataElementOptions(t,e){return this._resolveElementOptions(this.dataElementType.id,e,t)}_resolveElementOptions(t,e="default",i){const s="active"===e,n=this._cachedDataOpts,o=t+"-"+e,a=n[o],r=this.enableOptionSharing&&k(i);if(a)return Hs(a,r);const l=this.chart.config,h=l.datasetElementScopeKeys(this._type,t),c=s?[`${t}Hover`,"hover",t,""]:[t,""],d=l.getOptionScopes(this.getDataset(),h),u=Object.keys(ue.elements[t]),f=l.resolveNamedOptions(d,u,(()=>this.getContext(i,s,e)),c);return f.$shared&&(f.$shared=r,n[o]=Object.freeze(Hs(f,r))),f}_resolveAnimations(t,e,i){const s=this.chart,n=this._cachedDataOpts,o=`animation-${e}`,a=n[o];if(a)return a;let r;if(!1!==s.options.animation){const s=this.chart.config,n=s.datasetAnimationScopeKeys(this._type,e),o=s.getOptionScopes(this.getDataset(),n);r=s.createResolver(o,this.getContext(t,i,e))}const l=new Ts(s,r&&r.animations);return r&&r._cacheable&&(n[o]=Object.freeze(l)),l}getSharedOptions(t){if(t.$shared)return this._sharedOptions||(this._sharedOptions=Object.assign({},t))}includeOptions(t,e){return!e||Ns(t)||this.chart._animationsDisabled}_getSharedOptions(t,e){const i=this.resolveDataElementOptions(t,e),s=this._sharedOptions,n=this.getSharedOptions(i),o=this.includeOptions(e,n)||n!==s;return this.updateSharedOptions(n,e,i),{sharedOptions:n,includeOptions:o}}updateElement(t,e,i,s){Ns(s)?Object.assign(t,i):this._resolveAnimations(e,s).update(t,i)}updateSharedOptions(t,e,i){t&&!Ns(e)&&this._resolveAnimations(void 0,e).update(t,i)}_setStyle(t,e,i,s){t.active=s;const n=this.getStyle(e,s);this._resolveAnimations(e,i,s).update(t,{options:!s&&this.getSharedOptions(n)||n})}removeHoverStyle(t,e,i){this._setStyle(t,i,"active",!1)}setHoverStyle(t,e,i){this._setStyle(t,i,"active",!0)}_removeDatasetHoverStyle(){const t=this._cachedMeta.dataset;t&&this._setStyle(t,void 0,"active",!1)}_setDatasetHoverStyle(){const t=this._cachedMeta.dataset;t&&this._setStyle(t,void 0,"active",!0)}_resyncElements(t){const e=this._data,i=this._cachedMeta.data;for(const[t,e,i]of this._syncList)this[t](e,i);this._syncList=[];const s=i.length,n=e.length,o=Math.min(n,s);o&&this.parse(0,o),n>s?this._insertElements(s,n-s,t):n<s&&this._removeElements(n,s-n)}_insertElements(t,e,i=!0){const s=this._cachedMeta,n=s.data,o=t+e;let a;const r=t=>{for(t.length+=e,a=t.length-1;a>=o;a--)t[a]=t[a-e]};for(r(n),a=t;a<o;++a)n[a]=new this.dataElementType;this._parsing&&r(s._parsed),this.parse(t,e),i&&this.updateElements(n,t,e,"reset")}updateElements(t,e,i,s){}_removeElements(t,e){const i=this._cachedMeta;if(this._parsing){const s=i._parsed.splice(t,e);i._stacked&&Ws(i,s)}i.data.splice(t,e)}_sync(t){if(this._parsing)this._syncList.push(t);else{const[e,i,s]=t;this[e](i,s)}this.chart._dataChanges.push([this.index,...t])}_onDataPush(){const t=arguments.length;this._sync(["_insertElements",this.getDataset().data.length-t,t])}_onDataPop(){this._sync(["_removeElements",this._cachedMeta.data.length-1,1])}_onDataShift(){this._sync(["_removeElements",0,1])}_onDataSplice(t,e){e&&this._sync(["_removeElements",t,e]);const i=arguments.length-2;i&&this._sync(["_insertElements",t,i])}_onDataUnshift(){this._sync(["_insertElements",0,arguments.length])}}class $s{static defaults={};static defaultRoutes=void 0;x;y;active=!1;options;$animations;tooltipPosition(t){const{x:e,y:i}=this.getProps(["x","y"],t);return{x:e,y:i}}hasValue(){return N(this.x)&&N(this.y)}getProps(t,e){const i=this.$animations;if(!e||!i)return this;const s={};return t.forEach((t=>{s[t]=i[t]&&i[t].active()?i[t]._to:this[t]})),s}}function Ys(t,e){const i=t.options.ticks,n=function(t){const e=t.options.offset,i=t._tickSize(),s=t._length/i+(e?0:1),n=t._maxLength/i;return Math.floor(Math.min(s,n))}(t),o=Math.min(i.maxTicksLimit||n,n),a=i.major.enabled?function(t){const e=[];let i,s;for(i=0,s=t.length;i<s;i++)t[i].major&&e.push(i);return e}(e):[],r=a.length,l=a[0],h=a[r-1],c=[];if(r>o)return function(t,e,i,s){let n,o=0,a=i[0];for(s=Math.ceil(s),n=0;n<t.length;n++)n===a&&(e.push(t[n]),o++,a=i[o*s])}(e,c,a,r/o),c;const d=function(t,e,i){const s=function(t){const e=t.length;let i,s;if(e<2)return!1;for(s=t[0],i=1;i<e;++i)if(t[i]-t[i-1]!==s)return!1;return s}(t),n=e.length/i;if(!s)return Math.max(n,1);const o=W(s);for(let t=0,e=o.length-1;t<e;t++){const e=o[t];if(e>n)return e}return Math.max(n,1)}(a,e,o);if(r>0){let t,i;const n=r>1?Math.round((h-l)/(r-1)):null;for(Us(e,c,d,s(n)?0:l-n,l),t=0,i=r-1;t<i;t++)Us(e,c,d,a[t],a[t+1]);return Us(e,c,d,h,s(n)?e.length:h+n),c}return Us(e,c,d),c}function Us(t,e,i,s,n){const o=l(s,0),a=Math.min(l(n,t.length),t.length);let r,h,c,d=0;for(i=Math.ceil(i),n&&(r=n-s,i=r/Math.floor(r/i)),c=o;c<0;)d++,c=Math.round(o+d*i);for(h=Math.max(o,0);h<a;h++)h===c&&(e.push(t[h]),d++,c=Math.round(o+d*i))}const Xs=(t,e,i)=>"top"===e||"left"===e?t[e]+i:t[e]-i,qs=(t,e)=>Math.min(e||t,t);function Ks(t,e){const i=[],s=t.length/e,n=t.length;let o=0;for(;o<n;o+=s)i.push(t[Math.floor(o)]);return i}function Gs(t,e,i){const s=t.ticks.length,n=Math.min(e,s-1),o=t._startPixel,a=t._endPixel,r=1e-6;let l,h=t.getPixelForTick(n);if(!(i&&(l=1===s?Math.max(h-o,a-h):0===e?(t.getPixelForTick(1)-h)/2:(h-t.getPixelForTick(n-1))/2,h+=n<e?l:-l,h<o-r||h>a+r)))return h}function Js(t){return t.drawTicks?t.tickLength:0}function Zs(t,e){if(!t.display)return 0;const i=Si(t.font,e),s=ki(t.padding);return(n(t.text)?t.text.length:1)*i.lineHeight+s.height}function Qs(t,e,i){let s=ut(t);return(i&&"right"!==e||!i&&"right"===e)&&(s=(t=>"left"===t?"right":"right"===t?"left":t)(s)),s}class tn extends $s{constructor(t){super(),this.id=t.id,this.type=t.type,this.options=void 0,this.ctx=t.ctx,this.chart=t.chart,this.top=void 0,this.bottom=void 0,this.left=void 0,this.right=void 0,this.width=void 0,this.height=void 0,this._margins={left:0,right:0,top:0,bottom:0},this.maxWidth=void 0,this.maxHeight=void 0,this.paddingTop=void 0,this.paddingBottom=void 0,this.paddingLeft=void 0,this.paddingRight=void 0,this.axis=void 0,this.labelRotation=void 0,this.min=void 0,this.max=void 0,this._range=void 0,this.ticks=[],this._gridLineItems=null,this._labelItems=null,this._labelSizes=null,this._length=0,this._maxLength=0,this._longestTextCache={},this._startPixel=void 0,this._endPixel=void 0,this._reversePixels=!1,this._userMax=void 0,this._userMin=void 0,this._suggestedMax=void 0,this._suggestedMin=void 0,this._ticksLength=0,this._borderValue=0,this._cache={},this._dataLimitsCached=!1,this.$context=void 0}init(t){this.options=t.setContext(this.getContext()),this.axis=t.axis,this._userMin=this.parse(t.min),this._userMax=this.parse(t.max),this._suggestedMin=this.parse(t.suggestedMin),this._suggestedMax=this.parse(t.suggestedMax)}parse(t,e){return t}getUserBounds(){let{_userMin:t,_userMax:e,_suggestedMin:i,_suggestedMax:s}=this;return t=r(t,Number.POSITIVE_INFINITY),e=r(e,Number.NEGATIVE_INFINITY),i=r(i,Number.POSITIVE_INFINITY),s=r(s,Number.NEGATIVE_INFINITY),{min:r(t,i),max:r(e,s),minDefined:a(t),maxDefined:a(e)}}getMinMax(t){let e,{min:i,max:s,minDefined:n,maxDefined:o}=this.getUserBounds();if(n&&o)return{min:i,max:s};const a=this.getMatchingVisibleMetas();for(let r=0,l=a.length;r<l;++r)e=a[r].controller.getMinMax(this,t),n||(i=Math.min(i,e.min)),o||(s=Math.max(s,e.max));return i=o&&i>s?s:i,s=n&&i>s?i:s,{min:r(i,r(s,i)),max:r(s,r(i,s))}}getPadding(){return{left:this.paddingLeft||0,top:this.paddingTop||0,right:this.paddingRight||0,bottom:this.paddingBottom||0}}getTicks(){return this.ticks}getLabels(){const t=this.chart.data;return this.options.labels||(this.isHorizontal()?t.xLabels:t.yLabels)||t.labels||[]}getLabelItems(t=this.chart.chartArea){return this._labelItems||(this._labelItems=this._computeLabelItems(t))}beforeLayout(){this._cache={},this._dataLimitsCached=!1}beforeUpdate(){d(this.options.beforeUpdate,[this])}update(t,e,i){const{beginAtZero:s,grace:n,ticks:o}=this.options,a=o.sampleSize;this.beforeUpdate(),this.maxWidth=t,this.maxHeight=e,this._margins=i=Object.assign({left:0,right:0,top:0,bottom:0},i),this.ticks=null,this._labelSizes=null,this._gridLineItems=null,this._labelItems=null,this.beforeSetDimensions(),this.setDimensions(),this.afterSetDimensions(),this._maxLength=this.isHorizontal()?this.width+i.left+i.right:this.height+i.top+i.bottom,this._dataLimitsCached||(this.beforeDataLimits(),this.determineDataLimits(),this.afterDataLimits(),this._range=Di(this,n,s),this._dataLimitsCached=!0),this.beforeBuildTicks(),this.ticks=this.buildTicks()||[],this.afterBuildTicks();const r=a<this.ticks.length;this._convertTicksToLabels(r?Ks(this.ticks,a):this.ticks),this.configure(),this.beforeCalculateLabelRotation(),this.calculateLabelRotation(),this.afterCalculateLabelRotation(),o.display&&(o.autoSkip||"auto"===o.source)&&(this.ticks=Ys(this,this.ticks),this._labelSizes=null,this.afterAutoSkip()),r&&this._convertTicksToLabels(this.ticks),this.beforeFit(),this.fit(),this.afterFit(),this.afterUpdate()}configure(){let t,e,i=this.options.reverse;this.isHorizontal()?(t=this.left,e=this.right):(t=this.top,e=this.bottom,i=!i),this._startPixel=t,this._endPixel=e,this._reversePixels=i,this._length=e-t,this._alignToPixels=this.options.alignToPixels}afterUpdate(){d(this.options.afterUpdate,[this])}beforeSetDimensions(){d(this.options.beforeSetDimensions,[this])}setDimensions(){this.isHorizontal()?(this.width=this.maxWidth,this.left=0,this.right=this.width):(this.height=this.maxHeight,this.top=0,this.bottom=this.height),this.paddingLeft=0,this.paddingTop=0,this.paddingRight=0,this.paddingBottom=0}afterSetDimensions(){d(this.options.afterSetDimensions,[this])}_callHooks(t){this.chart.notifyPlugins(t,this.getContext()),d(this.options[t],[this])}beforeDataLimits(){this._callHooks("beforeDataLimits")}determineDataLimits(){}afterDataLimits(){this._callHooks("afterDataLimits")}beforeBuildTicks(){this._callHooks("beforeBuildTicks")}buildTicks(){return[]}afterBuildTicks(){this._callHooks("afterBuildTicks")}beforeTickToLabelConversion(){d(this.options.beforeTickToLabelConversion,[this])}generateTickLabels(t){const e=this.options.ticks;let i,s,n;for(i=0,s=t.length;i<s;i++)n=t[i],n.label=d(e.callback,[n.value,i,t],this)}afterTickToLabelConversion(){d(this.options.afterTickToLabelConversion,[this])}beforeCalculateLabelRotation(){d(this.options.beforeCalculateLabelRotation,[this])}calculateLabelRotation(){const t=this.options,e=t.ticks,i=qs(this.ticks.length,t.ticks.maxTicksLimit),s=e.minRotation||0,n=e.maxRotation;let o,a,r,l=s;if(!this._isVisible()||!e.display||s>=n||i<=1||!this.isHorizontal())return void(this.labelRotation=s);const h=this._getLabelSizes(),c=h.widest.width,d=h.highest.height,u=Z(this.chart.width-c,0,this.maxWidth);o=t.offset?this.maxWidth/i:u/(i-1),c+6>o&&(o=u/(i-(t.offset?.5:1)),a=this.maxHeight-Js(t.grid)-e.padding-Zs(t.title,this.chart.options.font),r=Math.sqrt(c*c+d*d),l=Y(Math.min(Math.asin(Z((h.highest.height+6)/o,-1,1)),Math.asin(Z(a/r,-1,1))-Math.asin(Z(d/r,-1,1)))),l=Math.max(s,Math.min(n,l))),this.labelRotation=l}afterCalculateLabelRotation(){d(this.options.afterCalculateLabelRotation,[this])}afterAutoSkip(){}beforeFit(){d(this.options.beforeFit,[this])}fit(){const t={width:0,height:0},{chart:e,options:{ticks:i,title:s,grid:n}}=this,o=this._isVisible(),a=this.isHorizontal();if(o){const o=Zs(s,e.options.font);if(a?(t.width=this.maxWidth,t.height=Js(n)+o):(t.height=this.maxHeight,t.width=Js(n)+o),i.display&&this.ticks.length){const{first:e,last:s,widest:n,highest:o}=this._getLabelSizes(),r=2*i.padding,l=$(this.labelRotation),h=Math.cos(l),c=Math.sin(l);if(a){const e=i.mirror?0:c*n.width+h*o.height;t.height=Math.min(this.maxHeight,t.height+e+r)}else{const e=i.mirror?0:h*n.width+c*o.height;t.width=Math.min(this.maxWidth,t.width+e+r)}this._calculatePadding(e,s,c,h)}}this._handleMargins(),a?(this.width=this._length=e.width-this._margins.left-this._margins.right,this.height=t.height):(this.width=t.width,this.height=this._length=e.height-this._margins.top-this._margins.bottom)}_calculatePadding(t,e,i,s){const{ticks:{align:n,padding:o},position:a}=this.options,r=0!==this.labelRotation,l="top"!==a&&"x"===this.axis;if(this.isHorizontal()){const a=this.getPixelForTick(0)-this.left,h=this.right-this.getPixelForTick(this.ticks.length-1);let c=0,d=0;r?l?(c=s*t.width,d=i*e.height):(c=i*t.height,d=s*e.width):"start"===n?d=e.width:"end"===n?c=t.width:"inner"!==n&&(c=t.width/2,d=e.width/2),this.paddingLeft=Math.max((c-a+o)*this.width/(this.width-a),0),this.paddingRight=Math.max((d-h+o)*this.width/(this.width-h),0)}else{let i=e.height/2,s=t.height/2;"start"===n?(i=0,s=t.height):"end"===n&&(i=e.height,s=0),this.paddingTop=i+o,this.paddingBottom=s+o}}_handleMargins(){this._margins&&(this._margins.left=Math.max(this.paddingLeft,this._margins.left),this._margins.top=Math.max(this.paddingTop,this._margins.top),this._margins.right=Math.max(this.paddingRight,this._margins.right),this._margins.bottom=Math.max(this.paddingBottom,this._margins.bottom))}afterFit(){d(this.options.afterFit,[this])}isHorizontal(){const{axis:t,position:e}=this.options;return"top"===e||"bottom"===e||"x"===t}isFullSize(){return this.options.fullSize}_convertTicksToLabels(t){let e,i;for(this.beforeTickToLabelConversion(),this.generateTickLabels(t),e=0,i=t.length;e<i;e++)s(t[e].label)&&(t.splice(e,1),i--,e--);this.afterTickToLabelConversion()}_getLabelSizes(){let t=this._labelSizes;if(!t){const e=this.options.ticks.sampleSize;let i=this.ticks;e<i.length&&(i=Ks(i,e)),this._labelSizes=t=this._computeLabelSizes(i,i.length,this.options.ticks.maxTicksLimit)}return t}_computeLabelSizes(t,e,i){const{ctx:o,_longestTextCache:a}=this,r=[],l=[],h=Math.floor(e/qs(e,i));let c,d,f,g,p,m,x,b,_,y,v,M=0,w=0;for(c=0;c<e;c+=h){if(g=t[c].label,p=this._resolveTickFontOptions(c),o.font=m=p.string,x=a[m]=a[m]||{data:{},gc:[]},b=p.lineHeight,_=y=0,s(g)||n(g)){if(n(g))for(d=0,f=g.length;d<f;++d)v=g[d],s(v)||n(v)||(_=Ce(o,x.data,x.gc,_,v),y+=b)}else _=Ce(o,x.data,x.gc,_,g),y=b;r.push(_),l.push(y),M=Math.max(_,M),w=Math.max(y,w)}!function(t,e){u(t,(t=>{const i=t.gc,s=i.length/2;let n;if(s>e){for(n=0;n<s;++n)delete t.data[i[n]];i.splice(0,s)}}))}(a,e);const k=r.indexOf(M),S=l.indexOf(w),P=t=>({width:r[t]||0,height:l[t]||0});return{first:P(0),last:P(e-1),widest:P(k),highest:P(S),widths:r,heights:l}}getLabelForValue(t){return t}getPixelForValue(t,e){return NaN}getValueForPixel(t){}getPixelForTick(t){const e=this.ticks;return t<0||t>e.length-1?null:this.getPixelForValue(e[t].value)}getPixelForDecimal(t){this._reversePixels&&(t=1-t);const e=this._startPixel+t*this._length;return Q(this._alignToPixels?Ae(this.chart,e,0):e)}getDecimalForPixel(t){const e=(t-this._startPixel)/this._length;return this._reversePixels?1-e:e}getBasePixel(){return this.getPixelForValue(this.getBaseValue())}getBaseValue(){const{min:t,max:e}=this;return t<0&&e<0?e:t>0&&e>0?t:0}getContext(t){const e=this.ticks||[];if(t>=0&&t<e.length){const i=e[t];return i.$context||(i.$context=function(t,e,i){return Ci(t,{tick:i,index:e,type:"tick"})}(this.getContext(),t,i))}return this.$context||(this.$context=Ci(this.chart.getContext(),{scale:this,type:"scale"}))}_tickSize(){const t=this.options.ticks,e=$(this.labelRotation),i=Math.abs(Math.cos(e)),s=Math.abs(Math.sin(e)),n=this._getLabelSizes(),o=t.autoSkipPadding||0,a=n?n.widest.width+o:0,r=n?n.highest.height+o:0;return this.isHorizontal()?r*i>a*s?a/i:r/s:r*s<a*i?r/i:a/s}_isVisible(){const t=this.options.display;return"auto"!==t?!!t:this.getMatchingVisibleMetas().length>0}_computeGridLineItems(t){const e=this.axis,i=this.chart,s=this.options,{grid:n,position:a,border:r}=s,h=n.offset,c=this.isHorizontal(),d=this.ticks.length+(h?1:0),u=Js(n),f=[],g=r.setContext(this.getContext()),p=g.display?g.width:0,m=p/2,x=function(t){return Ae(i,t,p)};let b,_,y,v,M,w,k,S,P,D,C,O;if("top"===a)b=x(this.bottom),w=this.bottom-u,S=b-m,D=x(t.top)+m,O=t.bottom;else if("bottom"===a)b=x(this.top),D=t.top,O=x(t.bottom)-m,w=b+m,S=this.top+u;else if("left"===a)b=x(this.right),M=this.right-u,k=b-m,P=x(t.left)+m,C=t.right;else if("right"===a)b=x(this.left),P=t.left,C=x(t.right)-m,M=b+m,k=this.left+u;else if("x"===e){if("center"===a)b=x((t.top+t.bottom)/2+.5);else if(o(a)){const t=Object.keys(a)[0],e=a[t];b=x(this.chart.scales[t].getPixelForValue(e))}D=t.top,O=t.bottom,w=b+m,S=w+u}else if("y"===e){if("center"===a)b=x((t.left+t.right)/2);else if(o(a)){const t=Object.keys(a)[0],e=a[t];b=x(this.chart.scales[t].getPixelForValue(e))}M=b-m,k=M-u,P=t.left,C=t.right}const A=l(s.ticks.maxTicksLimit,d),T=Math.max(1,Math.ceil(d/A));for(_=0;_<d;_+=T){const t=this.getContext(_),e=n.setContext(t),s=r.setContext(t),o=e.lineWidth,a=e.color,l=s.dash||[],d=s.dashOffset,u=e.tickWidth,g=e.tickColor,p=e.tickBorderDash||[],m=e.tickBorderDashOffset;y=Gs(this,_,h),void 0!==y&&(v=Ae(i,y,o),c?M=k=P=C=v:w=S=D=O=v,f.push({tx1:M,ty1:w,tx2:k,ty2:S,x1:P,y1:D,x2:C,y2:O,width:o,color:a,borderDash:l,borderDashOffset:d,tickWidth:u,tickColor:g,tickBorderDash:p,tickBorderDashOffset:m}))}return this._ticksLength=d,this._borderValue=b,f}_computeLabelItems(t){const e=this.axis,i=this.options,{position:s,ticks:a}=i,r=this.isHorizontal(),l=this.ticks,{align:h,crossAlign:c,padding:d,mirror:u}=a,f=Js(i.grid),g=f+d,p=u?-d:g,m=-$(this.labelRotation),x=[];let b,_,y,v,M,w,k,S,P,D,C,O,A="middle";if("top"===s)w=this.bottom-p,k=this._getXAxisLabelAlignment();else if("bottom"===s)w=this.top+p,k=this._getXAxisLabelAlignment();else if("left"===s){const t=this._getYAxisLabelAlignment(f);k=t.textAlign,M=t.x}else if("right"===s){const t=this._getYAxisLabelAlignment(f);k=t.textAlign,M=t.x}else if("x"===e){if("center"===s)w=(t.top+t.bottom)/2+g;else if(o(s)){const t=Object.keys(s)[0],e=s[t];w=this.chart.scales[t].getPixelForValue(e)+g}k=this._getXAxisLabelAlignment()}else if("y"===e){if("center"===s)M=(t.left+t.right)/2-g;else if(o(s)){const t=Object.keys(s)[0],e=s[t];M=this.chart.scales[t].getPixelForValue(e)}k=this._getYAxisLabelAlignment(f).textAlign}"y"===e&&("start"===h?A="top":"end"===h&&(A="bottom"));const T=this._getLabelSizes();for(b=0,_=l.length;b<_;++b){y=l[b],v=y.label;const t=a.setContext(this.getContext(b));S=this.getPixelForTick(b)+a.labelOffset,P=this._resolveTickFontOptions(b),D=P.lineHeight,C=n(v)?v.length:1;const e=C/2,i=t.color,o=t.textStrokeColor,h=t.textStrokeWidth;let d,f=k;if(r?(M=S,"inner"===k&&(f=b===_-1?this.options.reverse?"left":"right":0===b?this.options.reverse?"right":"left":"center"),O="top"===s?"near"===c||0!==m?-C*D+D/2:"center"===c?-T.highest.height/2-e*D+D:-T.highest.height+D/2:"near"===c||0!==m?D/2:"center"===c?T.highest.height/2-e*D:T.highest.height-C*D,u&&(O*=-1),0===m||t.showLabelBackdrop||(M+=D/2*Math.sin(m))):(w=S,O=(1-C)*D/2),t.showLabelBackdrop){const e=ki(t.backdropPadding),i=T.heights[b],s=T.widths[b];let n=O-e.top,o=0-e.left;switch(A){case"middle":n-=i/2;break;case"bottom":n-=i}switch(k){case"center":o-=s/2;break;case"right":o-=s;break;case"inner":b===_-1?o-=s:b>0&&(o-=s/2)}d={left:o,top:n,width:s+e.width,height:i+e.height,color:t.backdropColor}}x.push({label:v,font:P,textOffset:O,options:{rotation:m,color:i,strokeColor:o,strokeWidth:h,textAlign:f,textBaseline:A,translation:[M,w],backdrop:d}})}return x}_getXAxisLabelAlignment(){const{position:t,ticks:e}=this.options;if(-$(this.labelRotation))return"top"===t?"left":"right";let i="center";return"start"===e.align?i="left":"end"===e.align?i="right":"inner"===e.align&&(i="inner"),i}_getYAxisLabelAlignment(t){const{position:e,ticks:{crossAlign:i,mirror:s,padding:n}}=this.options,o=t+n,a=this._getLabelSizes().widest.width;let r,l;return"left"===e?s?(l=this.right+n,"near"===i?r="left":"center"===i?(r="center",l+=a/2):(r="right",l+=a)):(l=this.right-o,"near"===i?r="right":"center"===i?(r="center",l-=a/2):(r="left",l=this.left)):"right"===e?s?(l=this.left+n,"near"===i?r="right":"center"===i?(r="center",l-=a/2):(r="left",l-=a)):(l=this.left+o,"near"===i?r="left":"center"===i?(r="center",l+=a/2):(r="right",l=this.right)):r="right",{textAlign:r,x:l}}_computeLabelArea(){if(this.options.ticks.mirror)return;const t=this.chart,e=this.options.position;return"left"===e||"right"===e?{top:0,left:this.left,bottom:t.height,right:this.right}:"top"===e||"bottom"===e?{top:this.top,left:0,bottom:this.bottom,right:t.width}:void 0}drawBackground(){const{ctx:t,options:{backgroundColor:e},left:i,top:s,width:n,height:o}=this;e&&(t.save(),t.fillStyle=e,t.fillRect(i,s,n,o),t.restore())}getLineWidthForValue(t){const e=this.options.grid;if(!this._isVisible()||!e.display)return 0;const i=this.ticks.findIndex((e=>e.value===t));if(i>=0){return e.setContext(this.getContext(i)).lineWidth}return 0}drawGrid(t){const e=this.options.grid,i=this.ctx,s=this._gridLineItems||(this._gridLineItems=this._computeGridLineItems(t));let n,o;const a=(t,e,s)=>{s.width&&s.color&&(i.save(),i.lineWidth=s.width,i.strokeStyle=s.color,i.setLineDash(s.borderDash||[]),i.lineDashOffset=s.borderDashOffset,i.beginPath(),i.moveTo(t.x,t.y),i.lineTo(e.x,e.y),i.stroke(),i.restore())};if(e.display)for(n=0,o=s.length;n<o;++n){const t=s[n];e.drawOnChartArea&&a({x:t.x1,y:t.y1},{x:t.x2,y:t.y2},t),e.drawTicks&&a({x:t.tx1,y:t.ty1},{x:t.tx2,y:t.ty2},{color:t.tickColor,width:t.tickWidth,borderDash:t.tickBorderDash,borderDashOffset:t.tickBorderDashOffset})}}drawBorder(){const{chart:t,ctx:e,options:{border:i,grid:s}}=this,n=i.setContext(this.getContext()),o=i.display?n.width:0;if(!o)return;const a=s.setContext(this.getContext(0)).lineWidth,r=this._borderValue;let l,h,c,d;this.isHorizontal()?(l=Ae(t,this.left,o)-o/2,h=Ae(t,this.right,a)+a/2,c=d=r):(c=Ae(t,this.top,o)-o/2,d=Ae(t,this.bottom,a)+a/2,l=h=r),e.save(),e.lineWidth=n.width,e.strokeStyle=n.color,e.beginPath(),e.moveTo(l,c),e.lineTo(h,d),e.stroke(),e.restore()}drawLabels(t){if(!this.options.ticks.display)return;const e=this.ctx,i=this._computeLabelArea();i&&Ie(e,i);const s=this.getLabelItems(t);for(const t of s){const i=t.options,s=t.font;Ne(e,t.label,0,t.textOffset,s,i)}i&&ze(e)}drawTitle(){const{ctx:t,options:{position:e,title:i,reverse:s}}=this;if(!i.display)return;const a=Si(i.font),r=ki(i.padding),l=i.align;let h=a.lineHeight/2;"bottom"===e||"center"===e||o(e)?(h+=r.bottom,n(i.text)&&(h+=a.lineHeight*(i.text.length-1))):h+=r.top;const{titleX:c,titleY:d,maxWidth:u,rotation:f}=function(t,e,i,s){const{top:n,left:a,bottom:r,right:l,chart:h}=t,{chartArea:c,scales:d}=h;let u,f,g,p=0;const m=r-n,x=l-a;if(t.isHorizontal()){if(f=ft(s,a,l),o(i)){const t=Object.keys(i)[0],s=i[t];g=d[t].getPixelForValue(s)+m-e}else g="center"===i?(c.bottom+c.top)/2+m-e:Xs(t,i,e);u=l-a}else{if(o(i)){const t=Object.keys(i)[0],s=i[t];f=d[t].getPixelForValue(s)-x+e}else f="center"===i?(c.left+c.right)/2-x+e:Xs(t,i,e);g=ft(s,r,n),p="left"===i?-E:E}return{titleX:f,titleY:g,maxWidth:u,rotation:p}}(this,h,e,l);Ne(t,i.text,0,0,a,{color:i.color,maxWidth:u,rotation:f,textAlign:Qs(l,e,s),textBaseline:"middle",translation:[c,d]})}draw(t){this._isVisible()&&(this.drawBackground(),this.drawGrid(t),this.drawBorder(),this.drawTitle(),this.drawLabels(t))}_layers(){const t=this.options,e=t.ticks&&t.ticks.z||0,i=l(t.grid&&t.grid.z,-1),s=l(t.border&&t.border.z,0);return this._isVisible()&&this.draw===tn.prototype.draw?[{z:i,draw:t=>{this.drawBackground(),this.drawGrid(t),this.drawTitle()}},{z:s,draw:()=>{this.drawBorder()}},{z:e,draw:t=>{this.drawLabels(t)}}]:[{z:e,draw:t=>{this.draw(t)}}]}getMatchingVisibleMetas(t){const e=this.chart.getSortedVisibleDatasetMetas(),i=this.axis+"AxisID",s=[];let n,o;for(n=0,o=e.length;n<o;++n){const o=e[n];o[i]!==this.id||t&&o.type!==t||s.push(o)}return s}_resolveTickFontOptions(t){return Si(this.options.ticks.setContext(this.getContext(t)).font)}_maxDigits(){const t=this._resolveTickFontOptions(0).lineHeight;return(this.isHorizontal()?this.width:this.height)/t}}class en{constructor(t,e,i){this.type=t,this.scope=e,this.override=i,this.items=Object.create(null)}isForType(t){return Object.prototype.isPrototypeOf.call(this.type.prototype,t.prototype)}register(t){const e=Object.getPrototypeOf(t);let i;(function(t){return"id"in t&&"defaults"in t})(e)&&(i=this.register(e));const s=this.items,n=t.id,o=this.scope+"."+n;if(!n)throw new Error("class does not have id: "+t);return n in s||(s[n]=t,function(t,e,i){const s=x(Object.create(null),[i?ue.get(i):{},ue.get(e),t.defaults]);ue.set(e,s),t.defaultRoutes&&function(t,e){Object.keys(e).forEach((i=>{const s=i.split("."),n=s.pop(),o=[t].concat(s).join("."),a=e[i].split("."),r=a.pop(),l=a.join(".");ue.route(o,n,l,r)}))}(e,t.defaultRoutes);t.descriptors&&ue.describe(e,t.descriptors)}(t,o,i),this.override&&ue.override(t.id,t.overrides)),o}get(t){return this.items[t]}unregister(t){const e=this.items,i=t.id,s=this.scope;i in e&&delete e[i],s&&i in ue[s]&&(delete ue[s][i],this.override&&delete re[i])}}class sn{constructor(){this.controllers=new en(js,"datasets",!0),this.elements=new en($s,"elements"),this.plugins=new en(Object,"plugins"),this.scales=new en(tn,"scales"),this._typedRegistries=[this.controllers,this.scales,this.elements]}add(...t){this._each("register",t)}remove(...t){this._each("unregister",t)}addControllers(...t){this._each("register",t,this.controllers)}addElements(...t){this._each("register",t,this.elements)}addPlugins(...t){this._each("register",t,this.plugins)}addScales(...t){this._each("register",t,this.scales)}getController(t){return this._get(t,this.controllers,"controller")}getElement(t){return this._get(t,this.elements,"element")}getPlugin(t){return this._get(t,this.plugins,"plugin")}getScale(t){return this._get(t,this.scales,"scale")}removeControllers(...t){this._each("unregister",t,this.controllers)}removeElements(...t){this._each("unregister",t,this.elements)}removePlugins(...t){this._each("unregister",t,this.plugins)}removeScales(...t){this._each("unregister",t,this.scales)}_each(t,e,i){[...e].forEach((e=>{const s=i||this._getRegistryForType(e);i||s.isForType(e)||s===this.plugins&&e.id?this._exec(t,s,e):u(e,(e=>{const s=i||this._getRegistryForType(e);this._exec(t,s,e)}))}))}_exec(t,e,i){const s=w(t);d(i["before"+s],[],i),e[t](i),d(i["after"+s],[],i)}_getRegistryForType(t){for(let e=0;e<this._typedRegistries.length;e++){const i=this._typedRegistries[e];if(i.isForType(t))return i}return this.plugins}_get(t,e,i){const s=e.get(t);if(void 0===s)throw new Error('"'+t+'" is not a registered '+i+".");return s}}var nn=new sn;class on{constructor(){this._init=void 0}notify(t,e,i,s){if("beforeInit"===e&&(this._init=this._createDescriptors(t,!0),this._notify(this._init,t,"install")),void 0===this._init)return;const n=s?this._descriptors(t).filter(s):this._descriptors(t),o=this._notify(n,t,e,i);return"afterDestroy"===e&&(this._notify(n,t,"stop"),this._notify(this._init,t,"uninstall"),this._init=void 0),o}_notify(t,e,i,s){s=s||{};for(const n of t){const t=n.plugin;if(!1===d(t[i],[e,s,n.options],t)&&s.cancelable)return!1}return!0}invalidate(){s(this._cache)||(this._oldCache=this._cache,this._cache=void 0)}_descriptors(t){if(this._cache)return this._cache;const e=this._cache=this._createDescriptors(t);return this._notifyStateChanges(t),e}_createDescriptors(t,e){const i=t&&t.config,s=l(i.options&&i.options.plugins,{}),n=function(t){const e={},i=[],s=Object.keys(nn.plugins.items);for(let t=0;t<s.length;t++)i.push(nn.getPlugin(s[t]));const n=t.plugins||[];for(let t=0;t<n.length;t++){const s=n[t];-1===i.indexOf(s)&&(i.push(s),e[s.id]=!0)}return{plugins:i,localIds:e}}(i);return!1!==s||e?function(t,{plugins:e,localIds:i},s,n){const o=[],a=t.getContext();for(const r of e){const e=r.id,l=an(s[e],n);null!==l&&o.push({plugin:r,options:rn(t.config,{plugin:r,local:i[e]},l,a)})}return o}(t,n,s,e):[]}_notifyStateChanges(t){const e=this._oldCache||[],i=this._cache,s=(t,e)=>t.filter((t=>!e.some((e=>t.plugin.id===e.plugin.id))));this._notify(s(e,i),t,"stop"),this._notify(s(i,e),t,"start")}}function an(t,e){return e||!1!==t?!0===t?{}:t:null}function rn(t,{plugin:e,local:i},s,n){const o=t.pluginScopeKeys(e),a=t.getOptionScopes(s,o);return i&&e.defaults&&a.push(e.defaults),t.createResolver(a,n,[""],{scriptable:!1,indexable:!1,allKeys:!0})}function ln(t,e){const i=ue.datasets[t]||{};return((e.datasets||{})[t]||{}).indexAxis||e.indexAxis||i.indexAxis||"x"}function hn(t){if("x"===t||"y"===t||"r"===t)return t}function cn(t,...e){if(hn(t))return t;for(const s of e){const e=s.axis||("top"===(i=s.position)||"bottom"===i?"x":"left"===i||"right"===i?"y":void 0)||t.length>1&&hn(t[0].toLowerCase());if(e)return e}var i;throw new Error(`Cannot determine type of '${t}' axis. Please provide 'axis' or 'position' option.`)}function dn(t,e,i){if(i[e+"AxisID"]===t)return{axis:e}}function un(t,e){const i=re[t.type]||{scales:{}},s=e.scales||{},n=ln(t.type,e),a=Object.create(null);return Object.keys(s).forEach((e=>{const r=s[e];if(!o(r))return console.error(`Invalid scale configuration for scale: ${e}`);if(r._proxy)return console.warn(`Ignoring resolver passed as options for scale: ${e}`);const l=cn(e,r,function(t,e){if(e.data&&e.data.datasets){const i=e.data.datasets.filter((e=>e.xAxisID===t||e.yAxisID===t));if(i.length)return dn(t,"x",i[0])||dn(t,"y",i[0])}return{}}(e,t),ue.scales[r.type]),h=function(t,e){return t===e?"_index_":"_value_"}(l,n),c=i.scales||{};a[e]=b(Object.create(null),[{axis:l},r,c[l],c[h]])})),t.data.datasets.forEach((i=>{const n=i.type||t.type,o=i.indexAxis||ln(n,e),r=(re[n]||{}).scales||{};Object.keys(r).forEach((t=>{const e=function(t,e){let i=t;return"_index_"===t?i=e:"_value_"===t&&(i="x"===e?"y":"x"),i}(t,o),n=i[e+"AxisID"]||e;a[n]=a[n]||Object.create(null),b(a[n],[{axis:e},s[n],r[t]])}))})),Object.keys(a).forEach((t=>{const e=a[t];b(e,[ue.scales[e.type],ue.scale])})),a}function fn(t){const e=t.options||(t.options={});e.plugins=l(e.plugins,{}),e.scales=un(t,e)}function gn(t){return(t=t||{}).datasets=t.datasets||[],t.labels=t.labels||[],t}const pn=new Map,mn=new Set;function xn(t,e){let i=pn.get(t);return i||(i=e(),pn.set(t,i),mn.add(i)),i}const bn=(t,e,i)=>{const s=M(e,i);void 0!==s&&t.add(s)};class _n{constructor(t){this._config=function(t){return(t=t||{}).data=gn(t.data),fn(t),t}(t),this._scopeCache=new Map,this._resolverCache=new Map}get platform(){return this._config.platform}get type(){return this._config.type}set type(t){this._config.type=t}get data(){return this._config.data}set data(t){this._config.data=gn(t)}get options(){return this._config.options}set options(t){this._config.options=t}get plugins(){return this._config.plugins}update(){const t=this._config;this.clearCache(),fn(t)}clearCache(){this._scopeCache.clear(),this._resolverCache.clear()}datasetScopeKeys(t){return xn(t,(()=>[[`datasets.${t}`,""]]))}datasetAnimationScopeKeys(t,e){return xn(`${t}.transition.${e}`,(()=>[[`datasets.${t}.transitions.${e}`,`transitions.${e}`],[`datasets.${t}`,""]]))}datasetElementScopeKeys(t,e){return xn(`${t}-${e}`,(()=>[[`datasets.${t}.elements.${e}`,`datasets.${t}`,`elements.${e}`,""]]))}pluginScopeKeys(t){const e=t.id;return xn(`${this.type}-plugin-${e}`,(()=>[[`plugins.${e}`,...t.additionalOptionScopes||[]]]))}_cachedScopes(t,e){const i=this._scopeCache;let s=i.get(t);return s&&!e||(s=new Map,i.set(t,s)),s}getOptionScopes(t,e,i){const{options:s,type:n}=this,o=this._cachedScopes(t,i),a=o.get(e);if(a)return a;const r=new Set;e.forEach((e=>{t&&(r.add(t),e.forEach((e=>bn(r,t,e)))),e.forEach((t=>bn(r,s,t))),e.forEach((t=>bn(r,re[n]||{},t))),e.forEach((t=>bn(r,ue,t))),e.forEach((t=>bn(r,le,t)))}));const l=Array.from(r);return 0===l.length&&l.push(Object.create(null)),mn.has(e)&&o.set(e,l),l}chartOptionScopes(){const{options:t,type:e}=this;return[t,re[e]||{},ue.datasets[e]||{},{type:e},ue,le]}resolveNamedOptions(t,e,i,s=[""]){const o={$shared:!0},{resolver:a,subPrefixes:r}=yn(this._resolverCache,t,s);let l=a;if(function(t,e){const{isScriptable:i,isIndexable:s}=Ye(t);for(const o of e){const e=i(o),a=s(o),r=(a||e)&&t[o];if(e&&(S(r)||vn(r))||a&&n(r))return!0}return!1}(a,e)){o.$shared=!1;l=$e(a,i=S(i)?i():i,this.createResolver(t,i,r))}for(const t of e)o[t]=l[t];return o}createResolver(t,e,i=[""],s){const{resolver:n}=yn(this._resolverCache,t,i);return o(e)?$e(n,e,void 0,s):n}}function yn(t,e,i){let s=t.get(e);s||(s=new Map,t.set(e,s));const n=i.join();let o=s.get(n);if(!o){o={resolver:je(e,i),subPrefixes:i.filter((t=>!t.toLowerCase().includes("hover")))},s.set(n,o)}return o}const vn=t=>o(t)&&Object.getOwnPropertyNames(t).some((e=>S(t[e])));const Mn=["top","bottom","left","right","chartArea"];function wn(t,e){return"top"===t||"bottom"===t||-1===Mn.indexOf(t)&&"x"===e}function kn(t,e){return function(i,s){return i[t]===s[t]?i[e]-s[e]:i[t]-s[t]}}function Sn(t){const e=t.chart,i=e.options.animation;e.notifyPlugins("afterRender"),d(i&&i.onComplete,[t],e)}function Pn(t){const e=t.chart,i=e.options.animation;d(i&&i.onProgress,[t],e)}function Dn(t){return fe()&&"string"==typeof t?t=document.getElementById(t):t&&t.length&&(t=t[0]),t&&t.canvas&&(t=t.canvas),t}const Cn={},On=t=>{const e=Dn(t);return Object.values(Cn).filter((t=>t.canvas===e)).pop()};function An(t,e,i){const s=Object.keys(t);for(const n of s){const s=+n;if(s>=e){const o=t[n];delete t[n],(i>0||s>e)&&(t[s+i]=o)}}}class Tn{static defaults=ue;static instances=Cn;static overrides=re;static registry=nn;static version="4.5.1";static getChart=On;static register(...t){nn.add(...t),Ln()}static unregister(...t){nn.remove(...t),Ln()}constructor(t,e){const s=this.config=new _n(e),n=Dn(t),o=On(n);if(o)throw new Error("Canvas is already in use. Chart with ID '"+o.id+"' must be destroyed before the canvas with ID '"+o.canvas.id+"' can be reused.");const a=s.createResolver(s.chartOptionScopes(),this.getContext());this.platform=new(s.platform||Ps(n)),this.platform.updateConfig(s);const r=this.platform.acquireContext(n,a.aspectRatio),l=r&&r.canvas,h=l&&l.height,c=l&&l.width;this.id=i(),this.ctx=r,this.canvas=l,this.width=c,this.height=h,this._options=a,this._aspectRatio=this.aspectRatio,this._layers=[],this._metasets=[],this._stacks=void 0,this.boxes=[],this.currentDevicePixelRatio=void 0,this.chartArea=void 0,this._active=[],this._lastEvent=void 0,this._listeners={},this._responsiveListeners=void 0,this._sortedMetasets=[],this.scales={},this._plugins=new on,this.$proxies={},this._hiddenIndices={},this.attached=!1,this._animationsDisabled=void 0,this.$context=void 0,this._doResize=dt((t=>this.update(t)),a.resizeDelay||0),this._dataChanges=[],Cn[this.id]=this,r&&l?(bt.listen(this,"complete",Sn),bt.listen(this,"progress",Pn),this._initialize(),this.attached&&this.update()):console.error("Failed to create chart: can't acquire context from the given item")}get aspectRatio(){const{options:{aspectRatio:t,maintainAspectRatio:e},width:i,height:n,_aspectRatio:o}=this;return s(t)?e&&o?o:n?i/n:null:t}get data(){return this.config.data}set data(t){this.config.data=t}get options(){return this._options}set options(t){this.config.options=t}get registry(){return nn}_initialize(){return this.notifyPlugins("beforeInit"),this.options.responsive?this.resize():ke(this,this.options.devicePixelRatio),this.bindEvents(),this.notifyPlugins("afterInit"),this}clear(){return Te(this.canvas,this.ctx),this}stop(){return bt.stop(this),this}resize(t,e){bt.running(this)?this._resizeBeforeDraw={width:t,height:e}:this._resize(t,e)}_resize(t,e){const i=this.options,s=this.canvas,n=i.maintainAspectRatio&&this.aspectRatio,o=this.platform.getMaximumSize(s,t,e,n),a=i.devicePixelRatio||this.platform.getDevicePixelRatio(),r=this.width?"resize":"attach";this.width=o.width,this.height=o.height,this._aspectRatio=this.aspectRatio,ke(this,a,!0)&&(this.notifyPlugins("resize",{size:o}),d(i.onResize,[this,o],this),this.attached&&this._doResize(r)&&this.render())}ensureScalesHaveIDs(){u(this.options.scales||{},((t,e)=>{t.id=e}))}buildOrUpdateScales(){const t=this.options,e=t.scales,i=this.scales,s=Object.keys(i).reduce(((t,e)=>(t[e]=!1,t)),{});let n=[];e&&(n=n.concat(Object.keys(e).map((t=>{const i=e[t],s=cn(t,i),n="r"===s,o="x"===s;return{options:i,dposition:n?"chartArea":o?"bottom":"left",dtype:n?"radialLinear":o?"category":"linear"}})))),u(n,(e=>{const n=e.options,o=n.id,a=cn(o,n),r=l(n.type,e.dtype);void 0!==n.position&&wn(n.position,a)===wn(e.dposition)||(n.position=e.dposition),s[o]=!0;let h=null;if(o in i&&i[o].type===r)h=i[o];else{h=new(nn.getScale(r))({id:o,type:r,ctx:this.ctx,chart:this}),i[h.id]=h}h.init(n,t)})),u(s,((t,e)=>{t||delete i[e]})),u(i,(t=>{ls.configure(this,t,t.options),ls.addBox(this,t)}))}_updateMetasets(){const t=this._metasets,e=this.data.datasets.length,i=t.length;if(t.sort(((t,e)=>t.index-e.index)),i>e){for(let t=e;t<i;++t)this._destroyDatasetMeta(t);t.splice(e,i-e)}this._sortedMetasets=t.slice(0).sort(kn("order","index"))}_removeUnreferencedMetasets(){const{_metasets:t,data:{datasets:e}}=this;t.length>e.length&&delete this._stacks,t.forEach(((t,i)=>{0===e.filter((e=>e===t._dataset)).length&&this._destroyDatasetMeta(i)}))}buildOrUpdateControllers(){const t=[],e=this.data.datasets;let i,s;for(this._removeUnreferencedMetasets(),i=0,s=e.length;i<s;i++){const s=e[i];let n=this.getDatasetMeta(i);const o=s.type||this.config.type;if(n.type&&n.type!==o&&(this._destroyDatasetMeta(i),n=this.getDatasetMeta(i)),n.type=o,n.indexAxis=s.indexAxis||ln(o,this.options),n.order=s.order||0,n.index=i,n.label=""+s.label,n.visible=this.isDatasetVisible(i),n.controller)n.controller.updateIndex(i),n.controller.linkScales();else{const e=nn.getController(o),{datasetElementType:s,dataElementType:a}=ue.datasets[o];Object.assign(e,{dataElementType:nn.getElement(a),datasetElementType:s&&nn.getElement(s)}),n.controller=new e(this,i),t.push(n.controller)}}return this._updateMetasets(),t}_resetElements(){u(this.data.datasets,((t,e)=>{this.getDatasetMeta(e).controller.reset()}),this)}reset(){this._resetElements(),this.notifyPlugins("reset")}update(t){const e=this.config;e.update();const i=this._options=e.createResolver(e.chartOptionScopes(),this.getContext()),s=this._animationsDisabled=!i.animation;if(this._updateScales(),this._checkEventBindings(),this._updateHiddenIndices(),this._plugins.invalidate(),!1===this.notifyPlugins("beforeUpdate",{mode:t,cancelable:!0}))return;const n=this.buildOrUpdateControllers();this.notifyPlugins("beforeElementsUpdate");let o=0;for(let t=0,e=this.data.datasets.length;t<e;t++){const{controller:e}=this.getDatasetMeta(t),i=!s&&-1===n.indexOf(e);e.buildOrUpdateElements(i),o=Math.max(+e.getMaxOverflow(),o)}o=this._minPadding=i.layout.autoPadding?o:0,this._updateLayout(o),s||u(n,(t=>{t.reset()})),this._updateDatasets(t),this.notifyPlugins("afterUpdate",{mode:t}),this._layers.sort(kn("z","_idx"));const{_active:a,_lastEvent:r}=this;r?this._eventHandler(r,!0):a.length&&this._updateHoverStyles(a,a,!0),this.render()}_updateScales(){u(this.scales,(t=>{ls.removeBox(this,t)})),this.ensureScalesHaveIDs(),this.buildOrUpdateScales()}_checkEventBindings(){const t=this.options,e=new Set(Object.keys(this._listeners)),i=new Set(t.events);P(e,i)&&!!this._responsiveListeners===t.responsive||(this.unbindEvents(),this.bindEvents())}_updateHiddenIndices(){const{_hiddenIndices:t}=this,e=this._getUniformDataChanges()||[];for(const{method:i,start:s,count:n}of e){An(t,s,"_removeElements"===i?-n:n)}}_getUniformDataChanges(){const t=this._dataChanges;if(!t||!t.length)return;this._dataChanges=[];const e=this.data.datasets.length,i=e=>new Set(t.filter((t=>t[0]===e)).map(((t,e)=>e+","+t.splice(1).join(",")))),s=i(0);for(let t=1;t<e;t++)if(!P(s,i(t)))return;return Array.from(s).map((t=>t.split(","))).map((t=>({method:t[1],start:+t[2],count:+t[3]})))}_updateLayout(t){if(!1===this.notifyPlugins("beforeLayout",{cancelable:!0}))return;ls.update(this,this.width,this.height,t);const e=this.chartArea,i=e.width<=0||e.height<=0;this._layers=[],u(this.boxes,(t=>{i&&"chartArea"===t.position||(t.configure&&t.configure(),this._layers.push(...t._layers()))}),this),this._layers.forEach(((t,e)=>{t._idx=e})),this.notifyPlugins("afterLayout")}_updateDatasets(t){if(!1!==this.notifyPlugins("beforeDatasetsUpdate",{mode:t,cancelable:!0})){for(let t=0,e=this.data.datasets.length;t<e;++t)this.getDatasetMeta(t).controller.configure();for(let e=0,i=this.data.datasets.length;e<i;++e)this._updateDataset(e,S(t)?t({datasetIndex:e}):t);this.notifyPlugins("afterDatasetsUpdate",{mode:t})}}_updateDataset(t,e){const i=this.getDatasetMeta(t),s={meta:i,index:t,mode:e,cancelable:!0};!1!==this.notifyPlugins("beforeDatasetUpdate",s)&&(i.controller._update(e),s.cancelable=!1,this.notifyPlugins("afterDatasetUpdate",s))}render(){!1!==this.notifyPlugins("beforeRender",{cancelable:!0})&&(bt.has(this)?this.attached&&!bt.running(this)&&bt.start(this):(this.draw(),Sn({chart:this})))}draw(){let t;if(this._resizeBeforeDraw){const{width:t,height:e}=this._resizeBeforeDraw;this._resizeBeforeDraw=null,this._resize(t,e)}if(this.clear(),this.width<=0||this.height<=0)return;if(!1===this.notifyPlugins("beforeDraw",{cancelable:!0}))return;const e=this._layers;for(t=0;t<e.length&&e[t].z<=0;++t)e[t].draw(this.chartArea);for(this._drawDatasets();t<e.length;++t)e[t].draw(this.chartArea);this.notifyPlugins("afterDraw")}_getSortedDatasetMetas(t){const e=this._sortedMetasets,i=[];let s,n;for(s=0,n=e.length;s<n;++s){const n=e[s];t&&!n.visible||i.push(n)}return i}getSortedVisibleDatasetMetas(){return this._getSortedDatasetMetas(!0)}_drawDatasets(){if(!1===this.notifyPlugins("beforeDatasetsDraw",{cancelable:!0}))return;const t=this.getSortedVisibleDatasetMetas();for(let e=t.length-1;e>=0;--e)this._drawDataset(t[e]);this.notifyPlugins("afterDatasetsDraw")}_drawDataset(t){const e=this.ctx,i={meta:t,index:t.index,cancelable:!0},s=Ni(this,t);!1!==this.notifyPlugins("beforeDatasetDraw",i)&&(s&&Ie(e,s),t.controller.draw(),s&&ze(e),i.cancelable=!1,this.notifyPlugins("afterDatasetDraw",i))}isPointInArea(t){return Re(t,this.chartArea,this._minPadding)}getElementsAtEventForMode(t,e,i,s){const n=Ki.modes[e];return"function"==typeof n?n(this,t,i,s):[]}getDatasetMeta(t){const e=this.data.datasets[t],i=this._metasets;let s=i.filter((t=>t&&t._dataset===e)).pop();return s||(s={type:null,data:[],dataset:null,controller:null,hidden:null,xAxisID:null,yAxisID:null,order:e&&e.order||0,index:t,_dataset:e,_parsed:[],_sorted:!1},i.push(s)),s}getContext(){return this.$context||(this.$context=Ci(null,{chart:this,type:"chart"}))}getVisibleDatasetCount(){return this.getSortedVisibleDatasetMetas().length}isDatasetVisible(t){const e=this.data.datasets[t];if(!e)return!1;const i=this.getDatasetMeta(t);return"boolean"==typeof i.hidden?!i.hidden:!e.hidden}setDatasetVisibility(t,e){this.getDatasetMeta(t).hidden=!e}toggleDataVisibility(t){this._hiddenIndices[t]=!this._hiddenIndices[t]}getDataVisibility(t){return!this._hiddenIndices[t]}_updateVisibility(t,e,i){const s=i?"show":"hide",n=this.getDatasetMeta(t),o=n.controller._resolveAnimations(void 0,s);k(e)?(n.data[e].hidden=!i,this.update()):(this.setDatasetVisibility(t,i),o.update(n,{visible:i}),this.update((e=>e.datasetIndex===t?s:void 0)))}hide(t,e){this._updateVisibility(t,e,!1)}show(t,e){this._updateVisibility(t,e,!0)}_destroyDatasetMeta(t){const e=this._metasets[t];e&&e.controller&&e.controller._destroy(),delete this._metasets[t]}_stop(){let t,e;for(this.stop(),bt.remove(this),t=0,e=this.data.datasets.length;t<e;++t)this._destroyDatasetMeta(t)}destroy(){this.notifyPlugins("beforeDestroy");const{canvas:t,ctx:e}=this;this._stop(),this.config.clearCache(),t&&(this.unbindEvents(),Te(t,e),this.platform.releaseContext(e),this.canvas=null,this.ctx=null),delete Cn[this.id],this.notifyPlugins("afterDestroy")}toBase64Image(...t){return this.canvas.toDataURL(...t)}bindEvents(){this.bindUserEvents(),this.options.responsive?this.bindResponsiveEvents():this.attached=!0}bindUserEvents(){const t=this._listeners,e=this.platform,i=(i,s)=>{e.addEventListener(this,i,s),t[i]=s},s=(t,e,i)=>{t.offsetX=e,t.offsetY=i,this._eventHandler(t)};u(this.options.events,(t=>i(t,s)))}bindResponsiveEvents(){this._responsiveListeners||(this._responsiveListeners={});const t=this._responsiveListeners,e=this.platform,i=(i,s)=>{e.addEventListener(this,i,s),t[i]=s},s=(i,s)=>{t[i]&&(e.removeEventListener(this,i,s),delete t[i])},n=(t,e)=>{this.canvas&&this.resize(t,e)};let o;const a=()=>{s("attach",a),this.attached=!0,this.resize(),i("resize",n),i("detach",o)};o=()=>{this.attached=!1,s("resize",n),this._stop(),this._resize(0,0),i("attach",a)},e.isAttached(this.canvas)?a():o()}unbindEvents(){u(this._listeners,((t,e)=>{this.platform.removeEventListener(this,e,t)})),this._listeners={},u(this._responsiveListeners,((t,e)=>{this.platform.removeEventListener(this,e,t)})),this._responsiveListeners=void 0}updateHoverStyle(t,e,i){const s=i?"set":"remove";let n,o,a,r;for("dataset"===e&&(n=this.getDatasetMeta(t[0].datasetIndex),n.controller["_"+s+"DatasetHoverStyle"]()),a=0,r=t.length;a<r;++a){o=t[a];const e=o&&this.getDatasetMeta(o.datasetIndex).controller;e&&e[s+"HoverStyle"](o.element,o.datasetIndex,o.index)}}getActiveElements(){return this._active||[]}setActiveElements(t){const e=this._active||[],i=t.map((({datasetIndex:t,index:e})=>{const i=this.getDatasetMeta(t);if(!i)throw new Error("No dataset found at index "+t);return{datasetIndex:t,element:i.data[e],index:e}}));!f(i,e)&&(this._active=i,this._lastEvent=null,this._updateHoverStyles(i,e))}notifyPlugins(t,e,i){return this._plugins.notify(this,t,e,i)}isPluginEnabled(t){return 1===this._plugins._cache.filter((e=>e.plugin.id===t)).length}_updateHoverStyles(t,e,i){const s=this.options.hover,n=(t,e)=>t.filter((t=>!e.some((e=>t.datasetIndex===e.datasetIndex&&t.index===e.index)))),o=n(e,t),a=i?t:n(t,e);o.length&&this.updateHoverStyle(o,s.mode,!1),a.length&&s.mode&&this.updateHoverStyle(a,s.mode,!0)}_eventHandler(t,e){const i={event:t,replay:e,cancelable:!0,inChartArea:this.isPointInArea(t)},s=e=>(e.options.events||this.options.events).includes(t.native.type);if(!1===this.notifyPlugins("beforeEvent",i,s))return;const n=this._handleEvent(t,e,i.inChartArea);return i.cancelable=!1,this.notifyPlugins("afterEvent",i,s),(n||i.changed)&&this.render(),this}_handleEvent(t,e,i){const{_active:s=[],options:n}=this,o=e,a=this._getActiveElements(t,s,i,o),r=D(t),l=function(t,e,i,s){return i&&"mouseout"!==t.type?s?e:t:null}(t,this._lastEvent,i,r);i&&(this._lastEvent=null,d(n.onHover,[t,a,this],this),r&&d(n.onClick,[t,a,this],this));const h=!f(a,s);return(h||e)&&(this._active=a,this._updateHoverStyles(a,s,e)),this._lastEvent=l,h}_getActiveElements(t,e,i,s){if("mouseout"===t.type)return[];if(!i)return e;const n=this.options.hover;return this.getElementsAtEventForMode(t,n.mode,n,s)}}function Ln(){return u(Tn.instances,(t=>t._plugins.invalidate()))}function En(){throw new Error("This method is not implemented: Check that a complete date adapter is provided.")}class Rn{static override(t){Object.assign(Rn.prototype,t)}options;constructor(t){this.options=t||{}}init(){}formats(){return En()}parse(){return En()}format(){return En()}add(){return En()}diff(){return En()}startOf(){return En()}endOf(){return En()}}var In={_date:Rn};function zn(t){const e=t.iScale,i=function(t,e){if(!t._cache.$bar){const i=t.getMatchingVisibleMetas(e);let s=[];for(let e=0,n=i.length;e<n;e++)s=s.concat(i[e].controller.getAllParsedValues(t));t._cache.$bar=lt(s.sort(((t,e)=>t-e)))}return t._cache.$bar}(e,t.type);let s,n,o,a,r=e._length;const l=()=>{32767!==o&&-32768!==o&&(k(a)&&(r=Math.min(r,Math.abs(o-a)||r)),a=o)};for(s=0,n=i.length;s<n;++s)o=e.getPixelForValue(i[s]),l();for(a=void 0,s=0,n=e.ticks.length;s<n;++s)o=e.getPixelForTick(s),l();return r}function Fn(t,e,i,s){return n(t)?function(t,e,i,s){const n=i.parse(t[0],s),o=i.parse(t[1],s),a=Math.min(n,o),r=Math.max(n,o);let l=a,h=r;Math.abs(a)>Math.abs(r)&&(l=r,h=a),e[i.axis]=h,e._custom={barStart:l,barEnd:h,start:n,end:o,min:a,max:r}}(t,e,i,s):e[i.axis]=i.parse(t,s),e}function Vn(t,e,i,s){const n=t.iScale,o=t.vScale,a=n.getLabels(),r=n===o,l=[];let h,c,d,u;for(h=i,c=i+s;h<c;++h)u=e[h],d={},d[n.axis]=r||n.parse(a[h],h),l.push(Fn(u,d,o,h));return l}function Bn(t){return t&&void 0!==t.barStart&&void 0!==t.barEnd}function Wn(t,e,i,s){let n=e.borderSkipped;const o={};if(!n)return void(t.borderSkipped=o);if(!0===n)return void(t.borderSkipped={top:!0,right:!0,bottom:!0,left:!0});const{start:a,end:r,reverse:l,top:h,bottom:c}=function(t){let e,i,s,n,o;return t.horizontal?(e=t.base>t.x,i="left",s="right"):(e=t.base<t.y,i="bottom",s="top"),e?(n="end",o="start"):(n="start",o="end"),{start:i,end:s,reverse:e,top:n,bottom:o}}(t);"middle"===n&&i&&(t.enableBorderRadius=!0,(i._top||0)===s?n=h:(i._bottom||0)===s?n=c:(o[Nn(c,a,r,l)]=!0,n=h)),o[Nn(n,a,r,l)]=!0,t.borderSkipped=o}function Nn(t,e,i,s){var n,o,a;return s?(a=i,t=Hn(t=(n=t)===(o=e)?a:n===a?o:n,i,e)):t=Hn(t,e,i),t}function Hn(t,e,i){return"start"===t?e:"end"===t?i:t}function jn(t,{inflateAmount:e},i){t.inflateAmount="auto"===e?1===i?.33:0:e}class $n extends js{static id="doughnut";static defaults={datasetElementType:!1,dataElementType:"arc",animation:{animateRotate:!0,animateScale:!1},animations:{numbers:{type:"number",properties:["circumference","endAngle","innerRadius","outerRadius","startAngle","x","y","offset","borderWidth","spacing"]}},cutout:"50%",rotation:0,circumference:360,radius:"100%",spacing:0,indexAxis:"r"};static descriptors={_scriptable:t=>"spacing"!==t,_indexable:t=>"spacing"!==t&&!t.startsWith("borderDash")&&!t.startsWith("hoverBorderDash")};static overrides={aspectRatio:1,plugins:{legend:{labels:{generateLabels(t){const e=t.data,{labels:{pointStyle:i,textAlign:s,color:n,useBorderRadius:o,borderRadius:a}}=t.legend.options;return e.labels.length&&e.datasets.length?e.labels.map(((e,r)=>{const l=t.getDatasetMeta(0).controller.getStyle(r);return{text:e,fillStyle:l.backgroundColor,fontColor:n,hidden:!t.getDataVisibility(r),lineDash:l.borderDash,lineDashOffset:l.borderDashOffset,lineJoin:l.borderJoinStyle,lineWidth:l.borderWidth,strokeStyle:l.borderColor,textAlign:s,pointStyle:i,borderRadius:o&&(a||l.borderRadius),index:r}})):[]}},onClick(t,e,i){i.chart.toggleDataVisibility(e.index),i.chart.update()}}}};constructor(t,e){super(t,e),this.enableOptionSharing=!0,this.innerRadius=void 0,this.outerRadius=void 0,this.offsetX=void 0,this.offsetY=void 0}linkScales(){}parse(t,e){const i=this.getDataset().data,s=this._cachedMeta;if(!1===this._parsing)s._parsed=i;else{let n,a,r=t=>+i[t];if(o(i[t])){const{key:t="value"}=this._parsing;r=e=>+M(i[e],t)}for(n=t,a=t+e;n<a;++n)s._parsed[n]=r(n)}}_getRotation(){return $(this.options.rotation-90)}_getCircumference(){return $(this.options.circumference)}_getRotationExtents(){let t=O,e=-O;for(let i=0;i<this.chart.data.datasets.length;++i)if(this.chart.isDatasetVisible(i)&&this.chart.getDatasetMeta(i).type===this._type){const s=this.chart.getDatasetMeta(i).controller,n=s._getRotation(),o=s._getCircumference();t=Math.min(t,n),e=Math.max(e,n+o)}return{rotation:t,circumference:e-t}}update(t){const e=this.chart,{chartArea:i}=e,s=this._cachedMeta,n=s.data,o=this.getMaxBorderWidth()+this.getMaxOffset(n)+this.options.spacing,a=Math.max((Math.min(i.width,i.height)-o)/2,0),r=Math.min(h(this.options.cutout,a),1),l=this._getRingWeight(this.index),{circumference:d,rotation:u}=this._getRotationExtents(),{ratioX:f,ratioY:g,offsetX:p,offsetY:m}=function(t,e,i){let s=1,n=1,o=0,a=0;if(e<O){const r=t,l=r+e,h=Math.cos(r),c=Math.sin(r),d=Math.cos(l),u=Math.sin(l),f=(t,e,s)=>J(t,r,l,!0)?1:Math.max(e,e*i,s,s*i),g=(t,e,s)=>J(t,r,l,!0)?-1:Math.min(e,e*i,s,s*i),p=f(0,h,d),m=f(E,c,u),x=g(C,h,d),b=g(C+E,c,u);s=(p-x)/2,n=(m-b)/2,o=-(p+x)/2,a=-(m+b)/2}return{ratioX:s,ratioY:n,offsetX:o,offsetY:a}}(u,d,r),x=(i.width-o)/f,b=(i.height-o)/g,_=Math.max(Math.min(x,b)/2,0),y=c(this.options.radius,_),v=(y-Math.max(y*r,0))/this._getVisibleDatasetWeightTotal();this.offsetX=p*y,this.offsetY=m*y,s.total=this.calculateTotal(),this.outerRadius=y-v*this._getRingWeightOffset(this.index),this.innerRadius=Math.max(this.outerRadius-v*l,0),this.updateElements(n,0,n.length,t)}_circumference(t,e){const i=this.options,s=this._cachedMeta,n=this._getCircumference();return e&&i.animation.animateRotate||!this.chart.getDataVisibility(t)||null===s._parsed[t]||s.data[t].hidden?0:this.calculateCircumference(s._parsed[t]*n/O)}updateElements(t,e,i,s){const n="reset"===s,o=this.chart,a=o.chartArea,r=o.options.animation,l=(a.left+a.right)/2,h=(a.top+a.bottom)/2,c=n&&r.animateScale,d=c?0:this.innerRadius,u=c?0:this.outerRadius,{sharedOptions:f,includeOptions:g}=this._getSharedOptions(e,s);let p,m=this._getRotation();for(p=0;p<e;++p)m+=this._circumference(p,n);for(p=e;p<e+i;++p){const e=this._circumference(p,n),i=t[p],o={x:l+this.offsetX,y:h+this.offsetY,startAngle:m,endAngle:m+e,circumference:e,outerRadius:u,innerRadius:d};g&&(o.options=f||this.resolveDataElementOptions(p,i.active?"active":s)),m+=e,this.updateElement(i,p,o,s)}}calculateTotal(){const t=this._cachedMeta,e=t.data;let i,s=0;for(i=0;i<e.length;i++){const n=t._parsed[i];null===n||isNaN(n)||!this.chart.getDataVisibility(i)||e[i].hidden||(s+=Math.abs(n))}return s}calculateCircumference(t){const e=this._cachedMeta.total;return e>0&&!isNaN(t)?O*(Math.abs(t)/e):0}getLabelAndValue(t){const e=this._cachedMeta,i=this.chart,s=i.data.labels||[],n=ne(e._parsed[t],i.options.locale);return{label:s[t]||"",value:n}}getMaxBorderWidth(t){let e=0;const i=this.chart;let s,n,o,a,r;if(!t)for(s=0,n=i.data.datasets.length;s<n;++s)if(i.isDatasetVisible(s)){o=i.getDatasetMeta(s),t=o.data,a=o.controller;break}if(!t)return 0;for(s=0,n=t.length;s<n;++s)r=a.resolveDataElementOptions(s),"inner"!==r.borderAlign&&(e=Math.max(e,r.borderWidth||0,r.hoverBorderWidth||0));return e}getMaxOffset(t){let e=0;for(let i=0,s=t.length;i<s;++i){const t=this.resolveDataElementOptions(i);e=Math.max(e,t.offset||0,t.hoverOffset||0)}return e}_getRingWeightOffset(t){let e=0;for(let i=0;i<t;++i)this.chart.isDatasetVisible(i)&&(e+=this._getRingWeight(i));return e}_getRingWeight(t){return Math.max(l(this.chart.data.datasets[t].weight,1),0)}_getVisibleDatasetWeightTotal(){return this._getRingWeightOffset(this.chart.data.datasets.length)||1}}class Yn extends js{static id="polarArea";static defaults={dataElementType:"arc",animation:{animateRotate:!0,animateScale:!0},animations:{numbers:{type:"number",properties:["x","y","startAngle","endAngle","innerRadius","outerRadius"]}},indexAxis:"r",startAngle:0};static overrides={aspectRatio:1,plugins:{legend:{labels:{generateLabels(t){const e=t.data;if(e.labels.length&&e.datasets.length){const{labels:{pointStyle:i,color:s}}=t.legend.options;return e.labels.map(((e,n)=>{const o=t.getDatasetMeta(0).controller.getStyle(n);return{text:e,fillStyle:o.backgroundColor,strokeStyle:o.borderColor,fontColor:s,lineWidth:o.borderWidth,pointStyle:i,hidden:!t.getDataVisibility(n),index:n}}))}return[]}},onClick(t,e,i){i.chart.toggleDataVisibility(e.index),i.chart.update()}}},scales:{r:{type:"radialLinear",angleLines:{display:!1},beginAtZero:!0,grid:{circular:!0},pointLabels:{display:!1},startAngle:0}}};constructor(t,e){super(t,e),this.innerRadius=void 0,this.outerRadius=void 0}getLabelAndValue(t){const e=this._cachedMeta,i=this.chart,s=i.data.labels||[],n=ne(e._parsed[t].r,i.options.locale);return{label:s[t]||"",value:n}}parseObjectData(t,e,i,s){return ii.bind(this)(t,e,i,s)}update(t){const e=this._cachedMeta.data;this._updateRadius(),this.updateElements(e,0,e.length,t)}getMinMax(){const t=this._cachedMeta,e={min:Number.POSITIVE_INFINITY,max:Number.NEGATIVE_INFINITY};return t.data.forEach(((t,i)=>{const s=this.getParsed(i).r;!isNaN(s)&&this.chart.getDataVisibility(i)&&(s<e.min&&(e.min=s),s>e.max&&(e.max=s))})),e}_updateRadius(){const t=this.chart,e=t.chartArea,i=t.options,s=Math.min(e.right-e.left,e.bottom-e.top),n=Math.max(s/2,0),o=(n-Math.max(i.cutoutPercentage?n/100*i.cutoutPercentage:1,0))/t.getVisibleDatasetCount();this.outerRadius=n-o*this.index,this.innerRadius=this.outerRadius-o}updateElements(t,e,i,s){const n="reset"===s,o=this.chart,a=o.options.animation,r=this._cachedMeta.rScale,l=r.xCenter,h=r.yCenter,c=r.getIndexAngle(0)-.5*C;let d,u=c;const f=360/this.countVisibleElements();for(d=0;d<e;++d)u+=this._computeAngle(d,s,f);for(d=e;d<e+i;d++){const e=t[d];let i=u,g=u+this._computeAngle(d,s,f),p=o.getDataVisibility(d)?r.getDistanceFromCenterForValue(this.getParsed(d).r):0;u=g,n&&(a.animateScale&&(p=0),a.animateRotate&&(i=g=c));const m={x:l,y:h,innerRadius:0,outerRadius:p,startAngle:i,endAngle:g,options:this.resolveDataElementOptions(d,e.active?"active":s)};this.updateElement(e,d,m,s)}}countVisibleElements(){const t=this._cachedMeta;let e=0;return t.data.forEach(((t,i)=>{!isNaN(this.getParsed(i).r)&&this.chart.getDataVisibility(i)&&e++})),e}_computeAngle(t,e,i){return this.chart.getDataVisibility(t)?$(this.resolveDataElementOptions(t,e).angle||i):0}}var Un=Object.freeze({__proto__:null,BarController:class extends js{static id="bar";static defaults={datasetElementType:!1,dataElementType:"bar",categoryPercentage:.8,barPercentage:.9,grouped:!0,animations:{numbers:{type:"number",properties:["x","y","base","width","height"]}}};static overrides={scales:{_index_:{type:"category",offset:!0,grid:{offset:!0}},_value_:{type:"linear",beginAtZero:!0}}};parsePrimitiveData(t,e,i,s){return Vn(t,e,i,s)}parseArrayData(t,e,i,s){return Vn(t,e,i,s)}parseObjectData(t,e,i,s){const{iScale:n,vScale:o}=t,{xAxisKey:a="x",yAxisKey:r="y"}=this._parsing,l="x"===n.axis?a:r,h="x"===o.axis?a:r,c=[];let d,u,f,g;for(d=i,u=i+s;d<u;++d)g=e[d],f={},f[n.axis]=n.parse(M(g,l),d),c.push(Fn(M(g,h),f,o,d));return c}updateRangeFromParsed(t,e,i,s){super.updateRangeFromParsed(t,e,i,s);const n=i._custom;n&&e===this._cachedMeta.vScale&&(t.min=Math.min(t.min,n.min),t.max=Math.max(t.max,n.max))}getMaxOverflow(){return 0}getLabelAndValue(t){const e=this._cachedMeta,{iScale:i,vScale:s}=e,n=this.getParsed(t),o=n._custom,a=Bn(o)?"["+o.start+", "+o.end+"]":""+s.getLabelForValue(n[s.axis]);return{label:""+i.getLabelForValue(n[i.axis]),value:a}}initialize(){this.enableOptionSharing=!0,super.initialize();this._cachedMeta.stack=this.getDataset().stack}update(t){const e=this._cachedMeta;this.updateElements(e.data,0,e.data.length,t)}updateElements(t,e,i,n){const o="reset"===n,{index:a,_cachedMeta:{vScale:r}}=this,l=r.getBasePixel(),h=r.isHorizontal(),c=this._getRuler(),{sharedOptions:d,includeOptions:u}=this._getSharedOptions(e,n);for(let f=e;f<e+i;f++){const e=this.getParsed(f),i=o||s(e[r.axis])?{base:l,head:l}:this._calculateBarValuePixels(f),g=this._calculateBarIndexPixels(f,c),p=(e._stacks||{})[r.axis],m={horizontal:h,base:i.base,enableBorderRadius:!p||Bn(e._custom)||a===p._top||a===p._bottom,x:h?i.head:g.center,y:h?g.center:i.head,height:h?g.size:Math.abs(i.size),width:h?Math.abs(i.size):g.size};u&&(m.options=d||this.resolveDataElementOptions(f,t[f].active?"active":n));const x=m.options||t[f].options;Wn(m,x,p,a),jn(m,x,c.ratio),this.updateElement(t[f],f,m,n)}}_getStacks(t,e){const{iScale:i}=this._cachedMeta,n=i.getMatchingVisibleMetas(this._type).filter((t=>t.controller.options.grouped)),o=i.options.stacked,a=[],r=this._cachedMeta.controller.getParsed(e),l=r&&r[i.axis],h=t=>{const e=t._parsed.find((t=>t[i.axis]===l)),n=e&&e[t.vScale.axis];if(s(n)||isNaN(n))return!0};for(const i of n)if((void 0===e||!h(i))&&((!1===o||-1===a.indexOf(i.stack)||void 0===o&&void 0===i.stack)&&a.push(i.stack),i.index===t))break;return a.length||a.push(void 0),a}_getStackCount(t){return this._getStacks(void 0,t).length}_getAxisCount(){return this._getAxis().length}getFirstScaleIdForIndexAxis(){const t=this.chart.scales,e=this.chart.options.indexAxis;return Object.keys(t).filter((i=>t[i].axis===e)).shift()}_getAxis(){const t={},e=this.getFirstScaleIdForIndexAxis();for(const i of this.chart.data.datasets)t[l("x"===this.chart.options.indexAxis?i.xAxisID:i.yAxisID,e)]=!0;return Object.keys(t)}_getStackIndex(t,e,i){const s=this._getStacks(t,i),n=void 0!==e?s.indexOf(e):-1;return-1===n?s.length-1:n}_getRuler(){const t=this.options,e=this._cachedMeta,i=e.iScale,s=[];let n,o;for(n=0,o=e.data.length;n<o;++n)s.push(i.getPixelForValue(this.getParsed(n)[i.axis],n));const a=t.barThickness;return{min:a||zn(e),pixels:s,start:i._startPixel,end:i._endPixel,stackCount:this._getStackCount(),scale:i,grouped:t.grouped,ratio:a?1:t.categoryPercentage*t.barPercentage}}_calculateBarValuePixels(t){const{_cachedMeta:{vScale:e,_stacked:i,index:n},options:{base:o,minBarLength:a}}=this,r=o||0,l=this.getParsed(t),h=l._custom,c=Bn(h);let d,u,f=l[e.axis],g=0,p=i?this.applyStack(e,l,i):f;p!==f&&(g=p-f,p=f),c&&(f=h.barStart,p=h.barEnd-h.barStart,0!==f&&F(f)!==F(h.barEnd)&&(g=0),g+=f);const m=s(o)||c?g:o;let x=e.getPixelForValue(m);if(d=this.chart.getDataVisibility(t)?e.getPixelForValue(g+p):x,u=d-x,Math.abs(u)<a){u=function(t,e,i){return 0!==t?F(t):(e.isHorizontal()?1:-1)*(e.min>=i?1:-1)}(u,e,r)*a,f===r&&(x-=u/2);const t=e.getPixelForDecimal(0),s=e.getPixelForDecimal(1),o=Math.min(t,s),h=Math.max(t,s);x=Math.max(Math.min(x,h),o),d=x+u,i&&!c&&(l._stacks[e.axis]._visualValues[n]=e.getValueForPixel(d)-e.getValueForPixel(x))}if(x===e.getPixelForValue(r)){const t=F(u)*e.getLineWidthForValue(r)/2;x+=t,u-=t}return{size:u,base:x,head:d,center:d+u/2}}_calculateBarIndexPixels(t,e){const i=e.scale,n=this.options,o=n.skipNull,a=l(n.maxBarThickness,1/0);let r,h;const c=this._getAxisCount();if(e.grouped){const i=o?this._getStackCount(t):e.stackCount,d="flex"===n.barThickness?function(t,e,i,s){const n=e.pixels,o=n[t];let a=t>0?n[t-1]:null,r=t<n.length-1?n[t+1]:null;const l=i.categoryPercentage;null===a&&(a=o-(null===r?e.end-e.start:r-o)),null===r&&(r=o+o-a);const h=o-(o-Math.min(a,r))/2*l;return{chunk:Math.abs(r-a)/2*l/s,ratio:i.barPercentage,start:h}}(t,e,n,i*c):function(t,e,i,n){const o=i.barThickness;let a,r;return s(o)?(a=e.min*i.categoryPercentage,r=i.barPercentage):(a=o*n,r=1),{chunk:a/n,ratio:r,start:e.pixels[t]-a/2}}(t,e,n,i*c),u="x"===this.chart.options.indexAxis?this.getDataset().xAxisID:this.getDataset().yAxisID,f=this._getAxis().indexOf(l(u,this.getFirstScaleIdForIndexAxis())),g=this._getStackIndex(this.index,this._cachedMeta.stack,o?t:void 0)+f;r=d.start+d.chunk*g+d.chunk/2,h=Math.min(a,d.chunk*d.ratio)}else r=i.getPixelForValue(this.getParsed(t)[i.axis],t),h=Math.min(a,e.min*e.ratio);return{base:r-h/2,head:r+h/2,center:r,size:h}}draw(){const t=this._cachedMeta,e=t.vScale,i=t.data,s=i.length;let n=0;for(;n<s;++n)null===this.getParsed(n)[e.axis]||i[n].hidden||i[n].draw(this._ctx)}},BubbleController:class extends js{static id="bubble";static defaults={datasetElementType:!1,dataElementType:"point",animations:{numbers:{type:"number",properties:["x","y","borderWidth","radius"]}}};static overrides={scales:{x:{type:"linear"},y:{type:"linear"}}};initialize(){this.enableOptionSharing=!0,super.initialize()}parsePrimitiveData(t,e,i,s){const n=super.parsePrimitiveData(t,e,i,s);for(let t=0;t<n.length;t++)n[t]._custom=this.resolveDataElementOptions(t+i).radius;return n}parseArrayData(t,e,i,s){const n=super.parseArrayData(t,e,i,s);for(let t=0;t<n.length;t++){const s=e[i+t];n[t]._custom=l(s[2],this.resolveDataElementOptions(t+i).radius)}return n}parseObjectData(t,e,i,s){const n=super.parseObjectData(t,e,i,s);for(let t=0;t<n.length;t++){const s=e[i+t];n[t]._custom=l(s&&s.r&&+s.r,this.resolveDataElementOptions(t+i).radius)}return n}getMaxOverflow(){const t=this._cachedMeta.data;let e=0;for(let i=t.length-1;i>=0;--i)e=Math.max(e,t[i].size(this.resolveDataElementOptions(i))/2);return e>0&&e}getLabelAndValue(t){const e=this._cachedMeta,i=this.chart.data.labels||[],{xScale:s,yScale:n}=e,o=this.getParsed(t),a=s.getLabelForValue(o.x),r=n.getLabelForValue(o.y),l=o._custom;return{label:i[t]||"",value:"("+a+", "+r+(l?", "+l:"")+")"}}update(t){const e=this._cachedMeta.data;this.updateElements(e,0,e.length,t)}updateElements(t,e,i,s){const n="reset"===s,{iScale:o,vScale:a}=this._cachedMeta,{sharedOptions:r,includeOptions:l}=this._getSharedOptions(e,s),h=o.axis,c=a.axis;for(let d=e;d<e+i;d++){const e=t[d],i=!n&&this.getParsed(d),u={},f=u[h]=n?o.getPixelForDecimal(.5):o.getPixelForValue(i[h]),g=u[c]=n?a.getBasePixel():a.getPixelForValue(i[c]);u.skip=isNaN(f)||isNaN(g),l&&(u.options=r||this.resolveDataElementOptions(d,e.active?"active":s),n&&(u.options.radius=0)),this.updateElement(e,d,u,s)}}resolveDataElementOptions(t,e){const i=this.getParsed(t);let s=super.resolveDataElementOptions(t,e);s.$shared&&(s=Object.assign({},s,{$shared:!1}));const n=s.radius;return"active"!==e&&(s.radius=0),s.radius+=l(i&&i._custom,n),s}},DoughnutController:$n,LineController:class extends js{static id="line";static defaults={datasetElementType:"line",dataElementType:"point",showLine:!0,spanGaps:!1};static overrides={scales:{_index_:{type:"category"},_value_:{type:"linear"}}};initialize(){this.enableOptionSharing=!0,this.supportsDecimation=!0,super.initialize()}update(t){const e=this._cachedMeta,{dataset:i,data:s=[],_dataset:n}=e,o=this.chart._animationsDisabled;let{start:a,count:r}=pt(e,s,o);this._drawStart=a,this._drawCount=r,mt(e)&&(a=0,r=s.length),i._chart=this.chart,i._datasetIndex=this.index,i._decimated=!!n._decimated,i.points=s;const l=this.resolveDatasetElementOptions(t);this.options.showLine||(l.borderWidth=0),l.segment=this.options.segment,this.updateElement(i,void 0,{animated:!o,options:l},t),this.updateElements(s,a,r,t)}updateElements(t,e,i,n){const o="reset"===n,{iScale:a,vScale:r,_stacked:l,_dataset:h}=this._cachedMeta,{sharedOptions:c,includeOptions:d}=this._getSharedOptions(e,n),u=a.axis,f=r.axis,{spanGaps:g,segment:p}=this.options,m=N(g)?g:Number.POSITIVE_INFINITY,x=this.chart._animationsDisabled||o||"none"===n,b=e+i,_=t.length;let y=e>0&&this.getParsed(e-1);for(let i=0;i<_;++i){const g=t[i],_=x?g:{};if(i<e||i>=b){_.skip=!0;continue}const v=this.getParsed(i),M=s(v[f]),w=_[u]=a.getPixelForValue(v[u],i),k=_[f]=o||M?r.getBasePixel():r.getPixelForValue(l?this.applyStack(r,v,l):v[f],i);_.skip=isNaN(w)||isNaN(k)||M,_.stop=i>0&&Math.abs(v[u]-y[u])>m,p&&(_.parsed=v,_.raw=h.data[i]),d&&(_.options=c||this.resolveDataElementOptions(i,g.active?"active":n)),x||this.updateElement(g,i,_,n),y=v}}getMaxOverflow(){const t=this._cachedMeta,e=t.dataset,i=e.options&&e.options.borderWidth||0,s=t.data||[];if(!s.length)return i;const n=s[0].size(this.resolveDataElementOptions(0)),o=s[s.length-1].size(this.resolveDataElementOptions(s.length-1));return Math.max(i,n,o)/2}draw(){const t=this._cachedMeta;t.dataset.updateControlPoints(this.chart.chartArea,t.iScale.axis),super.draw()}},PieController:class extends $n{static id="pie";static defaults={cutout:0,rotation:0,circumference:360,radius:"100%"}},PolarAreaController:Yn,RadarController:class extends js{static id="radar";static defaults={datasetElementType:"line",dataElementType:"point",indexAxis:"r",showLine:!0,elements:{line:{fill:"start"}}};static overrides={aspectRatio:1,scales:{r:{type:"radialLinear"}}};getLabelAndValue(t){const e=this._cachedMeta.vScale,i=this.getParsed(t);return{label:e.getLabels()[t],value:""+e.getLabelForValue(i[e.axis])}}parseObjectData(t,e,i,s){return ii.bind(this)(t,e,i,s)}update(t){const e=this._cachedMeta,i=e.dataset,s=e.data||[],n=e.iScale.getLabels();if(i.points=s,"resize"!==t){const e=this.resolveDatasetElementOptions(t);this.options.showLine||(e.borderWidth=0);const o={_loop:!0,_fullLoop:n.length===s.length,options:e};this.updateElement(i,void 0,o,t)}this.updateElements(s,0,s.length,t)}updateElements(t,e,i,s){const n=this._cachedMeta.rScale,o="reset"===s;for(let a=e;a<e+i;a++){const e=t[a],i=this.resolveDataElementOptions(a,e.active?"active":s),r=n.getPointPositionForValue(a,this.getParsed(a).r),l=o?n.xCenter:r.x,h=o?n.yCenter:r.y,c={x:l,y:h,angle:r.angle,skip:isNaN(l)||isNaN(h),options:i};this.updateElement(e,a,c,s)}}},ScatterController:class extends js{static id="scatter";static defaults={datasetElementType:!1,dataElementType:"point",showLine:!1,fill:!1};static overrides={interaction:{mode:"point"},scales:{x:{type:"linear"},y:{type:"linear"}}};getLabelAndValue(t){const e=this._cachedMeta,i=this.chart.data.labels||[],{xScale:s,yScale:n}=e,o=this.getParsed(t),a=s.getLabelForValue(o.x),r=n.getLabelForValue(o.y);return{label:i[t]||"",value:"("+a+", "+r+")"}}update(t){const e=this._cachedMeta,{data:i=[]}=e,s=this.chart._animationsDisabled;let{start:n,count:o}=pt(e,i,s);if(this._drawStart=n,this._drawCount=o,mt(e)&&(n=0,o=i.length),this.options.showLine){this.datasetElementType||this.addElements();const{dataset:n,_dataset:o}=e;n._chart=this.chart,n._datasetIndex=this.index,n._decimated=!!o._decimated,n.points=i;const a=this.resolveDatasetElementOptions(t);a.segment=this.options.segment,this.updateElement(n,void 0,{animated:!s,options:a},t)}else this.datasetElementType&&(delete e.dataset,this.datasetElementType=!1);this.updateElements(i,n,o,t)}addElements(){const{showLine:t}=this.options;!this.datasetElementType&&t&&(this.datasetElementType=this.chart.registry.getElement("line")),super.addElements()}updateElements(t,e,i,n){const o="reset"===n,{iScale:a,vScale:r,_stacked:l,_dataset:h}=this._cachedMeta,c=this.resolveDataElementOptions(e,n),d=this.getSharedOptions(c),u=this.includeOptions(n,d),f=a.axis,g=r.axis,{spanGaps:p,segment:m}=this.options,x=N(p)?p:Number.POSITIVE_INFINITY,b=this.chart._animationsDisabled||o||"none"===n;let _=e>0&&this.getParsed(e-1);for(let c=e;c<e+i;++c){const e=t[c],i=this.getParsed(c),p=b?e:{},y=s(i[g]),v=p[f]=a.getPixelForValue(i[f],c),M=p[g]=o||y?r.getBasePixel():r.getPixelForValue(l?this.applyStack(r,i,l):i[g],c);p.skip=isNaN(v)||isNaN(M)||y,p.stop=c>0&&Math.abs(i[f]-_[f])>x,m&&(p.parsed=i,p.raw=h.data[c]),u&&(p.options=d||this.resolveDataElementOptions(c,e.active?"active":n)),b||this.updateElement(e,c,p,n),_=i}this.updateSharedOptions(d,n,c)}getMaxOverflow(){const t=this._cachedMeta,e=t.data||[];if(!this.options.showLine){let t=0;for(let i=e.length-1;i>=0;--i)t=Math.max(t,e[i].size(this.resolveDataElementOptions(i))/2);return t>0&&t}const i=t.dataset,s=i.options&&i.options.borderWidth||0;if(!e.length)return s;const n=e[0].size(this.resolveDataElementOptions(0)),o=e[e.length-1].size(this.resolveDataElementOptions(e.length-1));return Math.max(s,n,o)/2}}});function Xn(t,e,i,s){const n=vi(t.options.borderRadius,["outerStart","outerEnd","innerStart","innerEnd"]);const o=(i-e)/2,a=Math.min(o,s*e/2),r=t=>{const e=(i-Math.min(o,t))*s/2;return Z(t,0,Math.min(o,e))};return{outerStart:r(n.outerStart),outerEnd:r(n.outerEnd),innerStart:Z(n.innerStart,0,a),innerEnd:Z(n.innerEnd,0,a)}}function qn(t,e,i,s){return{x:i+t*Math.cos(e),y:s+t*Math.sin(e)}}function Kn(t,e,i,s,n,o){const{x:a,y:r,startAngle:l,pixelMargin:h,innerRadius:c}=e,d=Math.max(e.outerRadius+s+i-h,0),u=c>0?c+s+i+h:0;let f=0;const g=n-l;if(s){const t=((c>0?c-s:0)+(d>0?d-s:0))/2;f=(g-(0!==t?g*t/(t+s):g))/2}const p=(g-Math.max(.001,g*d-i/C)/d)/2,m=l+p+f,x=n-p-f,{outerStart:b,outerEnd:_,innerStart:y,innerEnd:v}=Xn(e,u,d,x-m),M=d-b,w=d-_,k=m+b/M,S=x-_/w,P=u+y,D=u+v,O=m+y/P,A=x-v/D;if(t.beginPath(),o){const e=(k+S)/2;if(t.arc(a,r,d,k,e),t.arc(a,r,d,e,S),_>0){const e=qn(w,S,a,r);t.arc(e.x,e.y,_,S,x+E)}const i=qn(D,x,a,r);if(t.lineTo(i.x,i.y),v>0){const e=qn(D,A,a,r);t.arc(e.x,e.y,v,x+E,A+Math.PI)}const s=(x-v/u+(m+y/u))/2;if(t.arc(a,r,u,x-v/u,s,!0),t.arc(a,r,u,s,m+y/u,!0),y>0){const e=qn(P,O,a,r);t.arc(e.x,e.y,y,O+Math.PI,m-E)}const n=qn(M,m,a,r);if(t.lineTo(n.x,n.y),b>0){const e=qn(M,k,a,r);t.arc(e.x,e.y,b,m-E,k)}}else{t.moveTo(a,r);const e=Math.cos(k)*d+a,i=Math.sin(k)*d+r;t.lineTo(e,i);const s=Math.cos(S)*d+a,n=Math.sin(S)*d+r;t.lineTo(s,n)}t.closePath()}function Gn(t,e,i,s,n){const{fullCircles:o,startAngle:a,circumference:r,options:l}=e,{borderWidth:h,borderJoinStyle:c,borderDash:d,borderDashOffset:u,borderRadius:f}=l,g="inner"===l.borderAlign;if(!h)return;t.setLineDash(d||[]),t.lineDashOffset=u,g?(t.lineWidth=2*h,t.lineJoin=c||"round"):(t.lineWidth=h,t.lineJoin=c||"bevel");let p=e.endAngle;if(o){Kn(t,e,i,s,p,n);for(let e=0;e<o;++e)t.stroke();isNaN(r)||(p=a+(r%O||O))}g&&function(t,e,i){const{startAngle:s,pixelMargin:n,x:o,y:a,outerRadius:r,innerRadius:l}=e;let h=n/r;t.beginPath(),t.arc(o,a,r,s-h,i+h),l>n?(h=n/l,t.arc(o,a,l,i+h,s-h,!0)):t.arc(o,a,n,i+E,s-E),t.closePath(),t.clip()}(t,e,p),l.selfJoin&&p-a>=C&&0===f&&"miter"!==c&&function(t,e,i){const{startAngle:s,x:n,y:o,outerRadius:a,innerRadius:r,options:l}=e,{borderWidth:h,borderJoinStyle:c}=l,d=Math.min(h/a,G(s-i));if(t.beginPath(),t.arc(n,o,a-h/2,s+d/2,i-d/2),r>0){const e=Math.min(h/r,G(s-i));t.arc(n,o,r+h/2,i-e/2,s+e/2,!0)}else{const e=Math.min(h/2,a*G(s-i));if("round"===c)t.arc(n,o,e,i-C/2,s+C/2,!0);else if("bevel"===c){const a=2*e*e,r=-a*Math.cos(i+C/2)+n,l=-a*Math.sin(i+C/2)+o,h=a*Math.cos(s+C/2)+n,c=a*Math.sin(s+C/2)+o;t.lineTo(r,l),t.lineTo(h,c)}}t.closePath(),t.moveTo(0,0),t.rect(0,0,t.canvas.width,t.canvas.height),t.clip("evenodd")}(t,e,p),o||(Kn(t,e,i,s,p,n),t.stroke())}function Jn(t,e,i=e){t.lineCap=l(i.borderCapStyle,e.borderCapStyle),t.setLineDash(l(i.borderDash,e.borderDash)),t.lineDashOffset=l(i.borderDashOffset,e.borderDashOffset),t.lineJoin=l(i.borderJoinStyle,e.borderJoinStyle),t.lineWidth=l(i.borderWidth,e.borderWidth),t.strokeStyle=l(i.borderColor,e.borderColor)}function Zn(t,e,i){t.lineTo(i.x,i.y)}function Qn(t,e,i={}){const s=t.length,{start:n=0,end:o=s-1}=i,{start:a,end:r}=e,l=Math.max(n,a),h=Math.min(o,r),c=n<a&&o<a||n>r&&o>r;return{count:s,start:l,loop:e.loop,ilen:h<l&&!c?s+h-l:h-l}}function to(t,e,i,s){const{points:n,options:o}=e,{count:a,start:r,loop:l,ilen:h}=Qn(n,i,s),c=function(t){return t.stepped?Fe:t.tension||"monotone"===t.cubicInterpolationMode?Ve:Zn}(o);let d,u,f,{move:g=!0,reverse:p}=s||{};for(d=0;d<=h;++d)u=n[(r+(p?h-d:d))%a],u.skip||(g?(t.moveTo(u.x,u.y),g=!1):c(t,f,u,p,o.stepped),f=u);return l&&(u=n[(r+(p?h:0))%a],c(t,f,u,p,o.stepped)),!!l}function eo(t,e,i,s){const n=e.points,{count:o,start:a,ilen:r}=Qn(n,i,s),{move:l=!0,reverse:h}=s||{};let c,d,u,f,g,p,m=0,x=0;const b=t=>(a+(h?r-t:t))%o,_=()=>{f!==g&&(t.lineTo(m,g),t.lineTo(m,f),t.lineTo(m,p))};for(l&&(d=n[b(0)],t.moveTo(d.x,d.y)),c=0;c<=r;++c){if(d=n[b(c)],d.skip)continue;const e=d.x,i=d.y,s=0|e;s===u?(i<f?f=i:i>g&&(g=i),m=(x*m+e)/++x):(_(),t.lineTo(e,i),u=s,x=0,f=g=i),p=i}_()}function io(t){const e=t.options,i=e.borderDash&&e.borderDash.length;return!(t._decimated||t._loop||e.tension||"monotone"===e.cubicInterpolationMode||e.stepped||i)?eo:to}const so="function"==typeof Path2D;function no(t,e,i,s){so&&!e.options.segment?function(t,e,i,s){let n=e._path;n||(n=e._path=new Path2D,e.path(n,i,s)&&n.closePath()),Jn(t,e.options),t.stroke(n)}(t,e,i,s):function(t,e,i,s){const{segments:n,options:o}=e,a=io(e);for(const r of n)Jn(t,o,r.style),t.beginPath(),a(t,e,r,{start:i,end:i+s-1})&&t.closePath(),t.stroke()}(t,e,i,s)}class oo extends $s{static id="line";static defaults={borderCapStyle:"butt",borderDash:[],borderDashOffset:0,borderJoinStyle:"miter",borderWidth:3,capBezierPoints:!0,cubicInterpolationMode:"default",fill:!1,spanGaps:!1,stepped:!1,tension:0};static defaultRoutes={backgroundColor:"backgroundColor",borderColor:"borderColor"};static descriptors={_scriptable:!0,_indexable:t=>"borderDash"!==t&&"fill"!==t};constructor(t){super(),this.animated=!0,this.options=void 0,this._chart=void 0,this._loop=void 0,this._fullLoop=void 0,this._path=void 0,this._points=void 0,this._segments=void 0,this._decimated=!1,this._pointsUpdated=!1,this._datasetIndex=void 0,t&&Object.assign(this,t)}updateControlPoints(t,e){const i=this.options;if((i.tension||"monotone"===i.cubicInterpolationMode)&&!i.stepped&&!this._pointsUpdated){const s=i.spanGaps?this._loop:this._fullLoop;hi(this._points,i,t,s,e),this._pointsUpdated=!0}}set points(t){this._points=t,delete this._segments,delete this._path,this._pointsUpdated=!1}get points(){return this._points}get segments(){return this._segments||(this._segments=zi(this,this.options.segment))}first(){const t=this.segments,e=this.points;return t.length&&e[t[0].start]}last(){const t=this.segments,e=this.points,i=t.length;return i&&e[t[i-1].end]}interpolate(t,e){const i=this.options,s=t[e],n=this.points,o=Ii(this,{property:e,start:s,end:s});if(!o.length)return;const a=[],r=function(t){return t.stepped?pi:t.tension||"monotone"===t.cubicInterpolationMode?mi:gi}(i);let l,h;for(l=0,h=o.length;l<h;++l){const{start:h,end:c}=o[l],d=n[h],u=n[c];if(d===u){a.push(d);continue}const f=r(d,u,Math.abs((s-d[e])/(u[e]-d[e])),i.stepped);f[e]=t[e],a.push(f)}return 1===a.length?a[0]:a}pathSegment(t,e,i){return io(this)(t,this,e,i)}path(t,e,i){const s=this.segments,n=io(this);let o=this._loop;e=e||0,i=i||this.points.length-e;for(const a of s)o&=n(t,this,a,{start:e,end:e+i-1});return!!o}draw(t,e,i,s){const n=this.options||{};(this.points||[]).length&&n.borderWidth&&(t.save(),no(t,this,i,s),t.restore()),this.animated&&(this._pointsUpdated=!1,this._path=void 0)}}function ao(t,e,i,s){const n=t.options,{[i]:o}=t.getProps([i],s);return Math.abs(e-o)<n.radius+n.hitRadius}function ro(t,e){const{x:i,y:s,base:n,width:o,height:a}=t.getProps(["x","y","base","width","height"],e);let r,l,h,c,d;return t.horizontal?(d=a/2,r=Math.min(i,n),l=Math.max(i,n),h=s-d,c=s+d):(d=o/2,r=i-d,l=i+d,h=Math.min(s,n),c=Math.max(s,n)),{left:r,top:h,right:l,bottom:c}}function lo(t,e,i,s){return t?0:Z(e,i,s)}function ho(t){const e=ro(t),i=e.right-e.left,s=e.bottom-e.top,n=function(t,e,i){const s=t.options.borderWidth,n=t.borderSkipped,o=Mi(s);return{t:lo(n.top,o.top,0,i),r:lo(n.right,o.right,0,e),b:lo(n.bottom,o.bottom,0,i),l:lo(n.left,o.left,0,e)}}(t,i/2,s/2),a=function(t,e,i){const{enableBorderRadius:s}=t.getProps(["enableBorderRadius"]),n=t.options.borderRadius,a=wi(n),r=Math.min(e,i),l=t.borderSkipped,h=s||o(n);return{topLeft:lo(!h||l.top||l.left,a.topLeft,0,r),topRight:lo(!h||l.top||l.right,a.topRight,0,r),bottomLeft:lo(!h||l.bottom||l.left,a.bottomLeft,0,r),bottomRight:lo(!h||l.bottom||l.right,a.bottomRight,0,r)}}(t,i/2,s/2);return{outer:{x:e.left,y:e.top,w:i,h:s,radius:a},inner:{x:e.left+n.l,y:e.top+n.t,w:i-n.l-n.r,h:s-n.t-n.b,radius:{topLeft:Math.max(0,a.topLeft-Math.max(n.t,n.l)),topRight:Math.max(0,a.topRight-Math.max(n.t,n.r)),bottomLeft:Math.max(0,a.bottomLeft-Math.max(n.b,n.l)),bottomRight:Math.max(0,a.bottomRight-Math.max(n.b,n.r))}}}}function co(t,e,i,s){const n=null===e,o=null===i,a=t&&!(n&&o)&&ro(t,s);return a&&(n||tt(e,a.left,a.right))&&(o||tt(i,a.top,a.bottom))}function uo(t,e){t.rect(e.x,e.y,e.w,e.h)}function fo(t,e,i={}){const s=t.x!==i.x?-e:0,n=t.y!==i.y?-e:0,o=(t.x+t.w!==i.x+i.w?e:0)-s,a=(t.y+t.h!==i.y+i.h?e:0)-n;return{x:t.x+s,y:t.y+n,w:t.w+o,h:t.h+a,radius:t.radius}}var go=Object.freeze({__proto__:null,ArcElement:class extends $s{static id="arc";static defaults={borderAlign:"center",borderColor:"#fff",borderDash:[],borderDashOffset:0,borderJoinStyle:void 0,borderRadius:0,borderWidth:2,offset:0,spacing:0,angle:void 0,circular:!0,selfJoin:!1};static defaultRoutes={backgroundColor:"backgroundColor"};static descriptors={_scriptable:!0,_indexable:t=>"borderDash"!==t};circumference;endAngle;fullCircles;innerRadius;outerRadius;pixelMargin;startAngle;constructor(t){super(),this.options=void 0,this.circumference=void 0,this.startAngle=void 0,this.endAngle=void 0,this.innerRadius=void 0,this.outerRadius=void 0,this.pixelMargin=0,this.fullCircles=0,t&&Object.assign(this,t)}inRange(t,e,i){const s=this.getProps(["x","y"],i),{angle:n,distance:o}=X(s,{x:t,y:e}),{startAngle:a,endAngle:r,innerRadius:h,outerRadius:c,circumference:d}=this.getProps(["startAngle","endAngle","innerRadius","outerRadius","circumference"],i),u=(this.options.spacing+this.options.borderWidth)/2,f=l(d,r-a),g=J(n,a,r)&&a!==r,p=f>=O||g,m=tt(o,h+u,c+u);return p&&m}getCenterPoint(t){const{x:e,y:i,startAngle:s,endAngle:n,innerRadius:o,outerRadius:a}=this.getProps(["x","y","startAngle","endAngle","innerRadius","outerRadius"],t),{offset:r,spacing:l}=this.options,h=(s+n)/2,c=(o+a+l+r)/2;return{x:e+Math.cos(h)*c,y:i+Math.sin(h)*c}}tooltipPosition(t){return this.getCenterPoint(t)}draw(t){const{options:e,circumference:i}=this,s=(e.offset||0)/4,n=(e.spacing||0)/2,o=e.circular;if(this.pixelMargin="inner"===e.borderAlign?.33:0,this.fullCircles=i>O?Math.floor(i/O):0,0===i||this.innerRadius<0||this.outerRadius<0)return;t.save();const a=(this.startAngle+this.endAngle)/2;t.translate(Math.cos(a)*s,Math.sin(a)*s);const r=s*(1-Math.sin(Math.min(C,i||0)));t.fillStyle=e.backgroundColor,t.strokeStyle=e.borderColor,function(t,e,i,s,n){const{fullCircles:o,startAngle:a,circumference:r}=e;let l=e.endAngle;if(o){Kn(t,e,i,s,l,n);for(let e=0;e<o;++e)t.fill();isNaN(r)||(l=a+(r%O||O))}Kn(t,e,i,s,l,n),t.fill()}(t,this,r,n,o),Gn(t,this,r,n,o),t.restore()}},BarElement:class extends $s{static id="bar";static defaults={borderSkipped:"start",borderWidth:0,borderRadius:0,inflateAmount:"auto",pointStyle:void 0};static defaultRoutes={backgroundColor:"backgroundColor",borderColor:"borderColor"};constructor(t){super(),this.options=void 0,this.horizontal=void 0,this.base=void 0,this.width=void 0,this.height=void 0,this.inflateAmount=void 0,t&&Object.assign(this,t)}draw(t){const{inflateAmount:e,options:{borderColor:i,backgroundColor:s}}=this,{inner:n,outer:o}=ho(this),a=(r=o.radius).topLeft||r.topRight||r.bottomLeft||r.bottomRight?He:uo;var r;t.save(),o.w===n.w&&o.h===n.h||(t.beginPath(),a(t,fo(o,e,n)),t.clip(),a(t,fo(n,-e,o)),t.fillStyle=i,t.fill("evenodd")),t.beginPath(),a(t,fo(n,e)),t.fillStyle=s,t.fill(),t.restore()}inRange(t,e,i){return co(this,t,e,i)}inXRange(t,e){return co(this,t,null,e)}inYRange(t,e){return co(this,null,t,e)}getCenterPoint(t){const{x:e,y:i,base:s,horizontal:n}=this.getProps(["x","y","base","horizontal"],t);return{x:n?(e+s)/2:e,y:n?i:(i+s)/2}}getRange(t){return"x"===t?this.width/2:this.height/2}},LineElement:oo,PointElement:class extends $s{static id="point";parsed;skip;stop;static defaults={borderWidth:1,hitRadius:1,hoverBorderWidth:1,hoverRadius:4,pointStyle:"circle",radius:3,rotation:0};static defaultRoutes={backgroundColor:"backgroundColor",borderColor:"borderColor"};constructor(t){super(),this.options=void 0,this.parsed=void 0,this.skip=void 0,this.stop=void 0,t&&Object.assign(this,t)}inRange(t,e,i){const s=this.options,{x:n,y:o}=this.getProps(["x","y"],i);return Math.pow(t-n,2)+Math.pow(e-o,2)<Math.pow(s.hitRadius+s.radius,2)}inXRange(t,e){return ao(this,t,"x",e)}inYRange(t,e){return ao(this,t,"y",e)}getCenterPoint(t){const{x:e,y:i}=this.getProps(["x","y"],t);return{x:e,y:i}}size(t){let e=(t=t||this.options||{}).radius||0;e=Math.max(e,e&&t.hoverRadius||0);return 2*(e+(e&&t.borderWidth||0))}draw(t,e){const i=this.options;this.skip||i.radius<.1||!Re(this,e,this.size(i)/2)||(t.strokeStyle=i.borderColor,t.lineWidth=i.borderWidth,t.fillStyle=i.backgroundColor,Le(t,i,this.x,this.y))}getRange(){const t=this.options||{};return t.radius+t.hitRadius}}});function po(t,e,i,s){const n=t.indexOf(e);if(-1===n)return((t,e,i,s)=>("string"==typeof e?(i=t.push(e)-1,s.unshift({index:i,label:e})):isNaN(e)&&(i=null),i))(t,e,i,s);return n!==t.lastIndexOf(e)?i:n}function mo(t){const e=this.getLabels();return t>=0&&t<e.length?e[t]:t}function xo(t,e,{horizontal:i,minRotation:s}){const n=$(s),o=(i?Math.sin(n):Math.cos(n))||.001,a=.75*e*(""+t).length;return Math.min(e/o,a)}class bo extends tn{constructor(t){super(t),this.start=void 0,this.end=void 0,this._startValue=void 0,this._endValue=void 0,this._valueRange=0}parse(t,e){return s(t)||("number"==typeof t||t instanceof Number)&&!isFinite(+t)?null:+t}handleTickRangeOptions(){const{beginAtZero:t}=this.options,{minDefined:e,maxDefined:i}=this.getUserBounds();let{min:s,max:n}=this;const o=t=>s=e?s:t,a=t=>n=i?n:t;if(t){const t=F(s),e=F(n);t<0&&e<0?a(0):t>0&&e>0&&o(0)}if(s===n){let e=0===n?1:Math.abs(.05*n);a(n+e),t||o(s-e)}this.min=s,this.max=n}getTickLimit(){const t=this.options.ticks;let e,{maxTicksLimit:i,stepSize:s}=t;return s?(e=Math.ceil(this.max/s)-Math.floor(this.min/s)+1,e>1e3&&(console.warn(`scales.${this.id}.ticks.stepSize: ${s} would result generating up to ${e} ticks. Limiting to 1000.`),e=1e3)):(e=this.computeTickLimit(),i=i||11),i&&(e=Math.min(i,e)),e}computeTickLimit(){return Number.POSITIVE_INFINITY}buildTicks(){const t=this.options,e=t.ticks;let i=this.getTickLimit();i=Math.max(2,i);const n=function(t,e){const i=[],{bounds:n,step:o,min:a,max:r,precision:l,count:h,maxTicks:c,maxDigits:d,includeBounds:u}=t,f=o||1,g=c-1,{min:p,max:m}=e,x=!s(a),b=!s(r),_=!s(h),y=(m-p)/(d+1);let v,M,w,k,S=B((m-p)/g/f)*f;if(S<1e-14&&!x&&!b)return[{value:p},{value:m}];k=Math.ceil(m/S)-Math.floor(p/S),k>g&&(S=B(k*S/g/f)*f),s(l)||(v=Math.pow(10,l),S=Math.ceil(S*v)/v),"ticks"===n?(M=Math.floor(p/S)*S,w=Math.ceil(m/S)*S):(M=p,w=m),x&&b&&o&&H((r-a)/o,S/1e3)?(k=Math.round(Math.min((r-a)/S,c)),S=(r-a)/k,M=a,w=r):_?(M=x?a:M,w=b?r:w,k=h-1,S=(w-M)/k):(k=(w-M)/S,k=V(k,Math.round(k),S/1e3)?Math.round(k):Math.ceil(k));const P=Math.max(U(S),U(M));v=Math.pow(10,s(l)?P:l),M=Math.round(M*v)/v,w=Math.round(w*v)/v;let D=0;for(x&&(u&&M!==a?(i.push({value:a}),M<a&&D++,V(Math.round((M+D*S)*v)/v,a,xo(a,y,t))&&D++):M<a&&D++);D<k;++D){const t=Math.round((M+D*S)*v)/v;if(b&&t>r)break;i.push({value:t})}return b&&u&&w!==r?i.length&&V(i[i.length-1].value,r,xo(r,y,t))?i[i.length-1].value=r:i.push({value:r}):b&&w!==r||i.push({value:w}),i}({maxTicks:i,bounds:t.bounds,min:t.min,max:t.max,precision:e.precision,step:e.stepSize,count:e.count,maxDigits:this._maxDigits(),horizontal:this.isHorizontal(),minRotation:e.minRotation||0,includeBounds:!1!==e.includeBounds},this._range||this);return"ticks"===t.bounds&&j(n,this,"value"),t.reverse?(n.reverse(),this.start=this.max,this.end=this.min):(this.start=this.min,this.end=this.max),n}configure(){const t=this.ticks;let e=this.min,i=this.max;if(super.configure(),this.options.offset&&t.length){const s=(i-e)/Math.max(t.length-1,1)/2;e-=s,i+=s}this._startValue=e,this._endValue=i,this._valueRange=i-e}getLabelForValue(t){return ne(t,this.chart.options.locale,this.options.ticks.format)}}class _o extends bo{static id="linear";static defaults={ticks:{callback:ae.formatters.numeric}};determineDataLimits(){const{min:t,max:e}=this.getMinMax(!0);this.min=a(t)?t:0,this.max=a(e)?e:1,this.handleTickRangeOptions()}computeTickLimit(){const t=this.isHorizontal(),e=t?this.width:this.height,i=$(this.options.ticks.minRotation),s=(t?Math.sin(i):Math.cos(i))||.001,n=this._resolveTickFontOptions(0);return Math.ceil(e/Math.min(40,n.lineHeight/s))}getPixelForValue(t){return null===t?NaN:this.getPixelForDecimal((t-this._startValue)/this._valueRange)}getValueForPixel(t){return this._startValue+this.getDecimalForPixel(t)*this._valueRange}}const yo=t=>Math.floor(z(t)),vo=(t,e)=>Math.pow(10,yo(t)+e);function Mo(t){return 1===t/Math.pow(10,yo(t))}function wo(t,e,i){const s=Math.pow(10,i),n=Math.floor(t/s);return Math.ceil(e/s)-n}function ko(t,{min:e,max:i}){e=r(t.min,e);const s=[],n=yo(e);let o=function(t,e){let i=yo(e-t);for(;wo(t,e,i)>10;)i++;for(;wo(t,e,i)<10;)i--;return Math.min(i,yo(t))}(e,i),a=o<0?Math.pow(10,Math.abs(o)):1;const l=Math.pow(10,o),h=n>o?Math.pow(10,n):0,c=Math.round((e-h)*a)/a,d=Math.floor((e-h)/l/10)*l*10;let u=Math.floor((c-d)/Math.pow(10,o)),f=r(t.min,Math.round((h+d+u*Math.pow(10,o))*a)/a);for(;f<i;)s.push({value:f,major:Mo(f),significand:u}),u>=10?u=u<15?15:20:u++,u>=20&&(o++,u=2,a=o>=0?1:a),f=Math.round((h+d+u*Math.pow(10,o))*a)/a;const g=r(t.max,f);return s.push({value:g,major:Mo(g),significand:u}),s}class So extends tn{static id="logarithmic";static defaults={ticks:{callback:ae.formatters.logarithmic,major:{enabled:!0}}};constructor(t){super(t),this.start=void 0,this.end=void 0,this._startValue=void 0,this._valueRange=0}parse(t,e){const i=bo.prototype.parse.apply(this,[t,e]);if(0!==i)return a(i)&&i>0?i:null;this._zero=!0}determineDataLimits(){const{min:t,max:e}=this.getMinMax(!0);this.min=a(t)?Math.max(0,t):null,this.max=a(e)?Math.max(0,e):null,this.options.beginAtZero&&(this._zero=!0),this._zero&&this.min!==this._suggestedMin&&!a(this._userMin)&&(this.min=t===vo(this.min,0)?vo(this.min,-1):vo(this.min,0)),this.handleTickRangeOptions()}handleTickRangeOptions(){const{minDefined:t,maxDefined:e}=this.getUserBounds();let i=this.min,s=this.max;const n=e=>i=t?i:e,o=t=>s=e?s:t;i===s&&(i<=0?(n(1),o(10)):(n(vo(i,-1)),o(vo(s,1)))),i<=0&&n(vo(s,-1)),s<=0&&o(vo(i,1)),this.min=i,this.max=s}buildTicks(){const t=this.options,e=ko({min:this._userMin,max:this._userMax},this);return"ticks"===t.bounds&&j(e,this,"value"),t.reverse?(e.reverse(),this.start=this.max,this.end=this.min):(this.start=this.min,this.end=this.max),e}getLabelForValue(t){return void 0===t?"0":ne(t,this.chart.options.locale,this.options.ticks.format)}configure(){const t=this.min;super.configure(),this._startValue=z(t),this._valueRange=z(this.max)-z(t)}getPixelForValue(t){return void 0!==t&&0!==t||(t=this.min),null===t||isNaN(t)?NaN:this.getPixelForDecimal(t===this.min?0:(z(t)-this._startValue)/this._valueRange)}getValueForPixel(t){const e=this.getDecimalForPixel(t);return Math.pow(10,this._startValue+e*this._valueRange)}}function Po(t){const e=t.ticks;if(e.display&&t.display){const t=ki(e.backdropPadding);return l(e.font&&e.font.size,ue.font.size)+t.height}return 0}function Do(t,e,i,s,n){return t===s||t===n?{start:e-i/2,end:e+i/2}:t<s||t>n?{start:e-i,end:e}:{start:e,end:e+i}}function Co(t){const e={l:t.left+t._padding.left,r:t.right-t._padding.right,t:t.top+t._padding.top,b:t.bottom-t._padding.bottom},i=Object.assign({},e),s=[],o=[],a=t._pointLabels.length,r=t.options.pointLabels,l=r.centerPointLabels?C/a:0;for(let u=0;u<a;u++){const a=r.setContext(t.getPointLabelContext(u));o[u]=a.padding;const f=t.getPointPosition(u,t.drawingArea+o[u],l),g=Si(a.font),p=(h=t.ctx,c=g,d=n(d=t._pointLabels[u])?d:[d],{w:Oe(h,c.string,d),h:d.length*c.lineHeight});s[u]=p;const m=G(t.getIndexAngle(u)+l),x=Math.round(Y(m));Oo(i,e,m,Do(x,f.x,p.w,0,180),Do(x,f.y,p.h,90,270))}var h,c,d;t.setCenterPoint(e.l-i.l,i.r-e.r,e.t-i.t,i.b-e.b),t._pointLabelItems=function(t,e,i){const s=[],n=t._pointLabels.length,o=t.options,{centerPointLabels:a,display:r}=o.pointLabels,l={extra:Po(o)/2,additionalAngle:a?C/n:0};let h;for(let o=0;o<n;o++){l.padding=i[o],l.size=e[o];const n=Ao(t,o,l);s.push(n),"auto"===r&&(n.visible=To(n,h),n.visible&&(h=n))}return s}(t,s,o)}function Oo(t,e,i,s,n){const o=Math.abs(Math.sin(i)),a=Math.abs(Math.cos(i));let r=0,l=0;s.start<e.l?(r=(e.l-s.start)/o,t.l=Math.min(t.l,e.l-r)):s.end>e.r&&(r=(s.end-e.r)/o,t.r=Math.max(t.r,e.r+r)),n.start<e.t?(l=(e.t-n.start)/a,t.t=Math.min(t.t,e.t-l)):n.end>e.b&&(l=(n.end-e.b)/a,t.b=Math.max(t.b,e.b+l))}function Ao(t,e,i){const s=t.drawingArea,{extra:n,additionalAngle:o,padding:a,size:r}=i,l=t.getPointPosition(e,s+n+a,o),h=Math.round(Y(G(l.angle+E))),c=function(t,e,i){90===i||270===i?t-=e/2:(i>270||i<90)&&(t-=e);return t}(l.y,r.h,h),d=function(t){if(0===t||180===t)return"center";if(t<180)return"left";return"right"}(h),u=function(t,e,i){"right"===i?t-=e:"center"===i&&(t-=e/2);return t}(l.x,r.w,d);return{visible:!0,x:l.x,y:c,textAlign:d,left:u,top:c,right:u+r.w,bottom:c+r.h}}function To(t,e){if(!e)return!0;const{left:i,top:s,right:n,bottom:o}=t;return!(Re({x:i,y:s},e)||Re({x:i,y:o},e)||Re({x:n,y:s},e)||Re({x:n,y:o},e))}function Lo(t,e,i){const{left:n,top:o,right:a,bottom:r}=i,{backdropColor:l}=e;if(!s(l)){const i=wi(e.borderRadius),s=ki(e.backdropPadding);t.fillStyle=l;const h=n-s.left,c=o-s.top,d=a-n+s.width,u=r-o+s.height;Object.values(i).some((t=>0!==t))?(t.beginPath(),He(t,{x:h,y:c,w:d,h:u,radius:i}),t.fill()):t.fillRect(h,c,d,u)}}function Eo(t,e,i,s){const{ctx:n}=t;if(i)n.arc(t.xCenter,t.yCenter,e,0,O);else{let i=t.getPointPosition(0,e);n.moveTo(i.x,i.y);for(let o=1;o<s;o++)i=t.getPointPosition(o,e),n.lineTo(i.x,i.y)}}class Ro extends bo{static id="radialLinear";static defaults={display:!0,animate:!0,position:"chartArea",angleLines:{display:!0,lineWidth:1,borderDash:[],borderDashOffset:0},grid:{circular:!1},startAngle:0,ticks:{showLabelBackdrop:!0,callback:ae.formatters.numeric},pointLabels:{backdropColor:void 0,backdropPadding:2,display:!0,font:{size:10},callback:t=>t,padding:5,centerPointLabels:!1}};static defaultRoutes={"angleLines.color":"borderColor","pointLabels.color":"color","ticks.color":"color"};static descriptors={angleLines:{_fallback:"grid"}};constructor(t){super(t),this.xCenter=void 0,this.yCenter=void 0,this.drawingArea=void 0,this._pointLabels=[],this._pointLabelItems=[]}setDimensions(){const t=this._padding=ki(Po(this.options)/2),e=this.width=this.maxWidth-t.width,i=this.height=this.maxHeight-t.height;this.xCenter=Math.floor(this.left+e/2+t.left),this.yCenter=Math.floor(this.top+i/2+t.top),this.drawingArea=Math.floor(Math.min(e,i)/2)}determineDataLimits(){const{min:t,max:e}=this.getMinMax(!1);this.min=a(t)&&!isNaN(t)?t:0,this.max=a(e)&&!isNaN(e)?e:0,this.handleTickRangeOptions()}computeTickLimit(){return Math.ceil(this.drawingArea/Po(this.options))}generateTickLabels(t){bo.prototype.generateTickLabels.call(this,t),this._pointLabels=this.getLabels().map(((t,e)=>{const i=d(this.options.pointLabels.callback,[t,e],this);return i||0===i?i:""})).filter(((t,e)=>this.chart.getDataVisibility(e)))}fit(){const t=this.options;t.display&&t.pointLabels.display?Co(this):this.setCenterPoint(0,0,0,0)}setCenterPoint(t,e,i,s){this.xCenter+=Math.floor((t-e)/2),this.yCenter+=Math.floor((i-s)/2),this.drawingArea-=Math.min(this.drawingArea/2,Math.max(t,e,i,s))}getIndexAngle(t){return G(t*(O/(this._pointLabels.length||1))+$(this.options.startAngle||0))}getDistanceFromCenterForValue(t){if(s(t))return NaN;const e=this.drawingArea/(this.max-this.min);return this.options.reverse?(this.max-t)*e:(t-this.min)*e}getValueForDistanceFromCenter(t){if(s(t))return NaN;const e=t/(this.drawingArea/(this.max-this.min));return this.options.reverse?this.max-e:this.min+e}getPointLabelContext(t){const e=this._pointLabels||[];if(t>=0&&t<e.length){const i=e[t];return function(t,e,i){return Ci(t,{label:i,index:e,type:"pointLabel"})}(this.getContext(),t,i)}}getPointPosition(t,e,i=0){const s=this.getIndexAngle(t)-E+i;return{x:Math.cos(s)*e+this.xCenter,y:Math.sin(s)*e+this.yCenter,angle:s}}getPointPositionForValue(t,e){return this.getPointPosition(t,this.getDistanceFromCenterForValue(e))}getBasePosition(t){return this.getPointPositionForValue(t||0,this.getBaseValue())}getPointLabelPosition(t){const{left:e,top:i,right:s,bottom:n}=this._pointLabelItems[t];return{left:e,top:i,right:s,bottom:n}}drawBackground(){const{backgroundColor:t,grid:{circular:e}}=this.options;if(t){const i=this.ctx;i.save(),i.beginPath(),Eo(this,this.getDistanceFromCenterForValue(this._endValue),e,this._pointLabels.length),i.closePath(),i.fillStyle=t,i.fill(),i.restore()}}drawGrid(){const t=this.ctx,e=this.options,{angleLines:i,grid:s,border:n}=e,o=this._pointLabels.length;let a,r,l;if(e.pointLabels.display&&function(t,e){const{ctx:i,options:{pointLabels:s}}=t;for(let n=e-1;n>=0;n--){const e=t._pointLabelItems[n];if(!e.visible)continue;const o=s.setContext(t.getPointLabelContext(n));Lo(i,o,e);const a=Si(o.font),{x:r,y:l,textAlign:h}=e;Ne(i,t._pointLabels[n],r,l+a.lineHeight/2,a,{color:o.color,textAlign:h,textBaseline:"middle"})}}(this,o),s.display&&this.ticks.forEach(((t,e)=>{if(0!==e||0===e&&this.min<0){r=this.getDistanceFromCenterForValue(t.value);const i=this.getContext(e),a=s.setContext(i),l=n.setContext(i);!function(t,e,i,s,n){const o=t.ctx,a=e.circular,{color:r,lineWidth:l}=e;!a&&!s||!r||!l||i<0||(o.save(),o.strokeStyle=r,o.lineWidth=l,o.setLineDash(n.dash||[]),o.lineDashOffset=n.dashOffset,o.beginPath(),Eo(t,i,a,s),o.closePath(),o.stroke(),o.restore())}(this,a,r,o,l)}})),i.display){for(t.save(),a=o-1;a>=0;a--){const s=i.setContext(this.getPointLabelContext(a)),{color:n,lineWidth:o}=s;o&&n&&(t.lineWidth=o,t.strokeStyle=n,t.setLineDash(s.borderDash),t.lineDashOffset=s.borderDashOffset,r=this.getDistanceFromCenterForValue(e.reverse?this.min:this.max),l=this.getPointPosition(a,r),t.beginPath(),t.moveTo(this.xCenter,this.yCenter),t.lineTo(l.x,l.y),t.stroke())}t.restore()}}drawBorder(){}drawLabels(){const t=this.ctx,e=this.options,i=e.ticks;if(!i.display)return;const s=this.getIndexAngle(0);let n,o;t.save(),t.translate(this.xCenter,this.yCenter),t.rotate(s),t.textAlign="center",t.textBaseline="middle",this.ticks.forEach(((s,a)=>{if(0===a&&this.min>=0&&!e.reverse)return;const r=i.setContext(this.getContext(a)),l=Si(r.font);if(n=this.getDistanceFromCenterForValue(this.ticks[a].value),r.showLabelBackdrop){t.font=l.string,o=t.measureText(s.label).width,t.fillStyle=r.backdropColor;const e=ki(r.backdropPadding);t.fillRect(-o/2-e.left,-n-l.size/2-e.top,o+e.width,l.size+e.height)}Ne(t,s.label,0,-n,l,{color:r.color,strokeColor:r.textStrokeColor,strokeWidth:r.textStrokeWidth})})),t.restore()}drawTitle(){}}const Io={millisecond:{common:!0,size:1,steps:1e3},second:{common:!0,size:1e3,steps:60},minute:{common:!0,size:6e4,steps:60},hour:{common:!0,size:36e5,steps:24},day:{common:!0,size:864e5,steps:30},week:{common:!1,size:6048e5,steps:4},month:{common:!0,size:2628e6,steps:12},quarter:{common:!1,size:7884e6,steps:4},year:{common:!0,size:3154e7}},zo=Object.keys(Io);function Fo(t,e){return t-e}function Vo(t,e){if(s(e))return null;const i=t._adapter,{parser:n,round:o,isoWeekday:r}=t._parseOpts;let l=e;return"function"==typeof n&&(l=n(l)),a(l)||(l="string"==typeof n?i.parse(l,n):i.parse(l)),null===l?null:(o&&(l="week"!==o||!N(r)&&!0!==r?i.startOf(l,o):i.startOf(l,"isoWeek",r)),+l)}function Bo(t,e,i,s){const n=zo.length;for(let o=zo.indexOf(t);o<n-1;++o){const t=Io[zo[o]],n=t.steps?t.steps:Number.MAX_SAFE_INTEGER;if(t.common&&Math.ceil((i-e)/(n*t.size))<=s)return zo[o]}return zo[n-1]}function Wo(t,e,i){if(i){if(i.length){const{lo:s,hi:n}=et(i,e);t[i[s]>=e?i[s]:i[n]]=!0}}else t[e]=!0}function No(t,e,i){const s=[],n={},o=e.length;let a,r;for(a=0;a<o;++a)r=e[a],n[r]=a,s.push({value:r,major:!1});return 0!==o&&i?function(t,e,i,s){const n=t._adapter,o=+n.startOf(e[0].value,s),a=e[e.length-1].value;let r,l;for(r=o;r<=a;r=+n.add(r,1,s))l=i[r],l>=0&&(e[l].major=!0);return e}(t,s,n,i):s}class Ho extends tn{static id="time";static defaults={bounds:"data",adapters:{},time:{parser:!1,unit:!1,round:!1,isoWeekday:!1,minUnit:"millisecond",displayFormats:{}},ticks:{source:"auto",callback:!1,major:{enabled:!1}}};constructor(t){super(t),this._cache={data:[],labels:[],all:[]},this._unit="day",this._majorUnit=void 0,this._offsets={},this._normalized=!1,this._parseOpts=void 0}init(t,e={}){const i=t.time||(t.time={}),s=this._adapter=new In._date(t.adapters.date);s.init(e),b(i.displayFormats,s.formats()),this._parseOpts={parser:i.parser,round:i.round,isoWeekday:i.isoWeekday},super.init(t),this._normalized=e.normalized}parse(t,e){return void 0===t?null:Vo(this,t)}beforeLayout(){super.beforeLayout(),this._cache={data:[],labels:[],all:[]}}determineDataLimits(){const t=this.options,e=this._adapter,i=t.time.unit||"day";let{min:s,max:n,minDefined:o,maxDefined:r}=this.getUserBounds();function l(t){o||isNaN(t.min)||(s=Math.min(s,t.min)),r||isNaN(t.max)||(n=Math.max(n,t.max))}o&&r||(l(this._getLabelBounds()),"ticks"===t.bounds&&"labels"===t.ticks.source||l(this.getMinMax(!1))),s=a(s)&&!isNaN(s)?s:+e.startOf(Date.now(),i),n=a(n)&&!isNaN(n)?n:+e.endOf(Date.now(),i)+1,this.min=Math.min(s,n-1),this.max=Math.max(s+1,n)}_getLabelBounds(){const t=this.getLabelTimestamps();let e=Number.POSITIVE_INFINITY,i=Number.NEGATIVE_INFINITY;return t.length&&(e=t[0],i=t[t.length-1]),{min:e,max:i}}buildTicks(){const t=this.options,e=t.time,i=t.ticks,s="labels"===i.source?this.getLabelTimestamps():this._generate();"ticks"===t.bounds&&s.length&&(this.min=this._userMin||s[0],this.max=this._userMax||s[s.length-1]);const n=this.min,o=nt(s,n,this.max);return this._unit=e.unit||(i.autoSkip?Bo(e.minUnit,this.min,this.max,this._getLabelCapacity(n)):function(t,e,i,s,n){for(let o=zo.length-1;o>=zo.indexOf(i);o--){const i=zo[o];if(Io[i].common&&t._adapter.diff(n,s,i)>=e-1)return i}return zo[i?zo.indexOf(i):0]}(this,o.length,e.minUnit,this.min,this.max)),this._majorUnit=i.major.enabled&&"year"!==this._unit?function(t){for(let e=zo.indexOf(t)+1,i=zo.length;e<i;++e)if(Io[zo[e]].common)return zo[e]}(this._unit):void 0,this.initOffsets(s),t.reverse&&o.reverse(),No(this,o,this._majorUnit)}afterAutoSkip(){this.options.offsetAfterAutoskip&&this.initOffsets(this.ticks.map((t=>+t.value)))}initOffsets(t=[]){let e,i,s=0,n=0;this.options.offset&&t.length&&(e=this.getDecimalForValue(t[0]),s=1===t.length?1-e:(this.getDecimalForValue(t[1])-e)/2,i=this.getDecimalForValue(t[t.length-1]),n=1===t.length?i:(i-this.getDecimalForValue(t[t.length-2]))/2);const o=t.length<3?.5:.25;s=Z(s,0,o),n=Z(n,0,o),this._offsets={start:s,end:n,factor:1/(s+1+n)}}_generate(){const t=this._adapter,e=this.min,i=this.max,s=this.options,n=s.time,o=n.unit||Bo(n.minUnit,e,i,this._getLabelCapacity(e)),a=l(s.ticks.stepSize,1),r="week"===o&&n.isoWeekday,h=N(r)||!0===r,c={};let d,u,f=e;if(h&&(f=+t.startOf(f,"isoWeek",r)),f=+t.startOf(f,h?"day":o),t.diff(i,e,o)>1e5*a)throw new Error(e+" and "+i+" are too far apart with stepSize of "+a+" "+o);const g="data"===s.ticks.source&&this.getDataTimestamps();for(d=f,u=0;d<i;d=+t.add(d,a,o),u++)Wo(c,d,g);return d!==i&&"ticks"!==s.bounds&&1!==u||Wo(c,d,g),Object.keys(c).sort(Fo).map((t=>+t))}getLabelForValue(t){const e=this._adapter,i=this.options.time;return i.tooltipFormat?e.format(t,i.tooltipFormat):e.format(t,i.displayFormats.datetime)}format(t,e){const i=this.options.time.displayFormats,s=this._unit,n=e||i[s];return this._adapter.format(t,n)}_tickFormatFunction(t,e,i,s){const n=this.options,o=n.ticks.callback;if(o)return d(o,[t,e,i],this);const a=n.time.displayFormats,r=this._unit,l=this._majorUnit,h=r&&a[r],c=l&&a[l],u=i[e],f=l&&c&&u&&u.major;return this._adapter.format(t,s||(f?c:h))}generateTickLabels(t){let e,i,s;for(e=0,i=t.length;e<i;++e)s=t[e],s.label=this._tickFormatFunction(s.value,e,t)}getDecimalForValue(t){return null===t?NaN:(t-this.min)/(this.max-this.min)}getPixelForValue(t){const e=this._offsets,i=this.getDecimalForValue(t);return this.getPixelForDecimal((e.start+i)*e.factor)}getValueForPixel(t){const e=this._offsets,i=this.getDecimalForPixel(t)/e.factor-e.end;return this.min+i*(this.max-this.min)}_getLabelSize(t){const e=this.options.ticks,i=this.ctx.measureText(t).width,s=$(this.isHorizontal()?e.maxRotation:e.minRotation),n=Math.cos(s),o=Math.sin(s),a=this._resolveTickFontOptions(0).size;return{w:i*n+a*o,h:i*o+a*n}}_getLabelCapacity(t){const e=this.options.time,i=e.displayFormats,s=i[e.unit]||i.millisecond,n=this._tickFormatFunction(t,0,No(this,[t],this._majorUnit),s),o=this._getLabelSize(n),a=Math.floor(this.isHorizontal()?this.width/o.w:this.height/o.h)-1;return a>0?a:1}getDataTimestamps(){let t,e,i=this._cache.data||[];if(i.length)return i;const s=this.getMatchingVisibleMetas();if(this._normalized&&s.length)return this._cache.data=s[0].controller.getAllParsedValues(this);for(t=0,e=s.length;t<e;++t)i=i.concat(s[t].controller.getAllParsedValues(this));return this._cache.data=this.normalize(i)}getLabelTimestamps(){const t=this._cache.labels||[];let e,i;if(t.length)return t;const s=this.getLabels();for(e=0,i=s.length;e<i;++e)t.push(Vo(this,s[e]));return this._cache.labels=this._normalized?t:this.normalize(t)}normalize(t){return lt(t.sort(Fo))}}function jo(t,e,i){let s,n,o,a,r=0,l=t.length-1;i?(e>=t[r].pos&&e<=t[l].pos&&({lo:r,hi:l}=it(t,"pos",e)),({pos:s,time:o}=t[r]),({pos:n,time:a}=t[l])):(e>=t[r].time&&e<=t[l].time&&({lo:r,hi:l}=it(t,"time",e)),({time:s,pos:o}=t[r]),({time:n,pos:a}=t[l]));const h=n-s;return h?o+(a-o)*(e-s)/h:o}var $o=Object.freeze({__proto__:null,CategoryScale:class extends tn{static id="category";static defaults={ticks:{callback:mo}};constructor(t){super(t),this._startValue=void 0,this._valueRange=0,this._addedLabels=[]}init(t){const e=this._addedLabels;if(e.length){const t=this.getLabels();for(const{index:i,label:s}of e)t[i]===s&&t.splice(i,1);this._addedLabels=[]}super.init(t)}parse(t,e){if(s(t))return null;const i=this.getLabels();return((t,e)=>null===t?null:Z(Math.round(t),0,e))(e=isFinite(e)&&i[e]===t?e:po(i,t,l(e,t),this._addedLabels),i.length-1)}determineDataLimits(){const{minDefined:t,maxDefined:e}=this.getUserBounds();let{min:i,max:s}=this.getMinMax(!0);"ticks"===this.options.bounds&&(t||(i=0),e||(s=this.getLabels().length-1)),this.min=i,this.max=s}buildTicks(){const t=this.min,e=this.max,i=this.options.offset,s=[];let n=this.getLabels();n=0===t&&e===n.length-1?n:n.slice(t,e+1),this._valueRange=Math.max(n.length-(i?0:1),1),this._startValue=this.min-(i?.5:0);for(let i=t;i<=e;i++)s.push({value:i});return s}getLabelForValue(t){return mo.call(this,t)}configure(){super.configure(),this.isHorizontal()||(this._reversePixels=!this._reversePixels)}getPixelForValue(t){return"number"!=typeof t&&(t=this.parse(t)),null===t?NaN:this.getPixelForDecimal((t-this._startValue)/this._valueRange)}getPixelForTick(t){const e=this.ticks;return t<0||t>e.length-1?null:this.getPixelForValue(e[t].value)}getValueForPixel(t){return Math.round(this._startValue+this.getDecimalForPixel(t)*this._valueRange)}getBasePixel(){return this.bottom}},LinearScale:_o,LogarithmicScale:So,RadialLinearScale:Ro,TimeScale:Ho,TimeSeriesScale:class extends Ho{static id="timeseries";static defaults=Ho.defaults;constructor(t){super(t),this._table=[],this._minPos=void 0,this._tableRange=void 0}initOffsets(){const t=this._getTimestampsForTable(),e=this._table=this.buildLookupTable(t);this._minPos=jo(e,this.min),this._tableRange=jo(e,this.max)-this._minPos,super.initOffsets(t)}buildLookupTable(t){const{min:e,max:i}=this,s=[],n=[];let o,a,r,l,h;for(o=0,a=t.length;o<a;++o)l=t[o],l>=e&&l<=i&&s.push(l);if(s.length<2)return[{time:e,pos:0},{time:i,pos:1}];for(o=0,a=s.length;o<a;++o)h=s[o+1],r=s[o-1],l=s[o],Math.round((h+r)/2)!==l&&n.push({time:l,pos:o/(a-1)});return n}_generate(){const t=this.min,e=this.max;let i=super.getDataTimestamps();return i.includes(t)&&i.length||i.splice(0,0,t),i.includes(e)&&1!==i.length||i.push(e),i.sort(((t,e)=>t-e))}_getTimestampsForTable(){let t=this._cache.all||[];if(t.length)return t;const e=this.getDataTimestamps(),i=this.getLabelTimestamps();return t=e.length&&i.length?this.normalize(e.concat(i)):e.length?e:i,t=this._cache.all=t,t}getDecimalForValue(t){return(jo(this._table,t)-this._minPos)/this._tableRange}getValueForPixel(t){const e=this._offsets,i=this.getDecimalForPixel(t)/e.factor-e.end;return jo(this._table,i*this._tableRange+this._minPos,!0)}}});const Yo=["rgb(54, 162, 235)","rgb(255, 99, 132)","rgb(255, 159, 64)","rgb(255, 205, 86)","rgb(75, 192, 192)","rgb(153, 102, 255)","rgb(201, 203, 207)"],Uo=Yo.map((t=>t.replace("rgb(","rgba(").replace(")",", 0.5)")));function Xo(t){return Yo[t%Yo.length]}function qo(t){return Uo[t%Uo.length]}function Ko(t){let e=0;return(i,s)=>{const n=t.getDatasetMeta(s).controller;n instanceof $n?e=function(t,e){return t.backgroundColor=t.data.map((()=>Xo(e++))),e}(i,e):n instanceof Yn?e=function(t,e){return t.backgroundColor=t.data.map((()=>qo(e++))),e}(i,e):n&&(e=function(t,e){return t.borderColor=Xo(e),t.backgroundColor=qo(e),++e}(i,e))}}function Go(t){let e;for(e in t)if(t[e].borderColor||t[e].backgroundColor)return!0;return!1}var Jo={id:"colors",defaults:{enabled:!0,forceOverride:!1},beforeLayout(t,e,i){if(!i.enabled)return;const{data:{datasets:s},options:n}=t.config,{elements:o}=n,a=Go(s)||(r=n)&&(r.borderColor||r.backgroundColor)||o&&Go(o)||"rgba(0,0,0,0.1)"!==ue.borderColor||"rgba(0,0,0,0.1)"!==ue.backgroundColor;var r;if(!i.forceOverride&&a)return;const l=Ko(t);s.forEach(l)}};function Zo(t){if(t._decimated){const e=t._data;delete t._decimated,delete t._data,Object.defineProperty(t,"data",{configurable:!0,enumerable:!0,writable:!0,value:e})}}function Qo(t){t.data.datasets.forEach((t=>{Zo(t)}))}var ta={id:"decimation",defaults:{algorithm:"min-max",enabled:!1},beforeElementsUpdate:(t,e,i)=>{if(!i.enabled)return void Qo(t);const n=t.width;t.data.datasets.forEach(((e,o)=>{const{_data:a,indexAxis:r}=e,l=t.getDatasetMeta(o),h=a||e.data;if("y"===Pi([r,t.options.indexAxis]))return;if(!l.controller.supportsDecimation)return;const c=t.scales[l.xAxisID];if("linear"!==c.type&&"time"!==c.type)return;if(t.options.parsing)return;let{start:d,count:u}=function(t,e){const i=e.length;let s,n=0;const{iScale:o}=t,{min:a,max:r,minDefined:l,maxDefined:h}=o.getUserBounds();return l&&(n=Z(it(e,o.axis,a).lo,0,i-1)),s=h?Z(it(e,o.axis,r).hi+1,n,i)-n:i-n,{start:n,count:s}}(l,h);if(u<=(i.threshold||4*n))return void Zo(e);let f;switch(s(a)&&(e._data=h,delete e.data,Object.defineProperty(e,"data",{configurable:!0,enumerable:!0,get:function(){return this._decimated},set:function(t){this._data=t}})),i.algorithm){case"lttb":f=function(t,e,i,s,n){const o=n.samples||s;if(o>=i)return t.slice(e,e+i);const a=[],r=(i-2)/(o-2);let l=0;const h=e+i-1;let c,d,u,f,g,p=e;for(a[l++]=t[p],c=0;c<o-2;c++){let s,n=0,o=0;const h=Math.floor((c+1)*r)+1+e,m=Math.min(Math.floor((c+2)*r)+1,i)+e,x=m-h;for(s=h;s<m;s++)n+=t[s].x,o+=t[s].y;n/=x,o/=x;const b=Math.floor(c*r)+1+e,_=Math.min(Math.floor((c+1)*r)+1,i)+e,{x:y,y:v}=t[p];for(u=f=-1,s=b;s<_;s++)f=.5*Math.abs((y-n)*(t[s].y-v)-(y-t[s].x)*(o-v)),f>u&&(u=f,d=t[s],g=s);a[l++]=d,p=g}return a[l++]=t[h],a}(h,d,u,n,i);break;case"min-max":f=function(t,e,i,n){let o,a,r,l,h,c,d,u,f,g,p=0,m=0;const x=[],b=e+i-1,_=t[e].x,y=t[b].x-_;for(o=e;o<e+i;++o){a=t[o],r=(a.x-_)/y*n,l=a.y;const e=0|r;if(e===h)l<f?(f=l,c=o):l>g&&(g=l,d=o),p=(m*p+a.x)/++m;else{const i=o-1;if(!s(c)&&!s(d)){const e=Math.min(c,d),s=Math.max(c,d);e!==u&&e!==i&&x.push({...t[e],x:p}),s!==u&&s!==i&&x.push({...t[s],x:p})}o>0&&i!==u&&x.push(t[i]),x.push(a),h=e,m=0,f=g=l,c=d=u=o}}return x}(h,d,u,n);break;default:throw new Error(`Unsupported decimation algorithm '${i.algorithm}'`)}e._decimated=f}))},destroy(t){Qo(t)}};function ea(t,e,i,s){if(s)return;let n=e[t],o=i[t];return"angle"===t&&(n=G(n),o=G(o)),{property:t,start:n,end:o}}function ia(t,e,i){for(;e>t;e--){const t=i[e];if(!isNaN(t.x)&&!isNaN(t.y))break}return e}function sa(t,e,i,s){return t&&e?s(t[i],e[i]):t?t[i]:e?e[i]:0}function na(t,e){let i=[],s=!1;return n(t)?(s=!0,i=t):i=function(t,e){const{x:i=null,y:s=null}=t||{},n=e.points,o=[];return e.segments.forEach((({start:t,end:e})=>{e=ia(t,e,n);const a=n[t],r=n[e];null!==s?(o.push({x:a.x,y:s}),o.push({x:r.x,y:s})):null!==i&&(o.push({x:i,y:a.y}),o.push({x:i,y:r.y}))})),o}(t,e),i.length?new oo({points:i,options:{tension:0},_loop:s,_fullLoop:s}):null}function oa(t){return t&&!1!==t.fill}function aa(t,e,i){let s=t[e].fill;const n=[e];let o;if(!i)return s;for(;!1!==s&&-1===n.indexOf(s);){if(!a(s))return s;if(o=t[s],!o)return!1;if(o.visible)return s;n.push(s),s=o.fill}return!1}function ra(t,e,i){const s=function(t){const e=t.options,i=e.fill;let s=l(i&&i.target,i);void 0===s&&(s=!!e.backgroundColor);if(!1===s||null===s)return!1;if(!0===s)return"origin";return s}(t);if(o(s))return!isNaN(s.value)&&s;let n=parseFloat(s);return a(n)&&Math.floor(n)===n?function(t,e,i,s){"-"!==t&&"+"!==t||(i=e+i);if(i===e||i<0||i>=s)return!1;return i}(s[0],e,n,i):["origin","start","end","stack","shape"].indexOf(s)>=0&&s}function la(t,e,i){const s=[];for(let n=0;n<i.length;n++){const o=i[n],{first:a,last:r,point:l}=ha(o,e,"x");if(!(!l||a&&r))if(a)s.unshift(l);else if(t.push(l),!r)break}t.push(...s)}function ha(t,e,i){const s=t.interpolate(e,i);if(!s)return{};const n=s[i],o=t.segments,a=t.points;let r=!1,l=!1;for(let t=0;t<o.length;t++){const e=o[t],s=a[e.start][i],h=a[e.end][i];if(tt(n,s,h)){r=n===s,l=n===h;break}}return{first:r,last:l,point:s}}class ca{constructor(t){this.x=t.x,this.y=t.y,this.radius=t.radius}pathSegment(t,e,i){const{x:s,y:n,radius:o}=this;return e=e||{start:0,end:O},t.arc(s,n,o,e.end,e.start,!0),!i.bounds}interpolate(t){const{x:e,y:i,radius:s}=this,n=t.angle;return{x:e+Math.cos(n)*s,y:i+Math.sin(n)*s,angle:n}}}function da(t){const{chart:e,fill:i,line:s}=t;if(a(i))return function(t,e){const i=t.getDatasetMeta(e),s=i&&t.isDatasetVisible(e);return s?i.dataset:null}(e,i);if("stack"===i)return function(t){const{scale:e,index:i,line:s}=t,n=[],o=s.segments,a=s.points,r=function(t,e){const i=[],s=t.getMatchingVisibleMetas("line");for(let t=0;t<s.length;t++){const n=s[t];if(n.index===e)break;n.hidden||i.unshift(n.dataset)}return i}(e,i);r.push(na({x:null,y:e.bottom},s));for(let t=0;t<o.length;t++){const e=o[t];for(let t=e.start;t<=e.end;t++)la(n,a[t],r)}return new oo({points:n,options:{}})}(t);if("shape"===i)return!0;const n=function(t){const e=t.scale||{};if(e.getPointPositionForValue)return function(t){const{scale:e,fill:i}=t,s=e.options,n=e.getLabels().length,a=s.reverse?e.max:e.min,r=function(t,e,i){let s;return s="start"===t?i:"end"===t?e.options.reverse?e.min:e.max:o(t)?t.value:e.getBaseValue(),s}(i,e,a),l=[];if(s.grid.circular){const t=e.getPointPositionForValue(0,a);return new ca({x:t.x,y:t.y,radius:e.getDistanceFromCenterForValue(r)})}for(let t=0;t<n;++t)l.push(e.getPointPositionForValue(t,r));return l}(t);return function(t){const{scale:e={},fill:i}=t,s=function(t,e){let i=null;return"start"===t?i=e.bottom:"end"===t?i=e.top:o(t)?i=e.getPixelForValue(t.value):e.getBasePixel&&(i=e.getBasePixel()),i}(i,e);if(a(s)){const t=e.isHorizontal();return{x:t?s:null,y:t?null:s}}return null}(t)}(t);return n instanceof ca?n:na(n,s)}function ua(t,e,i){const s=da(e),{chart:n,index:o,line:a,scale:r,axis:l}=e,h=a.options,c=h.fill,d=h.backgroundColor,{above:u=d,below:f=d}=c||{},g=n.getDatasetMeta(o),p=Ni(n,g);s&&a.points.length&&(Ie(t,i),function(t,e){const{line:i,target:s,above:n,below:o,area:a,scale:r,clip:l}=e,h=i._loop?"angle":e.axis;t.save();let c=o;o!==n&&("x"===h?(fa(t,s,a.top),pa(t,{line:i,target:s,color:n,scale:r,property:h,clip:l}),t.restore(),t.save(),fa(t,s,a.bottom)):"y"===h&&(ga(t,s,a.left),pa(t,{line:i,target:s,color:o,scale:r,property:h,clip:l}),t.restore(),t.save(),ga(t,s,a.right),c=n));pa(t,{line:i,target:s,color:c,scale:r,property:h,clip:l}),t.restore()}(t,{line:a,target:s,above:u,below:f,area:i,scale:r,axis:l,clip:p}),ze(t))}function fa(t,e,i){const{segments:s,points:n}=e;let o=!0,a=!1;t.beginPath();for(const r of s){const{start:s,end:l}=r,h=n[s],c=n[ia(s,l,n)];o?(t.moveTo(h.x,h.y),o=!1):(t.lineTo(h.x,i),t.lineTo(h.x,h.y)),a=!!e.pathSegment(t,r,{move:a}),a?t.closePath():t.lineTo(c.x,i)}t.lineTo(e.first().x,i),t.closePath(),t.clip()}function ga(t,e,i){const{segments:s,points:n}=e;let o=!0,a=!1;t.beginPath();for(const r of s){const{start:s,end:l}=r,h=n[s],c=n[ia(s,l,n)];o?(t.moveTo(h.x,h.y),o=!1):(t.lineTo(i,h.y),t.lineTo(h.x,h.y)),a=!!e.pathSegment(t,r,{move:a}),a?t.closePath():t.lineTo(i,c.y)}t.lineTo(i,e.first().y),t.closePath(),t.clip()}function pa(t,e){const{line:i,target:s,property:n,color:o,scale:a,clip:r}=e,l=function(t,e,i){const s=t.segments,n=t.points,o=e.points,a=[];for(const t of s){let{start:s,end:r}=t;r=ia(s,r,n);const l=ea(i,n[s],n[r],t.loop);if(!e.segments){a.push({source:t,target:l,start:n[s],end:n[r]});continue}const h=Ii(e,l);for(const e of h){const s=ea(i,o[e.start],o[e.end],e.loop),r=Ri(t,n,s);for(const t of r)a.push({source:t,target:e,start:{[i]:sa(l,s,"start",Math.max)},end:{[i]:sa(l,s,"end",Math.min)}})}}return a}(i,s,n);for(const{source:e,target:h,start:c,end:d}of l){const{style:{backgroundColor:l=o}={}}=e,u=!0!==s;t.save(),t.fillStyle=l,ma(t,a,r,u&&ea(n,c,d)),t.beginPath();const f=!!i.pathSegment(t,e);let g;if(u){f?t.closePath():xa(t,s,d,n);const e=!!s.pathSegment(t,h,{move:f,reverse:!0});g=f&&e,g||xa(t,s,c,n)}t.closePath(),t.fill(g?"evenodd":"nonzero"),t.restore()}}function ma(t,e,i,s){const n=e.chart.chartArea,{property:o,start:a,end:r}=s||{};if("x"===o||"y"===o){let e,s,l,h;"x"===o?(e=a,s=n.top,l=r,h=n.bottom):(e=n.left,s=a,l=n.right,h=r),t.beginPath(),i&&(e=Math.max(e,i.left),l=Math.min(l,i.right),s=Math.max(s,i.top),h=Math.min(h,i.bottom)),t.rect(e,s,l-e,h-s),t.clip()}}function xa(t,e,i,s){const n=e.interpolate(i,s);n&&t.lineTo(n.x,n.y)}var ba={id:"filler",afterDatasetsUpdate(t,e,i){const s=(t.data.datasets||[]).length,n=[];let o,a,r,l;for(a=0;a<s;++a)o=t.getDatasetMeta(a),r=o.dataset,l=null,r&&r.options&&r instanceof oo&&(l={visible:t.isDatasetVisible(a),index:a,fill:ra(r,a,s),chart:t,axis:o.controller.options.indexAxis,scale:o.vScale,line:r}),o.$filler=l,n.push(l);for(a=0;a<s;++a)l=n[a],l&&!1!==l.fill&&(l.fill=aa(n,a,i.propagate))},beforeDraw(t,e,i){const s="beforeDraw"===i.drawTime,n=t.getSortedVisibleDatasetMetas(),o=t.chartArea;for(let e=n.length-1;e>=0;--e){const i=n[e].$filler;i&&(i.line.updateControlPoints(o,i.axis),s&&i.fill&&ua(t.ctx,i,o))}},beforeDatasetsDraw(t,e,i){if("beforeDatasetsDraw"!==i.drawTime)return;const s=t.getSortedVisibleDatasetMetas();for(let e=s.length-1;e>=0;--e){const i=s[e].$filler;oa(i)&&ua(t.ctx,i,t.chartArea)}},beforeDatasetDraw(t,e,i){const s=e.meta.$filler;oa(s)&&"beforeDatasetDraw"===i.drawTime&&ua(t.ctx,s,t.chartArea)},defaults:{propagate:!0,drawTime:"beforeDatasetDraw"}};const _a=(t,e)=>{let{boxHeight:i=e,boxWidth:s=e}=t;return t.usePointStyle&&(i=Math.min(i,e),s=t.pointStyleWidth||Math.min(s,e)),{boxWidth:s,boxHeight:i,itemHeight:Math.max(e,i)}};class ya extends $s{constructor(t){super(),this._added=!1,this.legendHitBoxes=[],this._hoveredItem=null,this.doughnutMode=!1,this.chart=t.chart,this.options=t.options,this.ctx=t.ctx,this.legendItems=void 0,this.columnSizes=void 0,this.lineWidths=void 0,this.maxHeight=void 0,this.maxWidth=void 0,this.top=void 0,this.bottom=void 0,this.left=void 0,this.right=void 0,this.height=void 0,this.width=void 0,this._margins=void 0,this.position=void 0,this.weight=void 0,this.fullSize=void 0}update(t,e,i){this.maxWidth=t,this.maxHeight=e,this._margins=i,this.setDimensions(),this.buildLabels(),this.fit()}setDimensions(){this.isHorizontal()?(this.width=this.maxWidth,this.left=this._margins.left,this.right=this.width):(this.height=this.maxHeight,this.top=this._margins.top,this.bottom=this.height)}buildLabels(){const t=this.options.labels||{};let e=d(t.generateLabels,[this.chart],this)||[];t.filter&&(e=e.filter((e=>t.filter(e,this.chart.data)))),t.sort&&(e=e.sort(((e,i)=>t.sort(e,i,this.chart.data)))),this.options.reverse&&e.reverse(),this.legendItems=e}fit(){const{options:t,ctx:e}=this;if(!t.display)return void(this.width=this.height=0);const i=t.labels,s=Si(i.font),n=s.size,o=this._computeTitleHeight(),{boxWidth:a,itemHeight:r}=_a(i,n);let l,h;e.font=s.string,this.isHorizontal()?(l=this.maxWidth,h=this._fitRows(o,n,a,r)+10):(h=this.maxHeight,l=this._fitCols(o,s,a,r)+10),this.width=Math.min(l,t.maxWidth||this.maxWidth),this.height=Math.min(h,t.maxHeight||this.maxHeight)}_fitRows(t,e,i,s){const{ctx:n,maxWidth:o,options:{labels:{padding:a}}}=this,r=this.legendHitBoxes=[],l=this.lineWidths=[0],h=s+a;let c=t;n.textAlign="left",n.textBaseline="middle";let d=-1,u=-h;return this.legendItems.forEach(((t,f)=>{const g=i+e/2+n.measureText(t.text).width;(0===f||l[l.length-1]+g+2*a>o)&&(c+=h,l[l.length-(f>0?0:1)]=0,u+=h,d++),r[f]={left:0,top:u,row:d,width:g,height:s},l[l.length-1]+=g+a})),c}_fitCols(t,e,i,s){const{ctx:n,maxHeight:o,options:{labels:{padding:a}}}=this,r=this.legendHitBoxes=[],l=this.columnSizes=[],h=o-t;let c=a,d=0,u=0,f=0,g=0;return this.legendItems.forEach(((t,o)=>{const{itemWidth:p,itemHeight:m}=function(t,e,i,s,n){const o=function(t,e,i,s){let n=t.text;n&&"string"!=typeof n&&(n=n.reduce(((t,e)=>t.length>e.length?t:e)));return e+i.size/2+s.measureText(n).width}(s,t,e,i),a=function(t,e,i){let s=t;"string"!=typeof e.text&&(s=va(e,i));return s}(n,s,e.lineHeight);return{itemWidth:o,itemHeight:a}}(i,e,n,t,s);o>0&&u+m+2*a>h&&(c+=d+a,l.push({width:d,height:u}),f+=d+a,g++,d=u=0),r[o]={left:f,top:u,col:g,width:p,height:m},d=Math.max(d,p),u+=m+a})),c+=d,l.push({width:d,height:u}),c}adjustHitBoxes(){if(!this.options.display)return;const t=this._computeTitleHeight(),{legendHitBoxes:e,options:{align:i,labels:{padding:s},rtl:n}}=this,o=Oi(n,this.left,this.width);if(this.isHorizontal()){let n=0,a=ft(i,this.left+s,this.right-this.lineWidths[n]);for(const r of e)n!==r.row&&(n=r.row,a=ft(i,this.left+s,this.right-this.lineWidths[n])),r.top+=this.top+t+s,r.left=o.leftForLtr(o.x(a),r.width),a+=r.width+s}else{let n=0,a=ft(i,this.top+t+s,this.bottom-this.columnSizes[n].height);for(const r of e)r.col!==n&&(n=r.col,a=ft(i,this.top+t+s,this.bottom-this.columnSizes[n].height)),r.top=a,r.left+=this.left+s,r.left=o.leftForLtr(o.x(r.left),r.width),a+=r.height+s}}isHorizontal(){return"top"===this.options.position||"bottom"===this.options.position}draw(){if(this.options.display){const t=this.ctx;Ie(t,this),this._draw(),ze(t)}}_draw(){const{options:t,columnSizes:e,lineWidths:i,ctx:s}=this,{align:n,labels:o}=t,a=ue.color,r=Oi(t.rtl,this.left,this.width),h=Si(o.font),{padding:c}=o,d=h.size,u=d/2;let f;this.drawTitle(),s.textAlign=r.textAlign("left"),s.textBaseline="middle",s.lineWidth=.5,s.font=h.string;const{boxWidth:g,boxHeight:p,itemHeight:m}=_a(o,d),x=this.isHorizontal(),b=this._computeTitleHeight();f=x?{x:ft(n,this.left+c,this.right-i[0]),y:this.top+c+b,line:0}:{x:this.left+c,y:ft(n,this.top+b+c,this.bottom-e[0].height),line:0},Ai(this.ctx,t.textDirection);const _=m+c;this.legendItems.forEach(((y,v)=>{s.strokeStyle=y.fontColor,s.fillStyle=y.fontColor;const M=s.measureText(y.text).width,w=r.textAlign(y.textAlign||(y.textAlign=o.textAlign)),k=g+u+M;let S=f.x,P=f.y;r.setWidth(this.width),x?v>0&&S+k+c>this.right&&(P=f.y+=_,f.line++,S=f.x=ft(n,this.left+c,this.right-i[f.line])):v>0&&P+_>this.bottom&&(S=f.x=S+e[f.line].width+c,f.line++,P=f.y=ft(n,this.top+b+c,this.bottom-e[f.line].height));if(function(t,e,i){if(isNaN(g)||g<=0||isNaN(p)||p<0)return;s.save();const n=l(i.lineWidth,1);if(s.fillStyle=l(i.fillStyle,a),s.lineCap=l(i.lineCap,"butt"),s.lineDashOffset=l(i.lineDashOffset,0),s.lineJoin=l(i.lineJoin,"miter"),s.lineWidth=n,s.strokeStyle=l(i.strokeStyle,a),s.setLineDash(l(i.lineDash,[])),o.usePointStyle){const a={radius:p*Math.SQRT2/2,pointStyle:i.pointStyle,rotation:i.rotation,borderWidth:n},l=r.xPlus(t,g/2);Ee(s,a,l,e+u,o.pointStyleWidth&&g)}else{const o=e+Math.max((d-p)/2,0),a=r.leftForLtr(t,g),l=wi(i.borderRadius);s.beginPath(),Object.values(l).some((t=>0!==t))?He(s,{x:a,y:o,w:g,h:p,radius:l}):s.rect(a,o,g,p),s.fill(),0!==n&&s.stroke()}s.restore()}(r.x(S),P,y),S=gt(w,S+g+u,x?S+k:this.right,t.rtl),function(t,e,i){Ne(s,i.text,t,e+m/2,h,{strikethrough:i.hidden,textAlign:r.textAlign(i.textAlign)})}(r.x(S),P,y),x)f.x+=k+c;else if("string"!=typeof y.text){const t=h.lineHeight;f.y+=va(y,t)+c}else f.y+=_})),Ti(this.ctx,t.textDirection)}drawTitle(){const t=this.options,e=t.title,i=Si(e.font),s=ki(e.padding);if(!e.display)return;const n=Oi(t.rtl,this.left,this.width),o=this.ctx,a=e.position,r=i.size/2,l=s.top+r;let h,c=this.left,d=this.width;if(this.isHorizontal())d=Math.max(...this.lineWidths),h=this.top+l,c=ft(t.align,c,this.right-d);else{const e=this.columnSizes.reduce(((t,e)=>Math.max(t,e.height)),0);h=l+ft(t.align,this.top,this.bottom-e-t.labels.padding-this._computeTitleHeight())}const u=ft(a,c,c+d);o.textAlign=n.textAlign(ut(a)),o.textBaseline="middle",o.strokeStyle=e.color,o.fillStyle=e.color,o.font=i.string,Ne(o,e.text,u,h,i)}_computeTitleHeight(){const t=this.options.title,e=Si(t.font),i=ki(t.padding);return t.display?e.lineHeight+i.height:0}_getLegendItemAt(t,e){let i,s,n;if(tt(t,this.left,this.right)&&tt(e,this.top,this.bottom))for(n=this.legendHitBoxes,i=0;i<n.length;++i)if(s=n[i],tt(t,s.left,s.left+s.width)&&tt(e,s.top,s.top+s.height))return this.legendItems[i];return null}handleEvent(t){const e=this.options;if(!function(t,e){if(("mousemove"===t||"mouseout"===t)&&(e.onHover||e.onLeave))return!0;if(e.onClick&&("click"===t||"mouseup"===t))return!0;return!1}(t.type,e))return;const i=this._getLegendItemAt(t.x,t.y);if("mousemove"===t.type||"mouseout"===t.type){const o=this._hoveredItem,a=(n=i,null!==(s=o)&&null!==n&&s.datasetIndex===n.datasetIndex&&s.index===n.index);o&&!a&&d(e.onLeave,[t,o,this],this),this._hoveredItem=i,i&&!a&&d(e.onHover,[t,i,this],this)}else i&&d(e.onClick,[t,i,this],this);var s,n}}function va(t,e){return e*(t.text?t.text.length:0)}var Ma={id:"legend",_element:ya,start(t,e,i){const s=t.legend=new ya({ctx:t.ctx,options:i,chart:t});ls.configure(t,s,i),ls.addBox(t,s)},stop(t){ls.removeBox(t,t.legend),delete t.legend},beforeUpdate(t,e,i){const s=t.legend;ls.configure(t,s,i),s.options=i},afterUpdate(t){const e=t.legend;e.buildLabels(),e.adjustHitBoxes()},afterEvent(t,e){e.replay||t.legend.handleEvent(e.event)},defaults:{display:!0,position:"top",align:"center",fullSize:!0,reverse:!1,weight:1e3,onClick(t,e,i){const s=e.datasetIndex,n=i.chart;n.isDatasetVisible(s)?(n.hide(s),e.hidden=!0):(n.show(s),e.hidden=!1)},onHover:null,onLeave:null,labels:{color:t=>t.chart.options.color,boxWidth:40,padding:10,generateLabels(t){const e=t.data.datasets,{labels:{usePointStyle:i,pointStyle:s,textAlign:n,color:o,useBorderRadius:a,borderRadius:r}}=t.legend.options;return t._getSortedDatasetMetas().map((t=>{const l=t.controller.getStyle(i?0:void 0),h=ki(l.borderWidth);return{text:e[t.index].label,fillStyle:l.backgroundColor,fontColor:o,hidden:!t.visible,lineCap:l.borderCapStyle,lineDash:l.borderDash,lineDashOffset:l.borderDashOffset,lineJoin:l.borderJoinStyle,lineWidth:(h.width+h.height)/4,strokeStyle:l.borderColor,pointStyle:s||l.pointStyle,rotation:l.rotation,textAlign:n||l.textAlign,borderRadius:a&&(r||l.borderRadius),datasetIndex:t.index}}),this)}},title:{color:t=>t.chart.options.color,display:!1,position:"center",text:""}},descriptors:{_scriptable:t=>!t.startsWith("on"),labels:{_scriptable:t=>!["generateLabels","filter","sort"].includes(t)}}};class wa extends $s{constructor(t){super(),this.chart=t.chart,this.options=t.options,this.ctx=t.ctx,this._padding=void 0,this.top=void 0,this.bottom=void 0,this.left=void 0,this.right=void 0,this.width=void 0,this.height=void 0,this.position=void 0,this.weight=void 0,this.fullSize=void 0}update(t,e){const i=this.options;if(this.left=0,this.top=0,!i.display)return void(this.width=this.height=this.right=this.bottom=0);this.width=this.right=t,this.height=this.bottom=e;const s=n(i.text)?i.text.length:1;this._padding=ki(i.padding);const o=s*Si(i.font).lineHeight+this._padding.height;this.isHorizontal()?this.height=o:this.width=o}isHorizontal(){const t=this.options.position;return"top"===t||"bottom"===t}_drawArgs(t){const{top:e,left:i,bottom:s,right:n,options:o}=this,a=o.align;let r,l,h,c=0;return this.isHorizontal()?(l=ft(a,i,n),h=e+t,r=n-i):("left"===o.position?(l=i+t,h=ft(a,s,e),c=-.5*C):(l=n-t,h=ft(a,e,s),c=.5*C),r=s-e),{titleX:l,titleY:h,maxWidth:r,rotation:c}}draw(){const t=this.ctx,e=this.options;if(!e.display)return;const i=Si(e.font),s=i.lineHeight/2+this._padding.top,{titleX:n,titleY:o,maxWidth:a,rotation:r}=this._drawArgs(s);Ne(t,e.text,0,0,i,{color:e.color,maxWidth:a,rotation:r,textAlign:ut(e.align),textBaseline:"middle",translation:[n,o]})}}var ka={id:"title",_element:wa,start(t,e,i){!function(t,e){const i=new wa({ctx:t.ctx,options:e,chart:t});ls.configure(t,i,e),ls.addBox(t,i),t.titleBlock=i}(t,i)},stop(t){const e=t.titleBlock;ls.removeBox(t,e),delete t.titleBlock},beforeUpdate(t,e,i){const s=t.titleBlock;ls.configure(t,s,i),s.options=i},defaults:{align:"center",display:!1,font:{weight:"bold"},fullSize:!0,padding:10,position:"top",text:"",weight:2e3},defaultRoutes:{color:"color"},descriptors:{_scriptable:!0,_indexable:!1}};const Sa=new WeakMap;var Pa={id:"subtitle",start(t,e,i){const s=new wa({ctx:t.ctx,options:i,chart:t});ls.configure(t,s,i),ls.addBox(t,s),Sa.set(t,s)},stop(t){ls.removeBox(t,Sa.get(t)),Sa.delete(t)},beforeUpdate(t,e,i){const s=Sa.get(t);ls.configure(t,s,i),s.options=i},defaults:{align:"center",display:!1,font:{weight:"normal"},fullSize:!0,padding:0,position:"top",text:"",weight:1500},defaultRoutes:{color:"color"},descriptors:{_scriptable:!0,_indexable:!1}};const Da={average(t){if(!t.length)return!1;let e,i,s=new Set,n=0,o=0;for(e=0,i=t.length;e<i;++e){const i=t[e].element;if(i&&i.hasValue()){const t=i.tooltipPosition();s.add(t.x),n+=t.y,++o}}if(0===o||0===s.size)return!1;return{x:[...s].reduce(((t,e)=>t+e))/s.size,y:n/o}},nearest(t,e){if(!t.length)return!1;let i,s,n,o=e.x,a=e.y,r=Number.POSITIVE_INFINITY;for(i=0,s=t.length;i<s;++i){const s=t[i].element;if(s&&s.hasValue()){const t=q(e,s.getCenterPoint());t<r&&(r=t,n=s)}}if(n){const t=n.tooltipPosition();o=t.x,a=t.y}return{x:o,y:a}}};function Ca(t,e){return e&&(n(e)?Array.prototype.push.apply(t,e):t.push(e)),t}function Oa(t){return("string"==typeof t||t instanceof String)&&t.indexOf("\n")>-1?t.split("\n"):t}function Aa(t,e){const{element:i,datasetIndex:s,index:n}=e,o=t.getDatasetMeta(s).controller,{label:a,value:r}=o.getLabelAndValue(n);return{chart:t,label:a,parsed:o.getParsed(n),raw:t.data.datasets[s].data[n],formattedValue:r,dataset:o.getDataset(),dataIndex:n,datasetIndex:s,element:i}}function Ta(t,e){const i=t.chart.ctx,{body:s,footer:n,title:o}=t,{boxWidth:a,boxHeight:r}=e,l=Si(e.bodyFont),h=Si(e.titleFont),c=Si(e.footerFont),d=o.length,f=n.length,g=s.length,p=ki(e.padding);let m=p.height,x=0,b=s.reduce(((t,e)=>t+e.before.length+e.lines.length+e.after.length),0);if(b+=t.beforeBody.length+t.afterBody.length,d&&(m+=d*h.lineHeight+(d-1)*e.titleSpacing+e.titleMarginBottom),b){m+=g*(e.displayColors?Math.max(r,l.lineHeight):l.lineHeight)+(b-g)*l.lineHeight+(b-1)*e.bodySpacing}f&&(m+=e.footerMarginTop+f*c.lineHeight+(f-1)*e.footerSpacing);let _=0;const y=function(t){x=Math.max(x,i.measureText(t).width+_)};return i.save(),i.font=h.string,u(t.title,y),i.font=l.string,u(t.beforeBody.concat(t.afterBody),y),_=e.displayColors?a+2+e.boxPadding:0,u(s,(t=>{u(t.before,y),u(t.lines,y),u(t.after,y)})),_=0,i.font=c.string,u(t.footer,y),i.restore(),x+=p.width,{width:x,height:m}}function La(t,e,i,s){const{x:n,width:o}=i,{width:a,chartArea:{left:r,right:l}}=t;let h="center";return"center"===s?h=n<=(r+l)/2?"left":"right":n<=o/2?h="left":n>=a-o/2&&(h="right"),function(t,e,i,s){const{x:n,width:o}=s,a=i.caretSize+i.caretPadding;return"left"===t&&n+o+a>e.width||"right"===t&&n-o-a<0||void 0}(h,t,e,i)&&(h="center"),h}function Ea(t,e,i){const s=i.yAlign||e.yAlign||function(t,e){const{y:i,height:s}=e;return i<s/2?"top":i>t.height-s/2?"bottom":"center"}(t,i);return{xAlign:i.xAlign||e.xAlign||La(t,e,i,s),yAlign:s}}function Ra(t,e,i,s){const{caretSize:n,caretPadding:o,cornerRadius:a}=t,{xAlign:r,yAlign:l}=i,h=n+o,{topLeft:c,topRight:d,bottomLeft:u,bottomRight:f}=wi(a);let g=function(t,e){let{x:i,width:s}=t;return"right"===e?i-=s:"center"===e&&(i-=s/2),i}(e,r);const p=function(t,e,i){let{y:s,height:n}=t;return"top"===e?s+=i:s-="bottom"===e?n+i:n/2,s}(e,l,h);return"center"===l?"left"===r?g+=h:"right"===r&&(g-=h):"left"===r?g-=Math.max(c,u)+n:"right"===r&&(g+=Math.max(d,f)+n),{x:Z(g,0,s.width-e.width),y:Z(p,0,s.height-e.height)}}function Ia(t,e,i){const s=ki(i.padding);return"center"===e?t.x+t.width/2:"right"===e?t.x+t.width-s.right:t.x+s.left}function za(t){return Ca([],Oa(t))}function Fa(t,e){const i=e&&e.dataset&&e.dataset.tooltip&&e.dataset.tooltip.callbacks;return i?t.override(i):t}const Va={beforeTitle:e,title(t){if(t.length>0){const e=t[0],i=e.chart.data.labels,s=i?i.length:0;if(this&&this.options&&"dataset"===this.options.mode)return e.dataset.label||"";if(e.label)return e.label;if(s>0&&e.dataIndex<s)return i[e.dataIndex]}return""},afterTitle:e,beforeBody:e,beforeLabel:e,label(t){if(this&&this.options&&"dataset"===this.options.mode)return t.label+": "+t.formattedValue||t.formattedValue;let e=t.dataset.label||"";e&&(e+=": ");const i=t.formattedValue;return s(i)||(e+=i),e},labelColor(t){const e=t.chart.getDatasetMeta(t.datasetIndex).controller.getStyle(t.dataIndex);return{borderColor:e.borderColor,backgroundColor:e.backgroundColor,borderWidth:e.borderWidth,borderDash:e.borderDash,borderDashOffset:e.borderDashOffset,borderRadius:0}},labelTextColor(){return this.options.bodyColor},labelPointStyle(t){const e=t.chart.getDatasetMeta(t.datasetIndex).controller.getStyle(t.dataIndex);return{pointStyle:e.pointStyle,rotation:e.rotation}},afterLabel:e,afterBody:e,beforeFooter:e,footer:e,afterFooter:e};function Ba(t,e,i,s){const n=t[e].call(i,s);return void 0===n?Va[e].call(i,s):n}class Wa extends $s{static positioners=Da;constructor(t){super(),this.opacity=0,this._active=[],this._eventPosition=void 0,this._size=void 0,this._cachedAnimations=void 0,this._tooltipItems=[],this.$animations=void 0,this.$context=void 0,this.chart=t.chart,this.options=t.options,this.dataPoints=void 0,this.title=void 0,this.beforeBody=void 0,this.body=void 0,this.afterBody=void 0,this.footer=void 0,this.xAlign=void 0,this.yAlign=void 0,this.x=void 0,this.y=void 0,this.height=void 0,this.width=void 0,this.caretX=void 0,this.caretY=void 0,this.labelColors=void 0,this.labelPointStyles=void 0,this.labelTextColors=void 0}initialize(t){this.options=t,this._cachedAnimations=void 0,this.$context=void 0}_resolveAnimations(){const t=this._cachedAnimations;if(t)return t;const e=this.chart,i=this.options.setContext(this.getContext()),s=i.enabled&&e.options.animation&&i.animations,n=new Ts(this.chart,s);return s._cacheable&&(this._cachedAnimations=Object.freeze(n)),n}getContext(){return this.$context||(this.$context=(t=this.chart.getContext(),e=this,i=this._tooltipItems,Ci(t,{tooltip:e,tooltipItems:i,type:"tooltip"})));var t,e,i}getTitle(t,e){const{callbacks:i}=e,s=Ba(i,"beforeTitle",this,t),n=Ba(i,"title",this,t),o=Ba(i,"afterTitle",this,t);let a=[];return a=Ca(a,Oa(s)),a=Ca(a,Oa(n)),a=Ca(a,Oa(o)),a}getBeforeBody(t,e){return za(Ba(e.callbacks,"beforeBody",this,t))}getBody(t,e){const{callbacks:i}=e,s=[];return u(t,(t=>{const e={before:[],lines:[],after:[]},n=Fa(i,t);Ca(e.before,Oa(Ba(n,"beforeLabel",this,t))),Ca(e.lines,Ba(n,"label",this,t)),Ca(e.after,Oa(Ba(n,"afterLabel",this,t))),s.push(e)})),s}getAfterBody(t,e){return za(Ba(e.callbacks,"afterBody",this,t))}getFooter(t,e){const{callbacks:i}=e,s=Ba(i,"beforeFooter",this,t),n=Ba(i,"footer",this,t),o=Ba(i,"afterFooter",this,t);let a=[];return a=Ca(a,Oa(s)),a=Ca(a,Oa(n)),a=Ca(a,Oa(o)),a}_createItems(t){const e=this._active,i=this.chart.data,s=[],n=[],o=[];let a,r,l=[];for(a=0,r=e.length;a<r;++a)l.push(Aa(this.chart,e[a]));return t.filter&&(l=l.filter(((e,s,n)=>t.filter(e,s,n,i)))),t.itemSort&&(l=l.sort(((e,s)=>t.itemSort(e,s,i)))),u(l,(e=>{const i=Fa(t.callbacks,e);s.push(Ba(i,"labelColor",this,e)),n.push(Ba(i,"labelPointStyle",this,e)),o.push(Ba(i,"labelTextColor",this,e))})),this.labelColors=s,this.labelPointStyles=n,this.labelTextColors=o,this.dataPoints=l,l}update(t,e){const i=this.options.setContext(this.getContext()),s=this._active;let n,o=[];if(s.length){const t=Da[i.position].call(this,s,this._eventPosition);o=this._createItems(i),this.title=this.getTitle(o,i),this.beforeBody=this.getBeforeBody(o,i),this.body=this.getBody(o,i),this.afterBody=this.getAfterBody(o,i),this.footer=this.getFooter(o,i);const e=this._size=Ta(this,i),a=Object.assign({},t,e),r=Ea(this.chart,i,a),l=Ra(i,a,r,this.chart);this.xAlign=r.xAlign,this.yAlign=r.yAlign,n={opacity:1,x:l.x,y:l.y,width:e.width,height:e.height,caretX:t.x,caretY:t.y}}else 0!==this.opacity&&(n={opacity:0});this._tooltipItems=o,this.$context=void 0,n&&this._resolveAnimations().update(this,n),t&&i.external&&i.external.call(this,{chart:this.chart,tooltip:this,replay:e})}drawCaret(t,e,i,s){const n=this.getCaretPosition(t,i,s);e.lineTo(n.x1,n.y1),e.lineTo(n.x2,n.y2),e.lineTo(n.x3,n.y3)}getCaretPosition(t,e,i){const{xAlign:s,yAlign:n}=this,{caretSize:o,cornerRadius:a}=i,{topLeft:r,topRight:l,bottomLeft:h,bottomRight:c}=wi(a),{x:d,y:u}=t,{width:f,height:g}=e;let p,m,x,b,_,y;return"center"===n?(_=u+g/2,"left"===s?(p=d,m=p-o,b=_+o,y=_-o):(p=d+f,m=p+o,b=_-o,y=_+o),x=p):(m="left"===s?d+Math.max(r,h)+o:"right"===s?d+f-Math.max(l,c)-o:this.caretX,"top"===n?(b=u,_=b-o,p=m-o,x=m+o):(b=u+g,_=b+o,p=m+o,x=m-o),y=b),{x1:p,x2:m,x3:x,y1:b,y2:_,y3:y}}drawTitle(t,e,i){const s=this.title,n=s.length;let o,a,r;if(n){const l=Oi(i.rtl,this.x,this.width);for(t.x=Ia(this,i.titleAlign,i),e.textAlign=l.textAlign(i.titleAlign),e.textBaseline="middle",o=Si(i.titleFont),a=i.titleSpacing,e.fillStyle=i.titleColor,e.font=o.string,r=0;r<n;++r)e.fillText(s[r],l.x(t.x),t.y+o.lineHeight/2),t.y+=o.lineHeight+a,r+1===n&&(t.y+=i.titleMarginBottom-a)}}_drawColorBox(t,e,i,s,n){const a=this.labelColors[i],r=this.labelPointStyles[i],{boxHeight:l,boxWidth:h}=n,c=Si(n.bodyFont),d=Ia(this,"left",n),u=s.x(d),f=l<c.lineHeight?(c.lineHeight-l)/2:0,g=e.y+f;if(n.usePointStyle){const e={radius:Math.min(h,l)/2,pointStyle:r.pointStyle,rotation:r.rotation,borderWidth:1},i=s.leftForLtr(u,h)+h/2,o=g+l/2;t.strokeStyle=n.multiKeyBackground,t.fillStyle=n.multiKeyBackground,Le(t,e,i,o),t.strokeStyle=a.borderColor,t.fillStyle=a.backgroundColor,Le(t,e,i,o)}else{t.lineWidth=o(a.borderWidth)?Math.max(...Object.values(a.borderWidth)):a.borderWidth||1,t.strokeStyle=a.borderColor,t.setLineDash(a.borderDash||[]),t.lineDashOffset=a.borderDashOffset||0;const e=s.leftForLtr(u,h),i=s.leftForLtr(s.xPlus(u,1),h-2),r=wi(a.borderRadius);Object.values(r).some((t=>0!==t))?(t.beginPath(),t.fillStyle=n.multiKeyBackground,He(t,{x:e,y:g,w:h,h:l,radius:r}),t.fill(),t.stroke(),t.fillStyle=a.backgroundColor,t.beginPath(),He(t,{x:i,y:g+1,w:h-2,h:l-2,radius:r}),t.fill()):(t.fillStyle=n.multiKeyBackground,t.fillRect(e,g,h,l),t.strokeRect(e,g,h,l),t.fillStyle=a.backgroundColor,t.fillRect(i,g+1,h-2,l-2))}t.fillStyle=this.labelTextColors[i]}drawBody(t,e,i){const{body:s}=this,{bodySpacing:n,bodyAlign:o,displayColors:a,boxHeight:r,boxWidth:l,boxPadding:h}=i,c=Si(i.bodyFont);let d=c.lineHeight,f=0;const g=Oi(i.rtl,this.x,this.width),p=function(i){e.fillText(i,g.x(t.x+f),t.y+d/2),t.y+=d+n},m=g.textAlign(o);let x,b,_,y,v,M,w;for(e.textAlign=o,e.textBaseline="middle",e.font=c.string,t.x=Ia(this,m,i),e.fillStyle=i.bodyColor,u(this.beforeBody,p),f=a&&"right"!==m?"center"===o?l/2+h:l+2+h:0,y=0,M=s.length;y<M;++y){for(x=s[y],b=this.labelTextColors[y],e.fillStyle=b,u(x.before,p),_=x.lines,a&&_.length&&(this._drawColorBox(e,t,y,g,i),d=Math.max(c.lineHeight,r)),v=0,w=_.length;v<w;++v)p(_[v]),d=c.lineHeight;u(x.after,p)}f=0,d=c.lineHeight,u(this.afterBody,p),t.y-=n}drawFooter(t,e,i){const s=this.footer,n=s.length;let o,a;if(n){const r=Oi(i.rtl,this.x,this.width);for(t.x=Ia(this,i.footerAlign,i),t.y+=i.footerMarginTop,e.textAlign=r.textAlign(i.footerAlign),e.textBaseline="middle",o=Si(i.footerFont),e.fillStyle=i.footerColor,e.font=o.string,a=0;a<n;++a)e.fillText(s[a],r.x(t.x),t.y+o.lineHeight/2),t.y+=o.lineHeight+i.footerSpacing}}drawBackground(t,e,i,s){const{xAlign:n,yAlign:o}=this,{x:a,y:r}=t,{width:l,height:h}=i,{topLeft:c,topRight:d,bottomLeft:u,bottomRight:f}=wi(s.cornerRadius);e.fillStyle=s.backgroundColor,e.strokeStyle=s.borderColor,e.lineWidth=s.borderWidth,e.beginPath(),e.moveTo(a+c,r),"top"===o&&this.drawCaret(t,e,i,s),e.lineTo(a+l-d,r),e.quadraticCurveTo(a+l,r,a+l,r+d),"center"===o&&"right"===n&&this.drawCaret(t,e,i,s),e.lineTo(a+l,r+h-f),e.quadraticCurveTo(a+l,r+h,a+l-f,r+h),"bottom"===o&&this.drawCaret(t,e,i,s),e.lineTo(a+u,r+h),e.quadraticCurveTo(a,r+h,a,r+h-u),"center"===o&&"left"===n&&this.drawCaret(t,e,i,s),e.lineTo(a,r+c),e.quadraticCurveTo(a,r,a+c,r),e.closePath(),e.fill(),s.borderWidth>0&&e.stroke()}_updateAnimationTarget(t){const e=this.chart,i=this.$animations,s=i&&i.x,n=i&&i.y;if(s||n){const i=Da[t.position].call(this,this._active,this._eventPosition);if(!i)return;const o=this._size=Ta(this,t),a=Object.assign({},i,this._size),r=Ea(e,t,a),l=Ra(t,a,r,e);s._to===l.x&&n._to===l.y||(this.xAlign=r.xAlign,this.yAlign=r.yAlign,this.width=o.width,this.height=o.height,this.caretX=i.x,this.caretY=i.y,this._resolveAnimations().update(this,l))}}_willRender(){return!!this.opacity}draw(t){const e=this.options.setContext(this.getContext());let i=this.opacity;if(!i)return;this._updateAnimationTarget(e);const s={width:this.width,height:this.height},n={x:this.x,y:this.y};i=Math.abs(i)<.001?0:i;const o=ki(e.padding),a=this.title.length||this.beforeBody.length||this.body.length||this.afterBody.length||this.footer.length;e.enabled&&a&&(t.save(),t.globalAlpha=i,this.drawBackground(n,t,s,e),Ai(t,e.textDirection),n.y+=o.top,this.drawTitle(n,t,e),this.drawBody(n,t,e),this.drawFooter(n,t,e),Ti(t,e.textDirection),t.restore())}getActiveElements(){return this._active||[]}setActiveElements(t,e){const i=this._active,s=t.map((({datasetIndex:t,index:e})=>{const i=this.chart.getDatasetMeta(t);if(!i)throw new Error("Cannot find a dataset at index "+t);return{datasetIndex:t,element:i.data[e],index:e}})),n=!f(i,s),o=this._positionChanged(s,e);(n||o)&&(this._active=s,this._eventPosition=e,this._ignoreReplayEvents=!0,this.update(!0))}handleEvent(t,e,i=!0){if(e&&this._ignoreReplayEvents)return!1;this._ignoreReplayEvents=!1;const s=this.options,n=this._active||[],o=this._getActiveElements(t,n,e,i),a=this._positionChanged(o,t),r=e||!f(o,n)||a;return r&&(this._active=o,(s.enabled||s.external)&&(this._eventPosition={x:t.x,y:t.y},this.update(!0,e))),r}_getActiveElements(t,e,i,s){const n=this.options;if("mouseout"===t.type)return[];if(!s)return e.filter((t=>this.chart.data.datasets[t.datasetIndex]&&void 0!==this.chart.getDatasetMeta(t.datasetIndex).controller.getParsed(t.index)));const o=this.chart.getElementsAtEventForMode(t,n.mode,n,i);return n.reverse&&o.reverse(),o}_positionChanged(t,e){const{caretX:i,caretY:s,options:n}=this,o=Da[n.position].call(this,t,e);return!1!==o&&(i!==o.x||s!==o.y)}}var Na={id:"tooltip",_element:Wa,positioners:Da,afterInit(t,e,i){i&&(t.tooltip=new Wa({chart:t,options:i}))},beforeUpdate(t,e,i){t.tooltip&&t.tooltip.initialize(i)},reset(t,e,i){t.tooltip&&t.tooltip.initialize(i)},afterDraw(t){const e=t.tooltip;if(e&&e._willRender()){const i={tooltip:e};if(!1===t.notifyPlugins("beforeTooltipDraw",{...i,cancelable:!0}))return;e.draw(t.ctx),t.notifyPlugins("afterTooltipDraw",i)}},afterEvent(t,e){if(t.tooltip){const i=e.replay;t.tooltip.handleEvent(e.event,i,e.inChartArea)&&(e.changed=!0)}},defaults:{enabled:!0,external:null,position:"average",backgroundColor:"rgba(0,0,0,0.8)",titleColor:"#fff",titleFont:{weight:"bold"},titleSpacing:2,titleMarginBottom:6,titleAlign:"left",bodyColor:"#fff",bodySpacing:2,bodyFont:{},bodyAlign:"left",footerColor:"#fff",footerSpacing:2,footerMarginTop:6,footerFont:{weight:"bold"},footerAlign:"left",padding:6,caretPadding:2,caretSize:5,cornerRadius:6,boxHeight:(t,e)=>e.bodyFont.size,boxWidth:(t,e)=>e.bodyFont.size,multiKeyBackground:"#fff",displayColors:!0,boxPadding:0,borderColor:"rgba(0,0,0,0)",borderWidth:0,animation:{duration:400,easing:"easeOutQuart"},animations:{numbers:{type:"number",properties:["x","y","width","height","caretX","caretY"]},opacity:{easing:"linear",duration:200}},callbacks:Va},defaultRoutes:{bodyFont:"font",footerFont:"font",titleFont:"font"},descriptors:{_scriptable:t=>"filter"!==t&&"itemSort"!==t&&"external"!==t,_indexable:!1,callbacks:{_scriptable:!1,_indexable:!1},animation:{_fallback:!1},animations:{_fallback:"animation"}},additionalOptionScopes:["interaction"]};return Tn.register(Un,$o,go,t),Tn.helpers={...Hi},Tn._adapters=In,Tn.Animation=As,Tn.Animations=Ts,Tn.animator=bt,Tn.controllers=nn.controllers.items,Tn.DatasetController=js,Tn.Element=$s,Tn.elements=go,Tn.Interaction=Ki,Tn.layouts=ls,Tn.platforms=Ds,Tn.Scale=tn,Tn.Ticks=ae,Object.assign(Tn,Un,$o,go,t,Ds),Tn.Chart=Tn,"undefined"!=typeof window&&(window.Chart=Tn),Tn}));


return module.exports; })();
const { BarController, BarElement, LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip } = Chart;
Chart.register(BarController, BarElement, LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip);

export function chartConfig(plot, { locale, valueAxis, formattedValues, sourceLabels }) {
  const values = plot.points.map(p => ({ category: p.label, value: Number(p.value) }));
  const config = assembleChartjs({
    data: { values }, semantic_types: { category: "Category", value: "Quantity" },
    chart_spec: {
      chartType: plot.kind === "line" ? "Line Chart" : "Bar Chart",
      encodings: { x: { field: "category" }, y: { field: "value" } },
    },
  });
  // Flint may sort categories alphabetically. Labels, values, and citations must
  // all use the original verified point order (especially fiscal periods).
  config.data.labels = values.map(v => v.category);
  Object.assign(config.data.datasets[0], { label: valueAxis, data: values.map(v => v.value) });
  Object.assign(config.options, { locale, responsive: true, maintainAspectRatio: false, animation: false });
  Object.assign(config.options.scales.x.title, { display: true, text: plot.x });
  Object.assign(config.options.scales.x.ticks, { autoSkip: true, maxTicksLimit: 12 });
  Object.assign(config.options.scales.y.title, { display: true, text: valueAxis });
  config.options.plugins.tooltip = {
    enabled: true,
    callbacks: {
      label: ({ dataIndex }) => valueAxis + ": " + formattedValues[dataIndex],
      afterLabel: ({ dataIndex }) => sourceLabels[dataIndex] || "",
    },
  };
  return config;
}

export function renderChart(canvas, plot, presentation) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  try {
    return new Chart(context, chartConfig(plot, presentation));
  } catch (error) {
    Chart.getChart(canvas)?.destroy();
    throw error;
  }
}
