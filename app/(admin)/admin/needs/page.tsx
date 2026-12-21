'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { type ColumnDef, type SortingState } from '@tanstack/react-table';
import { DataTable } from '@/components/admin/data-table';
import { Pagination } from '@/components/admin/pagination';
import { AdminPageHeader, AdminPanel, AdminToolbar } from '@/components/admin/admin-surface';
import { Badge } from '@/components/ui/badge';
import { TableSearchInput, TableSelect } from '@/components/ui/table-controls';
import { downloadNeedsCsv, useAdminNeeds } from '@/lib/api/needs';
import { publishToast } from '@/lib/toast-bus';
import { formatStatusLabel, NEED_STATUS_LABEL_KEYS } from '@/lib/formatting/status-label';
import type { NeedReport } from '@/types/api';
import { TableLoadingSkeleton } from '@/components/shared/loading-skeletons';
import { useRegionName } from '@/lib/i18n/region-name';

const statusVariant: Record<string, 'neutral' | 'warning' | 'success' | 'danger'> = {
  NEW: 'neutral',
  IN_PROGRESS: 'warning',
  SOLVED: 'success',
  CLOSED: 'danger',
};

export default function AdminNeedsPage() {
  const router = useRouter();
  const t = useTranslations('admin.needs');
  const regionName = useRegionName();
  const tStatuses = useTranslations('admin.statuses');
  const tCommon = useTranslations('admin.common');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sorting, setSorting] = useState<SortingState>([{ id: 'createdAt', desc: true }]);
  const [exporting, setExporting] = useState(false);

  const sortBy = sorting[0]?.id;
  const sortOrder = sorting[0]?.desc ? 'desc' : 'asc';
  const { data, isLoading } = useAdminNeeds({ page, perPage, search, sortBy, sortOrder, status: statusFilter || undefined });

  const columns: ColumnDef<NeedReport, unknown>[] = [
    {
      accessorKey: 'id',
      header: t('columns.id'),
      cell: ({ getValue }) => (
        <span className="font-mono text-xs text-[#6b7280]">{String(getValue()).slice(0, 8)}</span>
      ),
    },
    {
      accessorKey: 'title',
      header: t('columns.title'),
      enableSorting: true,
      cell: ({ row }) => (
        <span className="line-clamp-1 font-medium text-[#111827]">
          {row.original.title || row.original.description.slice(0, 60)}
        </span>
      ),
    },
    {
      accessorFn: (row) => row.fullName,
      id: 'fullName',
      header: t('columns.submittedBy'),
      cell: ({ getValue }) => <span className="line-clamp-1">{String(getValue())}</span>,
    },
    {
      accessorFn: (row) => (row.region ? regionName(row.region) : '—'),
      id: 'region',
      header: t('columns.region'),
    },
    {
      accessorKey: 'status',
      header: t('columns.status'),
      cell: ({ getValue }) => {
        const s = getValue() as string;
        const labelKey = NEED_STATUS_LABEL_KEYS[s];
        return <Badge variant={statusVariant[s] || 'neutral'}>{labelKey ? tStatuses(labelKey) : formatStatusLabel(s)}</Badge>;
      },
    },
    {
      accessorFn: (row) => row.assignedOrganisation?.name || '—',
      id: 'assignedOrganisation',
      header: t('columns.assignedTo'),
    },
    {
      id: 'followUps',
      header: t('columns.followUps'),
      cell: ({ row }) => <FollowUpCell need={row.original} />,
    },
    {
      accessorKey: 'createdAt',
      header: t('columns.submitted'),
      cell: ({ getValue }) => new Date(getValue() as string).toLocaleDateString(),
      enableSorting: true,
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <button onClick={() => router.push(`/admin/needs/${row.original.id}`)} className="text-sm text-[#E8922D] hover:underline">
          {tCommon('view')}
        </button>
      ),
    },
  ];

  async function handleDownload() {
    if (exporting) return;
    setExporting(true);
    try {
      await downloadNeedsCsv({ search: search || undefined, status: statusFilter || undefined });
    } catch {
      publishToast({ type: 'error', message: t('downloadError') });
    } finally {
      setExporting(false);
    }
  }

  return (
    <div>
      <AdminPageHeader>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#111827]">{t('title')}</h1>
          <p className="mt-1 text-sm text-[#6b7280]">{t('description')}</p>
        </div>
        <div className="flex flex-wrap gap-2 self-start">
          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={exporting}
            className="rounded-xl bg-[#E8922D] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#d4801f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {t('downloadCsv')}
          </button>
          <button onClick={() => router.push('/admin/needs/map')} className="admin-link-button">{t('viewMap')}</button>
        </div>
      </AdminPageHeader>

      <AdminPanel className="mt-6 overflow-hidden">
        <AdminToolbar>
          <TableSelect value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="sm:w-[194px]">
            <option value="">{tStatuses('allStatuses')}</option>
            <option value="NEW">{tStatuses('new')}</option>
            <option value="IN_PROGRESS">{tStatuses('inProgress')}</option>
            <option value="SOLVED">{tStatuses('solved')}</option>
            <option value="CLOSED">{tStatuses('closed')}</option>
          </TableSelect>
          <TableSearchInput placeholder={tCommon('searchPlaceholder')} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="sm:w-72" />
        </AdminToolbar>

        {isLoading ? (
          <div className="p-4">
            <TableLoadingSkeleton />
          </div>
        ) : (
          <>
            <DataTable
              columns={columns}
              data={data?.data ?? []}
              sorting={sorting}
              onSortingChange={setSorting}
              onRowClick={(row) => router.push(`/admin/needs/${row.id}`)}
              mobileCard={(row) => ({
                eyebrow: String(row.id).slice(0, 8),
                title: row.title || row.description.slice(0, 60),
                badges: <Badge variant={statusVariant[row.status] || 'neutral'}>{NEED_STATUS_LABEL_KEYS[row.status] ? tStatuses(NEED_STATUS_LABEL_KEYS[row.status]) : formatStatusLabel(row.status)}</Badge>,
                fields: [
                  { label: t('columns.submittedBy'), value: row.fullName },
                  { label: t('columns.region'), value: row.region ? regionName(row.region) : '—' },
                  { label: t('columns.assignedTo'), value: row.assignedOrganisation?.name || '—' },
                  { label: t('columns.followUps'), value: <FollowUpCell need={row} /> },
                  { label: t('columns.submitted'), value: new Date(row.createdAt).toLocaleDateString() },
                ],
                action: <button type="button" onClick={() => router.push(`/admin/needs/${row.id}`)} className="admin-link-button">{tCommon('view')}</button>,
              })}
            />
            {data && <Pagination page={data.meta.page} totalPages={data.meta.totalPages} total={data.meta.total} perPage={data.meta.perPage} onPageChange={setPage} onPerPageChange={(pp) => { setPerPage(pp); setPage(1); }} />}
          </>
        )}
      </AdminPanel>
    </div>
  );
}

function FollowUpCell({ need }: { need: NeedReport }) {
  const t = useTranslations('admin.needs.followUps');
  const reasons = [
    need.followedUpOutside ? { short: t('outsideShort'), full: t('outside') } : null,
    need.assignedOrganisationId ? { short: t('assignedShort'), full: t('assigned') } : null,
  ].filter((reason): reason is { short: string; full: string } => reason !== null);
  if (!reasons.length) {
    return <span className="text-[#9ca3af]" aria-label={t('none')}>—</span>;
  }
  return (
    <ul className="flex flex-col gap-1">
      {reasons.map((reason) => (
        <li
          key={reason.short}
          className="flex items-start gap-1.5 text-sm text-[#374151]"
          title={reason.full}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="mt-[3px] h-3.5 w-3.5 shrink-0 text-[#2f9e8f]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 8.5l3.2 3.2L13 4.8" />
          </svg>
          <span aria-hidden="true">{reason.short}</span>
          <span className="sr-only">{reason.full}</span>
        </li>
      ))}
    </ul>
  );
}
