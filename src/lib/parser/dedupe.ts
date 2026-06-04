/**
 * Dedupe key: prefer the TikTok live id; otherwise the UTC minute of the start time.
 * The same session re-uploaded (or later pulled via API with the same live id)
 * collapses onto one row via the DB UNIQUE constraint.
 */
export function computeDedupeKey(ttsLiveId: string | null, startedAt: Date | null): string | null {
  if (ttsLiveId && ttsLiveId.trim()) return `live:${ttsLiveId.trim()}`;
  if (startedAt && !Number.isNaN(startedAt.getTime())) {
    const minuteEpoch = Math.floor(startedAt.getTime() / 60000);
    return `ts:${minuteEpoch}`;
  }
  return null;
}
