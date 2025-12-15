export interface CSVRow {
  [key: string]: string;
}

export type MappingConfig = {
  [shopifyField: string]: string; // Maps Shopify Field Name -> Source CSV Header Name
};

export interface ProcessedStats {
  totalRows: number;
  uniqueCustomers: number;
  duplicatesMerged: number;
}

export const SHOPIFY_FIELDS = [
  "First Name",
  "Last Name",
  "Email",
  "Accepts Email Marketing",
  "Default Address Company",
  "Default Address Address1",
  "Default Address Address2",
  "Default Address City",
  "Default Address Province Code",
  "Default Address Country Code",
  "Default Address Zip",
  "Default Address Phone",
  "Phone",
  "Accepts SMS Marketing",
  "Tags",
  "Note",
  "Tax Exempt"
] as const;

export type ShopifyFieldType = typeof SHOPIFY_FIELDS[number];
