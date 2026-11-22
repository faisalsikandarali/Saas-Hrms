/**
 * AI Copilot Controller
 * Handles incoming chat messages, resolves user role & organization context,
 * executes role-safe backend data queries, and formats responses via Gemini AI with key rotation.
 */

const aiToolsService = require('../services/ai/aiToolsService');
const { generateGeminiContent } = require('../services/ai/geminiService');
const keyManager = require('../services/ai/geminiKeyManager');
const quotaOptimizer = require('../services/ai/aiQuotaOptimizer');

/**
 * Main chat handler for AI Copilot
 */
exports.handleChatMessage = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: "Message is required."
      });
    }

    const trimmedMsg = message.trim();

    // 1. Resolve calling user context (role, organization, linked employee)
    const context = await aiToolsService.resolveContext(req.user);
    const userName = context.user.name || 'User';
    const userRole = context.role;

    // --- QUOTA SAVER 1: Fast Small-Talk & Greeting Matcher (Zero API Quota Used) ---
    const instantSmallTalk = quotaOptimizer.getInstantSmallTalkReply(trimmedMsg, userName);
    if (instantSmallTalk) {
      return res.status(200).json({
        success: true,
        reply: instantSmallTalk,
        toolUsed: 'instantSmallTalk',
        dataSnapshot: null,
        meta: {
          activeKeys: keyManager.getKeyCount(),
          role: userRole,
          quotaSaved: true,
          reason: 'handled_locally_small_talk'
        }
      });
    }

    // --- QUOTA SAVER 2: Repeated Query Cache (5 min TTL - Zero API Quota Used) ---
    const cachedResponse = quotaOptimizer.getFromCache(req.user.userId, trimmedMsg);
    if (cachedResponse) {
      return res.status(200).json({
        success: true,
        reply: cachedResponse.reply,
        toolUsed: cachedResponse.toolUsed,
        dataSnapshot: cachedResponse.dataSnapshot,
        meta: {
          activeKeys: keyManager.getKeyCount(),
          role: userRole,
          quotaSaved: true,
          fromCache: true
        }
      });
    }

    // 2. Extract potential target name from message (e.g., "Ali ne kitne din...", "check-in for John")
    let targetName = null;
    const nameMatch = trimmedMsg.match(/(?:for|about|employee|of|ne|ka|ki)\s+([A-Za-z]+)/i);
    if (nameMatch && nameMatch[1]) {
      const candidate = nameMatch[1].toLowerCase();
      const skipWords = ['me', 'my', 'mera', 'meri', 'mere', 'all', 'today', 'aj', 'yesterday', 'leave', 'salary'];
      if (!skipWords.includes(candidate)) {
        targetName = nameMatch[1];
      }
    }

    // 3. Smart Intent Detection & Safe Data Tool Execution
    const lower = trimmedMsg.toLowerCase();
    let toolResult = null;
    let toolName = null;

    if (lower.includes('attendance') || lower.includes('check in') || lower.includes('checkin') || 
        lower.includes('checkout') || lower.includes('late') || lower.includes('absent') || 
        lower.includes('hazir') || lower.includes('aya') || lower.includes('aye')) {
      toolName = 'getAttendanceInsights';
      toolResult = await aiToolsService.getAttendanceInsights(context, { targetName, days: 30 });
    } else if (lower.includes('leave') || lower.includes('chutti') || lower.includes('balance') || 
               lower.includes('vacation') || lower.includes('annual') || lower.includes('sick')) {
      toolName = 'getLeaveInsights';
      toolResult = await aiToolsService.getLeaveInsights(context, { targetName });
    } else if (lower.includes('salary') || lower.includes('payroll') || lower.includes('tankhwah') || 
               lower.includes('payslip') || lower.includes('net pay') || lower.includes('deduction')) {
      toolName = 'getPayrollInsights';
      toolResult = await aiToolsService.getPayrollInsights(context, { targetName });
    } else if (lower.includes('company') || lower.includes('total employee') || lower.includes('overview') || 
               lower.includes('department') || lower.includes('headcount') || lower.includes('kitne log')) {
      toolName = 'getCompanyOverview';
      toolResult = await aiToolsService.getCompanyOverview(context);
    }

    // 4. Construct System Instruction with Strict Guardrails
    const orgName = "HREVIA HRMS";

    const systemInstruction = `
You are EVIA-X, an intelligent, helpful, and secure AI HR Assistant embedded in the SaaS HRMS.
You are talking to: "${userName}" (Role: "${userRole}").
Organization Context: Secured multi-tenant environment.

RULES & SECURITY PROTOCOLS:
1. ALWAYS respect Role-Based Access Control:
   - If the user is an 'employee', they can ONLY view their own records (attendance, leaves, personal salary).
   - Never reveal passwords, security tokens, or database internals under any circumstance.
   - If a regular employee asks for someone else's salary or confidential data, politely refuse citing privacy policies.
2. LANGUAGE: Respond naturally in English or friendly Roman Urdu matching the user's inquiry style.
3. FACTUAL ACCURACY: Base your answers ONLY on the provided Database Snapshot data. Do not invent dates or numbers.
4. TONE: Professional, warm, concise, and helpful.
`.trim();

    // 5. Construct the Prompt with Live Database Snapshot
    let promptWithContext = `User Query: "${trimmedMsg}"\n`;
    if (toolResult) {
      promptWithContext += `\n[LIVE DATABASE DATA SNAPSHOT for '${toolName}']:\n${JSON.stringify(toolResult, null, 2)}\n`;
      promptWithContext += `\nPlease answer the user's query clearly and concisely based on the above database records.`;
    } else {
      promptWithContext += `\n(No specific database tool was invoked. Provide a helpful general answer about HREVIA HRMS capabilities: attendance tracking, leave requests, payroll slips, or shift timings).`;
    }

    // 6. Generate AI response using Key-Rotating Gemini Service
    const aiResponse = await generateGeminiContent({
      prompt: promptWithContext,
      systemInstruction,
      history
    });

    // Save to Quota Cache so identical queries within 5 minutes consume 0 API quota
    if (aiResponse.success && aiResponse.text) {
      quotaOptimizer.setInCache(req.user.userId, trimmedMsg, {
        reply: aiResponse.text,
        toolUsed: toolName,
        dataSnapshot: toolResult || null
      });
    }

    return res.status(200).json({
      success: true,
      reply: aiResponse.text,
      toolUsed: toolName,
      dataSnapshot: toolResult || null,
      meta: {
        activeKeys: keyManager.getKeyCount(),
        role: userRole,
        isFallback: !!aiResponse.isFallback
      }
    });

  } catch (error) {
    console.error("❌ AI Copilot Error:", error);
    return res.status(500).json({
      success: false,
      error: "AI Copilot response generating failed.",
      details: error.message
    });
  }
};

/**
 * Health & Configuration check for AI Copilot
 */
exports.getAIStatus = async (req, res) => {
  try {
    const keyCount = keyManager.getKeyCount();
    return res.status(200).json({
      success: true,
      status: keyCount > 0 ? 'online' : 'fallback_mode',
      configuredKeys: keyCount,
      features: [
        'Multi-Account Key Rotation',
        'Automatic 429 Failover',
        'Role-Aware Data Guardrails',
        'Roman Urdu & English Support'
      ]
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
