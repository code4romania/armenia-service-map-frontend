/** Formats a 0..1 share as a percentage with one decimal ("83.3%"); "—" when missing. */
export function formatShare(share: number | null | undefined): string {
  if (share === null || share === undefined || Number.isNaN(share)) return '—';
  return `${(share * 100).toFixed(1)}%`;
}
