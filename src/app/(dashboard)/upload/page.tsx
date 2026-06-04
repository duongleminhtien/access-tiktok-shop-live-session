import UploadDropzone from "@/components/UploadDropzone";

export default function UploadPage() {
  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-xl font-bold">Upload LIVE export</h1>
        <p className="text-sm text-[var(--color-ink-dim)]">
          Re-uploading the same sessions is safe — they update instead of duplicating.
        </p>
      </header>

      <UploadDropzone />

      <section className="card p-5 text-sm">
        <h2 className="mb-3 font-semibold">How to export from Seller Center · Cách xuất file</h2>
        <ol className="list-decimal space-y-2 pl-5 text-[var(--color-ink-dim)]">
          <li>
            Log in to <span className="text-white">TikTok Shop Seller Center</span> → <span className="text-white">Analytics / Phân tích</span>
          </li>
          <li>
            Open <span className="text-white">LIVE &amp; video analytics → LIVE</span> (Phân tích LIVE)
          </li>
          <li>Choose your date range · Chọn khoảng thời gian</li>
          <li>
            Click <span className="text-white">Export / Xuất dữ liệu</span> and download the file (.xlsx or .csv)
          </li>
          <li>Drop the file above · Kéo thả file vào ô phía trên</li>
        </ol>
        <p className="mt-3 text-xs text-[var(--color-ink-faint)]">
          Both English and Vietnamese column headers are supported. If a column is not recognized, you will see a yellow warning — send it to the dev team.
        </p>
      </section>
    </div>
  );
}
