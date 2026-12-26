// app/Components/Common/Pagination.tsx
import React from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

const buttonClass =
  "flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-[8px] border border-[#2a2a2a] bg-[#181818] p-0 text-[#9a9a9a] transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-40";

const Pagination = ({ page, totalPages, onChange }: PaginationProps) => {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-end gap-3">
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={buttonClass}
      >
        <FiChevronLeft size={15} />
      </button>
      <span className="text-[12px] font-semibold text-[#9a9a9a]">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        aria-label="Next page"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={buttonClass}
      >
        <FiChevronRight size={15} />
      </button>
    </nav>
  );
};

export default Pagination;
