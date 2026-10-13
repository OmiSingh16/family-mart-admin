import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Multiple models — fallback chain
const GEMINI_MODELS = [
  'gemini-3.8-flash',
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
];

// =====================================================
// Try a single model with retries
// Returns: { success: boolean, data?: any, error?: string, status?: number }
// =====================================================
async function tryModel(
  model: string,
  body: any,
  apiKey: string,
  maxRetries = 2
): Promise<{
  success: boolean;
  data?: any;
  error?: string;
  status?: number;
}> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[${model}] Attempt ${attempt}/${maxRetries}...`);

      const response = await fetch(`${url}?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      // ✅ Success
      if (response.ok) {
        const data = await response.json();
        console.log(`[${model}] Success on attempt ${attempt}`);
        return { success: true, data };
      }

      // Capture error text ONCE (body can only be read once)
      const errorText = await response.text();
      console.warn(
        `[${model}] Attempt ${attempt} failed (${response.status}):`,
        errorText.slice(0, 200)
      );

      // Retry on 503 / 429
      if (response.status === 503 || response.status === 429) {
        if (attempt < maxRetries) {
          const delay = Math.pow(2, attempt) * 1000; // 2s, 4s
          console.log(`[${model}] Retrying in ${delay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }
      }

      // Non-retryable error — return immediately
      return {
        success: false,
        error: errorText,
        status: response.status,
      };
    } catch (error: any) {
      console.error(`[${model}] Attempt ${attempt} threw:`, error);

      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else {
        return {
          success: false,
          error: error.message ?? 'Network error',
          status: 500,
        };
      }
    }
  }

  return {
    success: false,
    error: 'All retries exhausted',
    status: 503,
  };
}

// =====================================================
// Try all models in sequence until one succeeds
// =====================================================
async function callGeminiWithFallback(
  body: any,
  apiKey: string
): Promise<{
  success: boolean;
  data?: any;
  error?: string;
  status?: number;
}> {
  let lastError: any = null;

  for (const model of GEMINI_MODELS) {
    const result = await tryModel(model, body, apiKey, 2);

    if (result.success) {
      return result;
    }

    // If error is non-retryable (400, 401, 403), stop trying other models
    if (
      result.status === 400 ||
      result.status === 401 ||
      result.status === 403
    ) {
      return result;
    }

    lastError = result;
    console.warn(`[${model}] Failed, trying next model...`);
  }

  return (
    lastError ?? {
      success: false,
      error: 'All Gemini models failed',
      status: 503,
    }
  );
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY not configured' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { imageUrl, categories } = body;

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Image URL required' },
        { status: 400 }
      );
    }

    // Fetch image → base64
    const imageRes = await fetch(imageUrl);
    if (!imageRes.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch image' },
        { status: 400 }
      );
    }

    const imageBuffer = await imageRes.arrayBuffer();
    const base64Image = Buffer.from(imageBuffer).toString('base64');
    const mimeType = imageRes.headers.get('content-type') ?? 'image/jpeg';

    const categoryList = (categories ?? []).join(', ');

    const prompt = `You are helping an Indian kirana (grocery) shop owner add a product.

Look at this product image carefully and identify:
1. What product is it? (brand, type, quantity visible)
2. What category does it belong to?
3. What is the unit/size?

Available categories: ${categoryList}

Return ONLY valid JSON (no markdown, no explanation) in this exact format:
{"name":"Product name","category":"Category","unit":"Unit","description":"Short desc","mrp":320,"sellingPrice":285}

Rules:
- Include brand name if visible
- Include quantity if visible
- Realistic Indian prices
- Description under 80 characters
- Category from the list above`;

    const geminiBody = {
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64Image,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 2000,
        responseMimeType: 'application/json',
      },
    };

    // ✅ Try all models with fallback
    const result = await callGeminiWithFallback(geminiBody, apiKey);

    if (!result.success) {
      console.error('All Gemini models failed:', result.error);

      return NextResponse.json(
        {
          error:
            'AI is currently experiencing high demand. Please try again in a moment or fill details manually.',
        },
        { status: 503 }
      );
    }

    const data = result.data;

    // Check for safety blocks
    if (data.promptFeedback?.blockReason) {
      console.error('Blocked:', data.promptFeedback.blockReason);
      return NextResponse.json(
        { error: 'AI blocked this request. Please fill manually.' },
        { status: 400 }
      );
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      console.error('No text in response:', JSON.stringify(data).slice(0, 500));
      return NextResponse.json(
        { error: 'No AI response. Try again or fill manually.' },
        { status: 500 }
      );
    }

    // Log for debugging
    console.log('=== GEMINI RESPONSE ===');
    console.log(text);
    console.log('=== END ===');

    // Clean response
    let cleaned = text
      .replace(/```json\s*/gi, '')
      .replace(/```\s*/g, '')
      .trim();

    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleaned = jsonMatch[0];
    }

    try {
      const suggestion = JSON.parse(cleaned);

      if (!suggestion.name || !suggestion.category) {
        throw new Error('Missing required fields');
      }

      return NextResponse.json({ data: suggestion });
    } catch (parseError) {
      console.error('JSON parse failed. Raw:', text);
      return NextResponse.json(
        {
          error:
            'AI returned incomplete data. Please try again or fill manually.',
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Gemini route error:', error);
    return NextResponse.json(
      { error: 'AI suggestion failed' },
      { status: 500 }
    );
  }
}