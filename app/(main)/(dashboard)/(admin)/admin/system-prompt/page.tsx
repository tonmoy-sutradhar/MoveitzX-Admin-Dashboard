// app/(main)/(dashboard)/(admin)/admin/system-prompt/page.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Orbitron, Jura } from "next/font/google";
import { FiEdit, FiCheck, FiX } from "react-icons/fi";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-orbitron",
});

const jura = Jura({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jura",
});

// ─── Data (replace with API data) ───
const initialPrompt =
  "Lorem ipsum dolor sit amet consectetur. Fringilla a cras vitae orci. Egestas duis id nisl sed ante congue scelerisque. Eleifend facilisis aliquet tempus morbi leo sagittis. Pellentesque odio amet turpis habitant. Imperdiet tincidunt nisl consectetur hendrerit accumsan vehicula imperdiet mattis. Neque a vitae diam pharetra duis habitasse convallis luctus pulvinar. Pharetra nunc morbi elementum nisl magnis convallis arcu enim tortor. Cursus a sed tortor enim mi imperdiet massa donec mauris. Sem morbi morbi posuere faucibus. Cras risus ultrices duis pharetra sit porttitor elementum sagittis elementum. Ut vitae blandit pulvinar fermentum in id sed. At pellentesque non semper eget egestas vulputate id volutpat quis. Dolor etiam sodales at elementum mattis nibh quam placerat ut. Suspendisse est adipiscing proin et. Leo nisi bibendum donec ac non eget euismod suscipit. At ultricies nullam ipsum tellus. Non dictum orci at tortor convallis tortor suspendisse. Ac duis senectus arcu nullam in suspendisse vitae. Tellus interdum enim lorem vel morbi lectus.";

const integrations = [{ id: 1, name: "Gemini AI" }];

// ─── Reusable gold action button ───
interface ActionButtonProps {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  className?: string;
}

const ActionButton = ({ label, icon, onClick, className = "" }: ActionButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex cursor-pointer items-center justify-center gap-2 rounded-[8px] border border-[#6b6224]/70 bg-[#2a2810] p-0 text-[13px] font-semibold text-[#d1b24f] transition hover:border-[#d1b24f]/70 hover:brightness-110 ${className}`}
  >
    {icon}
    {label}
  </button>
);

const Page = () => {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [draft, setDraft] = useState(initialPrompt);
  const [editing, setEditing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing) textareaRef.current?.focus();
  }, [editing]);

  const startEdit = () => {
    setDraft(prompt);
    setEditing(true);
  };

  const cancelEdit = () => {
    setDraft(prompt);
    setEditing(false);
  };

  const saveEdit = () => {
    // TODO: call your API to save the prompt
    setPrompt(draft.trim());
    setEditing(false);
  };

  return (
    <div
      className={`${orbitron.variable} ${jura.variable} min-h-screen bg-[#101010] pb-[43px] pl-[25px] pr-[25px] pt-6 font-[family-name:var(--font-jura)]`}
    >
      {/* ── Heading ── */}
      <div>
        <h1 className="m-0 font-[family-name:var(--font-orbitron)] text-[26px] font-bold leading-[32px] tracking-[0.3px] text-white">
          System Prompt
        </h1>
        <p className="m-0 mt-1.5 text-[13px] font-medium leading-[18px] text-[#7a7a7a]">
          Manage your prompt for the best results
        </p>
      </div>

      {/* ── Cards ── */}
      <div className="mt-[26px] grid grid-cols-1 items-start gap-[28px] lg:max-w-[1114px] lg:grid-cols-[minmax(0,733fr)_minmax(0,353fr)]">
        {/* Prompt card */}
        <section className="relative h-[480px] rounded-[14px] border border-[#2a2a2a] bg-[#1a1a1a]">
          <h2 className="absolute left-6 top-[28px] m-0 font-[family-name:var(--font-orbitron)] text-[18px] font-bold leading-[22px] text-white">
            Prompt
          </h2>

          {editing ? (
            <div className="absolute right-[24px] top-5 flex items-center gap-2">
              <ActionButton
                label="Cancel"
                icon={<FiX size={16} />}
                onClick={cancelEdit}
                className="h-9 w-[96px]"
              />
              <ActionButton
                label="Save"
                icon={<FiCheck size={16} />}
                onClick={saveEdit}
                className="h-9 w-[92px]"
              />
            </div>
          ) : (
            <ActionButton
              label="Edit"
              icon={<FiEdit size={16} />}
              onClick={startEdit}
              className="absolute right-[24px] top-5 h-9 w-[92px]"
            />
          )}

          {editing ? (
            <textarea
              ref={textareaRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label="System prompt"
              className="absolute bottom-4 left-4 right-4 top-[64px] resize-none rounded-[8px] border border-[#d1b24f]/40 bg-[#141414] p-4 text-[14px] font-medium leading-[22px] text-[#e0e0e0] outline-none focus:border-[#d1b24f]/70"
            />
          ) : (
            <div className="absolute bottom-6 left-6 right-6 top-[72px] overflow-y-auto">
              <p className="m-0 text-[14px] font-medium leading-[22px] text-[#cfcfcf]">{prompt}</p>
            </div>
          )}
        </section>

        {/* Integrated AI card */}
        <section className="h-[276px] rounded-[14px] border border-[#2a2a2a] bg-[#171717] pl-6 pr-[21px] pt-[28px]">
          <h2 className="m-0 font-[family-name:var(--font-orbitron)] text-[18px] font-bold uppercase leading-[22px] text-white">
            Integrated AI
          </h2>

          <ul className="m-0 mt-[18px] flex list-none flex-col gap-[10px] p-0">
            {integrations.map((item) => (
              <li
                key={item.id}
                className="flex h-[54px] items-center gap-3 rounded-[10px] border border-[#333] bg-[#212121] pl-2"
              >
                {/* Gemini tile */}
                <span className="flex h-[40px] w-[40px] shrink-0 flex-col items-center justify-center gap-[1px] rounded-[8px] bg-white">
                  <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
                    <defs>
                      <linearGradient id="gemTile" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#4285f4" />
                        <stop offset="0.6" stopColor="#9b72cb" />
                        <stop offset="1" stopColor="#d96570" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M12 0C12 6.6 17.4 12 24 12C17.4 12 12 17.4 12 24C12 17.4 6.6 12 0 12C6.6 12 12 6.6 12 0Z"
                      fill="url(#gemTile)"
                    />
                  </svg>
                  <span className="text-[7px] font-semibold leading-none text-[#333]">Gemini</span>
                </span>
                <span className="font-[family-name:var(--font-orbitron)] text-[15px] font-semibold text-[#d9d9d9]">
                  {item.name}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};

export default Page;