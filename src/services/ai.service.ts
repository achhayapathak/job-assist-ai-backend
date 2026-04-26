import { GoogleGenAI } from '@google/genai';
import logger from '../utils/logger';

export interface OptimizedResume {
  targetCompany?: string;
  targetRole?: string;
  name: string;
  contactInfo: string;
  summary: string;
  education: {
    institution: string;
    date: string;
    degree: string;
  }[];
  experience: {
    company: string;
    date: string;
    role: string;
    location: string;
    bullets: string[];
  }[];
  projects: {
    name: string;
    date: string;
    description: string;
    bullets: string[];
  }[];
  skills: {
    category: string;
    items: string;
  }[];
}

export const optimizeResume = async (resumeText: string, jobDescription: string): Promise<OptimizedResume> => {
  const startTime = Date.now();
  logger.info('Starting resume optimization with AI');

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const error = new Error('GEMINI_API_KEY is not defined');
    logger.error(error.message);
    throw error;
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
You are an expert technical recruiter and resume writer. Your task is to optimize the provided resume for ATS and tailor it to the provided job description.

Crucial Constraints:
1. DO NOT be overly creative. Strictly adhere to the original resume's facts, timeline, and content. Do not invent any new experiences, skills, or metrics. Add skills if you find the user has a similar skills which is relevant to the job post but not explicitly mentioned in the resume.
2. Add a sense of personalization by highlighting the candidate's existing skills and experiences that align best with the job description. 
3. Make the resume sound impactful by maximizing the use of strong action verbs and quantifying achievements where possible based ONLY on the original resume.
4. Ensure all links (GitHub, LinkedIn, personal portfolio, project URLs, etc.) from the original resume are properly extracted and preserved. Include them in the contactInfo or project URLs.
5. The resume content must be concise enough to fit on exactly 1 page. Limit the number of bullet points in experience and projects to only the most highly relevant ones.

Job Description:
${jobDescription}

Original Resume:
${resumeText}

Return the optimized resume strictly as a JSON object matching this schema:
{
  "targetCompany": "Extracted Company Name",
  "targetRole": "Extracted Job Title",
  "name": "Full Name",
  "contactInfo": "Phone | Email | LinkedIn URL | GitHub URL",
  "summary": "Impactful and personalized professional summary...",
  "education": [
    {
      "institution": "University Name",
      "date": "Month Year - Month Year",
      "degree": "Degree Name • CGPA • Coursework"
    }
  ],
  "experience": [
    {
      "company": "Company Name",
      "date": "Month Year - Month Year",
      "role": "Job Title",
      "location": "City, State / Remote",
      "bullets": ["Impactful achievement 1", "Impactful achievement 2"]
    }
  ],
  "projects": [
    {
      "name": "Project Name - URL",
      "date": "Month Year - Month Year",
      "description": "Short project description | Tech Stack",
      "bullets": ["Impactful achievement 1", "Impactful achievement 2"]
    }
  ],
  "skills": [
    {
      "category": "Skill Category (e.g., Languages & Frameworks)",
      "items": "Comma-separated list of skills"
    }
  ]
}
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      }
    });

    if (!response.text) {
      throw new Error("No text in response");
    }

    const result = JSON.parse(response.text) as OptimizedResume;
    logger.info('Successfully optimized resume', { durationMs: Date.now() - startTime });
    return result;
  } catch (error) {
    logger.error('Error in AI optimization:', { error, durationMs: Date.now() - startTime });
    throw new Error('Failed to optimize resume');
  }
};
