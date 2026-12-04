const MAX_PAYLOAD_BYTES = 16 * 1024;
const REQUEST_TIMEOUT_MS = 9000;
const DEFAULT_MODEL = 'gemini-flash-latest';

const CORS_HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: CORS_HEADERS,
    body: JSON.stringify(body),
  };
}

function validatePayload(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return 'Request body must be a JSON object.';
  }

  if (typeof data.monthLabel !== 'string' || !data.monthLabel.trim() || data.monthLabel.length > 40) {
    return 'A valid monthLabel is required.';
  }

  if (typeof data.totalSpending !== 'number' || !Number.isFinite(data.totalSpending) || data.totalSpending <= 0) {
    return 'totalSpending must be a positive number.';
  }

  if (!Number.isInteger(data.transactionCount) || data.transactionCount <= 0) {
    return 'transactionCount must be a positive integer.';
  }

  if (!Array.isArray(data.categories) || data.categories.length === 0 || data.categories.length > 20) {
    return 'categories must be a non-empty array.';
  }

  for (const item of data.categories) {
    if (
      !item ||
      typeof item.category !== 'string' ||
      typeof item.total !== 'number' ||
      !Number.isFinite(item.total) ||
      item.total < 0
    ) {
      return 'Each category item must include a valid category name and numeric total.';
    }
  }

  return null;
}

function buildPrompt(data) {
  const categoryLines = data.categories
    .map(
      (c) =>
        `- ${c.category}: INR ${c.total.toLocaleString('en-IN')} (${c.percentage ?? 0}%, ${c.count ?? 0} txns)`
    )
    .join('\n');

  const momLine =
    typeof data.previousMonthTotal === 'number' && data.previousMonthTotal > 0
      ? `Previous month (${data.previousMonthLabel || 'previous month'}): INR ${data.previousMonthTotal.toLocaleString('en-IN')}. Month-over-month change: ${data.monthOverMonthChangePercent}% (${data.monthOverMonthChangeAmount >= 0 ? '+' : ''}INR ${data.monthOverMonthChangeAmount}).`
      : 'Previous month spending data: Not available.';

  const highestLine = data.highestCategory
    ? `${data.highestCategory.name} (INR ${data.highestCategory.amount.toLocaleString('en-IN')}, ${data.highestCategory.percentage}%)`
    : 'N/A';

  return `You are a practical personal finance assistant for an Indian user of SpendWise.
Analyze ONLY the aggregated monthly spending statistics below. Do NOT invent numbers, dates, or categories that are not provided. Use Indian Rupees (₹ or INR). Avoid treating essential spending (Groceries, Education, Health, Bills & Utilities) as wasteful, and tailor your advice to the actual top categories and patterns.

Month: ${data.monthLabel}
Total spending: INR ${data.totalSpending.toLocaleString('en-IN')}
Transaction count: ${data.transactionCount}
Average per transaction: INR ${(data.averageSpending ?? data.totalSpending / data.transactionCount).toLocaleString('en-IN')}
Highest spending category: ${highestLine}
${momLine}

Category breakdown:
${categoryLines}

Respond strictly as a valid JSON object with this exact shape:
{
  "summary": "A concise 2-3 sentence personalized summary referencing the exact INR figures above.",
  "recommendations": [
    "Practical saving tip 1 referencing actual category figures in INR",
    "Practical saving tip 2 referencing actual spending patterns in INR",
    "Practical saving tip 3 with an actionable budget habit in INR"
  ]
}`;
}

function parseGeminiJson(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return null;
  }

  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (
      parsed &&
      typeof parsed.summary === 'string' &&
      parsed.summary.trim() &&
      Array.isArray(parsed.recommendations)
    ) {
      const tips = parsed.recommendations
        .filter((tip) => typeof tip === 'string' && tip.trim())
        .map((tip) => tip.trim())
        .slice(0, 3);

      if (tips.length > 0) {
        return {
          summary: parsed.summary.trim(),
          recommendations: tips,
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed. Use POST.' });
  }

  const rawBody = event.isBase64Encoded && event.body
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : (event.body || '');
  if (Buffer.byteLength(rawBody, 'utf8') > MAX_PAYLOAD_BYTES) {
    return jsonResponse(413, { error: 'Request payload is too large.' });
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON request body.' });
  }

  const validationError = validatePayload(payload);
  if (validationError) {
    return jsonResponse(400, { error: validationError });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return jsonResponse(503, {
      error:
        'Gemini API key is not configured on the server. Set GEMINI_API_KEY in your local .env or Netlify environment variables.',
    });
  }

  const configuredModel = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
  if (!/^[a-zA-Z0-9._-]+$/.test(configuredModel)) {
    return jsonResponse(500, {
      error: 'Invalid GEMINI_MODEL configuration on the server.',
    });
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    configuredModel
  )}:generateContent`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const geminiResponse = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: buildPrompt(payload) }],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 2048,
          responseMimeType: 'application/json',
        },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!geminiResponse.ok) {
      if (geminiResponse.status === 429) {
        return jsonResponse(429, {
          error: 'Gemini API rate limit reached. Please wait a moment and retry.',
        });
      }
      if (geminiResponse.status === 401 || geminiResponse.status === 403) {
        return jsonResponse(502, {
          error: 'Gemini API authentication failed. Verify GEMINI_API_KEY on the server.',
        });
      }
      if (geminiResponse.status === 404 || geminiResponse.status === 400) {
        return jsonResponse(502, {
          error: `Gemini model "${configuredModel}" rejected the request or is unavailable. Check GEMINI_MODEL.`,
        });
      }
      return jsonResponse(502, {
        error: 'The AI provider returned an upstream error. Please try again shortly.',
      });
    }

    const geminiJson = await geminiResponse.json();
    const rawText =
      geminiJson?.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || '')
        .join('') || '';

    const parsed = parseGeminiJson(rawText);
    if (!parsed) {
      return jsonResponse(502, {
        error: 'Received an unexpected response format from Gemini. Please retry.',
      });
    }

    return jsonResponse(200, {
      summary: parsed.summary,
      recommendations: parsed.recommendations,
      model: configuredModel,
    });
  } catch (error) {
    clearTimeout(timeoutId);
    if (error && error.name === 'AbortError') {
      return jsonResponse(504, {
        error: 'AI request timed out. Please retry in a few seconds.',
      });
    }
    return jsonResponse(502, {
      error: 'Unable to reach the Gemini API due to a network error.',
    });
  }
}
