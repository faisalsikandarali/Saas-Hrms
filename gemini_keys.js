/**
 * =========================================================================
 * HREVIA-X (EVIA-X) GEMINI AI COPILOT - API KEYS CONFIGURATION POOL
 * =========================================================================
 * 
 * Yahan aap apni Google Gemini API keys add ya change kar saktay hain.
 * Backend automatic round-robin rotation aur failover perform karta hai:
 * agar aik key ki free-tier quota limit (429) aa jaye to backend automatic
 * agli key par switch ho jata hai without any error or downtime.
 * 
 * Kese istemal karein:
 * 1. Apni Gemini API key https://aistudio.google.com/app/apikey se copy karein.
 * 2. Neechay GEMINI_API_KEYS array mein quotes " " ke andar paste kar dein
 *    (ya root folder mein 'gemini_keys.local.js' bana kar usme paste karein).
 * 3. File save karein — backend foran yeh keys utha lay ga.
 * =========================================================================
 */

const fs = require('fs');
const path = require('path');

let localKeys = [];
let localModel = null;

// Agar local private file mojood ho to wahan se keys uthayen
try {
  const localPath = path.resolve(__dirname, 'gemini_keys.local.js');
  if (fs.existsSync(localPath)) {
    const conf = require(localPath);
    if (conf && Array.isArray(conf.GEMINI_API_KEYS)) {
      localKeys = conf.GEMINI_API_KEYS.filter(k => typeof k === 'string' && k.trim());
    }
    if (conf && conf.GEMINI_MODEL) {
      localModel = conf.GEMINI_MODEL;
    }
  }
} catch (e) {
  // Silent fallback
}

module.exports = {
  // Active Gemini AI model (Recommended: gemini-1.5-flash ya gemini-2.0-flash)
  GEMINI_MODEL: localModel || 'gemini-1.5-flash',

  // Gemini API Keys Pool (Multi-key rotation)
  GEMINI_API_KEYS: localKeys.length > 0 ? localKeys : [
    // Apni Google Gemini API key yahan paste karein:
    "YOUR_GEMINI_API_KEY_HERE"
  ]
};
