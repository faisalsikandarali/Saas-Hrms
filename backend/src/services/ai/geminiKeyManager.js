/**
 * Gemini Multi-Key Rotation & Failover Manager
 * Supports multiple free-tier Gemini API keys.
 * Rotates keys round-robin and automatically switches to the next key if a rate-limit (429) occurs.
 */

class GeminiKeyManager {
  constructor() {
    this.keys = this._loadKeys();
    this.currentIndex = 0;
    console.log(`[GeminiKeyManager] Loaded ${this.keys.length} Gemini API Key(s) for rotation.`);
  }

  _loadKeys() {
    const rawKeys = [];

    // 1. Check GEMINI_API_KEYS (comma separated: "key1,key2,key3")
    if (process.env.GEMINI_API_KEYS) {
      const split = process.env.GEMINI_API_KEYS.split(',').map(k => k.trim()).filter(Boolean);
      rawKeys.push(...split);
    }

    // 2. Check individual numbered env keys (GEMINI_KEY_1, GEMINI_KEY_2, etc.)
    for (let i = 1; i <= 20; i++) {
      const key = process.env[`GEMINI_KEY_${i}`];
      if (key && key.trim()) {
        rawKeys.push(key.trim());
      }
    }

    // 3. Fallback to standard GEMINI_API_KEY
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()) {
      rawKeys.push(process.env.GEMINI_API_KEY.trim());
    }

    // Deduplicate
    const uniqueKeys = Array.from(new Set(rawKeys));
    return uniqueKeys;
  }

  /**
   * Reload keys dynamically (e.g., if .env changes)
   */
  reload() {
    this.keys = this._loadKeys();
    this.currentIndex = 0;
    return this.keys.length;
  }

  /**
   * Get next key in round-robin sequence
   */
  getNextKey() {
    if (this.keys.length === 0) {
      return null;
    }
    const key = this.keys[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.keys.length;
    return key;
  }

  /**
   * Get total available keys
   */
  getKeyCount() {
    return this.keys.length;
  }
}

const keyManager = new GeminiKeyManager();
module.exports = keyManager;
