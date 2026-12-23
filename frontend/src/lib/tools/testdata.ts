/** Seeded fake test data: the same seed always gives the same rows. Emails use example.com and phone numbers
 * use the 555-01xx range set aside for fiction, so nothing here reaches a real person. */
export type FieldType =
  | "id" | "uuid" | "firstName" | "lastName" | "fullName" | "email" | "username" | "phone" | "street" | "city" | "postcode" | "country"
  | "birthDate" | "date" | "integer" | "decimal" | "boolean" | "status" | "password" | "cardNumber" | "cardExpiry" | "cvc" | "edgeCase";

export type Field = { name: string; type: FieldType; min?: number; max?: number; options?: string };
export type Row = Record<string, string | number | boolean>;

export const FIELD_TYPES: { type: FieldType; label: string; hint?: string }[] = [
  { type: "id", label: "Row number" }, { type: "uuid", label: "UUID" },
  { type: "firstName", label: "First name" }, { type: "lastName", label: "Last name" }, { type: "fullName", label: "Full name" },
  { type: "email", label: "Email (example.com)" }, { type: "username", label: "Username" }, { type: "phone", label: "Phone (555-01xx)" },
  { type: "street", label: "Street address" }, { type: "city", label: "City" }, { type: "postcode", label: "Postcode" }, { type: "country", label: "Country" },
  { type: "birthDate", label: "Date of birth", hint: "age from–to" }, { type: "date", label: "Date", hint: "days from today: from–to" },
  { type: "integer", label: "Whole number", hint: "from–to" }, { type: "decimal", label: "Decimal (2 places)", hint: "from–to" },
  { type: "boolean", label: "True / false" }, { type: "status", label: "One of a list", hint: "comma-separated" },
  { type: "password", label: "Strong password" },
  { type: "cardNumber", label: "Test card number" }, { type: "cardExpiry", label: "Card expiry (future)" }, { type: "cvc", label: "CVC" },
  { type: "edgeCase", label: "Edge-case text" },
];

const FIRST = ["Ana", "Ben", "Chloé", "Dmitri", "Emeka", "Fatima", "Gabriel", "Hana", "Ivan", "Jia", "Kofi", "Lucía", "Mateo", "Nadia", "Omar", "Priya", "Quinn", "Rosa", "Sven", "Tariq", "Uma", "Viktor", "Wen", "Yusuf", "Zara", "Aarav", "Leila", "Noah", "Sofia", "Kenji"];
const LAST = ["Silva", "Okafor", "Novak", "Kim", "Haddad", "Rossi", "Müller", "Nakamura", "Patel", "García", "O'Neill", "Kowalski", "Mensah", "Larsen", "Chen", "Dubois", "Ivanova", "Santos", "Ahmed", "Fischer", "Costa", "Andersson", "Reyes", "Sato", "Nguyen", "Byrne", "Tanaka", "Moreau", "Singh", "Lopez"];
const STREETS = ["Maple", "Station", "Harbour", "Mill", "Orchard", "Park", "Church", "Riverside", "Elm", "Victoria", "Kingfisher", "Willow", "Granite", "Meadow", "Bridge"];
const SUFFIX = ["Street", "Road", "Lane", "Avenue", "Way", "Close"];
const CITIES = ["Springfield", "Riverton", "Lakeside", "Fairview", "Brookfield", "Ashford", "Kingsport", "Westbury", "Northgate", "Clearwater", "Oakridge", "Millbrook"];
const COUNTRIES = ["United States", "United Kingdom", "India", "Germany", "Brazil", "Japan", "Nigeria", "Canada", "Australia", "Spain", "Poland", "Kenya"];
/** Card numbers payment providers publish for test mode; they never charge a real card. */
export const TEST_CARDS = ["4242424242424242", "4000056655665556", "5555555555554444", "2223003122003222", "5200828282828210", "378282246310005", "6011111111111117", "3056930009020004"];
export const EDGE_CASES = [
  "", " leading and trailing spaces ", "O'Brien", "Zoë Ångström", "李小龙", "مرحبا بالعالم", "😀👍🏽", "a".repeat(256),
  "Robert'); DROP TABLE students;--", "<script>alert('xss')</script>", "\" OR \"1\"=\"1", "null", "undefined", "0", "-1",
  "Line one\nLine two", "Tab\tseparated", "%s %d %n", "../../etc/passwd", "ＦＵＬＬＷＩＤＴＨ", "\u200bzero-width", "e\u0301 (combining accent)",
];

/** mulberry32: a tiny, fast, seedable random number generator. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function seedFrom(text: string) { let h = 2166136261; for (const c of text) { h ^= c.codePointAt(0)!; h = Math.imul(h, 16777619); } return h >>> 0; }

const ascii = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]/g, "").toLowerCase();
const iso = (d: Date) => d.toISOString().slice(0, 10);

export function generate(fields: Field[], count: number, seed: string, today = new Date()): Row[] {
  const r = rng(seedFrom(seed));
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
  const base = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const rows: Row[] = [];
  for (let i = 0; i < count; i++) {
    const first = pick(FIRST), last = pick(LAST);
    const row: Row = {};
    for (const f of fields) {
      const lo = f.min ?? 0, hi = f.max ?? 100;
      const [a, b] = lo <= hi ? [lo, hi] : [hi, lo];
      switch (f.type) {
        case "id": row[f.name] = i + 1; break;
        case "uuid": {
          const h = Array.from({ length: 32 }, () => int(0, 15).toString(16));
          h[12] = "4"; h[16] = (8 + int(0, 3)).toString(16);
          row[f.name] = `${h.slice(0, 8).join("")}-${h.slice(8, 12).join("")}-${h.slice(12, 16).join("")}-${h.slice(16, 20).join("")}-${h.slice(20).join("")}`; break;
        }
        case "firstName": row[f.name] = first; break;
        case "lastName": row[f.name] = last; break;
        case "fullName": row[f.name] = `${first} ${last}`; break;
        case "email": row[f.name] = `${ascii(first)}.${ascii(last)}${i + 1}@example.com`; break;
        case "username": row[f.name] = `${ascii(first)}_${ascii(last).slice(0, 4)}${int(10, 99)}`; break;
        case "phone": row[f.name] = `+1 ${int(200, 989)}-555-01${String(int(0, 99)).padStart(2, "0")}`; break;
        case "street": row[f.name] = `${int(1, 250)} ${pick(STREETS)} ${pick(SUFFIX)}`; break;
        case "city": row[f.name] = pick(CITIES); break;
        case "postcode": row[f.name] = String(int(10000, 99999)); break;
        case "country": row[f.name] = pick(COUNTRIES); break;
        case "birthDate": {
          const [minAge, maxAge] = f.min === undefined && f.max === undefined ? [18, 80] : [Math.max(0, a), Math.max(0, b)];
          const youngest = new Date(base); youngest.setUTCFullYear(youngest.getUTCFullYear() - minAge);
          const oldest = new Date(base); oldest.setUTCFullYear(oldest.getUTCFullYear() - maxAge - 1); oldest.setUTCDate(oldest.getUTCDate() + 1);
          row[f.name] = iso(new Date(oldest.getTime() + Math.floor(r() * ((youngest.getTime() - oldest.getTime()) / 86400000 + 1)) * 86400000)); break;
        }
        case "date": row[f.name] = iso(new Date(base + int(f.min === undefined ? -365 : a, f.max === undefined ? 365 : b) * 86400000)); break;
        case "integer": row[f.name] = int(Math.ceil(a), Math.floor(b)); break;
        case "decimal": row[f.name] = Math.round((a + r() * (b - a)) * 100) / 100; break;
        case "boolean": row[f.name] = r() < 0.5; break;
        case "status": { const opts = (f.options ?? "active, inactive").split(",").map((s) => s.trim()).filter(Boolean); row[f.name] = opts.length ? pick(opts) : ""; break; }
        case "password": {
          const sets = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnopqrstuvwxyz", "23456789", "!@#$%^&*-_=+?"];
          const chars = sets.map(pick_from(r)).concat(Array.from({ length: 10 }, () => pick_from(r)(sets.join(""))));
          for (let k = chars.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [chars[k], chars[j]] = [chars[j], chars[k]]; }
          row[f.name] = chars.join(""); break;
        }
        case "cardNumber": row[f.name] = pick(TEST_CARDS); break;
        case "cardExpiry": { const y = today.getUTCFullYear() + int(1, 5); row[f.name] = `${String(int(1, 12)).padStart(2, "0")}/${String(y).slice(2)}`; break; }
        case "cvc": row[f.name] = String(int(100, 999)); break;
        case "edgeCase": row[f.name] = pick(EDGE_CASES); break;
      }
    }
    rows.push(row);
  }
  return rows;
}
const pick_from = (r: () => number) => (s: string) => s[Math.floor(r() * s.length)];

// ---------- export ----------
const csvCell = (v: Row[string]) => { const s = String(v); return /[",\n\r]|^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export function toCsv(fields: Field[], rows: Row[]) {
  return [fields.map((f) => csvCell(f.name)).join(","), ...rows.map((r) => fields.map((f) => csvCell(r[f.name])).join(","))].join("\r\n") + "\r\n";
}
export const toJson = (rows: Row[]) => JSON.stringify(rows, null, 2) + "\n";

const sqlName = (s: string) => `"${s.replace(/"/g, '""')}"`;
const sqlType = (t: FieldType) => (t === "id" || t === "integer" ? "INTEGER" : t === "decimal" ? "REAL" : t === "boolean" ? "BOOLEAN" : t === "birthDate" || t === "date" ? "DATE" : "TEXT");
export function toSql(fields: Field[], rows: Row[], table = "test_users") {
  const cols = fields.map((f) => sqlName(f.name)).join(", ");
  const create = `CREATE TABLE ${sqlName(table)} (\n${fields.map((f) => `  ${sqlName(f.name)} ${sqlType(f.type)}${f.type === "id" ? " PRIMARY KEY" : ""}`).join(",\n")}\n);`;
  const val = (v: Row[string]) => typeof v === "number" ? String(v) : typeof v === "boolean" ? (v ? "TRUE" : "FALSE") : `'${v.replace(/'/g, "''")}'`;
  const inserts = rows.map((r) => `INSERT INTO ${sqlName(table)} (${cols}) VALUES (${fields.map((f) => val(r[f.name])).join(", ")});`);
  return [create, ...inserts].join("\n") + "\n";
}

export const luhn = (n: string) => { let sum = 0; for (let i = 0; i < n.length; i++) { let d = Number(n[n.length - 1 - i]); if (i % 2) { d *= 2; if (d > 9) d -= 9; } sum += d; } return sum % 10 === 0; };
