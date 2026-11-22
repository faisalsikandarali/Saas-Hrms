/**
 * Gemini Multi-Key Rotation & Failover Manager
 * Supports multiple free-tier Gemini API keys.
 * Loads keys from root `gemini_keys.js` as well as environment variables.
 * Rotates keys round-robin and automatically switches to the next key if a rate-limit (429) occurs.
 */

const path = require('path');
const fs = require('fs');

class GeminiKeyManager {
  constructor() {
    this.model = 'gemini-1.5-flash';
    this.keys = this._loadKeys();
    this.currentIndex = 0;
    console.log(`[GeminiKeyManager] Loaded ${this.keys.length} Gemini API Key(s) for rotation (Model: ${this.model}).`);
  }

  _loadKeys() {
    const rawKeys = [];

    // 0. Primary source: check root gemini_keys.js file
    const rootConfigPaths = [
      path.resolve(__dirname, '../../../../gemini_keys.js'),
      path.resolve(process.cwd(), '../gemini_keys.js'),
      path.resolve(process.cwd(), 'gemini_keys.js')
    ];

    for (const p of rootConfigPaths) {
      try {
        if (fs.existsSync(p)) {
          delete require.cache[require.resolve(p)];
          const rootConf = require(p);
          if (rootConf) {
            if (Array.isArray(rootConf.GEMINI_API_KEYS)) {
              rawKeys.push(...rootConf.GEMINI_API_KEYS.filter(k => typeof k === 'string' && k.trim() && !k.includes('YOUR_NEW')));
            }
            if (rootConf.GEMINI_MODEL) {
              this.model = rootConf.GEMINI_MODEL.trim();
            }
          }
          break;
        }
      } catch (err) {
        console.warn(`[GeminiKeyManager] Note reading ${p}:`, err.message);
      }
    }

    // 1. Check GEMINI_API_KEYS env (comma separated: "key1,key2,key3")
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

    if (process.env.GEMINI_MODEL) {
      this.model = process.env.GEMINI_MODEL.trim();
    }

    // Deduplicate
    const uniqueKeys = Array.from(new Set(rawKeys.map(k => k.trim()).filter(Boolean)));
    return uniqueKeys;
  }

  /**
   * Reload keys dynamically (e.g., if gemini_keys.js or .env changes)
   */
  reload() {
    this.keys = this._loadKeys();
    this.currentIndex = 0;
    return this.keys.length;
  }

  /**
   * Get configured model
   */
  getModel() {
    return this.model || 'gemini-1.5-flash';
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
