import React, { useCallback } from 'react';
import { Upload, FileSpreadsheet } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect }) => {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const files = e.dataTransfer.files;
      if (files.length > 0 && files[0].type.includes('csv')) {
        onFileSelect(files[0]);
      } else if (files.length > 0) {
        // Fallback for some systems that don't report csv mime type correctly
        if (files[0].name.endsWith('.csv')) {
          onFileSelect(files[0]);
        } else {
          alert('Please upload a valid CSV file.');
        }
      }
    },
    [onFileSelect]
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-12 text-center hover:border-blue-500 dark:hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group bg-white dark:bg-slate-800"
    >
      <input
        type="file"
        id="fileInput"
        accept=".csv"
        className="hidden"
        onChange={handleInputChange}
      />
      <label htmlFor="fileInput" className="cursor-pointer flex flex-col items-center">
        <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
          <FileSpreadsheet className="w-10 h-10 text-blue-600 dark:text-blue-400" />
        </div>
        <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-2">
          Upload your Source CSV
        </h3>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-6">
          Drag and drop your customer or order export file here, or click to browse.
        </p>
        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-lg group-hover:bg-blue-100 dark:group-hover:bg-blue-900/40 transition-colors">
          <Upload className="w-4 h-4" />
          <span>Select CSV File</span>
        </div>
      </label>
    </div>
  );
};

export default FileUpload;
