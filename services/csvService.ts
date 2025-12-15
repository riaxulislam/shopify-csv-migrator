import Papa from 'papaparse';
import { CSVRow, MappingConfig, SHOPIFY_FIELDS, ProcessedStats } from '../types';

export const parseCSV = (file: File): Promise<{ data: CSVRow[], meta: { fields: string[] } }> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results: any) => {
        resolve({
          data: results.data as CSVRow[],
          meta: { fields: results.meta.fields || [] }
        });
      },
      error: (error: any) => {
        reject(error);
      }
    });
  });
};

export const generateCSV = (data: CSVRow[]): string => {
  return Papa.unparse(data, {
    columns: [...SHOPIFY_FIELDS], // Force exact order
  });
};

const splitName = (fullName: string): { first: string, last: string } => {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0) return { first: '', last: '' };
  if (parts.length === 1) return { first: parts[0], last: '' };
  const last = parts.pop() || '';
  const first = parts.join(' ');
  return { first, last };
};

const cleanBoolean = (val: string): string => {
  if (!val) return '';
  const v = val.toLowerCase().trim();
  if (['true', 'yes', '1', 'y'].includes(v)) return 'TRUE';
  if (['false', 'no', '0', 'n'].includes(v)) return 'FALSE';
  return ''; // Leave blank if unsure, or default to FALSE depending on strictness. Shopify prefers TRUE/FALSE or blank.
};

export const processData = (
  rawData: CSVRow[], 
  mapping: MappingConfig
): { processedData: CSVRow[], stats: ProcessedStats } => {
  
  const customerMap = new Map<string, CSVRow>();
  let duplicatesMerged = 0;

  rawData.forEach(row => {
    // 1. Extract Email first (Primary Key)
    const emailSourceCol = mapping['Email'];
    let email = emailSourceCol ? row[emailSourceCol]?.trim() : '';
    
    // If no email, we can't really make a valid customer record easily for deduplication, 
    // but we can try Phone? For this strict converter, we'll require a key. 
    // However, migration often includes rows without emails (offline customers). 
    // We will use a fallback ID if email is missing to allow processing, 
    // but Email is the merge key.
    
    const tempId = email || `NO_EMAIL_${Math.random().toString(36).substr(2, 9)}`;

    // 2. Build the Shopify Record
    const newRecord: CSVRow = {};
    
    // Initialize all fields to empty
    SHOPIFY_FIELDS.forEach(f => newRecord[f] = '');

    // 3. Map Fields
    SHOPIFY_FIELDS.forEach(shopifyField => {
      const sourceCol = mapping[shopifyField];
      if (sourceCol && row[sourceCol]) {
        newRecord[shopifyField] = row[sourceCol].trim();
      }
    });

    // 4. Special Handling: Name Splitting
    // If "First Name" is mapped but empty, and we have a source for it that looks like a full name...
    // Actually, usually users map a "Full Name" column to "First Name" in the UI.
    // We check if "Last Name" is empty.
    const sourceFirstNameCol = mapping['First Name'];
    const sourceLastNameCol = mapping['Last Name'];

    // Scenario: User mapped "Full Name" to "First Name" and left "Last Name" unmapped
    if (sourceFirstNameCol && !sourceLastNameCol) {
      const originalValue = row[sourceFirstNameCol];
      if (originalValue) {
        const { first, last } = splitName(originalValue);
        newRecord['First Name'] = first;
        newRecord['Last Name'] = last;
      }
    }

    // 5. Special Handling: Booleans
    newRecord['Accepts Email Marketing'] = cleanBoolean(newRecord['Accepts Email Marketing']);
    newRecord['Accepts SMS Marketing'] = cleanBoolean(newRecord['Accepts SMS Marketing']);
    newRecord['Tax Exempt'] = cleanBoolean(newRecord['Tax Exempt']);

    // 6. Special Handling: Country Code (Simple check, not full ISO conversion for this scope unless requested, keeping it simple as per prompt "Do not guess")
    // Prompt says: "Do NOT guess or fabricate data". So we keep strictly what is mapped.

    // 7. Merge Strategy
    if (email && customerMap.has(email)) {
      duplicatesMerged++;
      const existing = customerMap.get(email)!;
      // Merge: Overwrite empty fields in existing with new data
      SHOPIFY_FIELDS.forEach(field => {
        if (!existing[field] && newRecord[field]) {
          existing[field] = newRecord[field];
        }
      });
      // Append Tags and Notes instead of overwrite
      if (newRecord['Tags']) {
        existing['Tags'] = existing['Tags'] ? `${existing['Tags']}, ${newRecord['Tags']}` : newRecord['Tags'];
      }
      if (newRecord['Note']) {
        existing['Note'] = existing['Note'] ? `${existing['Note']}\n${newRecord['Note']}` : newRecord['Note'];
      }
    } else {
      customerMap.set(email || tempId, newRecord);
    }
  });

  return {
    processedData: Array.from(customerMap.values()),
    stats: {
      totalRows: rawData.length,
      uniqueCustomers: customerMap.size,
      duplicatesMerged
    }
  };
};
