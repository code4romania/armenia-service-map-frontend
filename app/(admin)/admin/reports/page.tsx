'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { AdminPanel } from '@/components/admin/admin-surface';
import { TableSelect } from '@/components/ui/table-controls';
import { AnalyticsLoadingSkeleton } from '@/components/shared/loading-skeletons';
import { downloadIndicatorsCsv, useIndicators } from '@/lib/api/indicators';
import { publishToast } from '@/lib/toast-bus';
import { formatShare } from '@/lib/formatting/share';
import type { IndicatorsMonitoring, IndicatorsPeriodParams } from '@/types/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

type Preset = 'thisMonth' | 'last3Months' | 'thisYear' | 'all' | 'custom';

const DASH = '—';

/** Today's calendar date (YYYY-MM-DD) in Asia/Yerevan (UTC+4, no DST). */
function todayInYerevan(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Yerevan',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/** First day (YYYY-MM-DD) of the month `monthsBack` months before the month of `date`. */
function startOfMonth(date: string, monthsBack = 0): string {
  const [y, m] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 - monthsBack, 1)).toISOString().slice(0, 10);
}

function ratio(part: number, whole: number): number | null {
  return whole > 0 ? part / whole : null;
}

export default function AdminReportsPage() {
  const t = useTranslations('admin.reports');
  const locale = useLocale();
  const intlLocale = locale === 'hy' ? 'hy-AM' : 'en-GB';

  const [preset, setPreset] = useState<Preset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [exporting, setExporting] = useState(false);

  const period: IndicatorsPeriodParams = useMemo(() => {
    const today = todayInYerevan();
    switch (preset) {
      case 'thisMonth':
        return { from: startOfMonth(today), to: today };
      case 'last3Months':
        return { from: startOfMonth(today, 2), to: today };
      case 'thisYear':
        return { from: `${today.slice(0, 4)}-01-01`, to: today };
      case 'custom':
        return { from: customFrom || undefined, to: customTo || undefined };
      default:
        return {};
    }
  }, [preset, customFrom, customTo]);

  const { data, isLoading, isError } = useIndicators(period);

  const formatMonth = (month: string) => {
    const [y, m] = month.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(intlLocale, {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };
  const formatDay = (day: string) => {
    const [y, m, d] = day.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(intlLocale, { timeZone: 'UTC' });
  };

  async function handleDownload() {
    if (exporting) return;
    setExporting(true);
    try {
      await downloadIndicatorsCsv(period);
    } catch {
      publishToast({ type: 'error', message: t('downloadError') });
    } finally {
      setExporting(false);
    }
  }

  const monthly = data?.requests.monthly ?? [];
  const median = data?.opened.medianHoursToFirstOpen;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#111827]">{t('title')}</h1>
          <p className="mt-1 text-sm text-[#6b7280]">{t('subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => void handleDownload()}
          disabled={exporting}
          className="rounded-xl bg-[#E8922D] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#d4801f] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {t('downloadCsv')}
        </button>
      </div>

      <AdminPanel className="flex flex-wrap items-end gap-4 p-4">
        <label className="block min-w-[180px] text-sm text-[#374151]">
          <span className="mb-1 block text-xs text-[#6b7280]">{t('period')}</span>
          <TableSelect aria-label={t('period')} value={preset} onChange={(e) => setPreset(e.target.value as Preset)}>
            <option value="thisMonth">{t('thisMonth')}</option>
            <option value="last3Months">{t('last3Months')}</option>
            <option value="thisYear">{t('thisYear')}</option>
            <option value="all">{t('allTime')}</option>
            <option value="custom">{t('custom')}</option>
          </TableSelect>
        </label>
        {preset === 'custom' ? (
          <>
            <label className="block text-sm text-[#374151]">
              <span className="mb-1 block text-xs text-[#6b7280]">{t('from')}</span>
              <input
                type="date"
                aria-label={t('from')}
                value={customFrom}
                max={customTo || undefined}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="admin-control px-3 py-2.5 text-sm text-[#374151]"
              />
            </label>
            <label className="block text-sm text-[#374151]">
              <span className="mb-1 block text-xs text-[#6b7280]">{t('to')}</span>
              <input
                type="date"
                aria-label={t('to')}
                value={customTo}
                min={customFrom || undefined}
                onChange={(e) => setCustomTo(e.target.value)}
                className="admin-control px-3 py-2.5 text-sm text-[#374151]"
              />
            </label>
          </>
        ) : null}
        {data ? (
          <p className="pb-2.5 text-xs text-[#6b7280]">
            {t('periodRange', { from: formatDay(data.period.from), to: formatDay(data.period.to) })}
          </p>
        ) : null}
      </AdminPanel>

      {isLoading ? (
        <AnalyticsLoadingSkeleton />
      ) : isError || !data ? (
        <AdminPanel className="p-8 text-center text-sm text-[#991b1b]" role="alert">
          {t('loadError')}
        </AdminPanel>
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <KpiCard title={t('requestsReceived')} value={String(data.requests.total)} />
            <KpiCard
              title={t('deliveredToNgos')}
              value={String(data.assigned.count)}
              detail={t('shareOfReceived', { share: formatShare(data.assigned.share) })}
            />
            <KpiCard
              title={t('followedUpOutside')}
              value={String(data.followedUpOutside.count)}
              detail={t('shareOfReceived', { share: formatShare(data.followedUpOutside.share) })}
            />
            <KpiCard
              title={t('openedByNgos')}
              value={String(data.opened.count)}
              detail={t('shareOfDelivered', { share: formatShare(data.opened.share) })}
              sub={t('viewedActed', { viewed: data.opened.viewed, acted: data.opened.withAction })}
            />
            <KpiCard
              title={t('medianTimeToOpen')}
              value={median === null || median === undefined ? DASH : t('hours', { hours: median.toFixed(1) })}
            />
          </section>

          <section className="admin-panel p-5">
            <h2 className="text-base font-semibold text-[#111827]">{t('monthlyTitle')}</h2>
            <p className="mt-1 text-xs text-[#6b7280]">{t('monthlySubtitle')}</p>
            {monthly.length === 0 ? (
              <p className="mt-4 text-sm text-[#6b7280]">{t('noData')}</p>
            ) : (
              <>
                <div className="mt-4">
                  <Bar
                    data={{
                      labels: monthly.map((row) => formatMonth(row.month)),
                      datasets: [
                        { label: t('received'), data: monthly.map((row) => row.total), backgroundColor: '#f3a44f' },
                        { label: t('delivered'), data: monthly.map((row) => row.assigned), backgroundColor: '#2f9e8f' },
                        { label: t('followedUp'), data: monthly.map((row) => row.followedUpOutside), backgroundColor: '#9aa5b1' },
                        { label: t('opened'), data: monthly.map((row) => row.opened), backgroundColor: '#6b7fd7' },
                      ],
                    }}
                    options={{
                      responsive: true,
                      plugins: { legend: { position: 'bottom' } },
                      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
                    }}
                  />
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#f0f0f0] bg-white text-left text-[#6b7280]">
                        <th className="px-5 py-3 font-medium">{t('month')}</th>
                        <th className="px-5 py-3 font-medium">{t('received')}</th>
                        <th className="px-5 py-3 font-medium">{t('delivered')}</th>
                        <th className="px-5 py-3 font-medium">{t('followedUp')}</th>
                        <th className="px-5 py-3 font-medium">{t('opened')}</th>
                        <th className="px-5 py-3 font-medium">{t('deliveredPct')}</th>
                        <th className="px-5 py-3 font-medium">{t('openedPct')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {monthly.map((row) => (
                        <tr key={row.month} className="border-b border-[#f0f0f0] text-[#374151]">
                          <td className="px-5 py-3">{formatMonth(row.month)}</td>
                          <td className="px-5 py-3">{row.total}</td>
                          <td className="px-5 py-3">{row.assigned}</td>
                          <td className="px-5 py-3">{row.followedUpOutside}</td>
                          <td className="px-5 py-3">{row.opened}</td>
                          <td className="px-5 py-3">{formatShare(ratio(row.assigned, row.total))}</td>
                          <td className="px-5 py-3">{formatShare(ratio(row.opened, row.assigned))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          <MonitoringSection monitoring={data.monitoring} />
        </>
      )}
    </div>
  );
}

function MonitoringSection({ monitoring }: { monitoring: IndicatorsMonitoring | null }) {
  const t = useTranslations('admin.reports');
  return (
    <section className="admin-panel p-5">
      <h2 className="text-base font-semibold text-[#111827]">{t('monitoringTitle')}</h2>
      <p className="mt-1 text-xs text-[#6b7280]">{t('monitoringSubtitle')}</p>
      {monitoring === null ? (
        <div
          role="status"
          className="mt-4 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-4 py-3 text-sm text-[#1e40af]"
        >
          {t('monitoringNotConnected')}
        </div>
      ) : (
        <div className="mt-4 grid gap-4 xl:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-[#374151]">{t('uptime')}</h3>
            <ul className="mt-2 space-y-2">
              {monitoring.uptime.map((monitor) => (
                <li
                  key={monitor.url}
                  className="flex items-center justify-between rounded-xl border border-[#e8e8e8] bg-white px-3 py-2 text-sm"
                >
                  <a href={monitor.url} target="_blank" rel="noreferrer" className="truncate text-[#374151] hover:underline">
                    {monitor.name}
                  </a>
                  <span className="ml-2 font-semibold text-[#111827]">
                    {monitor.uptimeShare === null ? t('noUptimeData') : formatShare(monitor.uptimeShare)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#374151]">{t('errors')}</h3>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <KpiCard title={t('serverErrors')} value={String(monitoring.errors.server)} />
              <KpiCard title={t('frontendErrors')} value={String(monitoring.errors.frontend)} />
            </div>
            <a
              href={monitoring.sentryUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block text-sm font-medium text-[#c35e10] hover:underline"
            >
              {t('openSentry')}
            </a>
          </div>
        </div>
      )}
    </section>
  );
}

function KpiCard({ title, value, detail, sub }: { title: string; value: string; detail?: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-[#e8e8e8] bg-white p-5 text-[#111827] shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
      {detail ? <p className="mt-1 text-sm font-medium text-[#c35e10]">{detail}</p> : null}
      {sub ? <p className="mt-1 text-xs text-[#6b7280]">{sub}</p> : null}
    </div>
  );
}
