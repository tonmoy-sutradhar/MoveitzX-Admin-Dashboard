// app/(main)/(dashboard)/(admin)/admin/system-prompt/page.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Orbitron, Jura } from "next/font/google";
import { FiEdit, FiCheck, FiSend, FiX } from "react-icons/fi";
import QueryError from "../../../../../Components/Common/QueryError";
import { getErrorMessage } from "../../../../../lib/apiError";
import {
  useGetSystemPromptQuery,
  useTestSystemPromptMutation,
  useUpdateSystemPromptMutation,
} from "../../../../../redux/fetures/systemPrompt/systemPromptApi";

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

// API limits
const MIN_LENGTH = 20;
const MAX_LENGTH = 20000;

// ─── Reusable gold action button ───
interface ActionButtonProps {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  className?: string;
  disabled?: boolean;
}

const ActionButton = ({ label, icon, onClick, className = "", disabled }: ActionButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`flex cursor-pointer items-center justify-center gap-2 rounded-[8px] border border-[#6b6224]/70 bg-[#2a2810] p-0 text-[13px] font-semibold text-[#d1b24f] transition hover:border-[#d1b24f]/70 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
  >
    {icon}
    {label}
  </button>
);

// ─── Test the saved prompt ───
const TestCard = () => {
  const [message, setMessage] = useState("");
  const [testPrompt, { data: reply, error, isLoading }] = useTestSystemPromptMutation();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = message.trim();
    if (text) void testPrompt({ message: text });
  };

  return (
    <section className="rounded-[14px] border border-[#2a2a2a] bg-[#171717] px-6 pb-6 pt-[28px]">
      <h2 className="m-0 font-[family-name:var(--font-orbitron)] text-[18px] font-bold uppercase leading-[22px] text-white">
        Test Prompt
      </h2>
      <p className="m-0 mt-1.5 text-[12px] font-medium text-[#7a7a7a]">Sends one message using the saved prompt.</p>
      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={1000}
          placeholder="How much should I sleep?"
          aria-label="Test message"
          className="h-9 min-w-0 flex-1 rounded-[8px] border border-[#333] bg-[#141414] px-3 text-[13px] text-white outline-none placeholder:text-[#555] focus:border-[#d1b24f]/70"
        />
        <button
          type="submit"
          disabled={isLoading || !message.trim()}
          aria-label="Send test message"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-[#6b6224]/70 bg-[#2a2810] p-0 text-[#d1b24f] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FiSend size={15} />
        </button>
      </form>
      {isLoading && <p className="m-0 mt-3 text-[13px] text-[#7a7a7a]">Waiting for the AI…</p>}
      {error && (
        <p role="alert" className="m-0 mt-3 text-[12px] text-[#e5675d]">
          {getErrorMessage(error)}
        </p>
      )}
      {reply && !isLoading && (
        <p className="m-0 mt-3 max-h-[220px] overflow-y-auto whitespace-pre-wrap rounded-[8px] bg-[#212121] p-3 text-[13px] font-medium leading-[20px] text-[#cfcfcf]">
          {reply}
        </p>
      )}
    </section>
  );
};

const Page = () => {
  const { data, error: loadError, refetch } = useGetSystemPromptQuery();
  const [updatePrompt, { isLoading: saving }] = useUpdateSystemPromptMutation();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing) textareaRef.current?.focus();
  }, [editing]);

  const startEdit = () => {
    setDraft(data?.prompt.content ?? "");
    setError("");
    setEditing(true);
  };

  const cancelEdit = () => {
    setError("");
    setEditing(false);
  };

  const saveEdit = async () => {
    const content = draft.trim();
    if (content.length < MIN_LENGTH || content.length > MAX_LENGTH) {
      setError(`The prompt must be ${MIN_LENGTH} to ${MAX_LENGTH.toLocaleString("en-US")} characters.`);
      return;
    }
    setError("");
    try {
      await updatePrompt({ content }).unwrap();
      setEditing(false);
    } catch (err) {
      setError(getErrorMessage(err));
    }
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
                disabled={saving}
                className="h-9 w-[96px]"
              />
              <ActionButton
                label={saving ? "Saving" : "Save"}
                icon={<FiCheck size={16} />}
                onClick={saveEdit}
                disabled={saving}
                className="h-9 w-[92px]"
              />
            </div>
          ) : (
            <ActionButton
              label="Edit"
              icon={<FiEdit size={16} />}
              onClick={startEdit}
              disabled={!data}
              className="absolute right-[24px] top-5 h-9 w-[92px]"
            />
          )}

          {error && (
            <p role="alert" className="absolute bottom-3 left-6 right-6 m-0 text-[12px] text-[#e5675d]">
              {error}
            </p>
          )}

          {editing ? (
            <textarea
              ref={textareaRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label="System prompt"
              className="absolute bottom-10 left-4 right-4 top-[64px] resize-none rounded-[8px] border border-[#d1b24f]/40 bg-[#141414] p-4 text-[14px] font-medium leading-[22px] text-[#e0e0e0] outline-none focus:border-[#d1b24f]/70"
            />
          ) : (
            <div className="absolute bottom-6 left-6 right-6 top-[72px] overflow-y-auto">
              {data ? (
                <p className="m-0 whitespace-pre-wrap text-[14px] font-medium leading-[22px] text-[#cfcfcf]">
                  {data.prompt.content}
                </p>
              ) : loadError ? (
                <QueryError error={loadError} onRetry={refetch} />
              ) : (
                <p className="m-0 text-[14px] text-[#6a6a6a]">Loading…</p>
              )}
            </div>
          )}
        </section>

        <div className="flex flex-col gap-[28px]">
        {/* Integrated AI card */}
        <section className="min-h-[160px] pb-6 rounded-[14px] border border-[#2a2a2a] bg-[#171717] pl-6 pr-[21px] pt-[28px]">
          <h2 className="m-0 font-[family-name:var(--font-orbitron)] text-[18px] font-bold uppercase leading-[22px] text-white">
            Integrated AI
          </h2>

          <ul className="m-0 mt-[18px] flex list-none flex-col gap-[10px] p-0">
            {data && (
              <li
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
                <span className="min-w-0">
                  <span className="block truncate font-[family-name:var(--font-orbitron)] text-[15px] font-semibold text-[#d9d9d9]">
                    {data.integratedAi.name}
                  </span>
                  <span className="block truncate text-[11px] font-medium text-[#7a7a7a]">{data.integratedAi.model}</span>
                </span>
              </li>
            )}
          </ul>
        </section>

        <TestCard />
        </div>
      </div>
    </div>
  );
};

export default Page;