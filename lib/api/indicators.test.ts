import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { downloadIndicatorsCsv, getIndicators } from './indicators';

const fetchMock = vi.fn();

describe('indicators api', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
    localStorage.clear();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('getIndicators sends the period as from/to and returns the parsed body', async () => {
    localStorage.setItem('accessToken', 'tok');
    const body = { period: { from: '2026-01-01', to: '2026-12-16' }, requests: { total: 3, monthly: [] } };
    fetchMock.mockResolvedValue(new Response(JSON.stringify(body), { status: 200 }));

    await expect(getIndicators({ from: '2026-01-01', to: '2026-12-16' })).resolves.toEqual(body);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/admin\/analytics\/indicators\?from=2026-01-01&to=2026-12-16$/);
    expect(init.headers.Authorization).toBe('Bearer tok');
  });

  it('getIndicators omits the query string when no period is given', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 200 }));
    await getIndicators();
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/admin\/analytics\/indicators$/);
  });

  it('downloadIndicatorsCsv fetches the export with the period and clicks a download anchor', async () => {
    localStorage.setItem('accessToken', 'tok');
    fetchMock.mockResolvedValue(
      new Response('csv', {
        status: 200,
        headers: { 'Content-Disposition': 'attachment; filename="indicators-2026-12-16.csv"' },
      }),
    );
    const createUrl = vi.fn(() => 'blob:x');
    const revokeUrl = vi.fn();
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: createUrl, revokeObjectURL: revokeUrl }));
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.download).toBe('indicators-2026-12-16.csv');
      expect(this.href).toBe('blob:x');
    });

    vi.useFakeTimers();
    try {
      await downloadIndicatorsCsv({ from: '2026-11-01', to: '2026-11-30' });

      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toMatch(/\/admin\/analytics\/indicators\/export\?from=2026-11-01&to=2026-11-30$/);
      expect(init.headers.Authorization).toBe('Bearer tok');
      expect(click).toHaveBeenCalledOnce();
      vi.advanceTimersByTime(1_000);
      expect(revokeUrl).toHaveBeenCalledWith('blob:x');
    } finally {
      vi.useRealTimers();
    }
  });
});
