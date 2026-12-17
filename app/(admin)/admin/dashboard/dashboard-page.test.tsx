import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import AdminDashboardPage from './page';

const state = vi.hoisted(() => ({ indicators: undefined as unknown, indicatorsError: false }));

vi.mock('next-intl', () => ({
  useTranslations: (ns: string) => (key: string) => `${ns}.${key}`,
}));

vi.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="line-chart" />,
}));

vi.mock('@/lib/auth/auth-context', () => ({
  useAuth: () => ({ user: { firstName: 'Ani', lastName: 'Admin' }, logout: vi.fn() }),
}));

vi.mock('@/lib/api/analytics', () => ({
  useOverviewStats: () => ({
    isLoading: false,
    data: { totalServices: 7, totalNeedReports: 8, totalOrganisations: 9 },
  }),
  useDashboardTrends: () => ({
    isLoading: false,
    data: { months: ['2026-11'], needReports: [{ count: 1 }], services: [{ count: 2 }] },
  }),
}));

vi.mock('@/lib/api/indicators', () => ({
  useIndicators: () => ({
    isLoading: false,
    isError: state.indicatorsError,
    data: state.indicatorsError ? undefined : state.indicators,
  }),
}));

describe('AdminDashboardPage indicator cards', () => {
  beforeEach(() => {
    state.indicatorsError = false;
    state.indicators = {
      assigned: { count: 100, share: 0.8333 },
      opened: { count: 90, share: 0.9 },
    };
  });

  it('shows delivered/opened percentages linking to the reports page', () => {
    render(<AdminDashboardPage />);
    const delivered = screen.getByText('admin.dashboard.deliveredToNgosPct').closest('a');
    const opened = screen.getByText('admin.dashboard.openedByNgosPct').closest('a');
    expect(delivered).toHaveAttribute('href', '/admin/reports');
    expect(delivered).toHaveTextContent('83.3%');
    expect(opened).toHaveAttribute('href', '/admin/reports');
    expect(opened).toHaveTextContent('90.0%');
  });

  it('keeps the existing cards and shows "—" when the indicators call fails', () => {
    state.indicatorsError = true;
    render(<AdminDashboardPage />);
    expect(screen.getByText('admin.dashboard.totalServices')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('admin.dashboard.deliveredToNgosPct').closest('a')).toHaveTextContent('—');
    expect(screen.getByText('admin.dashboard.openedByNgosPct').closest('a')).toHaveTextContent('—');
  });
});
