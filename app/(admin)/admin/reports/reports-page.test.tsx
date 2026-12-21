import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import AdminReportsPage from './page';

const state = vi.hoisted(() => ({
  data: null as unknown,
  error: false,
  loading: false,
  calls: [] as Array<Record<string, unknown>>,
}));

const BASE = {
  period: { from: '2026-01-01', to: '2026-12-16' },
  requests: {
    total: 120,
    monthly: [
      { month: '2026-10', total: 0, assigned: 0, followedUpOutside: 0, opened: 0 },
      { month: '2026-11', total: 30, assigned: 25, followedUpOutside: 3, opened: 20 },
    ],
  },
  assigned: { count: 100, share: 0.8333 },
  followedUpOutside: { count: 17, share: 0.1417 },
  opened: { count: 90, share: 0.9, viewed: 85, withAction: 60, medianHoursToFirstOpen: 5.5 },
  monitoring: {
    uptime: [
      { name: 'qezhet.am website', url: 'https://www.qezhet.am/', uptimeShare: 0.9991 },
      { name: 'API', url: 'https://api.qezhet.am/', uptimeShare: null },
    ],
    errors: { server: 12, frontend: 4 },
    sentryUrl: 'https://code4romania.sentry.io/',
  },
};

vi.mock('next-intl', () => ({
  useTranslations: (ns: string) => (key: string, values?: Record<string, string | number>) =>
    values ? `${ns}.${key}:${Object.values(values).join(',')}` : `${ns}.${key}`,
  useLocale: () => 'en',
}));

vi.mock('react-chartjs-2', () => ({
  Bar: () => <div data-testid="bar-chart" />,
}));

vi.mock('@/lib/toast-bus', () => ({ publishToast: vi.fn() }));

vi.mock('@/lib/api/indicators', () => ({
  useIndicators: (params: Record<string, unknown>) => {
    state.calls.push(params);
    return {
      isLoading: state.loading,
      isError: state.error,
      data: state.error || state.loading ? undefined : state.data,
    };
  },
  downloadIndicatorsCsv: vi.fn().mockResolvedValue(undefined),
}));

import { publishToast } from '@/lib/toast-bus';
import { downloadIndicatorsCsv } from '@/lib/api/indicators';

describe('AdminReportsPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    // 2026-12-16 10:00 in Yerevan
    vi.setSystemTime(new Date('2026-12-16T06:00:00.000Z'));
    state.data = structuredClone(BASE);
    state.error = false;
    state.loading = false;
    state.calls.length = 0;
    vi.mocked(publishToast).mockClear();
    vi.mocked(downloadIndicatorsCsv).mockClear().mockResolvedValue(undefined);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the KPI cards with counts and 1-decimal percentages', () => {
    render(<AdminReportsPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'admin.reports.title' })).toBeInTheDocument();
    expect(screen.getByText('admin.reports.subtitle')).toBeInTheDocument();
    expect(screen.getByText('120')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.getByText('admin.reports.shareOfReceived:83.3%')).toBeInTheDocument();
    expect(screen.getByText('admin.reports.followedUpOutside')).toBeInTheDocument();
    expect(screen.getByText('17')).toBeInTheDocument();
    expect(screen.getByText('admin.reports.shareOfReceived:14.2%')).toBeInTheDocument();
    expect(screen.getByText('90')).toBeInTheDocument();
    expect(screen.getByText('admin.reports.shareOfDelivered:90.0%')).toBeInTheDocument();
    expect(screen.getByText('admin.reports.viewedActed:85,60')).toBeInTheDocument();
    expect(screen.getByText('admin.reports.hours:5.5')).toBeInTheDocument();
    // default preset is all time → no dates sent
    expect(state.calls.at(-1)).toEqual({});
  });

  it('renders the monthly table with per-month percentages and a chart', () => {
    render(<AdminReportsPage />);
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    const rows = screen.getAllByRole('row');
    // header + 2 months
    expect(rows).toHaveLength(3);
    expect(rows[2]).toHaveTextContent('302532083.3%80.0%');
    // zero-division months show a dash
    expect(rows[1]).toHaveTextContent('0000——');
  });

  it('shows "—" for a null median time', () => {
    (state.data as typeof BASE).opened.medianHoursToFirstOpen = null as unknown as number;
    render(<AdminReportsPage />);
    expect(screen.getByText('admin.reports.medianTimeToOpen').parentElement).toHaveTextContent('—');
  });

  it('shows uptime per monitor, error counts and the Sentry link', () => {
    render(<AdminReportsPage />);
    expect(screen.getByText('99.9%')).toBeInTheDocument();
    expect(screen.getByText('admin.reports.noUptimeData')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'admin.reports.openSentry' })).toHaveAttribute(
      'href',
      'https://code4romania.sentry.io/',
    );
  });

  it('shows an info box when monitoring is not connected', () => {
    (state.data as { monitoring: unknown }).monitoring = null;
    render(<AdminReportsPage />);
    expect(screen.getByRole('status')).toHaveTextContent('admin.reports.monitoringNotConnected');
    expect(screen.queryByText('admin.reports.openSentry')).not.toBeInTheDocument();
  });

  it('refetches with preset and custom periods', () => {
    render(<AdminReportsPage />);
    const period = screen.getByLabelText('admin.reports.period');
    fireEvent.change(period, { target: { value: 'thisMonth' } });
    expect(state.calls.at(-1)).toEqual({ from: '2026-12-01', to: '2026-12-16' });
    fireEvent.change(period, { target: { value: 'last3Months' } });
    expect(state.calls.at(-1)).toEqual({ from: '2026-10-01', to: '2026-12-16' });
    fireEvent.change(period, { target: { value: 'thisYear' } });
    expect(state.calls.at(-1)).toEqual({ from: '2026-01-01', to: '2026-12-16' });
    fireEvent.change(period, { target: { value: 'custom' } });
    fireEvent.change(screen.getByLabelText('admin.reports.from'), { target: { value: '2026-03-01' } });
    fireEvent.change(screen.getByLabelText('admin.reports.to'), { target: { value: '2026-04-30' } });
    expect(state.calls.at(-1)).toEqual({ from: '2026-03-01', to: '2026-04-30' });
  });

  it('downloads the CSV for the selected period', async () => {
    render(<AdminReportsPage />);
    fireEvent.change(screen.getByLabelText('admin.reports.period'), { target: { value: 'thisYear' } });
    fireEvent.click(screen.getByRole('button', { name: 'admin.reports.downloadCsv' }));
    await waitFor(() =>
      expect(downloadIndicatorsCsv).toHaveBeenCalledWith({ from: '2026-01-01', to: '2026-12-16' }),
    );
    expect(publishToast).not.toHaveBeenCalled();
  });

  it('shows an error toast when the CSV download fails', async () => {
    vi.mocked(downloadIndicatorsCsv).mockRejectedValueOnce(new Error('boom'));
    render(<AdminReportsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'admin.reports.downloadCsv' }));
    await waitFor(() =>
      expect(publishToast).toHaveBeenCalledWith({ type: 'error', message: 'admin.reports.downloadError' }),
    );
  });

  it('shows an error state when loading fails', () => {
    state.error = true;
    render(<AdminReportsPage />);
    expect(screen.getByRole('alert')).toHaveTextContent('admin.reports.loadError');
  });
});
