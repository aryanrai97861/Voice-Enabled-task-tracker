import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ParsedTask } from "@shared/schema";

let geminiClient: GoogleGenerativeAI | null = null;

function getGeminiClient(): GoogleGenerativeAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  console.log("🔑 Checking GEMINI_API_KEY:", apiKey ? `Found (${apiKey.substring(0, 10)}...)` : "NOT FOUND");
  
  if (!apiKey) {
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenerativeAI(apiKey);
  }
  return geminiClient;
}

export async function parseVoiceInput(text: string): Promise<ParsedTask> {
  const genAI = getGeminiClient();
  
  if (!genAI) {
    console.log("⚠️  GEMINI_API_KEY not found - using fallback parsing");
    // Fallback parsing without AI
    return {
      title: text.trim().split(/[.!?]/)[0] || text.trim().substring(0, 100),
      status: "todo",
      priority: "medium",
    };
  }
  
  console.log("✓ Using Gemini AI to parse:", text);

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const prompt = `You are an expert task parsing assistant. Your job is to extract structured information from natural language task descriptions.

CURRENT DATE CONTEXT:
- Today is: ${today.toISOString().split('T')[0]} (${today.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })})
- Tomorrow will be: ${tomorrow.toISOString().split('T')[0]}

TASK: Parse the following natural language input and extract these fields:

1. title (REQUIRED): The main action or task description. Keep it concise and actionable.
   - Remove phrases like "Create a task to", "Remind me to", "I need to"
   - Focus on the core action

2. description (OPTIONAL): Any additional context, details, or notes mentioned

3. priority (REQUIRED): Identify the urgency level from these keywords:
   - "urgent" or "critical" or "asap" or "immediately" → use "urgent"
   - "high priority" or "high" or "important" → use "high"
   - "low priority" or "low" or "minor" or "when possible" → use "low"
   - If not mentioned → use "medium"

4. status (OPTIONAL): Task state - default to "todo" unless explicitly mentioned:
   - "backlog", "todo", "in_progress", "done", "cancelled"

5. dueDate (REQUIRED if date mentioned): Parse any date references into YYYY-MM-DD format:
   - "tomorrow" → ${tomorrow.toISOString().split('T')[0]}
   - "today" → ${today.toISOString().split('T')[0]}
   - "next Monday", "this Friday", etc. → calculate the actual date
   - "in 3 days", "in a week" → calculate from today
   - Ignore time expressions like "morning", "evening", "afternoon" for the date itself
   - If no date mentioned, omit this field

6. tags (OPTIONAL): Extract relevant categories or topics (e.g., ["code-review", "authentication", "pull-request"])

EXAMPLES:
Input: "Create a high priority task to review the pull request for the authentication module by tomorrow evening"
Output: {"title": "Review pull request for authentication module", "priority": "high", "dueDate": "${tomorrow.toISOString().split('T')[0]}", "tags": ["code-review", "authentication", "pull-request"]}

Input: "Remind me to call the client about the proposal next Monday"
Output: {"title": "Call client about proposal", "priority": "medium", "dueDate": "2025-12-08", "tags": ["client", "proposal"]}

Input: "urgent: fix the login bug"
Output: {"title": "Fix login bug", "priority": "urgent", "tags": ["bug", "login"]}

NOW PARSE THIS INPUT:
"${text}"

Return ONLY a valid JSON object with the extracted fields. Do not include markdown, code blocks, or explanations.`;

  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const result = await model.generateContent(prompt);
    const response = result.response;
    const content = response.text();
    
    if (!content) {
      throw new Error("No response from Gemini");
    }

    const parsed = JSON.parse(content);
    
    console.log("✓ Gemini parsed result:", JSON.stringify(parsed, null, 2));
    
    // Ensure we have at least a title
    if (!parsed.title) {
      // If no title was extracted, use the original text as the title
      parsed.title = text.trim().split(/[.!?]/)[0] || text.trim().substring(0, 100);
    }

    return {
      title: parsed.title,
      description: parsed.description || undefined,
      status: parsed.status || "todo",
      priority: parsed.priority || "medium",
      dueDate: parsed.dueDate || undefined,
      tags: parsed.tags || undefined,
    };
  } catch (error) {
    console.error("Gemini parsing error:", error);
    // Fallback: use the text as the title
    return {
      title: text.trim().split(/[.!?]/)[0] || text.trim().substring(0, 100),
      status: "todo",
      priority: "medium",
    };
  }
}
