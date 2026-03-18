import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import {
  processUploadedFile,
  type ExtractedTable,
  type FrontendTable,
} from './service.upload';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;

function sanitizeFileName(fileName: string) {
  return fileName
    .normalize('NFKD')
    .replace(/[^\w.\-]/g, '-')
    .replace(/-+/g, '-');
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return Response.json(
        {
          success: false,
          message: 'Không tìm thấy file',
        },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return Response.json(
        {
          success: false,
          message: 'Chỉ chấp nhận file PDF, DOC, DOCX, PNG, JPG, JPEG, WEBP',
          receivedType: file.type,
        },
        { status: 415 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return Response.json(
        {
          success: false,
          message: 'File vượt quá 10MB',
        },
        { status: 413 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });

    const safeFileName = `${Date.now()}-${sanitizeFileName(file.name)}`;
    const filePath = path.join(uploadDir, safeFileName);

    await writeFile(filePath, buffer);

    let tables: ExtractedTable[] | null = null;
    let statisticalTables: FrontendTable[] | null = null;
    let extractedText: string | null = null;
    let aiError: string | null = null;

    try {
      const apiAiKey = process.env.AI_API_KEY?.trim();

      if (!apiAiKey) {
        throw new Error('AI_API_KEY không được thiết lập');
      }

      const result = await processUploadedFile({
        filePath,
        mimeType: file.type,
        apiKey: apiAiKey,
      });

      tables = result.tables;
      statisticalTables = result.statisticalTables;
      extractedText = result.extractedText;
    } catch (error) {
      console.error('Lỗi khi xử lý file bằng AI:', error);
      aiError =
        error instanceof Error
          ? error.message
          : 'Có lỗi xảy ra khi phân tích file';
    }

    return Response.json(
      {
        success: true,
        message: 'Upload thành công',
        data: {
          originalName: file.name,
          savedName: safeFileName,
          mimeType: file.type,
          size: file.size,
          url: `/uploads/${safeFileName}`,
          extractedText,
          tables,
          statisticalTables,
          aiError,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Upload error:', error);

    return Response.json(
      {
        success: false,
        message: 'Có lỗi khi upload file',
      },
      { status: 500 }
    );
  }
}