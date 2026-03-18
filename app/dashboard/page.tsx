'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Zap } from 'lucide-react';

import { Header } from '@/components/header';
import { Sidebar } from '@/components/sidebar';
import { UploadDropzone } from '@/components/upload-dropzone';
import { DataViewer } from '@/components/data-viewer';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';

type TableRow = Record<string, string>;

type ExtractedTable = {
  title: string;
  columns: string[];
  rows: TableRow[];
};

type UploadResponse = {
  success: boolean;
  message: string;
  data?: {
    originalName: string;
    savedName: string;
    mimeType: string;
    size: number;
    url: string;
    extractedText?: string | null;
    tables?: ExtractedTable[] | null;
    aiError?: string | null;
  };
};

export default function DashboardPage() {
  const { user } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [extractedTables, setExtractedTables] = useState<ExtractedTable[] | null>(null);
  const [selectedTableIndex, setSelectedTableIndex] = useState(0);
  const [extractedText, setExtractedText] = useState<string | null>(null);

  const currentUser = user || {
    id: 'demo_user',
    email: 'demo@example.com',
    name: 'Demo User',
    plan: 'free' as const,
    uploadsRemaining: 2,
  };

  const selectedTable = useMemo(() => {
    if (!extractedTables?.length) return null;
    return extractedTables[selectedTableIndex] || extractedTables[0] || null;
  }, [extractedTables, selectedTableIndex]);

  const selectedRows = selectedTable?.rows || [];
  const selectedColumns = selectedTable?.columns || [];
  const totalRows = extractedTables?.reduce((sum, table) => sum + table.rows.length, 0) || 0;
  const totalTables = extractedTables?.length || 0;

  const handleFileSelect = async (file: File) => {
    setIsLoading(true);
    setUploadMessage(null);
    setUploadedFile(file);
    setUploadedFileUrl(null);
    setAiError(null);
    setExtractedTables(null);
    setSelectedTableIndex(0);
    setExtractedText(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result: UploadResponse = await res.json();

      if (!res.ok || !result.success) {
        setUploadMessage(result.message || 'Upload failed');
        return;
      }

      setUploadMessage(result.message || 'Upload thành công');
      setUploadedFileUrl(result.data?.url || null);
      setAiError(result.data?.aiError || null);
      setExtractedText(result.data?.extractedText || null);

      const tables = result.data?.tables || [];

      if (!tables.length) {
        setUploadMessage('Upload thành công nhưng không tìm thấy bảng dữ liệu phù hợp.');
        return;
      }

      const validTables = tables.filter(
        (table) =>
          table &&
          Array.isArray(table.rows) &&
          table.rows.length > 0
      );

      if (!validTables.length) {
        setUploadMessage('Upload thành công nhưng không có dòng dữ liệu để hiển thị.');
        return;
      }

      setExtractedTables(validTables);
      setSelectedTableIndex(0);
    } catch (error) {
      console.error('Upload request error:', error);
      setUploadMessage('Có lỗi khi gửi file lên server');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setUploadedFile(null);
    setUploadMessage(null);
    setUploadedFileUrl(null);
    setAiError(null);
    setExtractedTables(null);
    setSelectedTableIndex(0);
    setExtractedText(null);
    setIsLoading(false);
  };

  const remainingUploads = currentUser.uploadsRemaining;

  return (
    <>
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 md:ml-64">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-card border border-border rounded-lg p-4 mb-8 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">
                  Plan: <span className="capitalize font-bold text-primary">{currentUser.plan}</span>
                </p>
                <p className="text-sm text-muted-foreground">
                  {remainingUploads} uploads remaining today
                </p>
              </div>

              {currentUser.plan === 'free' && (
                <Link href="/pricing">
                  <Button variant="outline" size="sm" className="gap-2">
                    <Zap className="w-4 h-4" />
                    Upgrade to Pro
                  </Button>
                </Link>
              )}
            </div>

            <div className="space-y-8">
              {!selectedTable ? (
                <>
                  <div className="space-y-4">
                    <h1 className="text-3xl font-bold text-foreground">
                      Extract Financial Data
                    </h1>
                    <p className="text-muted-foreground">
                      Upload a PDF, Word, or image file containing financial statements, and the system will extract structured table data for viewing.
                    </p>
                  </div>

                  <UploadDropzone
                    onFileSelect={handleFileSelect}
                    isLoading={isLoading}
                  />

                  {uploadMessage && (
                    <div className="rounded-lg border border-border bg-card p-4">
                      <p className="text-sm text-foreground">{uploadMessage}</p>
                    </div>
                  )}

                  {aiError && (
                    <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                      <p className="text-sm text-foreground">{aiError}</p>
                    </div>
                  )}

                  {extractedText && (
                    <div className="rounded-lg border border-border bg-card p-4">
                      <p className="text-sm font-medium text-foreground mb-2">
                        Extracted Text Preview
                      </p>
                      <pre className="text-xs whitespace-pre-wrap text-muted-foreground overflow-auto max-h-64">
                        {extractedText.slice(0, 3000)}
                        {extractedText.length > 3000 ? '\n\n...' : ''}
                      </pre>
                    </div>
                  )}

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-secondary/20 rounded-lg p-6 border border-border">
                      <h3 className="font-semibold text-foreground mb-2">Best Results</h3>
                      <ul className="text-sm text-muted-foreground space-y-2">
                        <li>• Clear PDF or Word financial reports</li>
                        <li>• Financial statements in table format</li>
                        <li>• Balance sheets, income statements, cash flows</li>
                        <li>• Quarterly or annual reports</li>
                      </ul>
                    </div>

                    <div className="bg-primary/5 rounded-lg p-6 border border-border">
                      <h3 className="font-semibold text-foreground mb-2">Supported Formats</h3>
                      <ul className="text-sm text-muted-foreground space-y-2">
                        <li>• PDF documents (up to 10MB)</li>
                        <li>• DOCX files (up to 10MB)</li>
                        <li>• Images: PNG, JPG, JPEG, WEBP</li>
                        <li>• Structured JSON extraction from AI</li>
                      </ul>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <div>
                        <h2 className="text-2xl font-bold text-foreground mb-1">
                          Upload Complete
                        </h2>
                        <p className="text-muted-foreground">
                          File: {uploadedFile?.name}
                        </p>

                        {uploadedFileUrl && (
                          <a
                            href={uploadedFileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm text-primary hover:underline"
                          >
                            View uploaded file
                          </a>
                        )}
                      </div>

                      <Button
                        variant="outline"
                        onClick={handleReset}
                      >
                        Upload Another
                      </Button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-card border border-border rounded-lg p-4">
                      <p className="text-sm text-muted-foreground mb-1">Tables</p>
                      <p className="text-2xl font-bold text-foreground">{totalTables}</p>
                    </div>

                    <div className="bg-card border border-border rounded-lg p-4">
                      <p className="text-sm text-muted-foreground mb-1">Rows</p>
                      <p className="text-2xl font-bold text-foreground">{totalRows}</p>
                    </div>

                    <div className="bg-card border border-border rounded-lg p-4">
                      <p className="text-sm text-muted-foreground mb-1">Columns</p>
                      <p className="text-2xl font-bold text-foreground">
                        {selectedColumns.length}
                      </p>
                    </div>

                    <div className="bg-card border border-border rounded-lg p-4">
                      <p className="text-sm text-muted-foreground mb-1">Status</p>
                      <p className="text-2xl font-bold text-accent">Complete</p>
                    </div>
                  </div>

                  {extractedTables && extractedTables.length > 1 && (
                    <div className="rounded-lg border border-border bg-card p-4">
                      <p className="text-sm font-medium text-foreground mb-3">
                        Chọn bảng để xem
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {extractedTables.map((table, index) => (
                          <Button
                            key={`${table.title}-${index}`}
                            variant={selectedTableIndex === index ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedTableIndex(index)}
                          >
                            {table.title || `Bảng ${index + 1}`}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-sm font-medium text-foreground mb-1">
                      {selectedTable.title || `Bảng ${selectedTableIndex + 1}`}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {selectedRows.length} dòng dữ liệu
                    </p>
                  </div>

                  <DataViewer
                    data={selectedRows}
                    fileName={uploadedFile?.name || 'document'}
                    plan={currentUser.plan}
                  />

                  {aiError && (
                    <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                      <p className="text-sm text-foreground">{aiError}</p>
                    </div>
                  )}

                  {extractedText && (
                    <div className="rounded-lg border border-border bg-card p-4">
                      <p className="text-sm font-medium text-foreground mb-2">
                        Extracted Text Preview
                      </p>
                      <pre className="text-xs whitespace-pre-wrap text-muted-foreground overflow-auto max-h-64">
                        {extractedText.slice(0, 3000)}
                        {extractedText.length > 3000 ? '\n\n...' : ''}
                      </pre>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}