/**
 * Bundles the branded PDF report and styled Excel workbook into a single ZIP archive.
 */
import { PassThrough } from 'node:stream';
import { ZipArchive, type ArchiverError } from 'archiver';
import type { BehaviorExportSnapshot } from './behaviorExportData.js';
import { buildBehaviorPdfBuffer } from './behaviorPdfBuilder.js';
import { buildBehaviorExcelBuffer } from './behaviorExcelBuilder.js';
import { slugifyFilenamePart } from '../utils/behaviorExportLabels.js';

export interface BehaviorExportZipResult {
  buffer: Buffer;
  filename: string;
  pdfFilename: string;
  excelFilename: string;
  pdfBytes: number;
  excelBytes: number;
}

export async function buildBehaviorExportZip(snapshot: BehaviorExportSnapshot): Promise<BehaviorExportZipResult> {
  const [pdfBuffer, excelBuffer] = await Promise.all([
    buildBehaviorPdfBuffer(snapshot),
    buildBehaviorExcelBuffer(snapshot)
  ]);

  const from = snapshot.meta.from;
  const to = snapshot.meta.to;
  const scopeSlug =
    snapshot.meta.scope === 'current_view'
      ? slugifyFilenamePart(snapshot.meta.currentView)
      : 'complet';

  const pdfFilename = `rapport-analytics-behavior_${from}_${to}.pdf`;
  const excelFilename = `donnees-analytics-behavior_${from}_${to}.xlsx`;
  const filename = `yassinechouraichi-analytics-behavior_${scopeSlug}_${from}_to_${to}.zip`;

  const buffer = await new Promise<Buffer>((resolve, reject) => {
    const archive = new ZipArchive({ zlib: { level: 6 } });
    const stream = new PassThrough();
    const chunks: Buffer[] = [];

    stream.on('data', (chunk: Buffer) => chunks.push(chunk));
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', reject);
    archive.on('error', reject);
    archive.on('warning', (err: ArchiverError) => {
      if (err.code !== 'ENOENT') reject(err);
    });

    archive.pipe(stream);
    archive.append(pdfBuffer, { name: pdfFilename });
    archive.append(excelBuffer, { name: excelFilename });
    void archive.finalize();
  });

  return {
    buffer,
    filename,
    pdfFilename,
    excelFilename,
    pdfBytes: pdfBuffer.length,
    excelBytes: excelBuffer.length
  };
}
