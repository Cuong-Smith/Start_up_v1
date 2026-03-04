'use client';

import { Header } from '@/components/header';
import { Sidebar } from '@/components/sidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth-context';
import { AlertCircle, Download, Trash2, Search } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

interface UploadRecord {
  id: string;
  fileName: string;
  uploadDate: string;
  rowsExtracted: number;
  status: 'completed' | 'processing' | 'failed';
  size: string;
}

const mockHistory: UploadRecord[] = [
  {
    id: '1',
    fileName: 'Q1_2024_Financial_Statement.pdf',
    uploadDate: 'Feb 25, 2025',
    rowsExtracted: 156,
    status: 'completed',
    size: '2.3 MB',
  },
  {
    id: '2',
    fileName: 'Annual_Report_2024.pdf',
    uploadDate: 'Feb 24, 2025',
    rowsExtracted: 342,
    status: 'completed',
    size: '5.1 MB',
  },
  {
    id: '3',
    fileName: 'balance_sheet_q4.jpg',
    uploadDate: 'Feb 23, 2025',
    rowsExtracted: 89,
    status: 'completed',
    size: '1.2 MB',
  },
  {
    id: '4',
    fileName: 'cash_flow_statement.png',
    uploadDate: 'Feb 22, 2025',
    rowsExtracted: 0,
    status: 'failed',
    size: '0.8 MB',
  },
  {
    id: '5',
    fileName: 'expense_report_2025.pdf',
    uploadDate: 'Feb 21, 2025',
    rowsExtracted: 234,
    status: 'completed',
    size: '3.7 MB',
  },
];

export default function HistoryPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

  // Use mock user for demo if not authenticated
  const currentUser = user || {
    id: 'demo_user',
    email: 'demo@example.com',
    name: 'Demo User',
    plan: 'free' as const,
    uploadsRemaining: 2,
  };

  const filteredHistory = mockHistory.filter(record =>
    record.fileName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: UploadRecord['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'processing':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'failed':
        return 'bg-red-50 text-red-700 border-red-200';
    }
  };

  const getStatusLabel = (status: UploadRecord['status']) => {
    switch (status) {
      case 'completed':
        return '✓ Completed';
      case 'processing':
        return '⏳ Processing';
      case 'failed':
        return '✗ Failed';
    }
  };

  return (
    <>
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 md:ml-64">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">Upload History</h1>
              <p className="text-muted-foreground">View and manage all your extracted documents</p>
            </div>

            {/* Search */}
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search files..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Stats */}
            <div className="grid md:grid-cols-4 gap-4 mb-8">
              <div className="bg-card border border-border rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-1">Total Uploads</p>
                <p className="text-2xl font-bold text-foreground">
                  {mockHistory.length}
                </p>
              </div>
              <div className="bg-card border border-border rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-1">Successful</p>
                <p className="text-2xl font-bold text-accent">
                  {mockHistory.filter(r => r.status === 'completed').length}
                </p>
              </div>
              <div className="bg-card border border-border rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-1">Total Data Rows</p>
                <p className="text-2xl font-bold text-foreground">
                  {mockHistory.reduce((sum, r) => sum + r.rowsExtracted, 0).toLocaleString()}
                </p>
              </div>
              <div className="bg-card border border-border rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-1">Failed</p>
                <p className="text-2xl font-bold text-destructive">
                  {mockHistory.filter(r => r.status === 'failed').length}
                </p>
              </div>
            </div>

            {/* Table */}
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              {filteredHistory.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-secondary/30">
                        <th className="px-6 py-4 text-left font-semibold text-foreground">File Name</th>
                        <th className="px-6 py-4 text-left font-semibold text-foreground">Upload Date</th>
                        <th className="px-6 py-4 text-center font-semibold text-foreground">Rows Extracted</th>
                        <th className="px-6 py-4 text-center font-semibold text-foreground">File Size</th>
                        <th className="px-6 py-4 text-center font-semibold text-foreground">Status</th>
                        <th className="px-6 py-4 text-center font-semibold text-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredHistory.map((record, idx) => (
                        <tr
                          key={record.id}
                          className={`border-b border-border hover:bg-secondary/20 transition ${
                            idx === filteredHistory.length - 1 ? 'border-0' : ''
                          }`}
                        >
                          <td className="px-6 py-4">
                            <div className="font-medium text-foreground truncate">
                              {record.fileName}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-muted-foreground">{record.uploadDate}</td>
                          <td className="px-6 py-4 text-center text-foreground font-medium">
                            {record.rowsExtracted > 0 ? record.rowsExtracted : '-'}
                          </td>
                          <td className="px-6 py-4 text-center text-muted-foreground">
                            {record.size}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span
                              className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                                record.status
                              )}`}
                            >
                              {getStatusLabel(record.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex justify-center gap-2">
                              {record.status === 'completed' && (
                                <Button size="sm" variant="ghost" className="gap-2">
                                  <Download className="w-4 h-4" />
                                </Button>
                              )}
                              <Button size="sm" variant="ghost" className="gap-2 text-destructive">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="px-6 py-12 text-center">
                  <p className="text-muted-foreground">No files found matching your search</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
