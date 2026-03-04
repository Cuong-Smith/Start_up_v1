'use client';

import { useState, useRef } from 'react';
import { Upload, File, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface UploadDropzoneProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
}

export function UploadDropzone({ onFileSelect, isLoading }: UploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const acceptedFormats = ['application/pdf', 'image/jpeg', 'image/png', 'image/tiff'];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const validateFile = (file: File): boolean => {
    if (!acceptedFormats.includes(file.type)) {
      setError('Please upload a PDF or image file (JPG, PNG, TIFF)');
      return false;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError('File size must be less than 50MB');
      return false;
    }
    setError(null);
    return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file && validateFile(file)) {
      onFileSelect(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    if (file && validateFile(file)) {
      onFileSelect(file);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'border-2 border-dashed rounded-2xl p-12 text-center transition cursor-pointer',
        isDragging
          ? 'border-primary bg-primary/5'
          : 'border-border bg-secondary/30 hover:bg-secondary/50'
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileSelect}
        accept={acceptedFormats.join(',')}
        className="hidden"
        disabled={isLoading}
      />

      {error ? (
        <div className="space-y-3">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto opacity-50" />
          <p className="text-destructive font-medium">{error}</p>
        </div>
      ) : (
        <div className="space-y-3">
          <Upload className="w-12 h-12 text-primary mx-auto opacity-70" />
          <div>
            <p className="text-foreground font-semibold text-lg">
              {isLoading ? 'Processing file...' : 'Drag and drop your file here'}
            </p>
            <p className="text-muted-foreground mt-1">
              or{' '}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="text-primary hover:underline font-medium"
              >
                click to browse
              </button>
            </p>
          </div>
          <p className="text-xs text-muted-foreground pt-2">
            Supported: PDF, JPG, PNG, TIFF (max 50MB)
          </p>
        </div>
      )}

      {isLoading && (
        <div className="mt-6">
          <div className="w-full bg-border rounded-full h-2 overflow-hidden">
            <div className="bg-primary h-full rounded-full animate-pulse" style={{ width: '60%' }}></div>
          </div>
          <p className="text-sm text-muted-foreground mt-3">
            AI is analyzing your document...
          </p>
        </div>
      )}
    </div>
  );
}
