'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Filter, Edit2 } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface DataViewerProps {
  data: Array<Record<string, string>>;
  fileName: string;
  plan: 'free' | 'pro' | 'enterprise';
}

export function DataViewer({ data, fileName, plan }: DataViewerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingCell, setEditingCell] = useState<{ row: number; col: string } | null>(null);
  const [editedData, setEditedData] = useState(data);

  const columns = data.length > 0 ? Object.keys(data[0]) : [];
  const maxRows = plan === 'free' ? 5 : data.length;
  const displayData = editedData.slice(0, maxRows);

  const filteredData = displayData.filter(row =>
    Object.values(row).some(val =>
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const handleCellChange = (rowIdx: number, col: string, value: string) => {
    const newData = [...editedData];
    newData[rowIdx] = { ...newData[rowIdx], [col]: value };
    setEditedData(newData);
  };

  const handleExport = () => {
    if (plan === 'free') {
      alert('Free plan only allows exporting first 5 rows. Upgrade to Pro for unlimited export.');
      return;
    }

    // Create CSV content
    const headers = columns.join(',');
    const rows = displayData.map(row =>
      columns.map(col => `"${String(row[col] || '').replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    const csv = [headers, rows].join('\n');

    // Download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName.replace(/\.[^/.]+$/, '')}-extracted.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-4">
      {/* Header with search and export */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex-1 w-full sm:w-auto">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search data..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <Button
          onClick={handleExport}
          className="gap-2 w-full sm:w-auto"
          variant="default"
        >
          <Download className="w-4 h-4" />
          Export to Excel
        </Button>
      </div>

      {/* Warning for Free plan */}
      {plan === 'free' && editedData.length > 5 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex gap-3">
          <span className="text-sm text-yellow-800">
            Free plan shows first 5 rows only. <span className="font-semibold">Upgrade to Pro</span> to access all {editedData.length} rows.
          </span>
        </div>
      )}

      {/* Data Table */}
      <div className="border border-border rounded-lg overflow-hidden bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="px-4 py-3 text-left font-semibold text-foreground w-12">#</th>
                {columns.map(col => (
                  <th
                    key={col}
                    className="px-4 py-3 text-left font-semibold text-foreground whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((row, rowIdx) => (
                  <tr key={rowIdx} className="border-b border-border hover:bg-secondary/20 transition">
                    <td className="px-4 py-3 text-muted-foreground font-medium">{rowIdx + 1}</td>
                    {columns.map(col => (
                      <td
                        key={`${rowIdx}-${col}`}
                        className="px-4 py-3 text-foreground cursor-pointer hover:bg-primary/5 relative group"
                        onClick={() => setEditingCell({ row: rowIdx, col })}
                      >
                        {editingCell?.row === rowIdx && editingCell?.col === col ? (
                          <input
                            type="text"
                            value={row[col] || ''}
                            onChange={(e) => handleCellChange(rowIdx, col, e.target.value)}
                            onBlur={() => setEditingCell(null)}
                            autoFocus
                            className="w-full px-2 py-1 border border-primary rounded bg-background text-foreground"
                          />
                        ) : (
                          <div className="flex items-center gap-2 group">
                            <span className="truncate">{row[col] || '-'}</span>
                            <Edit2 className="w-3 h-3 opacity-0 group-hover:opacity-50 transition" />
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-muted-foreground">
                    No data matches your search
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Info */}
      <div className="text-xs text-muted-foreground">
        Showing {filteredData.length} of {displayData.length} rows • Click any cell to edit
      </div>
    </div>
  );
}
