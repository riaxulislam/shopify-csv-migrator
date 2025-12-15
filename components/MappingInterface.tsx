import React from 'react';
import { SHOPIFY_FIELDS, MappingConfig } from '../types';
import { ArrowRight, Sparkles } from 'lucide-react';
import SearchableSelect from './SearchableSelect';

interface MappingInterfaceProps {
  sourceHeaders: string[];
  mapping: MappingConfig;
  onUpdateMapping: (field: string, sourceHeader: string) => void;
  onAutoMap: () => void;
  isAutoMapping: boolean;
  onConfirm: () => void;
}

const MappingInterface: React.FC<MappingInterfaceProps> = ({
  sourceHeaders,
  mapping,
  onUpdateMapping,
  onAutoMap,
  isAutoMapping,
  onConfirm
}) => {
  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Map Columns</h2>
          <p className="text-slate-500 dark:text-slate-400">Match your file's headers to Shopify's requirements.</p>
        </div>
        <button
          onClick={onAutoMap}
          disabled={isAutoMapping}
          className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-5 py-2.5 rounded-lg font-medium hover:shadow-lg hover:shadow-indigo-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isAutoMapping ? (
            <span className="animate-pulse">Analyzing Headers...</span>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Smart Auto-Map</span>
            </>
          )}
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-visible">
        <div className="grid grid-cols-[1fr,auto,1fr] gap-4 p-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300 text-sm uppercase tracking-wider">
          <div>Shopify Field (Target)</div>
          <div className="px-4"></div>
          <div>Your CSV Header (Source)</div>
        </div>
        
        <div className="max-h-[65vh] overflow-y-auto pb-20">
          {SHOPIFY_FIELDS.map((field) => (
            <div key={field} className="grid grid-cols-[1fr,auto,1fr] gap-4 p-4 border-b border-slate-100 dark:border-slate-700 items-center hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
              <div className="flex flex-col">
                <span className="font-medium text-slate-800 dark:text-slate-200">{field}</span>
                {field === 'Email' && <span className="text-xs text-amber-600 dark:text-amber-500 font-medium">Required for deduplication</span>}
              </div>
              
              <ArrowRight className="text-slate-300 dark:text-slate-600 w-5 h-5" />
              
              <div className="w-full">
                <SearchableSelect 
                  options={sourceHeaders}
                  value={mapping[field] || ''}
                  onChange={(val) => onUpdateMapping(field, val)}
                  placeholder="Search or Select..."
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          onClick={onConfirm}
          className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium text-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30 dark:shadow-blue-900/20"
        >
          Convert & Preview Data
        </button>
      </div>
    </div>
  );
};

export default MappingInterface;
