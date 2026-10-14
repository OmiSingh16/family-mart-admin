import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;


const OPENROUTER_MODEL = 'deepseek/deepseek-v4.1-flash';

// =====================================================
// 🔧 OpenRouter API endpoint (DON'T CHANGE)
// =====================================================
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// =====================================================
// Retry helper — handles 503/429 errors
// =====================================================
async function callOpenRouter(
  body: any,
  apiKey: string,
  maxRetries = 3
): Promise<{
  success: boolean;
  data?: any;
  error?: string;
  status?: number;
}> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(
        `[${OPENROUTER_MODEL}] Attempt ${attempt}/${maxRetries}...`
      );

      const response = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 🔑 API key from .env.local
          Authorization: `Bearer ${apiKey}`,
          // Optional headers (OpenRouter recommends)
          'HTTP-Referer': 'https://family-mart-admin.vercel.app',
          'X-Title': 'Family Mart Admin',
        },
        body: JSON.stringify(body),
      });

      // ✅ Success
      if (response.ok) {
        const data = await response.json();
        console.log(`[${OPENROUTER_MODEL}] Success on attempt ${attempt}`);
        return { success: true, data };
      }

      // ❌ Error — capture text once
      const errorText = await response.text();
      console.warn(
        `[${OPENROUTER_MODEL}] Attempt ${attempt} failed (${response.status}):`,
        errorText.slice(0, 300)
      );

      // Retry on 503 (busy), 429 (rate limit), 502 (bad gateway)
      if (
        response.status === 503 ||
        response.status === 429 ||
        response.status === 502
      ) {
        if (attempt < maxRetries) {
          // Exponential backoff: 2s, 4s, 8s
          const delay = Math.pow(2, attempt) * 1000;
          console.log(`Retrying in ${delay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }
      }

      // Non-retryable error
      return {
        success: false,
        error: errorText,
        status: response.status,
      };
    } catch (error: any) {
      console.error(
        `[${OPENROUTER_MODEL}] Attempt ${attempt} threw:`,
        error
      );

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
// MAIN POST HANDLER
// =====================================================
export async function POST(request: NextRequest) {
  try {
    // =====================================================
    // 🔑 GET API KEY from .env.local
    // =====================================================
    // .env.local mein yeh add karo:
    // OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxxxxx
    // =====================================================
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      console.error('OPENROUTER_API_KEY not configured in .env.local');
      return NextResponse.json(
        {
          error:
            'AI service not configured. Please contact administrator.',
        },
        { status: 500 }
      );
    }

    // =====================================================
    // Parse request body
    // =====================================================
    const body = await request.json();
    const { imageUrl, categories } = body;

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Image URL required' },
        { status: 400 }
      );
    }

    // =====================================================
    // Fetch image → base64
    // =====================================================
    console.log('Fetching image:', imageUrl);
    const imageRes = await fetch(imageUrl);

    if (!imageRes.ok) {
      console.error('Image fetch failed:', imageRes.status);
      return NextResponse.json(
        { error: 'Failed to fetch image' },
        { status: 400 }
      );
    }

    const imageBuffer = await imageRes.arrayBuffer();
    const base64Image = Buffer.from(imageBuffer).toString('base64');
    const mimeType = imageRes.headers.get('content-type') ?? 'image/jpeg';

    // =====================================================
    // Build prompt
    // =====================================================
    const categoryList = (categories ?? []).join(', ');

    const prompt = `You are helping an Indian kirana (grocery) shop owner add a product.

Look at this product image carefully and identify:
1. What product is it? (brand, type, quantity visible)
2. What category does it belong to?
3. What is the unit/size?

Available categories: ${categoryList}

Return ONLY valid JSON (no markdown, no explanation, no code blocks) in this exact format:
{"name":"Product name","category":"Category","unit":"Unit","description":"Short desc","mrp":320,"sellingPrice":285}

Rules:
- Include brand name if visible (e.g., "Amul", "Tata", "Parle", "Aashirvaad")
- Include quantity/size (e.g., "5 KG", "1 L", "500 g")
- Suggest realistic Indian market prices
- Keep description under 80 characters
- Category MUST be from the provided list
- If unsure, still make a reasonable guess

Examples:
{"name":"Aashirvaad Atta 5 KG","category":"Atta / Rice / Dal","unit":"5 KG","description":"Whole wheat chakki fresh atta","mrp":320,"sellingPrice":285}
{"name":"Amul Gold Milk 1 L","category":"Dairy","unit":"1 L","description":"Full cream homogenised milk","mrp":68,"sellingPrice":66}`;

    // =====================================================
    // OpenRouter request body
    // Format: OpenAI-compatible chat completions
    // =====================================================
    const openRouterBody = {
      model: OPENROUTER_MODEL,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: prompt,
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      // Response format — strict JSON
      response_format: { type: 'json_object' },
      temperature: 0.2,
      max_tokens: 2000,
    };

    // =====================================================
    // Call OpenRouter with retry
    // =====================================================
    const result = await callOpenRouter(openRouterBody, apiKey, 3);

    if (!result.success) {
      console.error('OpenRouter failed:', result.error);

      return NextResponse.json(
        {
          error:
            'AI is currently experiencing high demand. Please try again in a moment or fill details manually.',
        },
        { status: 503 }
      );
    }

    const data = result.data;

    // =====================================================
    // Extract text from OpenRouter response
    // =====================================================
    const text = data.choices?.[0]?.message?.content;

    if (!text) {
      console.error(
        'No text in OpenRouter response:',
        JSON.stringify(data).slice(0, 500)
      );
      return NextResponse.json(
        { error: 'No AI response. Try again or fill manually.' },
        { status: 500 }
      );
    }

    // =====================================================
    // Log for debugging
    // =====================================================
    console.log('=== AI RESPONSE ===');
    console.log(text);
    console.log('=== END ===');

    // =====================================================
    // Clean response — remove markdown code blocks if any
    // =====================================================
    let cleaned = text
      .replace(/```json\s*/gi, '')
      .replace(/```\s*/g, '')
      .trim();

    // Extract JSON object if surrounded by text
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleaned = jsonMatch[0];
    }

    // =====================================================
    // Parse JSON
    // =====================================================
    try {
      const suggestion = JSON.parse(cleaned);

      // Validate required fields
      if (!suggestion.name || !suggestion.category) {
        throw new Error('Missing required fields');
      }

      console.log('✅ AI suggestion parsed successfully');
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
    console.error('AI route error:', error);
    return NextResponse.json(
      { error: 'AI suggestion failed' },
      { status: 500 }
    );
  }
}