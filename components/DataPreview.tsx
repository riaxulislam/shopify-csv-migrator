import React from 'react';
import { CSVRow, ProcessedStats, SHOPIFY_FIELDS } from '../types';
import { Download, CheckCircle, AlertTriangle, ArrowLeft } from 'lucide-react';
import { generateCSV } from '../services/csvService';

interface DataPreviewProps {
  data: CSVRow[];
  stats: ProcessedStats;
  onDownload: () => void;
  onBack: () => void;
}

const DataPreview: React.FC<DataPreviewProps> = ({ data, stats, onDownload, onBack }) => {
  const downloadFile = () => {
    const csvContent = generateCSV(data);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'shopify_customers_import_ready.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onDownload();
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-4">
          <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-full text-green-600 dark:text-green-400">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Final Records</p>
            <p className="text-2xl font-bold text-slate-800 dark:text-white">{stats.uniqueCustomers}</p>
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-4">
          <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full text-blue-600 dark:text-blue-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Duplicates Merged</p>
            <p className="text-2xl font-bold text-slate-800 dark:text-white">{stats.duplicatesMerged}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-center items-center">
            <button
                onClick={downloadFile}
                className="w-full bg-emerald-600 text-white px-6 py-3 rounded-lg font-bold text-lg hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
            >
                <Download className="w-5 h-5" />
                Download CSV
            </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Preview (First 50 rows)</h2>
          <button onClick={onBack} className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 font-medium transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to Mapping
          </button>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
              <tr>
                {SHOPIFY_FIELDS.map((header) => (
                  <th key={header} className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300 border-r border-slate-100 dark:border-slate-700 last:border-0">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {data.slice(0, 50).map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                  {SHOPIFY_FIELDS.map((header) => (
                    <td key={`${idx}-${header}`} className="px-4 py-2 border-r border-slate-50 dark:border-slate-700 text-slate-600 dark:text-slate-400 last:border-0">
                      {row[header] || <span className="text-slate-200 dark:text-slate-600 italic">--</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {data.length > 50 && (
          <p className="text-center text-slate-400 dark:text-slate-500 text-sm italic">
              ... and {data.length - 50} more records included in download.
          </p>
      )}

    </div>
  );
};

export default DataPreview;
