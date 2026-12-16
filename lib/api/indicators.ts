import { useQuery } from '@tanstack/react-query';
import { apiClient, apiDownload } from './client';
import type { IndicatorsPeriodParams, IndicatorsResponse } from '@/types/api';

function indicatorsPath(base: string, { from, to }: IndicatorsPeriodParams = {}) {
  const query = new URLSearchParams();
  if (from) query.set('from', from);
  if (to) query.set('to', to);
  const suffix = query.toString();
  return suffix ? `${base}?${suffix}` : base;
}

/** Project indicator 2.2.1 — needs map functionality (super-admin). */
export function getIndicators(params: IndicatorsPeriodParams = {}): Promise<IndicatorsResponse> {
  return apiClient<IndicatorsResponse>(indicatorsPath('/admin/analytics/indicators', params));
}

export function useIndicators(params: IndicatorsPeriodParams = {}) {
  return useQuery({
    queryKey: ['admin', 'analytics', 'indicators', params.from ?? null, params.to ?? null],
    queryFn: () => getIndicators(params),
  });
}

export async function downloadIndicatorsCsv(params: IndicatorsPeriodParams = {}): Promise<void> {
  const { blob, filename } = await apiDownload(indicatorsPath('/admin/analytics/indicators/export', params));
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename ?? 'indicators-2-2-1.csv';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Revoking synchronously can abort the download in Safari / older Firefox.
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
