// app/Components/Common/QueryError.tsx
import React from "react";
import { getErrorMessage } from "../../lib/apiError";

/** Shown in place of data that failed to load. */
const QueryError = ({ error, onRetry }: { error: unknown; onRetry: () => void }) => (
  <div role="alert" className="flex flex-col items-center gap-3 px-4 py-8 text-center">
    <p className="m-0 text-[12px] text-[#e5675d]">{getErrorMessage(error)}</p>
    <button
      type="button"
      onClick={onRetry}
      className="h-[30px] cursor-pointer rounded-[8px] border border-[#2a2a2e] bg-[#1f1f23] px-4 text-[12px] font-medium text-[#b8b8b8] transition-colors hover:text-white"
    >
      Try again
    </button>
  </div>
);

export default QueryError;
