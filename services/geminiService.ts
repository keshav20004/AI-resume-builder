import { GoogleGenAI, Type } from "@google/genai";
import { ResumeData } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const resumeSchema = {
    type: Type.OBJECT,
    properties: {
        personalDetails: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING },
                email: { type: Type.STRING },
                phone: { type: Type.STRING },
                location: { type: Type.STRING },
                link: { type: Type.STRING, description: "URL to LinkedIn or portfolio" }
            },
            required: ["name", "email", "phone", "location", "link"]
        },
        summary: { type: Type.STRING, description: "A 2-3 sentence professional summary." },
        experiences: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    company: { type: Type.STRING },
                    role: { type: Type.STRING },
                    duration: { type: Type.STRING, description: "e.g., 'Jan 2020 - Present'" },
                    description: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["company", "role", "duration", "description"]
            }
        },
        projects: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    duration: { type: Type.STRING, description: "e.g., 'Jan 2023 - Mar 2023'" },
                    technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                    description: { type: Type.ARRAY, items: { type: Type.STRING } },
                    link: { type: Type.STRING, description: "URL to the project repository or live demo" }
                },
                required: ["name", "duration", "technologies", "description"]
            }
        },
        educations: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    institution: { type: Type.STRING },
                    degree: { type: Type.STRING },
                    duration: { type: Type.STRING }
                },
                required: ["institution", "degree", "duration"]
            }
        },
        skills: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: ["personalDetails", "summary", "experiences", "projects", "educations", "skills"]
};

export async function parseResumeText(resumeText: string): Promise<ResumeData> {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Your task is to parse the following resume text and structure it into a JSON object. It is crucial that you do not remove, summarize, or alter any of the original content. Every detail, including all bullet points and descriptions, must be preserved exactly as it appears in the text. Your only job is to fit the raw text into the provided JSON schema without losing any information. Resume Text: """${resumeText}"""`,
        config: {
            responseMimeType: "application/json",
            responseSchema: resumeSchema
        }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as ResumeData;
}

export async function tailorResume(resumeData: ResumeData, jobDescription: string, useThinkingMode: boolean): Promise<ResumeData> {
    const modelName = useThinkingMode ? 'gemini-2.5-pro' : 'gemini-2.5-flash';
    const config = {
        responseMimeType: "application/json",
        responseSchema: resumeSchema,
        ...(useThinkingMode && { thinkingConfig: { thinkingBudget: 32768 } })
    };

    const prompt = `
        Here is a resume in JSON format and a job description.
        Your task is to tailor the resume to the job description.
        - Rewrite the 'summary' to align with the key requirements of the job.
        - For each 'experience' and 'project', rewrite the 'description' bullet points to highlight skills and achievements relevant to the job description. Use strong action verbs and quantify results where possible.
        - Adjust the 'skills' section to include keywords from the job description, while keeping it authentic to the resume.
        - Return the entire updated resume as a single JSON object matching the provided schema. Do not change the structure.

        Resume JSON:
        \`\`\`json
        ${JSON.stringify(resumeData, null, 2)}
        \`\`\`

        Job Description:
        """
        ${jobDescription}
        """
    `;

    const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: config
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as ResumeData;
}

export async function improveATS(resumeData: ResumeData, jobDescription: string, useThinkingMode: boolean): Promise<ResumeData> {
    const modelName = useThinkingMode ? 'gemini-2.5-pro' : 'gemini-2.5-flash';
    const config = {
        responseMimeType: "application/json",
        responseSchema: resumeSchema,
        ...(useThinkingMode && { thinkingConfig: { thinkingBudget: 32768 } })
    };

    const prompt = `
        Analyze the following resume (in JSON) and job description to improve its Applicant Tracking System (ATS) score.
        - Integrate relevant keywords from the job description naturally into the summary, experience descriptions, and project descriptions.
        - Ensure job titles and skills match common industry terms.
        - Refine bullet points to be more results-oriented.
        - Return the entire updated resume as a single JSON object matching the schema.

        Resume JSON:
        \`\`\`json
        ${JSON.stringify(resumeData, null, 2)}
        \`\`\`

        Job Description:
        """
        ${jobDescription}
        """
    `;
    
    const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: config
    });
    
    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as ResumeData;
}

export async function extractTextFromImage(base64ImageData: string): Promise<string> {
    const imagePart = {
        inlineData: {
            mimeType: 'image/jpeg',
            data: base64ImageData,
        },
    };
    const textPart = {
        text: "Perform OCR on this image of a resume page. Extract all text content. Return only the raw text, preserving line breaks where possible."
    };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
    });

    return response.text;
}