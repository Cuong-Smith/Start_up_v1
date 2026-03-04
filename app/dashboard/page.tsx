'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Header } from '@/components/header';
import { Sidebar } from '@/components/sidebar';
import { UploadDropzone } from '@/components/upload-dropzone';
import { DataViewer } from '@/components/data-viewer';
import { useAuth } from '@/lib/auth-context';
import { AlertCircle, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

// Mock financial data
const mockExtractedData = [
  {
    'Line Item': 'Total Assets',
    'Q1 2024': '1,250,000',
    'Q4 2023': '1,200,000',
    'Change': '+4.17%',
  },
  {
    'Line Item': 'Total Liabilities',
    'Q1 2024': '750,000',
    'Q4 2023': '720,000',
    'Change': '+4.17%',
  },
  {
    'Line Item': 'Equity',
    'Q1 2024': '500,000',
    'Q4 2023': '480,000',
    'Change': '+4.17%',
  },
  {
    'Line Item': 'Revenue',
    'Q1 2024': '350,000',
    'Q4 2023': '320,000',
    'Change': '+9.38%',
  },
  {
    'Line Item': 'Net Income',
    'Q1 2024': '65,000',
    'Q4 2023': '48,000',
    'Change': '+35.42%',
  },
  {
    'Line Item': 'Operating Expenses',
    'Q1 2024': '210,000',
    'Q4 2023': '200,000',
    'Change': '+5.00%',
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<Array<Record<string, string>> | null>(null);

  // Use mock user for demo if not authenticated
  const currentUser = user || {
    id: 'demo_user',
    email: 'demo@example.com',
    name: 'Demo User',
    plan: 'free' as const,
    uploadsRemaining: 2,
  };

  const handleFileSelect = (file: File) => {
    setIsLoading(true);
    setUploadedFile(file);

    // Simulate API processing
    setTimeout(() => {
      setExtractedData(mockExtractedData);
      setIsLoading(false);
    }, 2000);
  };

  const handleReset = () => {
    setUploadedFile(null);
    setExtractedData(null);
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
            {/* Status Banner */}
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

            {/* Main Content */}
            <div className="space-y-8">
              {!extractedData ? (
                <>
                  {/* Upload Section */}
                  <div className="space-y-4">
                    <h1 className="text-3xl font-bold text-foreground">
                      Extract Financial Data
                    </h1>
                    <p className="text-muted-foreground">
                      Upload a PDF or image containing financial statements, and our AI will automatically extract and structure the data.
                    </p>
                  </div>

                  <UploadDropzone
                    onFileSelect={handleFileSelect}
                    isLoading={isLoading}
                  />

                  {/* Tips Section */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-secondary/20 rounded-lg p-6 border border-border">
                      <h3 className="font-semibold text-foreground mb-2">Best Results</h3>
                      <ul className="text-sm text-muted-foreground space-y-2">
                        <li>• Clear, high-resolution scans or photos</li>
                        <li>• Financial statements in table format</li>
                        <li>• Balance sheets, income statements, cash flows</li>
                        <li>• Quarterly or annual reports</li>
                      </ul>
                    </div>
                    <div className="bg-primary/5 rounded-lg p-6 border border-border">
                      <h3 className="font-semibold text-foreground mb-2">Supported Formats</h3>
                      <ul className="text-sm text-muted-foreground space-y-2">
                        <li>• PDF documents (up to 50MB)</li>
                        <li>• JPG/PNG images (up to 50MB)</li>
                        <li>• Multi-page PDF support</li>
                        <li>• Automatic table detection</li>
                      </ul>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Results Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-foreground mb-1">
                          Extraction Complete
                        </h2>
                        <p className="text-muted-foreground">
                          File: {uploadedFile?.name}
                        </p>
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
                      <p className="text-sm text-muted-foreground mb-1">Rows Extracted</p>
                      <p className="text-2xl font-bold text-foreground">{extractedData.length}</p>
                    </div>
                    <div className="bg-card border border-border rounded-lg p-4">
                      <p className="text-sm text-muted-foreground mb-1">Columns</p>
                      <p className="text-2xl font-bold text-foreground">{Object.keys(extractedData[0] || {}).length}</p>
                    </div>
                    <div className="bg-card border border-border rounded-lg p-4">
                      <p className="text-sm text-muted-foreground mb-1">Status</p>
                      <p className="text-2xl font-bold text-accent">Complete</p>
                    </div>
                    <div className="bg-card border border-border rounded-lg p-4">
                      <p className="text-sm text-muted-foreground mb-1">Accuracy</p>
                      <p className="text-2xl font-bold text-accent">98%</p>
                    </div>
                  </div>

                  {/* Data Viewer */}
                  <DataViewer
                    data={extractedData}
                    fileName={uploadedFile?.name || 'document'}
                    plan={currentUser.plan}
                  />
                </>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
