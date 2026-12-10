import { AJAX_PATH } from '../adapter/ugvle';

/** Error codes that mean the student must log in again; callers stop refreshing. */
const SESSION_ERRORS = new Set(['servicerequireslogin', 'invalidsesskey', 'requireloginerror']);

export class MoodleError extends Error {
  constructor(
    readonly methodname: string,
    readonly errorcode: string,
    message: string,
  ) {
    super(`${methodname}: ${message}`);
    this.name = 'MoodleError';
  }

  get sessionExpired(): boolean {
    return SESSION_ERRORS.has(this.errorcode);
  }
}

interface Pending {
  methodname: string;
  args: unknown;
  resolve: (data: unknown) => void;
  reject: (error: unknown) => void;
}

interface AjaxResult {
  error: boolean;
  data?: unknown;
  exception?: { errorcode?: string; message?: string };
}

export interface MoodleClientOptions {
  wwwroot: string;
  sesskey: string;
  fetch?: typeof fetch;
}

export interface MoodleClient {
  call<T>(methodname: string, args?: Record<string, unknown>): Promise<T>;
}

/**
 * Moodle's AJAX endpoint accepts several functions in one request. Calls made in the same
 * tick are sent together, so a page that needs five functions makes one round trip.
 */
export function createMoodleClient({
  wwwroot,
  sesskey,
  fetch: doFetch = fetch.bind(globalThis),
}: MoodleClientOptions): MoodleClient {
  let queue: Pending[] = [];

  const flush = async () => {
    const batch = queue;
    queue = [];
    const info = batch.map((p) => p.methodname).join(',');
    try {
      const response = await doFetch(
        `${wwwroot}${AJAX_PATH}?sesskey=${encodeURIComponent(sesskey)}&info=${encodeURIComponent(info)}`,
        {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            batch.map((p, index) => ({ index, methodname: p.methodname, args: p.args })),
          ),
        },
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const results = (await response.json()) as AjaxResult[] | AjaxResult;
      // A session or sesskey failure comes back as one object rather than an array.
      const list = Array.isArray(results) ? results : batch.map(() => results);
      batch.forEach((pending, i) => {
        const result = list[i];
        if (!result) {
          // Moodle stops a batch at the first failure; later calls never ran.
          pending.reject(new MoodleError(pending.methodname, 'notexecuted', 'Not executed'));
        } else if (result.error) {
          pending.reject(
            new MoodleError(
              pending.methodname,
              result.exception?.errorcode ?? 'unknown',
              result.exception?.message ?? 'Moodle error',
            ),
          );
        } else {
          pending.resolve(result.data);
        }
      });
    } catch (error) {
      for (const pending of batch) pending.reject(error);
    }
  };

  return {
    call<T>(methodname: string, args: Record<string, unknown> = {}) {
      return new Promise<T>((resolve, reject) => {
        if (queue.length === 0) queueMicrotask(() => void flush());
        queue.push({ methodname, args, resolve: resolve as (d: unknown) => void, reject });
      });
    },
  };
}
