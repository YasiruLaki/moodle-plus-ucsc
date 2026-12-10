import { describe, expect, it, vi } from 'vitest';
import { fileName, kindFromIcon, kindFromMime, kindFromUrl } from '@/src/features/preview/detect';
import { PreviewError, loadFile } from '@/src/features/preview/load';
import { markPreviewable, previewTarget } from '@/src/features/preview/targets';
import { VIEWER_ID, openViewer } from '@/src/features/preview/viewer';
import { loadFixture } from './fixtures';

const ROOT = 'https://ugvle.ucsc.cmb.ac.lk';
const PDF_URL = `${ROOT}/pluginfile.php/9/mod_resource/content/1/Lecture%201.pdf`;
const PPTX_MIME = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';

describe('detect', () => {
  it('recognises file URLs, icons and MIME types', () => {
    expect(kindFromUrl(PDF_URL)).toBe('pdf');
    expect(kindFromUrl(`${ROOT}/pluginfile.php/9/x/Deck.PPTX`)).toBe('pptx');
    expect(kindFromUrl(`${ROOT}/pluginfile.php/9/x/notes.docx`)).toBeNull();
    expect(kindFromUrl(`${ROOT}/files/x.pdf`)).toBeNull();
    expect(kindFromIcon(`${ROOT}/theme/image.php/boost/core/1/f/pdf?filtericon=1`)).toBe('pdf');
    expect(kindFromIcon(`${ROOT}/theme/image.php/boost/core/1/f/powerpoint`)).toBe('pptx');
    expect(kindFromMime('application/pdf; charset=binary')).toBe('pdf');
    expect(fileName(PDF_URL)).toBe('Lecture 1.pdf');
  });
});

const response = (body: BodyInit, type: string, url: string, status = 200) => {
  const r = new Response(body, { status, headers: { 'content-type': type } });
  Object.defineProperty(r, 'url', { value: url });
  return r;
};

describe('loadFile', () => {
  it('asks a resource activity to redirect to its file', async () => {
    const fetch = vi.fn(async (_url: RequestInfo | URL) =>
      response('%PDF-1.4', 'application/pdf', PDF_URL),
    );
    const file = await loadFile(`${ROOT}/mod/resource/view.php?id=12`, fetch);
    expect(fetch.mock.calls[0]![0]).toBe(`${ROOT}/mod/resource/view.php?id=12&redirect=1`);
    expect(file).toMatchObject({ kind: 'pdf', name: 'Lecture 1.pdf', url: PDF_URL });
  });

  it('follows the file link when Moodle shows a resource page', async () => {
    const page = `<div class="resourceworkaround"><a href="${ROOT}/pluginfile.php/9/x/Deck.pptx">Deck</a></div>`;
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response(page, 'text/html', `${ROOT}/mod/resource/view.php?id=12`))
      .mockResolvedValueOnce(response('PK', PPTX_MIME, `${ROOT}/pluginfile.php/9/x/Deck.pptx`));
    const file = await loadFile(`${ROOT}/mod/resource/view.php?id=12`, fetch);
    expect(file.kind).toBe('pptx');
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('refuses other file types', async () => {
    const fetch = vi.fn(async () =>
      response('x', 'application/msword', `${ROOT}/pluginfile.php/9/x/a.doc`),
    );
    await expect(loadFile(`${ROOT}/pluginfile.php/9/x/a.doc`, fetch)).rejects.toBeInstanceOf(
      PreviewError,
    );
  });

  it('reports HTTP errors', async () => {
    const fetch = vi.fn(async () => response('', 'text/html', PDF_URL, 404));
    await expect(loadFile(PDF_URL, fetch)).rejects.toThrow('HTTP 404');
  });
});

describe('previewTarget', () => {
  const resource = (icon: string) => {
    const doc = loadFixture('course');
    const li = doc.getElementById('module-12')!;
    li.querySelector('.activity-item')!.insertAdjacentHTML(
      'afterbegin',
      `<img class="activityicon" src="${ROOT}/theme/image.php/boost/core/1/f/${icon}">`,
    );
    return { doc, link: li.querySelector('a')! };
  };

  it('takes resource activities with a PDF or PowerPoint icon', () => {
    expect(previewTarget(resource('powerpoint').link)).toMatchObject({
      kind: 'pptx',
      title: 'Lecture 1 slides',
    });
  });

  it('leaves other resources alone', () => {
    expect(previewTarget(resource('document').link)).toBeNull();
  });

  it('takes direct file links anywhere', () => {
    const a = document.createElement('a');
    a.href = PDF_URL;
    a.textContent = 'Handout';
    expect(previewTarget(a)).toMatchObject({ kind: 'pdf', title: 'Handout' });
  });

  it('marks previewable resources for the hint', () => {
    const { doc } = resource('pdf');
    // The fixture's handout (PDF) and slides (here given a PDF icon first) are both marked.
    expect(markPreviewable(doc)).toBe(2);
    expect(doc.getElementById('module-12')!.dataset.vlePreview).toBe('pdf');
  });
});

describe('openViewer', () => {
  it('opens a dialog, shows the PDF and closes on Escape', async () => {
    document.body.innerHTML = '<button id="opener">open</button>';
    document.getElementById('opener')!.focus();
    URL.createObjectURL = vi.fn(() => 'blob:pdf');
    URL.revokeObjectURL = vi.fn();
    openViewer(document, {
      title: 'Lecture 1',
      href: PDF_URL,
      slidesUrl: 'about:blank',
      load: async () => ({
        kind: 'pdf',
        name: 'Lecture 1.pdf',
        url: PDF_URL,
        data: new ArrayBuffer(4),
      }),
    });
    const root = document.getElementById(VIEWER_ID)!.shadowRoot!;
    expect(root.querySelector('[role="dialog"]')).not.toBeNull();
    await vi.waitFor(() =>
      expect(root.querySelector('iframe')?.getAttribute('src')).toBe('blob:pdf'),
    );
    expect(root.querySelector<HTMLAnchorElement>('.download')!.href).toContain('forcedownload=1');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(document.getElementById(VIEWER_ID)).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:pdf');
    expect(document.activeElement!.id).toBe('opener');
  });

  it('shows the error when the file cannot be loaded', async () => {
    openViewer(document, {
      title: 'x',
      href: PDF_URL,
      slidesUrl: 'about:blank',
      load: () => Promise.reject(new PreviewError('This file type cannot be previewed.')),
    });
    const root = document.getElementById(VIEWER_ID)!.shadowRoot!;
    await vi.waitFor(() =>
      expect(root.querySelector('.status')!.textContent).toBe(
        'This file type cannot be previewed.',
      ),
    );
  });
});

describe('sniffKind', () => {
  it('accepts octet-stream files whose bytes match the promised kind', async () => {
    const pptxBytes = new Uint8Array([0x50, 0x4b, 3, 4]).buffer;
    const fetch = vi.fn(async (_url: RequestInfo | URL) =>
      response(pptxBytes, 'application/octet-stream', `${ROOT}/files/deck`),
    );
    await expect(loadFile(`${ROOT}/files/deck`, fetch, 'pptx')).resolves.toMatchObject({
      kind: 'pptx',
    });
    await expect(loadFile(`${ROOT}/files/deck`, fetch)).rejects.toBeInstanceOf(PreviewError);
  });
});
