import { jsPDF } from 'jspdf';

export interface Citation {
  author: string;
  title: string;
  source: string;
  year: string;
  url: string;
}

export interface FigureImage {
  dataUrl: string;
  caption: string;
  credit: string;
}

const M = 25;
const PAGE_W = 210;
const PAGE_H = 297;
const CONTENT_W = PAGE_W - M * 2;

export function emptyCitation(): Citation {
  return { author: '', title: '', source: '', year: '', url: '' };
}

export function formatCitation(c: Citation): string {
  const bits: string[] = [];
  if (c.author.trim()) bits.push(`${c.author.trim()}.`);
  if (c.title.trim()) bits.push(`"${c.title.trim().replace(/\.+$/, '')}."`);
  if (c.source.trim()) bits.push(`${c.source.trim()},`);
  if (c.year.trim()) bits.push(`${c.year.trim()}.`);
  if (c.url.trim()) bits.push(c.url.trim());
  return bits.join(' ') || 'Source.';
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
      if (lines.length === maxLines) break;
    } else {
      current = test;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (lines.length === maxLines && words.length) {
    const last = lines[maxLines - 1];
    if (words.join(' ') !== lines.join(' ')) {
      lines[maxLines - 1] = `${last.replace(/\s+\S*$/, '')}…`;
    }
  }
  return lines;
}

function makeConceptFigure(topic: string, subject: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 450;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#f2faf6';
  ctx.fillRect(0, 0, 800, 450);

  const cx = 400;
  const cy = 210;
  const satellites = [
    { label: 'Background', x: 130, y: 100 },
    { label: 'Key ideas', x: 665, y: 100 },
    { label: 'Examples', x: 130, y: 330 },
    { label: 'Why it matters', x: 665, y: 330 },
  ];

  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 3;
  for (const s of satellites) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(s.x, s.y);
    ctx.stroke();
  }

  ctx.fillStyle = '#059669';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 160, 62, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  const centerLines = wrapCanvasText(ctx, topic || subject, 270, 2);
  centerLines.forEach((line, i) => {
    ctx.fillText(line, cx, cy - (centerLines.length - 1) * 13 + i * 26 + 8);
  });

  for (const s of satellites) {
    ctx.fillStyle = '#d1fae5';
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, 100, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#064e3b';
    ctx.font = '600 18px Georgia, serif';
    ctx.fillText(s.label, s.x, s.y + 6);
  }

  ctx.fillStyle = '#6b7280';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText(`${subject} — concept overview`, 400, 425);

  return canvas.toDataURL('image/png');
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export async function filesToFigures(files: FileList | File[]): Promise<FigureImage[]> {
  const out: FigureImage[] = [];
  for (const file of Array.from(files)) {
    if (!file.type.startsWith('image/')) continue;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      out.push({ dataUrl, caption: '', credit: '' });
    } catch {
      // skip unreadable files
    }
  }
  return out;
}

export function getPrintInstructionsPdf(): string[] {
  return [
    'Open the downloaded PDF — it is already formatted with Times New Roman 12, one-inch margins and page numbers, so no reformatting is needed.',
    'Read it once and change a few words into your own voice, so it truly sounds like you.',
    'If you attached images, check each one sits in the right place with the right caption.',
    'Confirm your name and the date at the top are correct.',
    'Print a single test page first to check the layout, then print the full document.',
    'Staple the pages together if the work runs more than one page.',
  ];
}

function placeFigure(
  doc: jsPDF,
  cursor: { y: number },
  fig: FigureImage,
  index: number,
  ensure: (h: number) => void
): void {
  try {
    const props = doc.getImageProperties(fig.dataUrl);
    const w = 110;
    const h = (props.height / props.width) * w;
    ensure(h + 20);
    const x = (PAGE_W - w) / 2;

    doc.addImage(fig.dataUrl, 'PNG', x, cursor.y + 4, w, h);
    cursor.y += h + 8;

    doc.setFont('times', 'italic');
    doc.setFontSize(10);
    const cap = doc.splitTextToSize(
      `Figure ${index + 1}. ${fig.caption || 'Attached image'}`,
      CONTENT_W
    ) as string[];
    doc.text(cap, M, cursor.y + 4);
    cursor.y += cap.length * 5 + 2;

    if (fig.credit.trim()) {
      doc.setFont('times', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(110);
      const cr = doc.splitTextToSize(`Courtesy of ${fig.credit}`, CONTENT_W) as string[];
      doc.text(cr, M, cursor.y + 4);
      cursor.y += cr.length * 4.5 + 4;
      doc.setTextColor(30);
    } else {
      cursor.y += 4;
    }
  } catch {
    // skip images that cannot be embedded
  }
}

export function exportPdf(opts: {
  title: string;
  topic: string;
  subject: string;
  typeLabel: string;
  author: string;
  date: string;
  content: string;
  figures: FigureImage[];
  citations: Citation[];
  filename: string;
}): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const cursor = { y: M };

  const ensure = (h: number) => {
    if (cursor.y + h > PAGE_H - 25) {
      doc.addPage();
      cursor.y = M;
    }
  };

  // Header block
  doc.setFont('times', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(30);
  const headerLines = [
    opts.author.trim() || 'Your Name',
    `${opts.subject} — ${opts.typeLabel}`,
    opts.date.trim() || new Date().toLocaleDateString(),
  ];
  for (const line of headerLines) {
    doc.text(line, M, cursor.y + 5);
    cursor.y += 7;
  }
  cursor.y += 2;

  // Title
  doc.setFont('times', 'bold');
  doc.setFontSize(16);
  ensure(16);
  const titleLines = doc.splitTextToSize(opts.title, CONTENT_W) as string[];
  doc.text(titleLines, PAGE_W / 2, cursor.y + 8, { align: 'center' });
  cursor.y += titleLines.length * 8 + 6;

  // Body with interleaved figures
  doc.setFont('times', 'normal');
  doc.setFontSize(12);

  const figures =
    opts.figures.length > 0
      ? [...opts.figures]
      : [
          {
            dataUrl: makeConceptFigure(opts.topic, opts.subject),
            caption: `Concept overview of ${opts.topic || opts.subject}`,
            credit: 'AssignMint auto-generated illustration',
          },
        ];

  const blocks = opts.content
    .split(/\n{2,}/)
    .map((b) => b.replace(/\n/g, ' ').trim())
    .filter(Boolean);

  let figIdx = 0;
  blocks.forEach((block, i) => {
    const lines = doc.splitTextToSize(block, CONTENT_W) as string[];
    ensure(lines.length * 7 + 4);
    doc.text(lines, M, cursor.y + 5);
    cursor.y += lines.length * 7 + 4;

    if ((i + 1) % 2 === 0 && figIdx < figures.length) {
      placeFigure(doc, cursor, figures[figIdx], figIdx, ensure);
      figIdx += 1;
      doc.setFont('times', 'normal');
      doc.setFontSize(12);
    }
  });

  // Remaining figures
  while (figIdx < figures.length) {
    placeFigure(doc, cursor, figures[figIdx], figIdx, ensure);
    figIdx += 1;
  }

  // Works Cited
  const validCitations = opts.citations.filter((c) => c.title.trim() || c.source.trim() || c.url.trim());
  if (validCitations.length > 0) {
    ensure(24);
    cursor.y += 6;
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.text('Works Cited', M, cursor.y + 5);
    cursor.y += 12;

    doc.setFont('times', 'normal');
    doc.setFontSize(12);
    for (const c of validCitations) {
      const lines = doc.splitTextToSize(formatCitation(c), CONTENT_W) as string[];
      ensure(lines.length * 7 + 3);
      doc.text(lines, M, cursor.y + 5);
      cursor.y += lines.length * 7 + 3;
    }
  }

  // Image courtesy section
  if (figures.length > 0) {
    ensure(24);
    cursor.y += 6;
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.text('Image Courtesy', M, cursor.y + 5);
    cursor.y += 12;

    doc.setFont('times', 'normal');
    doc.setFontSize(11);
    figures.forEach((fig, i) => {
      const credit = fig.credit.trim() || 'No credit provided';
      const line = `Figure ${i + 1}: ${credit}`;
      const lines = doc.splitTextToSize(line, CONTENT_W) as string[];
      ensure(lines.length * 6 + 2);
      doc.text(lines, M, cursor.y + 5);
      cursor.y += lines.length * 6 + 2;
    });
  }

  // Page numbers
  const total = doc.getNumberOfPages();
  for (let p = 1; p <= total; p++) {
    doc.setPage(p);
    doc.setFont('times', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(110);
    doc.text(`${p}`, PAGE_W / 2, PAGE_H - 12, { align: 'center' });
    doc.setTextColor(30);
  }

  doc.save(opts.filename);
}
