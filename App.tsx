import React, { useState, useEffect } from 'react';
import FileUpload from './components/FileUpload';
import MappingInterface from './components/MappingInterface';
import DataPreview from './components/DataPreview';
import { parseCSV, processData } from './services/csvService';
import { getSmartMapping } from './services/geminiService';
import { CSVRow, MappingConfig, ProcessedStats } from './types';
import { Layout, FileCheck, Settings, Download, Moon, Sun } from 'lucide-react';

const App: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [sourceData, setSourceData] = useState<CSVRow[]>([]);
  const [sourceHeaders, setSourceHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<MappingConfig>({});
  const [isAutoMapping, setIsAutoMapping] = useState(false);
  const [processedData, setProcessedData] = useState<CSVRow[]>([]);
  const [stats, setStats] = useState<ProcessedStats>({ totalRows: 0, uniqueCustomers: 0, duplicatesMerged: 0 });
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Check local storage or system preference
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('theme');
      if (stored) return stored === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const handleFileSelect = async (file: File) => {
    try {
      const { data, meta } = await parseCSV(file);
      setSourceData(data);
      setSourceHeaders(meta.fields);
      setStep(2);
      
      // Initial empty mapping
      const initialMapping: MappingConfig = {};
      meta.fields.forEach(f => {
          // Very basic string match fallback
          if (f.toLowerCase().includes('email')) initialMapping['Email'] = f;
      });
      setMapping(initialMapping);

    } catch (error) {
      console.error("Error parsing CSV:", error);
      alert("Failed to parse CSV file. Please check the format.");
    }
  };

  const handleAutoMap = async () => {
    setIsAutoMapping(true);
    try {
        const smartMap = await getSmartMapping(sourceHeaders);
        setMapping(prev => ({
            ...prev,
            ...smartMap
        }));
    } catch (e) {
        alert("Auto-map failed. Please map manually.");
    } finally {
        setIsAutoMapping(false);
    }
  };

  const handleUpdateMapping = (field: string, sourceHeader: string) => {
    setMapping((prev) => ({ ...prev, [field]: sourceHeader }));
  };

  const handleProcessData = () => {
    const result = processData(sourceData, mapping);
    setProcessedData(result.processedData);
    setStats(result.stats);
    setStep(3);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 pb-20 transition-colors duration-200">
      
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="bg-blue-600 p-2 rounded-lg text-white">
                    <Layout className="w-6 h-6" />
                </div>
                <div>
                    <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Shopify Migrator</h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">CSV Converter Tool</p>
                </div>
            </div>
            
            <div className="flex items-center gap-6">
              {/* Steps Indicator */}
              <div className="hidden md:flex items-center gap-2 text-sm font-medium">
                  <span className={`flex items-center gap-2 px-3 py-1 rounded-full ${step >= 1 ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'text-slate-400 dark:text-slate-600'}`}>
                      <FileCheck className="w-4 h-4" /> Upload
                  </span>
                  <span className="text-slate-300 dark:text-slate-600">/</span>
                  <span className={`flex items-center gap-2 px-3 py-1 rounded-full ${step >= 2 ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'text-slate-400 dark:text-slate-600'}`}>
                      <Settings className="w-4 h-4" /> Map
                  </span>
                  <span className="text-slate-300 dark:text-slate-600">/</span>
                  <span className={`flex items-center gap-2 px-3 py-1 rounded-full ${step >= 3 ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'text-slate-400 dark:text-slate-600'}`}>
                      <Download className="w-4 h-4" /> Export
                  </span>
              </div>

              {/* Theme Toggle */}
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700 transition-colors"
                title="Toggle Dark Mode"
              >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        
        {step === 1 && (
          <div className="max-w-xl mx-auto mt-10">
             <div className="text-center mb-10">
                 <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-4">Migrate to Shopify in seconds</h2>
                 <p className="text-slate-500 dark:text-slate-400 text-lg">
                     Upload any customer CSV (WooCommerce, Magento, Excel). 
                     We'll format it strictly for Shopify's import requirements.
                 </p>
             </div>
            <FileUpload onFileSelect={handleFileSelect} />
            <div className="mt-8 bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700 text-sm text-slate-500 dark:text-slate-400 shadow-sm">
                <p className="font-semibold text-slate-700 dark:text-slate-200 mb-2">Features:</p>
                <ul className="space-y-2 list-disc pl-5">
                    <li>Automatically splits full names into First/Last</li>
                    <li>Merges duplicate customers by Email</li>
                    <li>Validates and formats Booleans (True/False)</li>
                    <li>Strict schema enforcement</li>
                </ul>
            </div>
          </div>
        )}

        {step === 2 && (
          <MappingInterface 
            sourceHeaders={sourceHeaders}
            mapping={mapping}
            onUpdateMapping={handleUpdateMapping}
            onAutoMap={handleAutoMap}
            isAutoMapping={isAutoMapping}
            onConfirm={handleProcessData}
          />
        )}

        {step === 3 && (
          <DataPreview 
            data={processedData}
            stats={stats}
            onDownload={() => {}}
            onBack={() => setStep(2)}
          />
        )}

      </main>
    </div>
  );
};

export default App;
