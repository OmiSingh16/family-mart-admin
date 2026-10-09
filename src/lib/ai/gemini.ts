const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

export interface ProductSuggestion {
  name: string;
  category: string;
  unit: string;
  description: string;
  mrp: number;
  sellingPrice: number;
}

export async function generateProductInfo(params: {
  labels: string[];
  text: string[];
  objects: string[];
  categories: string[];
}): Promise<ProductSuggestion> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const prompt = `You are helping an Indian kirana (grocery) shop owner add products.

Image analysis:
- Labels: ${params.labels.join(', ')}
- Text found: ${params.text.join(', ')}
- Objects: ${params.objects.join(', ')}

Available categories: ${params.categories.join(', ')}

Based on this, suggest product details for an Indian grocery store.
Return ONLY valid JSON (no markdown, no explanation) in this exact format:
{
  "name": "Product name (e.g., Aashirvaad Atta 5 KG)",
  "category": "One category from the list above",
  "unit": "Unit like 5 KG, 1 L, 500 g",
  "description": "Short 1-line description in simple English",
  "mrp": 320,
  "sellingPrice": 285
}

Be realistic with prices for Indian market.`;

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 500,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('Gemini API error:', error);
    throw new Error('AI suggestion failed');
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) throw new Error('No AI response');

  const cleaned = text.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(cleaned) as ProductSuggestion;

  return parsed;
}