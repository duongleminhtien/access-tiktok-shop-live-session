import { NextRequest, NextResponse } from "next/server";
import { parseSpreadsheet } from "@/lib/parser/parse-spreadsheet";
import { upsertSessions } from "@/lib/store";
import { hasDb } from "@/lib/env";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  if (!hasDb()) {
    return NextResponse.json(
      { error: "Database not connected. Add the Neon integration on Vercel and run `npm run db:push`." },
      { status: 503 }
    );
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded. Send multipart form-data with a `file` field." }, { status: 400 });
  }
  if (file.size > 15 * 1024 * 1024) {
    return NextResponse.json({ error: "File too large (max 15 MB)." }, { status: 413 });
  }

  try {
    const buf = new Uint8Array(await file.arrayBuffer());
    const result = parseSpreadsheet(buf, file.name);

    if (result.sessions.length === 0) {
      return NextResponse.json(
        {
          error: "No live sessions found in this file.",
          hint: "Make sure this is the LIVE analytics export from Seller Center.",
          unmatchedColumns: result.unmatchedColumns,
          totalRows: result.totalRows,
        },
        { status: 422 }
      );
    }

    const { inserted, updated } = await upsertSessions(result.sessions);
    return NextResponse.json({
      ok: true,
      inserted,
      updated,
      skippedRows: result.skippedRows,
      totalRows: result.totalRows,
      unmatchedColumns: result.unmatchedColumns,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: `Failed to process file: ${message}` }, { status: 500 });
  }
}
