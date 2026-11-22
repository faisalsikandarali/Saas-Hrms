/**
 * Gemini AI Client with Multi-Key Failover
 * Connects to Gemini API endpoints and retries with next key on rate limit (429/RESOURCE_EXHAUSTED).
 */

const keyManager = require('./geminiKeyManager');

const GEMINI_MODELS = [
  'gemini-3.8-flash',
  'gemini-2.5-flash',
  'gemini-1.5-flash'
];

/**
 * Execute Gemini REST request with automatic key rotation and retry on 429
 */
async function generateGeminiContent({ prompt, systemInstruction, history = [], attempt = 0 }) {
  const totalKeys = keyManager.getKeyCount();

  // If no keys configured, provide a structured rule-based response so demo doesn't fail
  if (totalKeys === 0) {
    return {
      success: true,
      text: "Note: Gemini API Key not configured in .env. Please set GEMINI_API_KEYS or GEMINI_API_KEY to enable live AI responses. (Running in rule-based fallback mode).",
      isFallback: true
    };
  }

  // Safety circuit breaker: don't loop more than total keys available
  if (attempt >= totalKeys) {
    throw new Error(`All ${totalKeys} Gemini API keys are currently rate-limited (HTTP 429). Please try again in a few moments.`);
  }

  const apiKey = keyManager.getNextKey();
  const model = keyManager.getModel() || process.env.GEMINI_MODEL || GEMINI_MODELS[2];
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  // Prepare contents array with conversation history
  const contents = [];
  
  if (history && history.length > 0) {
    // Only take last 8 messages for context window efficiency
    const recentHistory = history.slice(-8);
    for (const msg of recentHistory) {
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      });
    }
  }

  // Add the current user query
  contents.push({
    role: 'user',
    parts: [{ text: prompt }]
  });

  const requestBody = {
    contents,
    generationConfig: {
      temperature: 0.2, // Low temperature for high factual accuracy in HR queries
      maxOutputTokens: 1024,
      topP: 0.95
    }
  };

  if (systemInstruction) {
    requestBody.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(10000)
    });

    // Handle Rate Limiting (429) or Service Overload (503) -> Rotate and retry!
    if (response.status === 429 || response.status === 503) {
      console.warn(`[GeminiService] Key received HTTP ${response.status}. Rotating to next key (attempt ${attempt + 1}/${totalKeys})...`);
      return await generateGeminiContent({ prompt, systemInstruction, history, attempt: attempt + 1 });
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[GeminiService] API error (HTTP ${response.status}):`, errorText);

      // Check if error message indicates quota exhaustion
      if (errorText.includes('RESOURCE_EXHAUSTED') || errorText.includes('quota') || response.status === 403) {
        console.warn(`[GeminiService] Quota exhausted on key. Rotating to next key (attempt ${attempt + 1}/${totalKeys})...`);
        return await generateGeminiContent({ prompt, systemInstruction, history, attempt: attempt + 1 });
      }

      throw new Error(`Gemini API returned error: ${response.statusText}`);
    }

    const data = await response.json();
    const candidate = data.candidates?.[0];
    const generatedText = candidate?.content?.parts?.[0]?.text;

    if (!generatedText) {
      return {
        success: false,
        text: "Maaf kijiye, main is sawal ka jawab generate nahi kar saka. Please dobara poochhein."
      };
    }

    return {
      success: true,
      text: generatedText.trim(),
      keyIndex: keyManager.currentIndex
    };
  } catch (error) {
    // If network error or connection refused, try next key if attempts left
    if (attempt + 1 < totalKeys && (error.name === 'FetchError' || error.message.includes('fetch failed'))) {
      console.warn(`[GeminiService] Network/Fetch error. Trying next key (attempt ${attempt + 1}/${totalKeys})...`);
      return await generateGeminiContent({ prompt, systemInstruction, history, attempt: attempt + 1 });
    }
    throw error;
  }
}

module.exports = {
  generateGeminiContent,
  GEMINI_MODELS
};
