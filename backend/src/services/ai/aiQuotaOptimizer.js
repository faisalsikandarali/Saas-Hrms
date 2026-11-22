/**
 * AI Quota Optimizer & Intelligent Response Cache
 * Saves Gemini API quota by:
 * 1. Handling common small-talk (hey, hello, salam, thanks, who are you) locally with zero API calls.
 * 2. Caching recent queries (5 min TTL) to avoid wasting quota on repeated questions.
 * 3. Blocking empty, single-character, or spam queries from consuming tokens.
 */

class AIQuotaOptimizer {
  constructor() {
    this.cache = new Map(); // Key: `${userId}_${normalizedMessage}` -> { reply, toolUsed, timestamp }
    this.CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes cache
  }

  /**
   * Normalize input for matching (lowercase, trim, remove excessive spaces and punctuation)
   */
  normalize(text) {
    return (text || '')
      .toLowerCase()
      .trim()
      .replace(/[?!.,;:]+$/, '')
      .replace(/\s+/g, ' ');
  }

  /**
   * Fast-path: Check for small talk / greetings / trivial inquiries
   * Returns instant response string, or null if query requires live database/AI logic.
   */
  getInstantSmallTalkReply(message, userName = 'User') {
    const clean = this.normalize(message);

    // 1. Very short / single letter / punctuation
    if (clean.length <= 2) {
      return "Jee farmayein! Main EVIA-X hoon. Aap attendance, leaves, ya salary ke mutaliq pooch saktay hain.";
    }

    // 2. Greetings
    const greetingMatches = [
      'hey', 'hello', 'hi', 'salam', 'assalam', 'assalam o alaikum', 'assalam alaikum',
      'aoa', 'helo', 'hy', 'hola', 'hey evia', 'hello evia', 'hi evia', 'salam evia'
    ];
    if (greetingMatches.includes(clean)) {
      return `Walaikum Assalam ${userName}! Main EVIA-X hoon. Aaj main aapki attendance, leave balance, ya HR records mein kis tarah madad kar sakta hoon?`;
    }

    // 3. Status / How are you
    const howAreYouMatches = [
      'how are you', 'how r u', 'kaise ho', 'kese ho', 'kya hal hai', 'kya haal hai',
      'hal chal', 'theek ho', 'thik ho', 'are you ok'
    ];
    if (howAreYouMatches.includes(clean)) {
      return "Alhamdulillah, main bilkul theek aur active hoon! Aap batayein, aaj kis employee ya personal record ke baare mein maloomat chahiye?";
    }

    // 4. Identity / Who are you
    const identityMatches = [
      'who are you', 'who r u', 'what is your name', 'whats your name', 'ap kon ho',
      'tum kon ho', 'aap kon hain', 'naam kya hai', 'introduce yourself', 'taruf'
    ];
    if (identityMatches.includes(clean)) {
      return "Mera naam EVIA-X hai — HREVIA HRMS ka AI HR Copilot. Main aapko live attendance check-in/out, remaining leaves, shift status, aur payroll analytics provide karta hoon.";
    }

    // 5. Thanks / Gratitude
    const thanksMatches = [
      'thanks', 'thank you', 'thx', 'shukriya', 'bohot shukriya', 'meherbani',
      'jazakallah', 'great', 'zabardast', 'good'
    ];
    if (thanksMatches.includes(clean)) {
      return "Bohot shukriya! Agar aapko koi aur maloomat chahiye ho to be-jijhak poochhein. Main hamesha available hoon!";
    }

    // 6. Farewell
    const byeMatches = [
      'bye', 'goodbye', 'good bye', 'see you', 'allah hafiz', 'khuda hafiz', 'tata'
    ];
    if (byeMatches.includes(clean)) {
      return "Allah Hafiz! Apna khayal rakhein aur agar mazeed zaroorat ho to dobara rabta karein.";
    }

    // 7. Testing prompt
    if (clean === 'test' || clean === 'testing' || clean === 'ping') {
      return "✅ EVIA-X AI Copilot bilkul live aur operational hai! Multi-key rotation aur secure database tools active hain.";
    }

    return null; // Not a small-talk query -> Proceed to full DB + Gemini pipeline
  }

  /**
   * Check cache for repeated query within TTL
   */
  getFromCache(userId, message) {
    const key = `${userId}_${this.normalize(message)}`;
    const cached = this.cache.get(key);

    if (cached) {
      const age = Date.now() - cached.timestamp;
      if (age < this.CACHE_TTL_MS) {
        console.log(`[AIQuotaOptimizer] Cache HIT for query: "${message}" (Age: ${Math.round(age/1000)}s) -> Zero API Quota Used!`);
        return cached;
      } else {
        this.cache.delete(key);
      }
    }
    return null;
  }

  /**
   * Save query response to cache
   */
  setInCache(userId, message, data) {
    // Keep cache size bounded (max 500 entries)
    if (this.cache.size > 500) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }

    const key = `${userId}_${this.normalize(message)}`;
    this.cache.set(key, {
      ...data,
      timestamp: Date.now()
    });
  }

  /**
   * Clear cache if needed
   */
  clear() {
    this.cache.clear();
  }
}

const quotaOptimizer = new AIQuotaOptimizer();
module.exports = quotaOptimizer;
