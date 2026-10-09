import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const GEMINI_MODEL = 'gemini-3.8-flash';
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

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

    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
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
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', errorText);
      return NextResponse.json(
        { error: `Gemini API failed: ${response.status}` },
        { status: 500 }
      );
    }

    const data = await response.json();

    // Check for safety blocks / errors
    if (data.promptFeedback?.blockReason) {
      console.error('Blocked:', data.promptFeedback.blockReason);
      return NextResponse.json(
        { error: 'AI blocked this request' },
        { status: 400 }
      );
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      console.error('No text in Gemini response:', JSON.stringify(data));
      return NextResponse.json(
        { error: 'No AI response' },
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

    // Extract JSON if surrounded by text
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleaned = jsonMatch[0];
    }

    try {
      const suggestion = JSON.parse(cleaned);

      // Validate required fields
      if (!suggestion.name || !suggestion.category) {
        throw new Error('Missing required fields');
      }

      return NextResponse.json({ data: suggestion });
    } catch (parseError) {
      console.error('JSON parse failed. Raw:', text);
      console.error('Cleaned:', cleaned);

      // Fallback: return partial data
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