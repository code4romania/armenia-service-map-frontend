import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { downloadNeedsCsv } from './needs';

const fetchMock = vi.fn();

describe('needs api', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
    localStorage.clear();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('downloadNeedsCsv fetches the export with the list filters and clicks a download anchor', async () => {
    localStorage.setItem('accessToken', 'tok');
    fetchMock.mockResolvedValue(
      new Response('csv', {
        status: 200,
        headers: { 'Content-Disposition': 'attachment; filename="needs-2026-12-14.csv"' },
      }),
    );
    const createUrl = vi.fn(() => 'blob:x');
    const revokeUrl = vi.fn();
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: createUrl, revokeObjectURL: revokeUrl }));
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.download).toBe('needs-2026-12-14.csv');
      expect(this.href).toBe('blob:x');
    });

    vi.useFakeTimers();
    try {
      await downloadNeedsCsv({ search: 'food', status: 'NEW' });

      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toMatch(/\/admin\/needs\/export\?search=food&status=NEW$/);
      expect(init.headers.Authorization).toBe('Bearer tok');
      expect(click).toHaveBeenCalledOnce();
      vi.advanceTimersByTime(1_000);
      expect(revokeUrl).toHaveBeenCalledWith('blob:x');
    } finally {
      vi.useRealTimers();
    }
  });
});
