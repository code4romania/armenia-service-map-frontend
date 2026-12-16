'use client';

import Link from 'next/link';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';
import { useTranslations } from 'next-intl';
import { useOverviewStats, useDashboardTrends } from '@/lib/api/analytics';
import { useIndicators } from '@/lib/api/indicators';
import { formatShare } from '@/lib/formatting/share';
import { useAuth } from '@/lib/auth/auth-context';
import { DashboardLoadingSkeleton } from '@/components/shared/loading-skeletons';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export default function AdminDashboardPage() {
  const t = useTranslations('admin.dashboard');
  const tTopbar = useTranslations('admin.topbar');
  const { user, logout } = useAuth();
  const { data: stats, isLoading: statsLoading } = useOverviewStats();
  const { data: trends, isLoading: trendsLoading } = useDashboardTrends(12);
  // Indicator 2.2.1 (all time). Failure must not block the rest of the dashboard.
  const { data: indicators } = useIndicators();

  if (statsLoading || trendsLoading) {
    return <DashboardLoadingSkeleton tone="admin" />;
  }

  const labels = trends?.months.map((month) => {
    const [year, monthValue] = month.split('-');
    return new Date(Number(year), Number(monthValue) - 1, 1).toLocaleDateString(undefined, {
      month: 'short',
      year: '2-digit',
    });
  }) ?? [];

  return (
    <div className="space-y-6">
      <section className="admin-panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.14em] text-[#9ca3af]">{t('welcome')}</p>
            <h1 className="mt-1 text-2xl font-semibold text-[#111827]">
              {user?.firstName} {user?.lastName}
            </h1>
            <p className="mt-2 text-sm text-[#6b7280]">{t('description')}</p>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#d1d5db] bg-white px-4 py-2 text-sm font-medium text-[#374151] transition hover:bg-[#f5f5f4]"
          >
            <ArrowRightOnRectangleIcon className="h-4 w-4" />
            {tTopbar('signOut')}
          </button>
        </div>
       
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <DashboardStatCard title={t('totalServices')} value={stats?.totalServices ?? 0} tone="amber" />
        <DashboardStatCard title={t('totalNeedReports')} value={stats?.totalNeedReports ?? 0} tone="teal" />
        <DashboardStatCard title={t('totalOrganisations')} value={stats?.totalOrganisations ?? 0} tone="rose" />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <IndicatorCard
          title={t('deliveredToNgosPct')}
          value={formatShare(indicators?.assigned.share)}
          linkLabel={t('viewReport')}
        />
        <IndicatorCard
          title={t('openedByNgosPct')}
          value={formatShare(indicators?.opened.share)}
          linkLabel={t('viewReport')}
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="admin-panel p-5">
          <h2 className="text-base font-semibold text-[#111827]">{t('needReportsTrend')}</h2>
          <p className="mt-1 text-xs text-[#6b7280]">{t('needReportsTrendSubtitle')}</p>
          <div className="mt-4">
            <Line
              data={{
                labels,
                datasets: [
                  {
                    label: t('needReportsLegend'),
                    data: trends?.needReports.map((item) => item.count) ?? [],
                    borderColor: '#d4761f',
                    backgroundColor: '#f5c490',
                    pointBackgroundColor: '#bc5e0d',
                    tension: 0.35,
                  },
                ],
              }}
              options={{ responsive: true, plugins: { legend: { display: false } } }}
            />
          </div>
        </div>

        <div className="admin-panel p-5">
          <h2 className="text-base font-semibold text-[#111827]">{t('servicesTrend')}</h2>
          <p className="mt-1 text-xs text-[#6b7280]">{t('servicesTrendSubtitle')}</p>
          <div className="mt-4">
            <Line
              data={{
                labels,
                datasets: [
                  {
                    label: t('servicesLegend'),
                    data: trends?.services.map((item) => item.count) ?? [],
                    borderColor: '#2b8b74',
                    backgroundColor: '#8ad6c5',
                    pointBackgroundColor: '#1f6f5d',
                    tension: 0.35,
                  },
                ],
              }}
              options={{ responsive: true, plugins: { legend: { display: false } } }}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function IndicatorCard({ title, value, linkLabel }: { title: string; value: string; linkLabel: string }) {
  return (
    <Link
      href="/admin/reports"
      className="block rounded-xl border border-[#e8e8e8] bg-white p-5 text-[#111827] shadow-[0_1px_3px_rgba(0,0,0,0.06)] transition hover:border-[#E8922D]"
    >
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
      <p className="mt-1 text-xs font-medium text-[#c35e10]">{linkLabel} →</p>
    </Link>
  );
}

function DashboardStatCard({
  title,
  value,
}: {
  title: string;
  value: number;
  tone: 'amber' | 'teal' | 'rose';
}) {
  return (
    <div className="rounded-xl border border-[#e8e8e8] bg-white p-5 text-[#111827] shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
    </div>
  );
}
