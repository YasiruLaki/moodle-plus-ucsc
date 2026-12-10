/** Messages between the viewer dialog and the sandboxed slide renderer. */
export const SLIDES_READY = 'vle:slides-ready';
export const SLIDES_RENDER = 'vle:slides-render';
export const SLIDES_RESULT = 'vle:slides-result';

export type SlidesMessage =
  | { type: typeof SLIDES_READY }
  | { type: typeof SLIDES_RENDER; data: ArrayBuffer }
  | { type: typeof SLIDES_RESULT; ok: boolean; error?: string };
