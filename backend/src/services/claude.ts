import { GoogleGenerativeAI } from '@google/generative-ai';
import { IReviewFeedback } from '../models/Review';
import dotenv from 'dotenv'

dotenv.config()

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const PROMPT_TEMPLATE = (language: string, code: string) => `
You are an expert code reviewer. Analyze the following ${language} code and respond ONLY with a valid JSON object — no markdown, no explanation, nothing else.

JSON structure:
{
  "bugs": ["bug description 1"],
  "security": ["security issue 1"],
  "performance": ["performance tip 1"],
  "bestPractices": ["best practice suggestion 1"],
  "summary": "2-3 sentence overall assessment",
  "score": 75
}

Rules:
- Each array: 1-5 items. Empty array [] if no issues in that category.
- score: integer 0-100 representing overall code quality.
- Be specific and actionable. Reference line numbers or variable names when possible.
- Output ONLY the JSON object. No text before or after.

Code to review:
\`\`\`${language}
${code}
\`\`\`
`;

export const reviewCode = async (
  code: string,
  language: string
): Promise<IReviewFeedback> => {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const result = await model.generateContent(PROMPT_TEMPLATE(language, code));
  const raw = result.response.text();

  try {
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned) as IReviewFeedback;

    if (
      !Array.isArray(parsed.bugs) ||
      !Array.isArray(parsed.security) ||
      !Array.isArray(parsed.performance) ||
      !Array.isArray(parsed.bestPractices) ||
      typeof parsed.summary !== 'string' ||
      typeof parsed.score !== 'number'
    ) {
      throw new Error('Invalid feedback structure');
    }

    return parsed;
  } catch {
    throw new Error('Failed to parse AI response. Please try again.');
  }
};
