// app/lib/sanitizeHtml.ts

// ─── HTML sanitizer (keeps formatting, strips scripts / event handlers) ───
const ALLOWED_TAGS = new Set([
  "P", "BR", "DIV", "SPAN", "B", "STRONG", "I", "EM", "U", "S", "STRIKE",
  "H1", "H2", "H3", "H4", "UL", "OL", "LI", "A", "BLOCKQUOTE", "HR", "FONT",
]);

const DROP_TAGS = new Set([
  "SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "LINK", "META", "FORM",
  "INPUT", "BUTTON", "TEXTAREA", "SELECT", "SVG", "MATH",
]);

const ALLOWED_STYLES = new Set([
  "color",
  "background-color",
  "font-size",
  "font-weight",
  "font-style",
  "text-decoration",
  "text-decoration-line",
  "text-align",
]);

const SAFE_URL = /^(https?:\/\/|mailto:|tel:)/i;

function cleanAttributes(el: HTMLElement) {
  // read style first (reading it after removing attributes would be empty)
  const keptStyles: string[] = [];
  for (let i = 0; i < el.style.length; i++) {
    const prop = el.style[i];
    if (!ALLOWED_STYLES.has(prop)) continue;
    const val = el.style.getPropertyValue(prop);
    if (/url\(|expression|javascript:/i.test(val)) continue;
    keptStyles.push(`${prop}: ${val}`);
  }

  const tag = el.tagName;
  const href = el.getAttribute("href");
  const color = el.getAttribute("color");
  const size = el.getAttribute("size");

  Array.from(el.attributes).forEach((a) => el.removeAttribute(a.name));

  if (keptStyles.length) el.setAttribute("style", keptStyles.join("; "));

  if (tag === "A" && href && SAFE_URL.test(href.trim())) {
    el.setAttribute("href", href.trim());
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
  }
  if (tag === "FONT") {
    if (color && /^#?[0-9a-z]+$/i.test(color)) el.setAttribute("color", color);
    if (size && /^[1-7]$/.test(size)) el.setAttribute("size", size);
  }
}

export function sanitizeHtml(html: string): string {
  if (typeof window === "undefined") return html;

  const doc = new DOMParser().parseFromString(html, "text/html");

  const walk = (parent: Element) => {
    Array.from(parent.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) return;
      if (child.nodeType !== Node.ELEMENT_NODE) {
        parent.removeChild(child);
        return;
      }

      const el = child as HTMLElement;
      if (DROP_TAGS.has(el.tagName)) {
        parent.removeChild(el);
        return;
      }

      walk(el); // clean the children first

      if (!ALLOWED_TAGS.has(el.tagName)) {
        // unknown tag: keep its (already cleaned) content, drop the tag
        while (el.firstChild) parent.insertBefore(el.firstChild, el);
        parent.removeChild(el);
        return;
      }

      cleanAttributes(el);
    });
  };

  walk(doc.body);
  return doc.body.innerHTML;
}
