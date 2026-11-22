// app/lib/settingsContentStore.ts
"use client";

import { useCallback, useEffect, useState } from "react";

// ─── Types ───
export type SettingsDocKey = "support" | "legal" | "privacy" | "terms";

export interface SettingsDoc {
  content: string; // HTML
  updatedAt: string;
}

// ─── Defaults (shown until an admin edits and saves) ───
export const defaultDocs: Record<SettingsDocKey, SettingsDoc> = {
  support: {
    updatedAt: "Jan 12, 2026",
    content: `
      <p>Our team is here to help. Reach out using any of the options below.</p>
      <h3>Email Support</h3>
      <p><a href="mailto:support@moveitzx.com">support@moveitzx.com</a></p>
      <h3>Contact Technical Team</h3>
      <p><a href="mailto:tech@moveitzx.com">tech@moveitzx.com</a></p>
    `,
  },
  legal: {
    updatedAt: "Jan 12, 2026",
    content: `
      <h3>Terms of Service</h3>
      <p>Rules for using the MoveitzX admin dashboard.</p>
      <h3>Data Processing</h3>
      <p>How user and content data is handled.</p>
      <h3>App Version</h3>
      <p>MoveitzX Admin v1.0.0</p>
    `,
  },
  privacy: {
    updatedAt: "Jan 12, 2026",
    content: `
      <h3>Information we collect</h3>
      <p>We collect account details such as name, email and phone number, plus usage data like API requests, wallet activity and system logs.</p>
      <h3>How we use it</h3>
      <p>Your information is used to operate the admin dashboard, manage users, process billing and improve the MoveitzX platform.</p>
      <h3>Data sharing</h3>
      <p>We never sell personal data. Information is shared only with the people and providers needed to run the service.</p>
      <h3>Your rights</h3>
      <p>You can update your details from the Profile page or contact support to request access or deletion of your data.</p>
    `,
  },
  terms: {
    updatedAt: "Jan 12, 2026",
    content: `
      <h3>Acceptance of Terms</h3>
      <p>By accessing or using the MoveitzX admin dashboard, you agree to these Terms &amp; Conditions. If you do not agree, do not use the platform.</p>
      <h3>Account responsibilities</h3>
      <p>You are responsible for keeping your login credentials secure and for all activity under your admin account.</p>
      <h3>Acceptable use</h3>
      <p>You may use MoveitzX only for lawful purposes. You must not misuse the dashboard, attempt unauthorized access, or interfere with other users or system integrity.</p>
      <h3>Content and services</h3>
      <p>Features, prompts, wallet tools, and related services may change over time. We may update, suspend, or discontinue parts of the platform when needed for security or maintenance.</p>
      <h3>Limitation of liability</h3>
      <p>MoveitzX is provided on an as-is basis. To the fullest extent permitted by law, we are not liable for indirect or consequential damages arising from use of the dashboard.</p>
      <h3>Changes</h3>
      <p>We may revise these Terms &amp; Conditions at any time. Continued use after updates means you accept the revised terms.</p>
    `,
  },
};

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

// ─── Storage ───
// TODO: replace localStorage with your API (GET on load, PUT/PATCH in `save`)
const STORAGE_KEY = "moveitzx_settings_docs";

const today = () =>
  new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });

function readAll(): Partial<Record<SettingsDocKey, SettingsDoc>> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function useSettingsDoc(key: SettingsDocKey) {
  const [doc, setDoc] = useState<SettingsDoc>(defaultDocs[key]);
  const [ready, setReady] = useState(false);

  // Load after hydration so server and client HTML match
  useEffect(() => {
    const stored = readAll()[key];
    if (stored) setDoc(stored);
    setReady(true);
  }, [key]);

  const save = useCallback(
    (content: string) => {
      const next: SettingsDoc = { content: sanitizeHtml(content), updatedAt: today() };
      setDoc(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readAll(), [key]: next }));
      } catch {
        /* storage full or blocked: the change stays in memory for this session */
      }
    },
    [key]
  );

  return { doc, ready, save };
}