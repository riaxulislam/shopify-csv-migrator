import { SHOPIFY_FIELDS } from "./types";

export const SHOPIFY_HEADERS = [...SHOPIFY_FIELDS];

export const SAMPLE_MAPPING_PROMPT = `
You are a data mapping assistant. I have a CSV file with the following headers:
{{SOURCE_HEADERS}}

I need to map these to the standard Shopify Customer CSV headers:
{{TARGET_HEADERS}}

Rules:
1. Return a JSON object where keys are the Shopify headers and values are the best matching Source header.
2. If no source header matches a Shopify header, set the value to null.
3. Be intelligent: "Name" or "Full Name" can map to "First Name" (we will handle splitting later). "Cell" can map to "Phone". "Street" can map to "Default Address Address1".
4. Return ONLY valid JSON. No markdown formatting.
`;
