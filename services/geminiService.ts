import { GoogleGenAI, Type } from "@google/genai";
import { SHOPIFY_HEADERS } from "../constants";
import { MappingConfig } from "../types";

export const getSmartMapping = async (sourceHeaders: string[]): Promise<MappingConfig> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // We use a schematic generation to ensure strictly typed JSON output
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
        I have a CSV with these headers: ${JSON.stringify(sourceHeaders)}.
        I need to map them to these Shopify Customer fields: ${JSON.stringify(SHOPIFY_HEADERS)}.
        
        Provide a mapping object where the key is the Shopify field and the value is the EXACT string from the source headers provided.
        If a Shopify field has no corresponding match in the source, do not include it in the object (or set to null/empty string).
        
        Common logic: 
        - "Name" or "Customer Name" -> Map to "First Name" (the system will handle splitting).
        - "Postcode" -> "Default Address Zip".
        - "State" -> "Default Address Province Code".
        - "Cell", "Mobile" -> "Phone".
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          description: "Mapping of Shopify fields to Source CSV headers",
          properties: SHOPIFY_HEADERS.reduce((acc, field) => {
            acc[field] = { type: Type.STRING, nullable: true };
            return acc;
          }, {} as Record<string, any>),
        },
      },
    });

    const text = response.text;
    if (!text) return {};
    
    const mapping = JSON.parse(text);
    
    // Clean up nulls to empty strings for the UI
    const cleanMapping: MappingConfig = {};
    SHOPIFY_HEADERS.forEach(header => {
      cleanMapping[header] = mapping[header] || "";
    });

    return cleanMapping;

  } catch (error) {
    console.error("Gemini Mapping Error:", error);
    // Fallback: return empty mapping
    const emptyMapping: MappingConfig = {};
    SHOPIFY_HEADERS.forEach(h => emptyMapping[h] = "");
    return emptyMapping;
  }
};
