// app/Components/Settings/RichTextEditor.tsx
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  FiAlignCenter,
  FiAlignLeft,
  FiAlignRight,
  FiBold,
  FiItalic,
  FiLink,
  FiList,
  FiRotateCcw,
  FiRotateCw,
  FiUnderline,
} from "react-icons/fi";
import { LuListOrdered, LuStrikethrough } from "react-icons/lu";

// ─── Shared prose styles (used by the editor AND the saved-content view) ───
export const ProseStyles = () => (
  <style>{`
    .settings-prose { color: #bdbdbd; font-size: 13px; line-height: 20px; overflow-wrap: anywhere; }
    .settings-prose > *:first-child { margin-top: 0; }
    .settings-prose > *:last-child { margin-bottom: 0; }
    .settings-prose h1 { margin: 16px 0 8px; font-size: 20px; line-height: 26px; font-weight: 600; color: #fff; }
    .settings-prose h2 { margin: 14px 0 6px; font-size: 17px; line-height: 22px; font-weight: 600; color: #f0f0f0; }
    .settings-prose h3 { margin: 14px 0 4px; font-size: 14px; line-height: 19px; font-weight: 600; color: #e6e6e6; }
    .settings-prose h4 { margin: 12px 0 4px; font-size: 13px; line-height: 18px; font-weight: 600; color: #d9d9d9; }
    .settings-prose p, .settings-prose div { margin: 0 0 10px; }
    .settings-prose b, .settings-prose strong { font-weight: 700; }
    .settings-prose ul, .settings-prose ol { margin: 0 0 10px; padding-left: 22px; }
    .settings-prose ul { list-style: disc; }
    .settings-prose ol { list-style: decimal; }
    .settings-prose li { margin: 2px 0; }
    .settings-prose a { color: #d6a06f; text-decoration: underline; }
    .settings-prose blockquote { margin: 0 0 10px; padding-left: 12px; border-left: 2px solid rgba(214,160,111,.4); color: #9a9a9a; }
    .settings-prose hr { border: 0; border-top: 1px solid #2a2a2a; margin: 14px 0; }
  `}</style>
);

// ─── Config ───
const COLORS = ["#ffffff", "#bdbdbd", "#d6a06f", "#f2cba3", "#fbbf24", "#4ade80", "#60a5fa", "#e5675d"];

const BLOCKS = [
  { value: "<p>", label: "Paragraph" },
  { value: "<h1>", label: "Heading 1" },
  { value: "<h2>", label: "Heading 2" },
  { value: "<h3>", label: "Heading 3" },
];

const SIZES = [
  { value: "2", label: "Small" },
  { value: "3", label: "Normal" },
  { value: "4", label: "Large" },
  { value: "5", label: "X-Large" },
  { value: "6", label: "XX-Large" },
];

type ActiveState = Record<string, boolean>;

// ─── Toolbar button ───
interface ToolBtnProps {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

const ToolBtn = ({ label, active, onClick, children }: ToolBtnProps) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    aria-pressed={active}
    onMouseDown={(e) => e.preventDefault()} // keep the text selection
    onClick={onClick}
    className={`flex h-[28px] min-w-[28px] cursor-pointer items-center justify-center rounded-[6px] border-none px-[6px] text-[12px] transition-colors ${
      active
        ? "bg-[#d6a06f]/20 text-[#d6a06f]"
        : "bg-transparent text-[#b8b8b8] hover:bg-white/5 hover:text-white"
    }`}
  >
    {children}
  </button>
);

const Divider = () => <span className="mx-[3px] h-[18px] w-px bg-[#2a2a2a]" />;

const selectClass =
  "h-[28px] cursor-pointer rounded-[6px] border border-[#2a2a2a] bg-[#1f1f23] px-[6px] text-[11px] text-[#d0d0d0] outline-none focus:border-[#d6a06f]/60";

// ─── Editor ───
interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  height?: number;
}

const RichTextEditor = ({ value, onChange, height = 300 }: RichTextEditorProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRange = useRef<Range | null>(null);
  const initialHtml = useRef(value); // set once; the editor owns its content afterwards
  const colorBoxRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState<ActiveState>({});
  const [showColors, setShowColors] = useState(false);
  const [lastColor, setLastColor] = useState("#d6a06f");

  // Enter creates <p>, not <div>
  useEffect(() => {
    document.execCommand("defaultParagraphSeparator", false, "p");
  }, []);

  // Track selection (for toolbar state + restoring it after popovers / selects)
  const onSelectionChange = useCallback(() => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel || sel.rangeCount === 0 || !el.contains(sel.anchorNode)) return;

    savedRange.current = sel.getRangeAt(0).cloneRange();
    setActive({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      strikeThrough: document.queryCommandState("strikeThrough"),
      insertUnorderedList: document.queryCommandState("insertUnorderedList"),
      insertOrderedList: document.queryCommandState("insertOrderedList"),
      justifyLeft: document.queryCommandState("justifyLeft"),
      justifyCenter: document.queryCommandState("justifyCenter"),
      justifyRight: document.queryCommandState("justifyRight"),
    });
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", onSelectionChange);
    return () => document.removeEventListener("selectionchange", onSelectionChange);
  }, [onSelectionChange]);

  // Close the colour popover when clicking outside it
  useEffect(() => {
    if (!showColors) return;
    const onDown = (e: MouseEvent) => {
      if (colorBoxRef.current && !colorBoxRef.current.contains(e.target as Node)) {
        setShowColors(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [showColors]);

  const emit = () => {
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  };

  const restoreSelection = () => {
    const sel = window.getSelection();
    if (sel && savedRange.current) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
  };

  const exec = (command: string, arg?: string) => {
    editorRef.current?.focus();
    restoreSelection();
    document.execCommand("styleWithCSS", false, "true");
    document.execCommand(command, false, arg);
    emit();
    onSelectionChange();
  };

  const applyColor = (color: string) => {
    setLastColor(color);
    exec("foreColor", color);
    setShowColors(false);
  };

  const addLink = () => {
    editorRef.current?.focus();
    restoreSelection();
    const url = window.prompt("Link URL (https://…, mailto: or tel:)", "https://");
    if (!url) return;
    if (!/^(https?:\/\/|mailto:|tel:)/i.test(url.trim())) {
      window.alert("Please enter a valid link starting with https://, mailto: or tel:");
      return;
    }
    const sel = window.getSelection();
    if (sel && sel.isCollapsed) {
      const safe = url.trim().replace(/"/g, "&quot;");
      exec("insertHTML", `<a href="${safe}">${safe}</a>`);
    } else {
      exec("createLink", url.trim());
    }
  };

  // Paste as plain text so pasted content can't bring in messy styles
  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain");
    document.execCommand("insertText", false, text);
    emit();
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-[2px] rounded-t-[10px] border border-[#2a2a2a] bg-[#161616] p-[6px]">
        <select
          aria-label="Text style"
          defaultValue="<p>"
          onChange={(e) => exec("formatBlock", e.target.value)}
          className={selectClass}
        >
          {BLOCKS.map((b) => (
            <option key={b.value} value={b.value}>
              {b.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Font size"
          defaultValue="3"
          onChange={(e) => exec("fontSize", e.target.value)}
          className={`${selectClass} ml-[4px]`}
        >
          {SIZES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <Divider />

        <ToolBtn label="Bold (Ctrl+B)" active={active.bold} onClick={() => exec("bold")}>
          <FiBold size={14} />
        </ToolBtn>
        <ToolBtn label="Italic (Ctrl+I)" active={active.italic} onClick={() => exec("italic")}>
          <FiItalic size={14} />
        </ToolBtn>
        <ToolBtn label="Underline (Ctrl+U)" active={active.underline} onClick={() => exec("underline")}>
          <FiUnderline size={14} />
        </ToolBtn>
        <ToolBtn label="Strikethrough" active={active.strikeThrough} onClick={() => exec("strikeThrough")}>
          <LuStrikethrough size={14} />
        </ToolBtn>

        {/* Text colour */}
        <div ref={colorBoxRef} className="relative">
          <ToolBtn label="Text color" onClick={() => setShowColors((p) => !p)}>
            <span className="flex flex-col items-center leading-none">
              <span className="text-[13px] font-bold">A</span>
              <span className="mt-[1px] block h-[3px] w-[14px] rounded-full" style={{ background: lastColor }} />
            </span>
          </ToolBtn>

          {showColors && (
            <div className="absolute left-0 top-full z-10 mt-1 w-[184px] rounded-[10px] border border-[#2a2a2a] bg-[#161616] p-2 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
              <div className="grid grid-cols-8 gap-1">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Color ${c}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyColor(c)}
                    className="h-[18px] w-[18px] cursor-pointer rounded-[4px] border border-white/20 p-0"
                    style={{ background: c }}
                  />
                ))}
              </div>
              <label className="mt-2 flex cursor-pointer items-center justify-between text-[11px] text-[#9a9a9a]">
                Custom
                <input
                  type="color"
                  value={lastColor}
                  onChange={(e) => applyColor(e.target.value)}
                  className="h-[22px] w-[34px] cursor-pointer border-none bg-transparent p-0"
                />
              </label>
            </div>
          )}
        </div>

        <Divider />

        <ToolBtn label="Bulleted list" active={active.insertUnorderedList} onClick={() => exec("insertUnorderedList")}>
          <FiList size={14} />
        </ToolBtn>
        <ToolBtn label="Numbered list" active={active.insertOrderedList} onClick={() => exec("insertOrderedList")}>
          <LuListOrdered size={14} />
        </ToolBtn>

        <Divider />

        <ToolBtn label="Align left" active={active.justifyLeft} onClick={() => exec("justifyLeft")}>
          <FiAlignLeft size={14} />
        </ToolBtn>
        <ToolBtn label="Align center" active={active.justifyCenter} onClick={() => exec("justifyCenter")}>
          <FiAlignCenter size={14} />
        </ToolBtn>
        <ToolBtn label="Align right" active={active.justifyRight} onClick={() => exec("justifyRight")}>
          <FiAlignRight size={14} />
        </ToolBtn>

        <Divider />

        <ToolBtn label="Insert link" onClick={addLink}>
          <FiLink size={14} />
        </ToolBtn>
        <ToolBtn label="Clear formatting" onClick={() => exec("removeFormat")}>
          <span className="text-[11px] font-semibold">Tx</span>
        </ToolBtn>

        <Divider />

        <ToolBtn label="Undo" onClick={() => exec("undo")}>
          <FiRotateCcw size={14} />
        </ToolBtn>
        <ToolBtn label="Redo" onClick={() => exec("redo")}>
          <FiRotateCw size={14} />
        </ToolBtn>
      </div>

      {/* Editable area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Content editor"
        onInput={emit}
        onBlur={emit}
        onPaste={handlePaste}
        dangerouslySetInnerHTML={{ __html: initialHtml.current }}
        className="settings-prose overflow-y-auto rounded-b-[10px] border border-t-0 border-[#2a2a2a] bg-[#121212] px-[14px] py-[12px] outline-none transition-colors focus:border-[#d6a06f]/60"
        style={{ height }}
      />
    </div>
  );
};

export default RichTextEditor;