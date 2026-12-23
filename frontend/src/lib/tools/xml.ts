/** XPath on XML documents (SOAP, RSS, config files): namespaces, result values and test code. */
import { quote } from "./registry";

export type XmlResult = { kind: "nodes"; values: { type: "element" | "attribute" | "text" | "other"; name: string; value: string }[] } | { kind: "number" | "string" | "boolean"; value: string };

/** Prefixes declared anywhere in the document (xmlns:soap="…"), plus whether there's a default namespace. */
export function namespaces(xml: string): { map: Record<string, string>; defaultNs: string | null } {
  const map: Record<string, string> = {};
  let defaultNs: string | null = null;
  for (const m of xml.matchAll(/\sxmlns(?::([A-Za-z_][\w.-]*))?\s*=\s*(["'])(.*?)\2/g)) {
    if (m[1]) { if (!(m[1] in map)) map[m[1]] = m[3]; } else if (m[3] && defaultNs === null) defaultNs = m[3];
  }
  return { map, defaultNs };
}

export const collapse = (s: string) => s.replace(/\s+/g, " ").trim();

/** Evaluate in the browser (DOMParser + document.evaluate). */
export function evaluateXml(xml: string, expr: string): { result?: XmlResult; error?: string } {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const pe = doc.getElementsByTagName("parsererror")[0];
  if (pe) return { error: `This isn't well-formed XML: ${collapse(pe.textContent ?? "").replace(/^This page contains the following errors:\s*/i, "").replace(/Below is a rendering.*$/i, "").slice(0, 200)}` };
  if (!expr.trim()) return {};
  const { map } = namespaces(xml);
  const resolver = (p: string | null) => (p ? map[p] ?? null : null);
  let r: XPathResult;
  try { r = doc.evaluate(expr, doc, resolver, XPathResult.ANY_TYPE, null); }
  catch (e) { return { error: /namespace/i.test(String(e)) ? "The expression uses a prefix the document doesn't declare." : "Not a valid XPath expression." }; }
  if (r.resultType === XPathResult.NUMBER_TYPE) {
    if (!Number.isFinite(r.numberValue)) return { error: "The expression gives NaN (not a number). Check the path: sum() or number() found no numeric value." };
    return { result: { kind: "number", value: String(r.numberValue) } };
  }
  if (r.resultType === XPathResult.STRING_TYPE) return { result: { kind: "string", value: r.stringValue } };
  if (r.resultType === XPathResult.BOOLEAN_TYPE) return { result: { kind: "boolean", value: String(r.booleanValue) } };
  const values: Extract<XmlResult, { kind: "nodes" }>["values"] = [];
  for (let n = r.iterateNext(); n; n = r.iterateNext()) {
    const type = n.nodeType === 1 ? "element" : n.nodeType === 2 ? "attribute" : n.nodeType === 3 || n.nodeType === 4 ? "text" : "other";
    values.push({ type, name: n.nodeName, value: collapse(n.textContent ?? "") });
  }
  return { result: { kind: "nodes", values } };
}

export function hints(xml: string, expr: string, r: XmlResult | undefined): string[] {
  const out: string[] = [];
  const { defaultNs } = namespaces(xml);
  if (defaultNs && r?.kind === "nodes" && r.values.length === 0 && /\/[A-Za-z_]/.test(expr) && !/local-name\(\)/.test(expr))
    out.push(`The document has a default namespace (${defaultNs}), so plain names like /root/item match nothing. Use *[local-name()='item'], or bind a prefix to that namespace in your code.`);
  if (/^\/[^/]/.test(expr.trim()) && expr.split("/").length > 5) out.push("A long absolute path breaks when the structure changes. Start with // and a distinctive element or attribute.");
  if (/\[\d+\]/.test(expr)) out.push("Positions like [2] break when items are added or reordered. Prefer a key such as [@id='…'] or [sku='…'].");
  return out;
}

const pyDict = (m: Record<string, string>) => `{${Object.entries(m).map(([k, v]) => `${quote(k)}: ${quote(v)}`).join(", ")}}`;

export function pythonCode(xml: string, expr: string, r: XmlResult) {
  const { map } = namespaces(xml);
  const expected = r.kind === "nodes" ? `[${r.values.map((v) => quote(v.value)).join(", ")}]` : r.kind === "number" ? r.value : r.kind === "boolean" ? (r.value === "true" ? "True" : "False") : quote(r.value);
  const check = r.kind === "nodes"
    ? `    found = root.xpath(EXPR, namespaces=NS)
    assert [value(n) for n in found] == ${expected}`
    : `    assert root.xpath(EXPR, namespaces=NS) == ${expected}`;
  return `from lxml import etree

XML = ${quote(xml)}.encode("utf-8")
NS = ${pyDict(map)}
EXPR = ${quote(expr)}


def value(node):
    """Text of an element, or the value of an attribute or text node, with whitespace collapsed."""
    text = "".join(node.itertext()) if isinstance(node, etree._Element) else str(node)
    return " ".join(text.split())


def test_xpath():
    root = etree.fromstring(XML)
${check}
`;
}

export function javaCode(xml: string, expr: string, r: XmlResult, cls = "XmlXPathTest") {
  const { map } = namespaces(xml);
  const ns = Object.entries(map).map(([k, v]) => `            Map.entry(${quote(k)}, ${quote(v)})`).join(",\n");
  const check = r.kind === "nodes"
    ? `        NodeList nodes = (NodeList) xpath.evaluate(EXPR, doc, XPathConstants.NODESET);
        List<String> found = new ArrayList<>();
        for (int i = 0; i < nodes.getLength(); i++) found.add(nodes.item(i).getTextContent().trim().replaceAll("\\\\s+", " "));
        assertEquals(List.of(${r.values.map((v) => quote(v.value)).join(", ")}), found);`
    : r.kind === "number" ? `        assertEquals((double) ${r.value}, (Double) xpath.evaluate(EXPR, doc, XPathConstants.NUMBER), 1e-9);`
    : r.kind === "boolean" ? `        assertEquals(${r.value}, (Boolean) xpath.evaluate(EXPR, doc, XPathConstants.BOOLEAN));`
    : `        assertEquals(${quote(r.value)}, xpath.evaluate(EXPR, doc));`;
  return `import static org.junit.jupiter.api.Assertions.assertEquals;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import javax.xml.namespace.NamespaceContext;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.xpath.XPath;
import javax.xml.xpath.XPathConstants;
import javax.xml.xpath.XPathFactory;
import org.junit.jupiter.api.Test;
import org.w3c.dom.Document;
import org.w3c.dom.NodeList;

class ${cls} {

    static final String XML = ${quote(xml)};
    static final String EXPR = ${quote(expr)};
    static final Map<String, String> NS = Map.ofEntries(${ns ? "\n" + ns + "\n        " : ""});

    @Test
    void xpathFindsExpectedValues() throws Exception {
        DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
        factory.setNamespaceAware(true); // needed for prefixes like soap:
        Document doc = factory.newDocumentBuilder().parse(new ByteArrayInputStream(XML.getBytes(StandardCharsets.UTF_8)));
        XPath xpath = XPathFactory.newInstance().newXPath();
        xpath.setNamespaceContext(new NamespaceContext() {
            public String getNamespaceURI(String prefix) { return NS.getOrDefault(prefix, ""); }
            public String getPrefix(String uri) { return null; }
            public Iterator<String> getPrefixes(String uri) { return null; }
        });
${check}
    }
}
`;
}

export const SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:o="urn:example:orders">
  <soap:Body>
    <o:GetOrdersResponse>
      <o:order id="1042" status="shipped">
        <o:customer>Ana Silva</o:customer>
        <o:total currency="USD">31.50</o:total>
      </o:order>
      <o:order id="1043" status="pending">
        <o:customer>Kofi Mensah</o:customer>
        <o:total currency="EUR">12.00</o:total>
      </o:order>
      <o:order id="1044" status="shipped">
        <o:customer>Jia Chen</o:customer>
        <o:total currency="USD">99.90</o:total>
      </o:order>
    </o:GetOrdersResponse>
  </soap:Body>
</soap:Envelope>`;
