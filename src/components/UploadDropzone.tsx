"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface UploadResult {
  ok?: boolean;
  inserted?: number;
  updated?: number;
  skippedRows?: number;
  totalRows?: number;
  unmatchedColumns?: string[];
  error?: string;
  hint?: string;
}

export default function UploadDropzone() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ file: string; res: UploadResult }[]>([]);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    const next: { file: string; res: UploadResult }[] = [];
    for (const file of Array.from(files)) {
      try {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        next.push({ file: file.name, res: (await res.json()) as UploadResult });
      } catch {
        next.push({ file: file.name, res: { error: "Network error" } });
      }
    }
    setResults(next);
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`card flex cursor-pointer flex-col items-center justify-center gap-3 border-2 border-dashed p-12 text-center transition-colors ${
          dragging ? "border-[var(--color-cyan)] bg-[var(--color-cyan)]/5" : "border-[var(--color-line)] hover:border-[#34344a]"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-10 w-10 text-[var(--color-ink-faint)]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16V4m0 0L7 9m5-5l5 5M4 20h16" />
        </svg>
        <div>
          <p className="font-medium text-white">{busy ? "Processing…" : "Drop your Seller Center export here"}</p>
          <p className="mt-1 text-xs text-[var(--color-ink-dim)]">.xlsx or .csv · or click to choose files · kéo thả file vào đây</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          multiple
          hidden
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {results.map(({ file, res }) => (
        <div
          key={file}
          className={`card p-4 text-sm ${res.ok ? "border-[var(--color-good)]/30" : "border-[var(--color-rose)]/40"}`}
        >
          <p className="font-medium">{file}</p>
          {res.ok ? (
            <p className="mt-1 text-[var(--color-ink-dim)]">
              ✅ <span className="text-[var(--color-good)]">{res.inserted} new</span> · {res.updated} updated
              {res.skippedRows ? ` · ${res.skippedRows} skipped` : ""} (of {res.totalRows} rows)
            </p>
          ) : (
            <p className="mt-1 text-[#ff8da6]">
              {res.error}
              {res.hint && <span className="block text-xs text-[var(--color-ink-dim)]">{res.hint}</span>}
            </p>
          )}
          {res.unmatchedColumns && res.unmatchedColumns.length > 0 && (
            <div className="mt-2 rounded-lg bg-[var(--color-warn)]/10 p-3 text-xs">
              <p className="font-medium text-[var(--color-warn)]">Columns not recognized (data kept in raw, but not used in metrics):</p>
              <p className="mt-1 text-[var(--color-ink-dim)]">{res.unmatchedColumns.join(" · ")}</p>
              <p className="mt-1 text-[var(--color-ink-faint)]">
                Send this list to the dev team — adding a column name is a 1-line fix in <code>header-map.ts</code>.
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
