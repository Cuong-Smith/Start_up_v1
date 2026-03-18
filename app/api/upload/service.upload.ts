import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import mammoth from 'mammoth';
import { createWorker } from 'tesseract.js';
import PDFParser from 'pdf2json';

const execFileAsync = promisify(execFile);

type ProcessUploadedFileParams = {
  filePath: string;
  mimeType: string;
  apiKey: string;
};

type TableRow = Record<string, string>;

export type ExtractedTable = {
  title: string;
  columns: string[];
  rows: TableRow[];
};

export type FrontendTableRow = Record<string, string | number | null>;

export type FrontendTable = {
  id: string;
  title: string;
  page: number | null;
  columns: string[];
  rows: FrontendTableRow[];
};

type AIJsonResponse = {
  tables: ExtractedTable[];
};

type PageDetectionResponse = {
  hasTable: boolean;
  title?: string;
};

type ProcessUploadedFileResult = {
  extractedText: string;
  tables: ExtractedTable[];
  statisticalTables: FrontendTable[];
};

type PdfTextRun = {
  R?: Array<{ T?: string }>;
};

type PdfPage = {
  Texts?: PdfTextRun[];
};

type PdfData = {
  Pages?: PdfPage[];
};

const GEMINI_MODEL = 'gemini-2.5-flash';

const MAX_ROWS_PER_TABLE = 60;
const GEMINI_MAX_RETRIES = 2;
const PAGE_RENDER_DPI = 160;
const MAX_PDF_PAGES = 60;

function cleanText(text: string): string {
  return text
    .replace(/\0/g, ' ')
    .replace(/\r/g, ' ')
    .replace(/\t/g, ' ')
    .replace(/[ ]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function safeDecodePdfText(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function fileToBase64(filePath: string): string {
  return fs.readFileSync(filePath).toString('base64');
}

function getMimeTypeFromFilePath(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();

  switch (ext) {
    case '.pdf':
      return 'application/pdf';
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.webp':
      return 'image/webp';
    default:
      return 'application/octet-stream';
  }
}

function isImageMimeType(mimeType: string): boolean {
  return ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(mimeType);
}

function isWordMimeType(mimeType: string): boolean {
  return [
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ].includes(mimeType);
}

function ensureApiKey(apiKey: string): void {
  if (!apiKey?.trim()) {
    throw new Error('API key là bắt buộc');
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
}

function normalizeTableRow(row: unknown): TableRow {
  const normalized: TableRow = {};

  if (!row || typeof row !== 'object' || Array.isArray(row)) {
    return normalized;
  }

  for (const [key, value] of Object.entries(row)) {
    normalized[String(key).trim()] = value == null ? '' : String(value).trim();
  }

  return normalized;
}

function normalizeExtractedTable(table: unknown, index: number): ExtractedTable {
  if (!table || typeof table !== 'object' || Array.isArray(table)) {
    return {
      title: `Bảng ${index + 1}`,
      columns: [],
      rows: [],
    };
  }

  const candidate = table as {
    title?: unknown;
    columns?: unknown;
    rows?: unknown;
  };

  const rows = Array.isArray(candidate.rows)
    ? candidate.rows
        .map(normalizeTableRow)
        .filter((row) => Object.keys(row).length > 0)
        .slice(0, MAX_ROWS_PER_TABLE)
    : [];

  const columns =
    Array.isArray(candidate.columns) && candidate.columns.length > 0
      ? candidate.columns.map((col) => String(col).trim()).filter(Boolean)
      : rows.length > 0
        ? Object.keys(rows[0])
        : [];

  return {
    title:
      typeof candidate.title === 'string' && candidate.title.trim()
        ? candidate.title.trim()
        : `Bảng ${index + 1}`,
    columns,
    rows,
  };
}

function extractJsonFromText(text: string): AIJsonResponse {
  const cleaned = text.trim();

  if (!cleaned) {
    return { tables: [] };
  }

  const fencedMatch = cleaned.match(/```json\s*([\s\S]*?)\s*```/i);
  const rawJson = fencedMatch ? fencedMatch[1].trim() : cleaned;

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (error) {
    console.error('AI raw output is not valid JSON:', cleaned);
    const message = error instanceof Error ? error.message : 'Unknown parse error';
    throw new Error(`AI trả về JSON không hợp lệ hoặc bị cắt giữa chừng: ${message}`);
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('AI trả về JSON không đúng cấu trúc');
  }

  const candidate = parsed as { tables?: unknown };

  if (!Array.isArray(candidate.tables)) {
    throw new Error('AI trả về thiếu trường tables');
  }

  return {
    tables: candidate.tables.map(normalizeExtractedTable),
  };
}

function parsePageDetectionJson(text: string): PageDetectionResponse {
  const cleaned = text.trim();

  if (!cleaned) {
    return { hasTable: false };
  }

  const fencedMatch = cleaned.match(/```json\s*([\s\S]*?)\s*```/i);
  const rawJson = fencedMatch ? fencedMatch[1].trim() : cleaned;

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (error) {
    console.error('AI detection output is not valid JSON:', cleaned);
    const message = error instanceof Error ? error.message : 'Unknown parse error';
    throw new Error(`AI phân loại trang trả JSON không hợp lệ: ${message}`);
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('AI phân loại trang trả JSON không đúng cấu trúc');
  }

  const candidate = parsed as {
    hasTable?: unknown;
    title?: unknown;
  };

  return {
    hasTable: Boolean(candidate.hasTable),
    title: typeof candidate.title === 'string' ? candidate.title.trim() : undefined,
  };
}

function dedupeTables<T extends { title: string; columns: string[]; rows: unknown[] }>(
  tables: T[]
): T[] {
  const seen = new Set<string>();
  const result: T[] = [];

  for (const table of tables) {
    const key = JSON.stringify({
      title: table.title,
      columns: table.columns,
      rows: table.rows,
    });

    if (seen.has(key)) continue;
    seen.add(key);
    result.push(table);
  }

  return result;
}

async function callGemini(
  parts: Array<Record<string, unknown>>,
  apiKey: string
): Promise<string> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 2048,
        },
      }),
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    console.error('Gemini API error:', data);
    throw new Error(data?.error?.message || 'Gemini request failed');
  }

  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

async function callGeminiWithRetry(
  parts: Array<Record<string, unknown>>,
  apiKey: string
): Promise<string> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= GEMINI_MAX_RETRIES; attempt++) {
    try {
      return await callGemini(parts, apiKey);
    } catch (error) {
      lastError = error;
      console.error(`Gemini request attempt ${attempt + 1} failed:`, error);

      if (attempt < GEMINI_MAX_RETRIES) {
        await sleep(800 * (attempt + 1));
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Không thể gọi Gemini');
}

function buildPageDetectionPrompt(): string {
  return `
Bạn đang phân loại 1 trang tài liệu.

Chỉ trả JSON hợp lệ, không markdown, không giải thích.

Mục tiêu:
- Xác định trang này có bảng số liệu thống kê/tài chính rõ ràng hay không.
- Chỉ quan tâm bảng có hàng/cột và có số liệu.
- Bỏ qua mục lục, danh sách nhân sự, đoạn văn, chữ ký, con dấu, trang hành chính.

Định dạng trả về:
{
  "hasTable": true,
  "title": "Bảng cân đối kế toán"
}

hoặc:
{
  "hasTable": false,
  "title": ""
}
`;
}

function buildSingleTableExtractionPrompt(pageNumber: number): string {
  return `
Bạn đang trích xuất dữ liệu từ đúng 1 trang tài liệu scan.

YÊU CẦU BẮT BUỘC:
1. Chỉ trả JSON hợp lệ.
2. Không markdown.
3. Không giải thích.
4. Không thêm bất kỳ văn bản nào ngoài JSON.
5. Chỉ lấy tối đa 1 bảng số liệu thống kê/tài chính rõ ràng nhất trên trang.
6. Bỏ qua: mục lục, danh sách người, đoạn văn dài, chữ ký, con dấu.
7. Nếu không có bảng phù hợp thì trả đúng: {"tables":[]}
8. Mỗi bảng tối đa 40 dòng.
9. Giữ nguyên tiêu đề cột và giá trị theo hàng.
10. Nếu ô không có dữ liệu, dùng chuỗi rỗng "".

TRANG HIỆN TẠI: ${pageNumber}

ĐỊNH DẠNG JSON:
{
  "tables": [
    {
      "title": "Tên bảng",
      "columns": ["Chỉ tiêu", "30/09/2025", "01/01/2025"],
      "rows": [
        {
          "Chỉ tiêu": "Tiền và các khoản tương đương tiền",
          "30/09/2025": "1250000000",
          "01/01/2025": "980000000"
        }
      ]
    }
  ]
}
`;
}

function getNumericCellRatio(table: ExtractedTable): number {
  const values = table.rows.flatMap((row) => Object.values(row).map((v) => String(v).trim()));
  if (values.length === 0) return 0;

  const numericLikeCount = values.filter((value) => {
    if (!value) return false;
    if (value === '-' || value === '—') return true;

    const normalized = value.replace(/\s/g, '');
    return /^-?\(?\d[\d.,]*\)?%?$/.test(normalized);
  }).length;

  return numericLikeCount / values.length;
}

function hasStatisticalColumns(table: ExtractedTable): boolean {
  const joined = [table.title, ...table.columns].join(' ').toLowerCase();

  const keywords = [
    'chỉ tiêu',
    'quý',
    'năm',
    'kỳ',
    'thuyết minh',
    'số cuối kỳ',
    'số đầu năm',
    'lũy kế',
    'doanh thu',
    'lợi nhuận',
    'tài sản',
    'nguồn vốn',
    'tiền',
    'đơn vị',
    'mã số',
  ];

  return keywords.some((keyword) => joined.includes(keyword));
}

function isBlockedTableTitle(title: string): boolean {
  const normalized = title.toLowerCase();

  const blocked = [
    'mục lục',
    'hội đồng quản trị',
    'ban tổng giám đốc',
    'ban kiểm soát',
    'danh sách',
    'giới thiệu',
    'thông tin chung',
  ];

  return blocked.some((x) => normalized.includes(x));
}

export function isStatisticalTable(table: ExtractedTable): boolean {
  if (!table.columns.length || !table.rows.length) return false;
  if (isBlockedTableTitle(table.title)) return false;

  const numericRatio = getNumericCellRatio(table);
  const hasKeywords = hasStatisticalColumns(table);
  const hasEnoughColumns = table.columns.length >= 2;

  return hasEnoughColumns && (numericRatio >= 0.22 || (numericRatio >= 0.12 && hasKeywords));
}

function normalizeCellValue(value: string): string | number | null {
  const raw = String(value ?? '').trim();

  if (!raw || raw === '-' || raw === '—') {
    return null;
  }

  const compact = raw.replace(/\s/g, '');

  if (/%$/.test(compact)) {
    const numberPart = compact.slice(0, -1).replace(/\./g, '').replace(/,/g, '.');
    if (/^-?\(?\d+(\.\d+)?\)?$/.test(numberPart)) {
      const normalized = numberPart.replace(/[()]/g, '');
      const sign = compact.includes('(') && compact.includes(')') ? -1 : 1;
      return sign * Number(normalized);
    }
    return raw;
  }

  const negativeParenMatch = /^\((.+)\)$/.exec(compact);
  const prepared = negativeParenMatch ? `-${negativeParenMatch[1]}` : compact;
  const numeric = prepared.replace(/\./g, '').replace(/,/g, '.');

  if (/^-?\d+(\.\d+)?$/.test(numeric)) {
    return Number(numeric);
  }

  return raw;
}

function normalizeColumns(columns: string[]): string[] {
  const cleaned = columns.map((c) => c.trim()).filter(Boolean);
  const result: string[] = [];
  const used = new Map<string, number>();

  for (const column of cleaned) {
    const count = used.get(column) || 0;
    used.set(column, count + 1);

    if (count === 0) {
      result.push(column);
    } else {
      result.push(`${column} (${count + 1})`);
    }
  }

  return result;
}

export function normalizeTableForFE(
  table: ExtractedTable,
  page: number | null = null
): FrontendTable {
  const columns = normalizeColumns(
    table.columns.length > 0
      ? table.columns
      : table.rows.length > 0
        ? Object.keys(table.rows[0])
        : []
  );

  const rows: FrontendTableRow[] = table.rows.map((row) => {
    const normalizedRow: FrontendTableRow = {};

    for (const column of columns) {
      const originalValue = row[column] ?? '';
      normalizedRow[column] = normalizeCellValue(originalValue);
    }

    if (columns.length === 0) {
      for (const [key, value] of Object.entries(row)) {
        normalizedRow[key] = normalizeCellValue(value);
      }
    }

    return normalizedRow;
  });

  const safeTitle = table.title?.trim() || 'Bảng số liệu';

  return {
    id: `${page ? `page-${page}-` : ''}${slugify(safeTitle) || 'bang-so-lieu'}`,
    title: safeTitle,
    page,
    columns,
    rows,
  };
}

export function extractTextFromPDF(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser();

    pdfParser.on('pdfParser_dataError', (errData: Error | { parserError: Error }) => {
      console.error('Extract PDF error:', errData);

      if (errData instanceof Error) {
        reject(errData);
        return;
      }

      reject(errData.parserError || new Error('Không thể đọc file PDF'));
    });

    pdfParser.on('pdfParser_dataReady', (pdfData: PdfData) => {
      try {
        const text = (pdfData.Pages || [])
          .map((page) =>
            (page.Texts || [])
              .map((textItem) =>
                (textItem.R || [])
                  .map((run) => safeDecodePdfText(run.T || ''))
                  .join('')
              )
              .join(' ')
          )
          .join('\n');

        resolve(cleanText(text));
      } catch (error) {
        console.error('Parse PDF content error:', error);
        reject(new Error('Không thể trích xuất nội dung từ file PDF'));
      }
    });

    pdfParser.loadPDF(filePath);
  });
}

export async function extractTextFromWord(filePath: string): Promise<string> {
  try {
    const ext = path.extname(filePath).toLowerCase();

    if (ext === '.doc') {
      throw new Error('File .doc chưa được hỗ trợ ổn định. Hãy chuyển sang .docx');
    }

    const result = await mammoth.extractRawText({ path: filePath });
    return cleanText(result.value || '');
  } catch (error) {
    console.error('Extract Word error:', error);
    throw new Error('Không thể trích xuất nội dung từ file Word');
  }
}

export async function extractTextFromImage(filePath: string): Promise<string> {
  let worker: Awaited<ReturnType<typeof createWorker>> | null = null;

  try {
    worker = await createWorker('eng');

    const {
      data: { text },
    } = await worker.recognize(filePath);

    return cleanText(text || '');
  } catch (error) {
    console.error('Extract Image OCR error:', error);
    throw new Error('Không thể OCR nội dung từ hình ảnh');
  } finally {
    if (worker) {
      await worker.terminate();
    }
  }
}

type RenderedPdfPage = {
  pageNumber: number;
  imagePath: string;
};

async function ensurePdfRendererAvailable(): Promise<void> {
  try {
    await execFileAsync('pdftoppm', ['-h']);
  } catch (error) {
    console.error('pdftoppm is not available:', error);
    throw new Error(
      'Thiếu pdftoppm trên server. Hãy cài poppler-utils để render PDF thành ảnh.'
    );
  }
}

async function renderPdfToImages(filePath: string): Promise<RenderedPdfPage[]> {
  await ensurePdfRendererAvailable();

  const tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'pdf-pages-'));
  const outputPrefix = path.join(tempDir, 'page');

  await execFileAsync('pdftoppm', [
    '-png',
    '-r',
    String(PAGE_RENDER_DPI),
    filePath,
    outputPrefix,
  ]);

  const files = await fs.promises.readdir(tempDir);
  const imageFiles = files
    .filter((name) => /^page-\d+\.png$/i.test(name))
    .sort((a, b) => {
      const aNum = Number(a.match(/page-(\d+)\.png/i)?.[1] || 0);
      const bNum = Number(b.match(/page-(\d+)\.png/i)?.[1] || 0);
      return aNum - bNum;
    })
    .slice(0, MAX_PDF_PAGES);

  return imageFiles.map((name, index) => ({
    pageNumber: index + 1,
    imagePath: path.join(tempDir, name),
  }));
}

async function detectStatisticalTableOnPage(
  imagePath: string,
  apiKey: string
): Promise<PageDetectionResponse> {
  const prompt = buildPageDetectionPrompt();
  const base64Data = fileToBase64(imagePath);

  const raw = await callGeminiWithRetry(
    [
      { text: prompt },
      {
        inline_data: {
          mime_type: 'image/png',
          data: base64Data,
        },
      },
    ],
    apiKey
  );

  return parsePageDetectionJson(raw);
}

async function extractSingleStatisticalTableFromPage(
  imagePath: string,
  pageNumber: number,
  apiKey: string
): Promise<ExtractedTable[]> {
  const prompt = buildSingleTableExtractionPrompt(pageNumber);
  const base64Data = fileToBase64(imagePath);

  let lastError: unknown;

  for (let attempt = 0; attempt <= GEMINI_MAX_RETRIES; attempt++) {
    try {
      const raw = await callGeminiWithRetry(
        [
          { text: prompt },
          {
            inline_data: {
              mime_type: 'image/png',
              data: base64Data,
            },
          },
        ],
        apiKey
      );

      return extractJsonFromText(raw).tables.filter(isStatisticalTable).slice(0, 1);
    } catch (error) {
      lastError = error;
      console.error(`Extract table from page ${pageNumber}, attempt ${attempt + 1} failed:`, error);

      if (attempt < GEMINI_MAX_RETRIES) {
        await sleep(600 * (attempt + 1));
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Không thể trích bảng từ trang');
}

async function processPdfByRenderedPages(
  filePath: string,
  apiKey: string
): Promise<ProcessUploadedFileResult> {
  let extractedText = '';

  try {
    extractedText = await extractTextFromPDF(filePath);
  } catch (error) {
    console.error('Cannot extract plain text from PDF, continue with image pages:', error);
  }

  const renderedPages = await renderPdfToImages(filePath);
  const allTables: ExtractedTable[] = [];
  const statisticalTables: FrontendTable[] = [];

  for (const page of renderedPages) {
    try {
      const detection = await detectStatisticalTableOnPage(page.imagePath, apiKey);

      if (!detection.hasTable) {
        continue;
      }

      const pageTables = await extractSingleStatisticalTableFromPage(
        page.imagePath,
        page.pageNumber,
        apiKey
      );

      for (const table of pageTables) {
        const titledTable: ExtractedTable = {
          ...table,
          title:
            table.title?.trim() ||
            detection.title?.trim() ||
            `Bảng số liệu (trang ${page.pageNumber})`,
        };

        allTables.push(titledTable);
        statisticalTables.push(normalizeTableForFE(titledTable, page.pageNumber));
      }
    } catch (error) {
      console.error(`Không thể xử lý trang PDF ${page.pageNumber}:`, error);
    }
  }

  return {
    extractedText,
    tables: dedupeTables(allTables),
    statisticalTables: dedupeTables(statisticalTables),
  };
}

async function generateStatisticalTablesFromImage(
  filePath: string,
  mimeType: string,
  apiKey: string
): Promise<ExtractedTable[]> {
  const base64Data = fileToBase64(filePath);

  const raw = await callGeminiWithRetry(
    [
      { text: buildSingleTableExtractionPrompt(1) },
      {
        inline_data: {
          mime_type: mimeType || getMimeTypeFromFilePath(filePath),
          data: base64Data,
        },
      },
    ],
    apiKey
  );

  return extractJsonFromText(raw).tables.filter(isStatisticalTable).slice(0, 1);
}

async function generateStatisticalTablesFromText(
  content: string,
  apiKey: string
): Promise<ExtractedTable[]> {
  if (!content.trim()) {
    return [];
  }

  const raw = await callGeminiWithRetry([{ text: `
Bạn là công cụ trích xuất bảng số liệu thống kê/tài chính từ văn bản.

YÊU CẦU:
1. Chỉ trả JSON hợp lệ.
2. Không markdown.
3. Không giải thích.
4. Chỉ lấy tối đa 3 bảng số liệu/tài chính.
5. Bỏ qua mục lục, danh sách người, đoạn văn thường.
6. Nếu không có bảng phù hợp thì trả {"tables":[]}.
7. Mỗi bảng tối đa 40 dòng.

ĐỊNH DẠNG:
{
  "tables": [
    {
      "title": "Tên bảng",
      "columns": ["Cột 1", "Cột 2"],
      "rows": [
        {
          "Cột 1": "A",
          "Cột 2": "100"
        }
      ]
    }
  ]
}

NỘI DUNG:
---
${content.slice(0, 12000)}
---
` }], apiKey);

  return extractJsonFromText(raw).tables.filter(isStatisticalTable);
}

export async function processPdfFile(
  filePath: string,
  apiKey: string
): Promise<ProcessUploadedFileResult> {
  ensureApiKey(apiKey);
  return processPdfByRenderedPages(filePath, apiKey);
}

export async function processImageFile(
  filePath: string,
  mimeType: string,
  apiKey: string
): Promise<ProcessUploadedFileResult> {
  ensureApiKey(apiKey);

  let extractedText = '';
  try {
    extractedText = await extractTextFromImage(filePath);
  } catch {
    extractedText = '';
  }

  const tables = await generateStatisticalTablesFromImage(filePath, mimeType, apiKey);

  return {
    extractedText,
    tables,
    statisticalTables: tables.map((table) => normalizeTableForFE(table, null)),
  };
}

export async function processWordFile(
  filePath: string,
  apiKey: string
): Promise<ProcessUploadedFileResult> {
  ensureApiKey(apiKey);

  const extractedText = await extractTextFromWord(filePath);

  if (!extractedText.trim()) {
    throw new Error('Không trích xuất được nội dung từ file Word');
  }

  const tables = await generateStatisticalTablesFromText(extractedText, apiKey);

  return {
    extractedText,
    tables,
    statisticalTables: tables.map((table) => normalizeTableForFE(table, null)),
  };
}

export async function processUploadedFile(
  params: ProcessUploadedFileParams
): Promise<ProcessUploadedFileResult> {
  const { filePath, mimeType, apiKey } = params;

  ensureApiKey(apiKey);

  if (mimeType === 'application/pdf') {
    return processPdfFile(filePath, apiKey);
  }

  if (isWordMimeType(mimeType)) {
    return processWordFile(filePath, apiKey);
  }

  if (isImageMimeType(mimeType)) {
    return processImageFile(filePath, mimeType, apiKey);
  }

  throw new Error('Định dạng file chưa được hỗ trợ');
}