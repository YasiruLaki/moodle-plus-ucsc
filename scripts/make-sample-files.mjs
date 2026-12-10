// Writes fixtures/files/sample.pdf for the file viewer. The sample deck comes from
// scripts/make-sample-pptx.py (python-pptx), whose PowerPoint-made template matches real decks.
// Run: node scripts/make-sample-files.mjs
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const out = resolve(import.meta.dirname, '../fixtures/files');

// A one-page PDF built by hand, so no PDF library is needed.
const text = 'Lecture 1: Graph algorithms (sample)';
const objects = [
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
  null,
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
];
const stream = `BT /F1 24 Tf 72 700 Td (${text}) Tj ET`;
objects[3] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
let pdf = '%PDF-1.4\n';
const offsets = objects.map((body, i) => {
  const at = pdf.length;
  pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  return at;
});
const xref = pdf.length;
pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
pdf += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
await writeFile(resolve(out, 'sample.pdf'), pdf);

console.log('sample.pdf written');
