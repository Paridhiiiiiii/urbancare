const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const suggestComplaintDetails = async (description) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are an AI assistant for a society maintenance platform.
    
A resident has submitted this complaint description:
"${description}"

Based on this description, suggest:
1. The most appropriate category from: Plumbing, Electrical, Cleaning, Security, Other
2. The priority level from: Low, Medium, High
3. A one-line reason for your suggestion

Respond ONLY with a valid JSON object, no markdown, no backticks, just pure JSON:
{"category": "...", "priority": "...", "reason": "..."}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Clean any accidental markdown fences
    const cleaned = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);

    // Validate fields
    const validCategories = ['Plumbing', 'Electrical', 'Cleaning', 'Security', 'Other'];
    const validPriorities = ['Low', 'Medium', 'High'];

    return {
      category: validCategories.includes(parsed.category) ? parsed.category : 'Other',
      priority: validPriorities.includes(parsed.priority) ? parsed.priority : 'Low',
      reason: parsed.reason || 'Based on complaint description',
    };
  } catch (err) {
    console.error('Gemini AI error:', err.message);
    // Fallback — don't crash the app
    return {
      category: 'Other',
      priority: 'Low',
      reason: 'AI suggestion unavailable',
    };
  }
};

module.exports = { suggestComplaintDetails };
