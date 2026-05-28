import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { Album, ContentPage, Crop, Filter } from '@/types/album';
import { getBlob } from './storage';
import { computeFitTransform, defaultCrop } from './crop';
import { composeFilter } from './filters';
import { LAYOUTS } from './layouts';

export type PdfQuality = 'draft' | 'web' | 'print';

const QUALITY_CFG: Record<PdfQuality, { scale: number; q: number }> = {
  draft: { scale: 1, q: 0.75 },
  web: { scale: 1.5, q: 0.85 },
  print: { scale: 2.5, q: 0.92 },
};

export async function exportPDF(album: Album, quality: PdfQuality, onProgress?: (d: number, t: number) => void): Promise<Blob> {
  const cfg = QUALITY_CFG[quality];
  const pdfDoc = await PDFDocument.create();
  const fontBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
  const fontReg = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const PAGE_W = 14 * 72, PAGE_H = 11 * 72;

  for (let i = 0; i < album.pages.length; i++) {
    onProgress?.(i, album.pages.length);
    const pg = album.pages[i];
    const page = pdfDoc.addPage([PAGE_W, PAGE_H]);

    if (pg.type === 'front-cover') {
      await drawCoverPage(pdfDoc, page, album, 'front', fontBold, fontReg, cfg);
    } else if (pg.type === 'back-cover') {
      await drawCoverPage(pdfDoc, page, album, 'back', fontBold, fontReg, cfg);
    } else if (pg.type === 'inside-front') {
      drawInsidePage(page, album.coverData.insideFrontText, fontItalic);
    } else if (pg.type === 'inside-back') {
      drawInsidePage(page, album.coverData.insideBackText, fontItalic);
    } else if (pg.type === 'content') {
      await drawContentPage(pdfDoc, page, pg, fontReg, cfg);
    }
  }
  onProgress?.(album.pages.length, album.pages.length);
  const bytes = await pdfDoc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function drawCoverPage(
  pdfDoc: PDFDocument, page: any, album: Album, which: 'front' | 'back',
  titleFont: any, subFont: any, cfg: { scale: number; q: number }
) {
  const PAGE_W = page.getWidth(), PAGE_H = page.getHeight();
  const d = album.coverData;
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: rgb(0.96, 0.94, 0.91) });
  const photoW = (which === 'front' ? 0.65 : 0.55) * PAGE_W;
  const photoH = (which === 'front' ? 0.6 : 0.5) * PAGE_H;
  const photoX = (PAGE_W - photoW) / 2;
  const photoY = PAGE_H - photoH - PAGE_H * 0.12;
  const blobId = which === 'front' ? d.frontImage : d.backImage;
  const crop = which === 'front' ? d.frontCrop : d.backCrop;
  const filter = which === 'front' ? d.frontFilter : d.backFilter;
  const rotation = which === 'front' ? d.frontRotation : d.backRotation;
  const flipH = which === 'front' ? d.frontFlipH : d.backFlipH;
  const flipV = which === 'front' ? d.frontFlipV : d.backFlipV;
  const blurBg = which === 'front' ? d.frontBlurBg : d.backBlurBg;
  if (blobId) {
    const buf = await rasterizeImage(blobId, photoW, photoH, crop, filter, rotation, blurBg, flipH, flipV, cfg);
    if (buf) {
      const img = await pdfDoc.embedJpg(buf);
      page.drawImage(img, { x: photoX, y: photoY, width: photoW, height: photoH });
    }
  }
  if (which === 'front') {
    const title = d.frontTitle || album.title || '';
    const subtitle = d.frontSubtitle || '';
    const titleSize = 32;
    const tw = titleFont.widthOfTextAtSize(title, titleSize);
    page.drawText(title, { x: (PAGE_W - tw) / 2, y: photoY - 60, size: titleSize, font: titleFont, color: rgb(0.29, 0.17, 0.43) });
    const sw = subFont.widthOfTextAtSize(subtitle, 14);
    page.drawText(subtitle, { x: (PAGE_W - sw) / 2, y: photoY - 90, size: 14, font: subFont, color: rgb(0.48, 0.31, 0.64) });
  } else {
    const cap = d.backCaption || '';
    const lines = wrapText(cap, subFont, 11, PAGE_W * 0.6);
    let y = photoY - 40;
    for (const line of lines) {
      const w = subFont.widthOfTextAtSize(line, 11);
      page.drawText(line, { x: (PAGE_W - w) / 2, y, size: 11, font: subFont, color: rgb(0.18, 0.11, 0.31) });
      y -= 16;
    }
  }
}

function drawInsidePage(page: any, text: string, font: any) {
  const PAGE_W = page.getWidth(), PAGE_H = page.getHeight();
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: rgb(0.96, 0.94, 0.91) });
  if (!text) return;
  const lines = wrapText(text, font, 14, PAGE_W * 0.7);
  const totalH = lines.length * 22;
  let y = PAGE_H / 2 + totalH / 2;
  for (const line of lines) {
    const w = font.widthOfTextAtSize(line, 14);
    page.drawText(line, { x: (PAGE_W - w) / 2, y, size: 14, font, color: rgb(0.48, 0.31, 0.64) });
    y -= 22;
  }
}

async function drawContentPage(pdfDoc: PDFDocument, page: any, pg: ContentPage, font: any, cfg: { scale: number; q: number }) {
  const PAGE_W = page.getWidth(), PAGE_H = page.getHeight();
  page.drawRectangle({ x: 0, y: 0, width: PAGE_W, height: PAGE_H, color: rgb(1, 1, 1) });
  const rects = computeLayoutRects(pg, PAGE_W, PAGE_H);
  for (let i = 0; i < pg.cells.length; i++) {
    const cell = pg.cells[i];
    const r = rects[i];
    if (!r) continue;
    if (cell.type === 'text') {
      page.drawRectangle({ x: r.x, y: r.y, width: r.w, height: r.h, color: rgb(0.96, 0.94, 0.91), opacity: 0.6 });
      const lines = wrapText(cell.text || '', font, 11, r.w - 24);
      let y = r.y + r.h - 24;
      for (const line of lines) {
        page.drawText(line, { x: r.x + 12, y, size: 11, font, color: rgb(0.18, 0.11, 0.31) });
        y -= 16;
        if (y < r.y + 12) break;
      }
    } else if (cell.blobId) {
      const buf = await rasterizeImage(cell.blobId, r.w, r.h, cell.crop, cell.filter, cell.rotation, cell.blurBg, cell.flipH, cell.flipV, cfg);
      if (buf) {
        const img = await pdfDoc.embedJpg(buf);
        page.drawImage(img, { x: r.x, y: r.y, width: r.w, height: r.h });
      }
    }
  }
}

function computeLayoutRects(pg: ContentPage, PAGE_W: number, PAGE_H: number): Array<{ x: number; y: number; w: number; h: number }> {
  const layout = LAYOUTS[pg.layout];
  const tmp = document.createElement('div');
  tmp.style.cssText = `position:fixed; left:-99999px; top:0; width:${PAGE_W}px; height:${PAGE_H}px;`;
  const inner = document.createElement('div');
  inner.style.cssText = `width:100%; height:100%; display:grid; gap:16px; padding:16px; box-sizing:border-box; grid-template:${layout.template};`;
  if (pg.customGrid?.rows) inner.style.gridTemplateRows = pg.customGrid.rows.join(' ');
  if (pg.customGrid?.cols) inner.style.gridTemplateColumns = pg.customGrid.cols.join(' ');
  for (let i = 0; i < pg.cells.length; i++) {
    const c = document.createElement('div');
    c.style.background = 'transparent';
    if (layout.placements?.[i]) {
      const p = layout.placements[i];
      if (p.gridRow) c.style.gridRow = p.gridRow;
      if (p.gridColumn) c.style.gridColumn = p.gridColumn;
    }
    inner.appendChild(c);
  }
  tmp.appendChild(inner);
  document.body.appendChild(tmp);
  const rects: Array<{ x: number; y: number; w: number; h: number }> = [];
  const rootRect = tmp.getBoundingClientRect();
  inner.querySelectorAll('div').forEach(el => {
    const r = el.getBoundingClientRect();
    rects.push({ x: r.left - rootRect.left, y: PAGE_H - (r.top - rootRect.top) - r.height, w: r.width, h: r.height });
  });
  document.body.removeChild(tmp);
  return rects;
}

async function rasterizeImage(
  blobId: string, w: number, h: number, crop: Crop, filter: Filter | undefined,
  rotation: number, blurBg: number, flipH: boolean, flipV: boolean,
  cfg: { scale: number; q: number }
): Promise<ArrayBuffer | null> {
  const blob = await getBlob(blobId);
  if (!blob) return null;
  const bitmap = await createImageBitmap(blob);
  const cw = Math.round(w * cfg.scale);
  const ch = Math.round(h * cfg.scale);
  const canvas = document.createElement('canvas');
  canvas.width = cw; canvas.height = ch;
  const ctx = canvas.getContext('2d')!;
  if (blurBg > 0) {
    ctx.save();
    ctx.filter = `blur(${blurBg * cfg.scale}px) saturate(1.4)`;
    const t = computeFitTransform(bitmap.width, bitmap.height, cw, ch, { fit: 'cover', zoom: 1.2, panX: 0, panY: 0 });
    ctx.translate(cw / 2 + t.tx, ch / 2 + t.ty);
    ctx.scale(t.scale, t.scale);
    ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
    ctx.restore();
  }
  ctx.save();
  ctx.filter = composeFilter(filter);
  const t = computeFitTransform(bitmap.width, bitmap.height, cw, ch, crop || defaultCrop());
  ctx.translate(cw / 2 + t.tx, ch / 2 + t.ty);
  if (rotation) ctx.rotate((rotation * Math.PI) / 180);
  if (flipH || flipV) ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
  ctx.scale(t.scale, t.scale);
  ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
  ctx.restore();
  bitmap.close?.();
  const out = await new Promise<Blob | null>(res => canvas.toBlob(res, 'image/jpeg', cfg.q));
  return out ? out.arrayBuffer() : null;
}

function wrapText(text: string, font: any, size: number, maxWidth: number): string[] {
  if (!text) return [];
  const lines: string[] = [];
  for (const para of String(text).split(/\n/)) {
    const words = para.split(/\s+/);
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (font.widthOfTextAtSize(test, size) > maxWidth && line) {
        lines.push(line); line = w;
      } else { line = test; }
    }
    if (line) lines.push(line);
  }
  return lines;
}
