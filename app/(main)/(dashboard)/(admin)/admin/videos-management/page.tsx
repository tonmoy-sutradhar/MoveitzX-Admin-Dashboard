// app/(main)/(dashboard)/(admin)/admin/videos-management/page.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Orbitron, Jura, Inter } from "next/font/google";
import {
  FiArrowRight,
  FiX,
  FiImage,
  FiUploadCloud,
  FiLink,
  FiFilm,
  FiSearch,
} from "react-icons/fi";

import defaultThumb from "../../../../../assets/Logo/Admin dashboard background.png";
import Pagination from "../../../../../Components/Common/Pagination";
import QueryError from "../../../../../Components/Common/QueryError";
import { useDebouncedValue } from "../../../../../hooks/useDebouncedValue";
import { getErrorMessage } from "../../../../../lib/apiError";
import { fileUrl } from "../../../../../redux/api/baseUrl";
import {
  useCreateVideoMutation,
  useDeleteVideoMutation,
  useGetVideosQuery,
  useUpdateVideoMutation,
  type Video,
  type VideoInput,
  type VideoStatus,
} from "../../../../../redux/fetures/videos/videosApi";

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

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});

// ─── Types ───
type SourceType = "link" | "upload";

interface FormErrors {
  title?: string;
  category?: string;
  thumbnail?: string;
  video?: string;
  numbers?: string;
}

type ModalState = { mode: "add" } | { mode: "edit"; video: Video } | null;

// ─── Limits (same as the API) ───
const PAGE_SIZE = 12;
const MAX_VIDEO_MB = 300;
const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

type NumberField = "sets" | "reps" | "durationSec" | "restSec";

const NUMBER_FIELDS: { key: NumberField; label: string; min: number; max: number }[] = [
  { key: "sets", label: "Sets", min: 1, max: 10 },
  { key: "reps", label: "Reps", min: 1, max: 100 },
  { key: "durationSec", label: "Duration (sec)", min: 1, max: 3600 },
  { key: "restSec", label: "Rest (sec)", min: 0, max: 600 },
];

// ─── Helpers ───
const isBlob = (s: string) => s.startsWith("blob:");

const isValidUrl = (value: string) => {
  try {
    const u = new URL(value);
    return u.protocol === "https:";
  } catch {
    return false;
  }
};

/** Uploaded videos come back as a path on our server, links as a full URL. */
const isUpload = (video: Video) => Boolean(video.video?.startsWith("/"));

const labelClass =
  "mb-[6px] block text-[10px] font-semibold uppercase leading-3 tracking-[0.6px] text-[#7b8696]";

const inputClass =
  "h-[40px] w-full rounded-[10px] border border-transparent bg-[#1f1f23] px-3 text-[12px] text-white outline-none transition placeholder:text-[#6f6f75] focus:border-[#d6a06f]/60";

// ─── Add / Edit modal ───
interface VideoModalProps {
  state: Exclude<ModalState, null>;
  onClose: () => void;
}

const VideoModal = ({ state, onClose }: VideoModalProps) => {
  const editing = state.mode === "edit" ? state.video : null;

  const [title, setTitle] = useState(editing?.title ?? "");
  const [category, setCategory] = useState(editing?.category ?? "");
  const [muscleGroup, setMuscleGroup] = useState(editing?.muscleGroup ?? "");
  const [equipment, setEquipment] = useState(editing?.equipment.join(", ") ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [instructions, setInstructions] = useState(editing?.instructions.join("\n") ?? "");
  const [status, setStatus] = useState<VideoStatus>(editing?.status ?? "published");
  const [numbers, setNumbers] = useState<Record<NumberField, string>>({
    sets: String(editing?.sets ?? 3),
    reps: String(editing?.reps ?? 10),
    durationSec: String(editing?.durationSec ?? ""),
    restSec: String(editing?.restSec ?? 60),
  });
  const existingUpload = editing && isUpload(editing) ? editing : null;
  const existingLink = editing && !existingUpload ? (editing.video ?? "") : "";
  const [sourceType, setSourceType] = useState<SourceType>(
    existingUpload ? "upload" : "link",
  );
  const [link, setLink] = useState(existingLink);

  const [thumbPreview, setThumbPreview] = useState<string | null>(
    fileUrl(editing?.thumbnail),
  );
  const [thumbFile, setThumbFile] = useState<File | null>(null);

  const [videoFile, setVideoFile] = useState<File | null>(null);

  const [createVideo, { isLoading: creating }] = useCreateVideoMutation();
  const [updateVideo, { isLoading: updating }] = useUpdateVideoMutation();
  const [deleteVideo, { isLoading: deleting }] = useDeleteVideoMutation();
  const busy = creating || updating || deleting;
  const [serverError, setServerError] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  // Esc to close, lock page scroll, focus the first field
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    titleRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const releasePreview = () => {
    if (thumbFile && thumbPreview && isBlob(thumbPreview))
      URL.revokeObjectURL(thumbPreview);
  };

  const handleClose = () => {
    releasePreview();
    onClose();
  };

  const pickThumbnail = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) {
      setErrors((p) => ({ ...p, thumbnail: "Please choose a PNG, JPG or WEBP image." }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((p) => ({ ...p, thumbnail: "Image must be 5 MB or smaller." }));
      return;
    }
    releasePreview();
    setThumbFile(file);
    setThumbPreview(URL.createObjectURL(file));
    setErrors((p) => ({ ...p, thumbnail: undefined }));
  };

  const pickVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!VIDEO_TYPES.includes(file.type)) {
      setErrors((p) => ({ ...p, video: "Please choose an MP4, MOV or WEBM video." }));
      return;
    }
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
      setErrors((p) => ({ ...p, video: `Video must be ${MAX_VIDEO_MB} MB or smaller.` }));
      return;
    }
    setVideoFile(file);
    setErrors((p) => ({ ...p, video: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const next: FormErrors = {};
    if (!title.trim()) next.title = "Title is required.";
    if (!category.trim()) next.category = "Category is required.";
    const newLink = link.trim();
    if (sourceType === "link" && !(existingLink && newLink === existingLink)) {
      if (!link.trim()) next.video = "Video link is required.";
      else if (!isValidUrl(link.trim()))
        next.video = "Enter a valid link (https://…).";
    } else if (sourceType === "upload" && !videoFile && !existingUpload) {
      next.video = "Please upload a video file.";
    }
    const badNumber = NUMBER_FIELDS.find(({ key, min, max }) => {
      const value = numbers[key].trim();
      if (!value) return key !== "durationSec"; // only duration may be empty
      return !/^\d+$/.test(value) || Number(value) < min || Number(value) > max;
    });
    if (badNumber) next.numbers = `${badNumber.label} must be a whole number from ${badNumber.min} to ${badNumber.max}.`;
    setErrors(next);
    if (Object.keys(next).length) return;

    const input: VideoInput = {
      fields: {
        title: title.trim(),
        category: category.trim(),
        muscleGroup: muscleGroup.trim(),
        equipment: equipment.trim(),
        description: description.trim(),
        instructions: instructions.trim(),
        status,
        ...numbers,
        // send the link only when it is new, so other edits leave the video alone
        ...(sourceType === "link" && newLink !== existingLink && { videoUrl: newLink }),
      },
      videoFile: sourceType === "upload" ? videoFile : null,
      thumbnailFile: thumbFile,
    };

    setServerError("");
    try {
      if (editing) await updateVideo({ videoId: editing.id, input }).unwrap();
      else await createVideo(input).unwrap();
      handleClose();
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!editing) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setServerError("");
    try {
      await deleteVideo(editing.id).unwrap();
      handleClose();
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  const heading = editing ? "Edit Video" : "Add Video";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4 py-6"
      onClick={handleClose}
    >
      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: translateY(8px) scale(.98); }
          to { opacity: 1; transform: none; }
        }
        .modal-in { animation: modalIn .18s ease-out both; }
        @media (prefers-reduced-motion: reduce) { .modal-in { animation: none; } }
      `}</style>

      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="video-modal-title"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        noValidate
        className="modal-in max-h-full w-full max-w-[480px] overflow-y-auto rounded-[18px] border border-[#d6a06f]/40 bg-[#131313] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.6)] [scrollbar-color:#333_transparent] [scrollbar-width:thin]"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2
            id="video-modal-title"
            className="m-0 font-[family-name:var(--font-orbitron)] text-[16px] font-semibold leading-5 text-white"
          >
            {heading}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] p-0 text-[#9a9a9a] transition-colors hover:text-white"
          >
            <FiX size={15} />
          </button>
        </div>

        {/* Background image */}
        <div className="mt-5">
          <span className={labelClass}>Background image</span>
          <label
            htmlFor="video-thumb"
            className={`group relative flex h-[130px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-[12px] border border-dashed bg-[#1a1a1a] transition-colors hover:border-[#d6a06f]/60 ${
              errors.thumbnail ? "border-[#e5675d]/60" : "border-[#3a3a3a]"
            }`}
          >
            {thumbPreview ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbPreview}
                  alt="Background preview"
                  className="h-full w-full object-cover"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                  Change image
                </span>
              </>
            ) : (
              <span className="flex flex-col items-center gap-2 text-[#7a7a7a]">
                <FiImage size={22} />
                <span className="text-[11px]">
                  Click to upload a background image
                </span>
                <span className="text-[9px] text-[#5a5a5a]">
                  PNG, JPG or WEBP · max 5 MB
                </span>
              </span>
            )}
          </label>
          <input
            id="video-thumb"
            type="file"
            accept={IMAGE_TYPES.join(",")}
            onChange={pickThumbnail}
            className="sr-only"
          />
          {errors.thumbnail && (
            <p className="m-0 mt-1 text-[10px] text-[#e5675d]">
              {errors.thumbnail}
            </p>
          )}
        </div>

        {/* Title */}
        <div className="mt-4">
          <label htmlFor="video-title" className={labelClass}>
            Title
          </label>
          <input
            ref={titleRef}
            id="video-title"
            type="text"
            value={title}
            maxLength={100}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Upper Body Strength"
            className={inputClass}
          />
          {errors.title && (
            <p className="m-0 mt-1 text-[10px] text-[#e5675d]">
              {errors.title}
            </p>
          )}
        </div>

        {/* Category + muscle group */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="video-category" className={labelClass}>
              Category
            </label>
            <input
              id="video-category"
              type="text"
              value={category}
              maxLength={40}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Strength"
              className={inputClass}
            />
            {errors.category && (
              <p className="m-0 mt-1 text-[10px] text-[#e5675d]">{errors.category}</p>
            )}
          </div>
          <div>
            <label htmlFor="video-muscle" className={labelClass}>
              Muscle group
            </label>
            <input
              id="video-muscle"
              type="text"
              value={muscleGroup}
              maxLength={40}
              onChange={(e) => setMuscleGroup(e.target.value)}
              placeholder="e.g. Chest"
              className={inputClass}
            />
          </div>
        </div>

        {/* Video source */}
        <div className="mt-4">
          <span className={labelClass}>Video</span>

          <div className="mb-2 grid grid-cols-2 gap-[3px] rounded-[10px] bg-[#1f1f23] p-[3px]">
            {(
              [
                {
                  value: "link",
                  label: "Video link",
                  icon: <FiLink size={13} />,
                },
                {
                  value: "upload",
                  label: "Upload video",
                  icon: <FiUploadCloud size={13} />,
                },
              ] as const
            ).map((opt) => {
              const active = sourceType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSourceType(opt.value);
                    setErrors((p) => ({ ...p, video: undefined }));
                  }}
                  className={`flex h-[32px] cursor-pointer items-center justify-center gap-[6px] rounded-[8px] border-none text-[11px] font-medium transition-colors ${
                    active
                      ? "bg-[#d6a06f] text-white"
                      : "bg-transparent text-[#9a9a9a] hover:text-white"
                  }`}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              );
            })}
          </div>

          {sourceType === "link" ? (
            <input
              id="video-link"
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://cdn.example.com/video.mp4"
              aria-label="Video link"
              className={inputClass}
            />
          ) : (
            <>
              <label
                htmlFor="video-file"
                className={`flex h-[40px] w-full cursor-pointer items-center gap-2 rounded-[10px] border border-dashed bg-[#1a1a1a] px-3 text-[12px] transition-colors hover:border-[#d6a06f]/60 ${
                  errors.video ? "border-[#e5675d]/60" : "border-[#3a3a3a]"
                }`}
              >
                <FiFilm size={14} className="shrink-0 text-[#d6a06f]" />
                <span
                  className={`truncate ${videoFile || existingUpload ? "text-white" : "text-[#6f6f75]"}`}
                >
                  {videoFile?.name ??
                    existingUpload?.video?.split("/").pop() ??
                    "Choose a video file…"}
                </span>
              </label>
              <input
                id="video-file"
                type="file"
                accept={VIDEO_TYPES.join(",")}
                onChange={pickVideo}
                className="sr-only"
              />
            </>
          )}
          {errors.video && (
            <p className="m-0 mt-1 text-[10px] text-[#e5675d]">
              {errors.video}
            </p>
          )}
        </div>

        {/* Sets, reps, duration, rest */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {NUMBER_FIELDS.map(({ key, label, min, max }) => (
            <div key={key}>
              <label htmlFor={`video-${key}`} className={`${labelClass} whitespace-nowrap`}>
                {label}
              </label>
              <input
                id={`video-${key}`}
                type="number"
                inputMode="numeric"
                min={min}
                max={max}
                value={numbers[key]}
                onChange={(e) => setNumbers((p) => ({ ...p, [key]: e.target.value }))}
                placeholder={key === "durationSec" ? "Optional" : undefined}
                className={inputClass}
              />
            </div>
          ))}
        </div>
        <p className={`m-0 mt-1 text-[10px] ${errors.numbers ? "text-[#e5675d]" : "text-[#6f6f75]"}`}>
          {errors.numbers ?? "Leave duration empty for exercises counted in reps."}
        </p>

        {/* Equipment + status */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="video-equipment" className={labelClass}>
              Equipment
            </label>
            <input
              id="video-equipment"
              type="text"
              value={equipment}
              maxLength={400}
              onChange={(e) => setEquipment(e.target.value)}
              placeholder="barbell, bench"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="video-status" className={labelClass}>
              Status
            </label>
            <select
              id="video-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as VideoStatus)}
              className={`${inputClass} cursor-pointer`}
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div className="mt-4">
          <label htmlFor="video-description" className={labelClass}>
            Description
          </label>
          <textarea
            id="video-description"
            value={description}
            maxLength={2000}
            onChange={(e) => setDescription(e.target.value)}
            className={`${inputClass} h-[64px] resize-none py-2`}
          />
        </div>

        {/* Instructions */}
        <div className="mt-4">
          <label htmlFor="video-instructions" className={labelClass}>
            How to do it (one step per line)
          </label>
          <textarea
            id="video-instructions"
            value={instructions}
            maxLength={6000}
            onChange={(e) => setInstructions(e.target.value)}
            className={`${inputClass} h-[88px] resize-none py-2`}
          />
        </div>

        {serverError && (
          <p role="alert" className="m-0 mt-4 text-[12px] text-[#e5675d]">
            {serverError}
          </p>
        )}

        {/* Actions */}
        <div className="mt-6 flex items-center justify-between gap-3">
          {editing ? (
            <button
              type="button"
              disabled={busy}
              onClick={handleDelete}
              onBlur={() => setConfirmDelete(false)}
              className="h-[38px] cursor-pointer rounded-[8px] border border-[#e5675d]/40 bg-[#e5675d]/10 px-4 text-[12px] font-medium text-[#e5675d] transition-colors hover:bg-[#e5675d]/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleting ? "Deleting..." : confirmDelete ? "Click again to delete" : "Delete"}
            </button>
          ) : (
            <span />
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="h-[38px] cursor-pointer rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] px-5 text-[12px] font-medium text-[#b8b8b8] transition-colors hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="h-[38px] cursor-pointer rounded-[8px] border-none bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] px-5 text-[12px] font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {creating || updating ? "Saving..." : editing ? "Save changes" : "Add Video"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

// ─── Page ───
const Page = () => {
  const [modal, setModal] = useState<ModalState>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(query.trim());
  const { data, error, isFetching, refetch } = useGetVideosQuery(
    { search, page, limit: PAGE_SIZE },
    { refetchOnMountOrArgChange: true },
  );
  const videos = data?.videos ?? [];
  // deleting the last video of the last page leaves that page empty
  if (data && !isFetching && page > Math.max(data.totalPages, 1)) setPage(Math.max(data.totalPages, 1));

  return (
    <div
      className={`${orbitron.variable} ${jura.variable} ${inter.variable} min-h-screen bg-[#101010] pb-[43px] pl-[28px] pr-[26px] pt-[22px] font-[family-name:var(--font-jura)]`}
    >
      {/* ── Heading row ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="m-0 font-[family-name:var(--font-orbitron)] text-[24px] font-bold leading-[30px] text-white">
            Videos
          </h1>
          <p className="m-0 mt-1 text-[10px] leading-[14px] text-[#5f5f5f]">
            Create and manage all videos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModal({ mode: "add" })}
          aria-haspopup="dialog"
          className="mt-[9px] h-[30px] w-[91px] cursor-pointer rounded-[8px] border-none bg-[#d6a06f] p-0 text-[10px] font-bold text-white transition hover:brightness-110"
        >
          + Add Video
        </button>
      </div>

      {/* ── Total ── */}
      <div className="mt-[19px] flex items-center gap-3">
        <span className="text-[8px] leading-4 text-[#5a5a5a]">Total Video</span>
        <span className="text-[13px] font-bold leading-4 text-white">
          {data?.totalVideos ?? "—"}
        </span>
      </div>

      {/* ── All videos ── */}
      <section className="mt-5 flex flex-col overflow-hidden rounded-[14px] border border-[#262626] bg-[#161616] lg:h-[505px]">
        <header className="flex h-[46px] shrink-0 items-center justify-between border-b border-[#232323] px-[19px] text-[11px] font-semibold text-[#5f5f5f]">
          All Video
          <span className="relative h-[30px] w-[200px]">
            <FiSearch
              size={12}
              className="pointer-events-none absolute left-[11px] top-1/2 -translate-y-1/2 text-[#5a5a5a]"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search videos..."
              aria-label="Search videos"
              className="h-full w-full rounded-[8px] border border-[#2a2a2a] bg-[#1a1a1a] pl-[30px] pr-3 text-[12px] font-medium text-white outline-none transition placeholder:text-[#555] focus:border-[#d6a06f]/60"
            />
          </span>
        </header>

        <div className="flex-1 overflow-y-auto px-[19px] pb-[29px] pt-3 [scrollbar-color:#333_transparent] [scrollbar-width:thin]">
          {error ? (
            <QueryError error={error} onRetry={refetch} />
          ) : !data ? (
            <p className="m-0 py-16 text-center text-[11px] text-[#6a6a6a]">Loading…</p>
          ) : videos.length === 0 ? (
            <p className="m-0 py-16 text-center text-[11px] text-[#6a6a6a]">
              {search ? "No videos match your search." : "No videos yet. Click “+ Add Video” to create one."}
            </p>
          ) : (
            <ul className={`m-0 grid list-none grid-cols-1 gap-x-[18px] gap-y-[10px] p-0 sm:grid-cols-2 lg:grid-cols-3 ${isFetching ? "opacity-60" : ""}`}>
              {videos.map((video) => (
                <li
                  key={video.id}
                  className="relative h-[208px] overflow-hidden rounded-[22px] border-2 border-[#242424] bg-[#0c0c0c]"
                >
                  {/* Background image */}
                  <Image
                    src={fileUrl(video.thumbnail) ?? defaultThumb}
                    alt=""
                    fill
                    sizes="360px"
                    unoptimized={Boolean(video.thumbnail)}
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-black/20" />

                  {/* Edit pill */}
                  <button
                    type="button"
                    onClick={() => setModal({ mode: "edit", video })}
                    aria-haspopup="dialog"
                    aria-label={`Edit ${video.title}`}
                    className="absolute left-1/2 top-[69px] flex h-[33px] w-[139px] -translate-x-1/2 cursor-pointer items-center justify-between rounded-full border-none bg-[#d6a06f] pl-[49px] pr-[17px] font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#1a1a1a] transition hover:brightness-110"
                  >
                    Edit
                    <FiArrowRight size={18} strokeWidth={2.6} />
                  </button>

                  {/* Glass info panel */}
                  <div className="absolute bottom-[7px] left-2 right-[7px] h-[69px] rounded-[16px] border border-white/35 bg-black/30 pl-[11px] pt-[15px] backdrop-blur-[6px]">
                    <p className="m-0 truncate pr-3 font-[family-name:var(--font-inter)] text-[17px] font-normal leading-[22px] text-white">
                      {video.title}
                    </p>
                    <span className="mt-[7px] inline-block h-[17px] rounded-[4px] bg-[#0a0a0a] px-[10px] font-[family-name:var(--font-inter)] text-[9px] leading-[17px] text-white">
                      {video.category}
                    </span>
                    {video.status === "draft" && (
                      <span className="ml-[6px] mt-[7px] inline-block h-[17px] rounded-[4px] bg-[#d6a06f] px-[10px] font-[family-name:var(--font-inter)] text-[9px] leading-[17px] text-[#1a1a1a]">
                        Draft
                      </span>
                    )}
                  </div>

                  {/* Small indicator dot */}
                  <span className="absolute bottom-[1px] left-[169px] h-[7px] w-[5px] rounded-full bg-white/80" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {data && <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />}

      {/* ── Add / Edit modal ── */}
      {modal && (
        <VideoModal
          key={modal.mode === "edit" ? modal.video.id : "add"}
          state={modal}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
};

export default Page;

// // app/(main)/(dashboard)/(admin)/admin/videos-management/page.tsx
// "use client";

// import React, { useEffect, useRef, useState } from "react";
// import Image, { type StaticImageData } from "next/image";
// import { Orbitron, Jura, Archivo } from "next/font/google";
// import {
//   FiArrowRight,
//   FiX,
//   FiImage,
//   FiUploadCloud,
//   FiLink,
//   FiFilm,
// } from "react-icons/fi";

// import defaultThumb from "../../../../../assets/Logo/Admin dashboard background.png";

// const orbitron = Orbitron({
//   subsets: ["latin"],
//   weight: ["500", "600", "700"],
//   variable: "--font-orbitron",
// });

// const jura = Jura({
//   subsets: ["latin"],
//   weight: ["400", "500", "600", "700"],
//   variable: "--font-jura",
// });

// const archivo = Archivo({
//   subsets: ["latin"],
//   weight: ["400", "500", "600"],
//   variable: "--font-archivo",
// });

// // ─── Types ───
// type SourceType = "link" | "upload";

// interface Video {
//   id: string;
//   title: string;
//   name: string; // shown as the small badge on the card
//   thumbnail: string | StaticImageData;
//   sourceType: SourceType;
//   source: string; // the link, or the uploaded file's URL
//   fileName?: string;
// }

// interface FormErrors {
//   title?: string;
//   name?: string;
//   thumbnail?: string;
//   video?: string;
// }

// type ModalState = { mode: "add" } | { mode: "edit"; video: Video } | null;

// // ─── Sample data (replace with API data) ───
// // TODO: give each video its own thumbnail (cards 5 & 6 in your design use a different image)
// const initialVideos: Video[] = Array.from({ length: 12 }, (_, i) => ({
//   id: String(i + 1),
//   title: "Upper Body Strength",
//   name: "Concert",
//   thumbnail: defaultThumb,
//   sourceType: "link",
//   source: `https://example.com/video-${i + 1}`,
// }));

// // ─── Helpers ───
// const isBlob = (s: string) => s.startsWith("blob:");

// const isValidUrl = (value: string) => {
//   try {
//     const u = new URL(value);
//     return u.protocol === "http:" || u.protocol === "https:";
//   } catch {
//     return false;
//   }
// };

// const labelClass =
//   "mb-[6px] block text-[10px] font-semibold uppercase leading-3 tracking-[0.6px] text-[#7b8696]";

// const inputClass =
//   "h-[40px] w-full rounded-[10px] border border-transparent bg-[#1f1f23] px-3 text-[12px] text-white outline-none transition placeholder:text-[#6f6f75] focus:border-[#d6a06f]/60";

// // ─── Add / Edit modal ───
// interface VideoModalProps {
//   state: Exclude<ModalState, null>;
//   onClose: () => void;
//   onSave: (video: Video) => void;
//   onDelete: (id: string) => void;
// }

// const VideoModal = ({ state, onClose, onSave, onDelete }: VideoModalProps) => {
//   const editing = state.mode === "edit" ? state.video : null;

//   const [title, setTitle] = useState(editing?.title ?? "");
//   const [name, setName] = useState(editing?.name ?? "");
//   const [sourceType, setSourceType] = useState<SourceType>(editing?.sourceType ?? "link");
//   const [link, setLink] = useState(editing?.sourceType === "link" ? editing.source : "");

//   const [thumbPreview, setThumbPreview] = useState<string | null>(
//     editing ? (typeof editing.thumbnail === "string" ? editing.thumbnail : editing.thumbnail.src) : null
//   );
//   const [thumbFile, setThumbFile] = useState<File | null>(null);

//   const [videoFile, setVideoFile] = useState<File | null>(null);
//   const existingUpload = editing?.sourceType === "upload" ? editing : null;

//   const [errors, setErrors] = useState<FormErrors>({});
//   const [confirmDelete, setConfirmDelete] = useState(false);
//   const titleRef = useRef<HTMLInputElement>(null);

//   // Esc to close, lock page scroll, focus the first field
//   useEffect(() => {
//     const onKey = (e: KeyboardEvent) => {
//       if (e.key === "Escape") handleClose();
//     };
//     const prevOverflow = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     document.addEventListener("keydown", onKey);
//     titleRef.current?.focus();
//     return () => {
//       document.body.style.overflow = prevOverflow;
//       document.removeEventListener("keydown", onKey);
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const releasePreview = () => {
//     if (thumbFile && thumbPreview && isBlob(thumbPreview)) URL.revokeObjectURL(thumbPreview);
//   };

//   const handleClose = () => {
//     releasePreview();
//     onClose();
//   };

//   const pickThumbnail = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     e.target.value = "";
//     if (!file) return;
//     if (!file.type.startsWith("image/")) {
//       setErrors((p) => ({ ...p, thumbnail: "Please choose an image file." }));
//       return;
//     }
//     if (file.size > 5 * 1024 * 1024) {
//       setErrors((p) => ({ ...p, thumbnail: "Image must be 5 MB or smaller." }));
//       return;
//     }
//     releasePreview();
//     setThumbFile(file);
//     setThumbPreview(URL.createObjectURL(file));
//     setErrors((p) => ({ ...p, thumbnail: undefined }));
//   };

//   const pickVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     e.target.value = "";
//     if (!file) return;
//     if (!file.type.startsWith("video/")) {
//       setErrors((p) => ({ ...p, video: "Please choose a video file." }));
//       return;
//     }
//     setVideoFile(file);
//     setErrors((p) => ({ ...p, video: undefined }));
//   };

//   const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();

//     const next: FormErrors = {};
//     if (!title.trim()) next.title = "Title is required.";
//     if (!name.trim()) next.name = "Name is required.";
//     if (!thumbPreview) next.thumbnail = "Background image is required.";
//     if (sourceType === "link") {
//       if (!link.trim()) next.video = "Video link is required.";
//       else if (!isValidUrl(link.trim())) next.video = "Enter a valid link (https://…).";
//     } else if (!videoFile && !existingUpload) {
//       next.video = "Please upload a video file.";
//     }
//     setErrors(next);
//     if (Object.keys(next).length) return;

//     // TODO: upload thumbFile / videoFile to your API and use the returned URLs here
//     const thumbnail: Video["thumbnail"] = thumbFile
//       ? (thumbPreview as string)
//       : editing?.thumbnail ?? (thumbPreview as string);

//     const video: Video = {
//       id: editing?.id ?? String(Date.now()),
//       title: title.trim(),
//       name: name.trim(),
//       thumbnail,
//       sourceType,
//       source:
//         sourceType === "link"
//           ? link.trim()
//           : videoFile
//             ? URL.createObjectURL(videoFile)
//             : existingUpload!.source,
//       fileName: sourceType === "upload" ? videoFile?.name ?? existingUpload?.fileName : undefined,
//     };

//     onSave(video);
//   };

//   const heading = editing ? "Edit Video" : "Add Video";

//   return (
//     <div
//       className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4 py-6"
//       onClick={handleClose}
//     >
//       <style>{`
//         @keyframes modalIn {
//           from { opacity: 0; transform: translateY(8px) scale(.98); }
//           to { opacity: 1; transform: none; }
//         }
//         .modal-in { animation: modalIn .18s ease-out both; }
//         @media (prefers-reduced-motion: reduce) { .modal-in { animation: none; } }
//       `}</style>

//       <form
//         role="dialog"
//         aria-modal="true"
//         aria-labelledby="video-modal-title"
//         onClick={(e) => e.stopPropagation()}
//         onSubmit={handleSubmit}
//         noValidate
//         className="modal-in max-h-full w-full max-w-[480px] overflow-y-auto rounded-[18px] border border-[#d6a06f]/40 bg-[#131313] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.6)] [scrollbar-color:#333_transparent] [scrollbar-width:thin]"
//       >
//         {/* Header */}
//         <div className="flex items-center justify-between">
//           <h2
//             id="video-modal-title"
//             className="m-0 font-[family-name:var(--font-orbitron)] text-[16px] font-semibold leading-5 text-white"
//           >
//             {heading}
//           </h2>
//           <button
//             type="button"
//             onClick={handleClose}
//             aria-label="Close"
//             className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] p-0 text-[#9a9a9a] transition-colors hover:text-white"
//           >
//             <FiX size={15} />
//           </button>
//         </div>

//         {/* Background image */}
//         <div className="mt-5">
//           <span className={labelClass}>Background image</span>
//           <label
//             htmlFor="video-thumb"
//             className={`group relative flex h-[130px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-[12px] border border-dashed bg-[#1a1a1a] transition-colors hover:border-[#d6a06f]/60 ${
//               errors.thumbnail ? "border-[#e5675d]/60" : "border-[#3a3a3a]"
//             }`}
//           >
//             {thumbPreview ? (
//               <>
//                 {/* eslint-disable-next-line @next/next/no-img-element */}
//                 <img src={thumbPreview} alt="Background preview" className="h-full w-full object-cover" />
//                 <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
//                   Change image
//                 </span>
//               </>
//             ) : (
//               <span className="flex flex-col items-center gap-2 text-[#7a7a7a]">
//                 <FiImage size={22} />
//                 <span className="text-[11px]">Click to upload a background image</span>
//                 <span className="text-[9px] text-[#5a5a5a]">PNG, JPG or WEBP · max 5 MB</span>
//               </span>
//             )}
//           </label>
//           <input
//             id="video-thumb"
//             type="file"
//             accept="image/*"
//             onChange={pickThumbnail}
//             className="sr-only"
//           />
//           {errors.thumbnail && <p className="m-0 mt-1 text-[10px] text-[#e5675d]">{errors.thumbnail}</p>}
//         </div>

//         {/* Title */}
//         <div className="mt-4">
//           <label htmlFor="video-title" className={labelClass}>
//             Title
//           </label>
//           <input
//             ref={titleRef}
//             id="video-title"
//             type="text"
//             value={title}
//             onChange={(e) => setTitle(e.target.value)}
//             placeholder="e.g. Upper Body Strength"
//             className={inputClass}
//           />
//           {errors.title && <p className="m-0 mt-1 text-[10px] text-[#e5675d]">{errors.title}</p>}
//         </div>

//         {/* Name */}
//         <div className="mt-4">
//           <label htmlFor="video-name" className={labelClass}>
//             Name
//           </label>
//           <input
//             id="video-name"
//             type="text"
//             value={name}
//             onChange={(e) => setName(e.target.value)}
//             placeholder="e.g. Concert"
//             className={inputClass}
//           />
//           {errors.name && <p className="m-0 mt-1 text-[10px] text-[#e5675d]">{errors.name}</p>}
//         </div>

//         {/* Video source */}
//         <div className="mt-4">
//           <span className={labelClass}>Video</span>

//           <div className="mb-2 grid grid-cols-2 gap-[3px] rounded-[10px] bg-[#1f1f23] p-[3px]">
//             {(
//               [
//                 { value: "link", label: "Video link", icon: <FiLink size={13} /> },
//                 { value: "upload", label: "Upload video", icon: <FiUploadCloud size={13} /> },
//               ] as const
//             ).map((opt) => {
//               const active = sourceType === opt.value;
//               return (
//                 <button
//                   key={opt.value}
//                   type="button"
//                   aria-pressed={active}
//                   onClick={() => {
//                     setSourceType(opt.value);
//                     setErrors((p) => ({ ...p, video: undefined }));
//                   }}
//                   className={`flex h-[32px] cursor-pointer items-center justify-center gap-[6px] rounded-[8px] border-none text-[11px] font-medium transition-colors ${
//                     active ? "bg-[#d6a06f] text-white" : "bg-transparent text-[#9a9a9a] hover:text-white"
//                   }`}
//                 >
//                   {opt.icon}
//                   {opt.label}
//                 </button>
//               );
//             })}
//           </div>

//           {sourceType === "link" ? (
//             <input
//               id="video-link"
//               type="url"
//               value={link}
//               onChange={(e) => setLink(e.target.value)}
//               placeholder="https://youtube.com/watch?v=…"
//               aria-label="Video link"
//               className={inputClass}
//             />
//           ) : (
//             <>
//               <label
//                 htmlFor="video-file"
//                 className={`flex h-[40px] w-full cursor-pointer items-center gap-2 rounded-[10px] border border-dashed bg-[#1a1a1a] px-3 text-[12px] transition-colors hover:border-[#d6a06f]/60 ${
//                   errors.video ? "border-[#e5675d]/60" : "border-[#3a3a3a]"
//                 }`}
//               >
//                 <FiFilm size={14} className="shrink-0 text-[#d6a06f]" />
//                 <span className={`truncate ${videoFile || existingUpload ? "text-white" : "text-[#6f6f75]"}`}>
//                   {videoFile?.name ?? existingUpload?.fileName ?? "Choose a video file…"}
//                 </span>
//               </label>
//               <input
//                 id="video-file"
//                 type="file"
//                 accept="video/*"
//                 onChange={pickVideo}
//                 className="sr-only"
//               />
//             </>
//           )}
//           {errors.video && <p className="m-0 mt-1 text-[10px] text-[#e5675d]">{errors.video}</p>}
//         </div>

//         {/* Actions */}
//         <div className="mt-6 flex items-center justify-between gap-3">
//           {editing ? (
//             <button
//               type="button"
//               onClick={() => {
//                 if (!confirmDelete) setConfirmDelete(true);
//                 else onDelete(editing.id);
//               }}
//               onBlur={() => setConfirmDelete(false)}
//               className="h-[38px] cursor-pointer rounded-[8px] border border-[#e5675d]/40 bg-[#e5675d]/10 px-4 text-[12px] font-medium text-[#e5675d] transition-colors hover:bg-[#e5675d]/20"
//             >
//               {confirmDelete ? "Click again to delete" : "Delete"}
//             </button>
//           ) : (
//             <span />
//           )}

//           <div className="flex gap-3">
//             <button
//               type="button"
//               onClick={handleClose}
//               className="h-[38px] cursor-pointer rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] px-5 text-[12px] font-medium text-[#b8b8b8] transition-colors hover:text-white"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               className="h-[38px] cursor-pointer rounded-[8px] border-none bg-gradient-to-br from-[#f2cba3] via-[#cf9d73] to-[#a2704a] px-5 text-[12px] font-medium text-white transition hover:brightness-110"
//             >
//               {editing ? "Save changes" : "Add Video"}
//             </button>
//           </div>
//         </div>
//       </form>
//     </div>
//   );
// };

// // ─── Page ───
// const Page = () => {
//   const [videos, setVideos] = useState<Video[]>(initialVideos);
//   const [modal, setModal] = useState<ModalState>(null);

//   const handleSave = (video: Video) => {
//     // TODO: call your API to create / update the video
//     setVideos((prev) => {
//       const exists = prev.some((v) => v.id === video.id);
//       return exists ? prev.map((v) => (v.id === video.id ? video : v)) : [video, ...prev];
//     });
//     setModal(null);
//   };

//   const handleDelete = (id: string) => {
//     // TODO: call your API to delete the video
//     setVideos((prev) => prev.filter((v) => v.id !== id));
//     setModal(null);
//   };

//   return (
//     <div
//       className={`${orbitron.variable} ${jura.variable} ${archivo.variable} flex min-h-full flex-col bg-[#101010] pb-[43px] pl-[28px] pr-[26px] pt-[22px] font-[family-name:var(--font-jura)]`}
//     >
//       {/* ── Heading row ── */}
//       <div className="flex shrink-0 items-start justify-between">
//         <div>
//           <h1 className="m-0 font-[family-name:var(--font-orbitron)] text-[24px] font-bold leading-[30px] text-white">
//             Videos
//           </h1>
//           <p className="m-0 mt-1 text-[10px] leading-[14px] text-[#5f5f5f]">
//             Create and manage all videos.
//           </p>
//         </div>

//         <button
//           type="button"
//           onClick={() => setModal({ mode: "add" })}
//           aria-haspopup="dialog"
//           className="mt-[9px] h-[30px] w-[91px] cursor-pointer rounded-[8px] border-none bg-[#d6a06f] p-0 text-[10px] font-bold text-white transition hover:brightness-110"
//         >
//           + Add Video
//         </button>
//       </div>

//       {/* ── Total ── */}
//       <div className="mt-[19px] flex shrink-0 items-center gap-3">
//         <span className="text-[8px] leading-4 text-[#5a5a5a]">Total Video</span>
//         <span className="text-[13px] font-bold leading-4 text-white">{videos.length}</span>
//       </div>

//       {/* ── All videos (full remaining page) ── */}
//       <section className="mt-5 flex min-h-0 flex-1 flex-col rounded-[14px] border border-[#262626] bg-[#161616]">
//         <header className="flex h-[38px] shrink-0 items-center border-b border-[#232323] pl-[19px] text-[11px] font-semibold text-[#5f5f5f]">
//           All Video
//         </header>

//         <div className="flex-1 px-[19px] pb-[29px] pt-3">
//           {videos.length === 0 ? (
//             <p className="m-0 py-16 text-center text-[11px] text-[#6a6a6a]">
//               No videos yet. Click “+ Add Video” to create one.
//             </p>
//           ) : (
//             <ul className="m-0 grid list-none grid-cols-1 gap-x-[18px] gap-y-[18px] p-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
//               {videos.map((video) => (
//                 <li
//                   key={video.id}
//                   className="relative h-[208px] overflow-hidden rounded-[22px] border-2 border-[#242424] bg-[#0c0c0c]"
//                 >
//                   {/* Background image */}
//                   <Image
//                     src={video.thumbnail}
//                     alt=""
//                     fill
//                     sizes="360px"
//                     unoptimized={typeof video.thumbnail === "string"}
//                     className="object-cover"
//                   />
//                   <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-black/20" />

//                   {/* Edit pill */}
//                   <button
//                     type="button"
//                     onClick={() => setModal({ mode: "edit", video })}
//                     aria-haspopup="dialog"
//                     aria-label={`Edit ${video.title}`}
//                     className="absolute left-1/2 top-[69px] flex h-[33px] w-[139px] -translate-x-1/2 cursor-pointer items-center justify-between rounded-full border-none bg-[#d6a06f] pl-[49px] pr-[17px] font-[family-name:var(--font-archivo)] text-[14px] font-medium text-[#1a1a1a] transition hover:brightness-110"
//                   >
//                     Edit
//                     <FiArrowRight size={18} strokeWidth={2.6} />
//                   </button>

//                   {/* Glass info panel */}
//                   <div className="absolute bottom-[7px] left-2 right-[7px] h-[69px] rounded-[16px] border border-white/35 bg-black/30 pl-[11px] pt-[15px] backdrop-blur-[6px]">
//                     <p className="m-0 truncate pr-3 font-[family-name:var(--font-archivo)] text-[17px] font-normal leading-[22px] text-white">
//                       {video.title}
//                     </p>
//                     <span className="mt-[7px] inline-block h-[17px] rounded-[4px] bg-[#0a0a0a] px-[10px] font-[family-name:var(--font-archivo)] text-[9px] leading-[17px] text-white">
//                       {video.name}
//                     </span>
//                   </div>

//                   {/* Small indicator dot */}
//                   <span className="absolute bottom-[1px] left-[169px] h-[7px] w-[5px] rounded-full bg-white/80" />
//                 </li>
//               ))}
//             </ul>
//           )}
//         </div>
//       </section>

//       {/* ── Add / Edit modal ── */}
//       {modal && (
//         <VideoModal
//           key={modal.mode === "edit" ? modal.video.id : "add"}
//           state={modal}
//           onClose={() => setModal(null)}
//           onSave={handleSave}
//           onDelete={handleDelete}
//         />
//       )}
//     </div>
//   );
// };

// export default Page;
