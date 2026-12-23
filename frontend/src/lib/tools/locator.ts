/** Locator checks: how fragile a CSS selector or XPath is, a sturdier suggestion, and code to use it. */
import { quote } from "./registry";

export type Kind = "css" | "xpath";
export type Hint = { level: "bad" | "warn" | "good"; text: string };

/** Build hashes and counters (css-1x9ab3f, ember123, sc-a1b2c3) that change between builds. */
export function isGenerated(t: string) {
  if (/^(css|sc|jsx|ember|emotion|mui|chakra|makeStyles|svelte)-/i.test(t)) return true;
  if (/\d{3,}/.test(t)) return true;
  return t.split(/[-_]+/).some((seg) => seg.length >= 5 && /\d/.test(seg) && /[a-z]/i.test(seg));
}

export function detectKind(sel: string): Kind {
  const s = sel.trim();
  return s.startsWith("/") || s.startsWith("(") || s.startsWith("./") || /^[a-z-]+::/.test(s) ? "xpath" : "css";
}

export function assess(sel: string, kind: Kind, matchCount: number): Hint[] {
  const s = sel.trim(), h: Hint[] = [];
  if (matchCount === 0) h.push({ level: "bad", text: "Matches nothing in this HTML." });
  else if (matchCount > 1) h.push({ level: "warn", text: `Matches ${matchCount} elements. find_element / findElement would silently take the first; Playwright's strict mode would fail.` });
  else h.push({ level: "good", text: "Matches exactly one element." });
  if (/data-(test-?id|qa|cy|test)/i.test(s)) h.push({ level: "good", text: "Uses a test attribute: the most stable choice, because it exists only for tests." });
  if (kind === "xpath") {
    if (/^\/html|^\/[a-z]/i.test(s)) h.push({ level: "bad", text: "Absolute XPath (starts at the root). Any layout change breaks it; start with // and an attribute instead." });
    const pos = s.match(/[\w*)\]-]*\[\d+\]/)?.[0];
    if (pos) h.push({ level: "warn", text: `Uses a position (${pos}). Adding or reordering one element breaks it.` });
    if (/text\(\)\s*=/.test(s)) h.push({ level: "warn", text: "Exact text match: breaks on wording changes, extra spaces and translations. normalize-space() or contains() is gentler." });
    const steps = s.split(/\/+/).filter(Boolean).length;
    if (steps > 4) h.push({ level: "warn", text: `${steps} steps deep. Long paths tie the test to the page structure.` });
  } else {
    if (/:nth-(child|of-type)\(/.test(s)) h.push({ level: "warn", text: "Uses :nth-child / :nth-of-type. Adding or reordering one element breaks it." });
    const parts = s.split(/\s*[>+~]\s*|\s+/).filter(Boolean).length;
    if (parts > 4) h.push({ level: "warn", text: `${parts} levels deep. Long chains tie the test to the page structure.` });
    if (/^[a-z]+$/i.test(s)) h.push({ level: "warn", text: "A bare tag name: almost never unique on a real page." });
  }
  const tokens = [...s.matchAll(/[#.]([\w-]+)|@(?:id|class)\s*=\s*["']([^"']+)["']|\[(?:id|class)[~*^$|]?=["']?([^"'\]]+)/g)].map((m) => m[1] ?? m[2] ?? m[3]);
  const gen = tokens.filter((t) => isGenerated(t));
  if (gen.length) h.push({ level: "bad", text: `${gen.map((t) => `"${t}"`).join(", ")} looks auto-generated (build hashes or counters). It will change on the next build.` });
  return h;
}

const cssIdent = (s: string) => /^-?[A-Za-z_][\w-]*$/.test(s) ? s : s.replace(/[^\w-]/g, (c) => `\\${c}`).replace(/^(\d)/, "\\3$1 ");
const attrVal = (v: string) => `"${v.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

/** The sturdiest locator we can build for an element, preferring test attributes, ids and labels. */
export function suggest(el: Element): { css: string; why: string } | null {
  const doc = el.ownerDocument;
  const unique = (css: string) => { try { return doc.querySelectorAll(css).length === 1; } catch { return false; } };
  const tag = el.tagName.toLowerCase();
  for (const a of ["data-testid", "data-test-id", "data-test", "data-qa", "data-cy"]) {
    const v = el.getAttribute(a);
    if (v && unique(`[${a}=${attrVal(v)}]`)) return { css: `[${a}=${attrVal(v)}]`, why: `the ${a} test attribute` };
  }
  const id = el.getAttribute("id");
  if (id && !isGenerated(id) && unique(`#${cssIdent(id)}`)) return { css: `#${cssIdent(id)}`, why: "its id, which doesn't look generated" };
  for (const a of ["name", "aria-label", "placeholder", "title", "alt", "for", "href", "type"]) {
    const v = el.getAttribute(a);
    if (v && !isGenerated(v) && v.length < 80) {
      const css = `${tag}[${a}=${attrVal(v)}]`;
      if (unique(css)) return { css, why: `its ${a} attribute` };
    }
  }
  const classes = [...el.classList].filter((c) => !isGenerated(c));
  for (const c of classes) { const css = `${tag}.${cssIdent(c)}`; if (unique(css)) return { css, why: `the ${c} class` }; }
  const parent = el.parentElement;
  if (parent && parent !== doc.body && parent !== doc.documentElement) {
    const p = suggest(parent);
    if (p) {
      const same = [...parent.children].filter((c) => c.tagName === el.tagName);
      const css = same.length === 1 ? `${p.css} > ${tag}` : null;
      if (css && unique(css)) return { css, why: `its parent (${p.why})` };
    }
  }
  return null;
}

/** A Playwright getByRole / getByText suggestion when the element has an accessible role and name. */
export function playwrightRole(el: Element): string | null {
  const tag = el.tagName.toLowerCase();
  const type = (el.getAttribute("type") ?? "").toLowerCase();
  const role = el.getAttribute("role") ?? (tag === "button" || (tag === "input" && ["submit", "button", "reset"].includes(type)) ? "button"
    : tag === "a" && el.hasAttribute("href") ? "link" : tag === "input" && type === "checkbox" ? "checkbox" : tag === "input" && type === "radio" ? "radio"
    : tag === "select" ? "combobox" : /^h[1-6]$/.test(tag) ? "heading" : tag === "input" && ["", "text", "email", "search", "tel", "url", "password"].includes(type) || tag === "textarea" ? "textbox" : null);
  if (!role) return null;
  let name = el.getAttribute("aria-label") ?? "";
  if (!name && el.id) name = el.ownerDocument.querySelector(`label[for=${attrVal(el.id)}]`)?.textContent ?? "";
  if (!name && ["button", "link", "heading"].includes(role)) name = (tag === "input" ? el.getAttribute("value") : el.textContent) ?? "";
  name = name.replace(/\s+/g, " ").trim();
  if (!name || name.length > 60) return null;
  return `get_by_role(${quote(role)}, name=${quote(name)})`;
}

export function code(sel: string, kind: Kind) {
  const q = quote(sel.trim());
  const pw = kind === "xpath" ? quote(`xpath=${sel.trim()}`) : q;
  return {
    seleniumPython: `from selenium.webdriver.common.by import By\n\nelements = driver.find_elements(By.${kind === "xpath" ? "XPATH" : "CSS_SELECTOR"}, ${q})\nelement = driver.find_element(By.${kind === "xpath" ? "XPATH" : "CSS_SELECTOR"}, ${q})\n`,
    seleniumJava: `import org.openqa.selenium.By;\nimport org.openqa.selenium.WebElement;\nimport java.util.List;\n\nList<WebElement> elements = driver.findElements(By.${kind === "xpath" ? "xpath" : "cssSelector"}(${q}));\nWebElement element = driver.findElement(By.${kind === "xpath" ? "xpath" : "cssSelector"}(${q}));\n`,
    playwrightPython: `locator = page.locator(${pw})\ncount = locator.count()\n`,
    playwrightTs: `const locator = page.locator(${pw});\nconst count = await locator.count();\n`,
  };
}

export const SAMPLE_HTML = `<form id="login-form" class="css-1x9ab3f card">
  <h2>Sign in</h2>
  <label for="email">Email</label>
  <input id="email" name="email" type="email" placeholder="you@example.com">
  <label for="password">Password</label>
  <input id="password" name="password" type="password">
  <label><input type="checkbox" name="remember"> Remember me</label>
  <button type="submit" class="btn btn-primary" data-testid="login-submit">Sign in</button>
  <a href="/forgot">Forgot password?</a>
</form>
<ul class="products">
  <li class="product" data-sku="A100"><span class="name">Desk lamp</span> <span class="price">$24.00</span> <button class="add">Add to cart</button></li>
  <li class="product" data-sku="B200"><span class="name">Notebook</span> <span class="price">$6.50</span> <button class="add">Add to cart</button></li>
  <li class="product sold-out" data-sku="C300"><span class="name">Mug</span> <span class="price">$9.00</span> <button class="add" disabled>Sold out</button></li>
</ul>`;
