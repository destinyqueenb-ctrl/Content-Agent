
import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = 'gemini-2.5-flash';

async function repurposeContent(originalContent: string, targetFormat: string, tone: string = 'professional', keywords: string = ''): Promise<string> {
    
    let specificInstructions = `Adapt the structure, length, and style to be optimal for the "${targetFormat}" format.`;

    if (targetFormat === "Email Subject Line & Preview") {
        specificInstructions = `Create a compelling email subject line and a short, enticing preview text. Clearly label them as "Subject:" and "Preview:".`;
    } else if (targetFormat === "Social Media Post (280 characters)") {
        specificInstructions = `Create a social media post that is concise and engaging, strictly under 280 characters. Include relevant hashtags.`;
    } else if (targetFormat === "LinkedIn Post") {
        specificInstructions = `Create a professional LinkedIn post. Use a slightly more formal tone, include relevant hashtags, and structure it for readability with paragraphs and bullet points if appropriate.`;
    } else if (targetFormat === "Instagram Caption") {
        specificInstructions = `Create an engaging Instagram caption. Use a conversational tone, include relevant emojis and hashtags, and structure it with spacing for readability.`;
    } else if (targetFormat === "Video Script Outline") {
        specificInstructions = `Create a structured outline for a short video script, including key scenes, talking points, and suggestions for visuals. Use bullet points or numbered lists for clarity.`;
    } else if (targetFormat === "SEO Elements") {
        specificInstructions = `Based on the original content and keywords, create an SEO-optimized meta title (under 60 characters) and a meta description (under 160 characters). Clearly label them as "Meta Title:" and "Meta Description:".`;
    }

    const requirements = [
        'Maintain the core message and key points of the original content.',
        specificInstructions,
        `Adopt a ${tone.toLowerCase()} tone.`,
        keywords.trim() ? `Naturally integrate the following keywords: ${keywords}.` : '',
        'Include appropriate formatting (e.g., line breaks, bullet points, hashtags where relevant).',
        'Optimize for audience engagement.'
    ].filter(Boolean);

    const systemInstruction = `You are an expert content repurposing agent. Your task is to repurpose the provided content for "${targetFormat}".
    
Requirements:
${requirements.map((req, i) => `${i + 1}. ${req}`).join('\n')}
    
Provide only the repurposed content as a direct response, without any introductory phrases like "Here is the repurposed content:".`;

    try {
        const response = await ai.models.generateContent({
            model,
            contents: `Original Content: """${originalContent}"""`,
            config: {
                systemInstruction,
            },
        });

        const text = response.text;
        
        if (!text) {
             throw new Error(`Received an empty response from the Gemini API for format: ${targetFormat}.`);
        }
        
        return text.trim();

    } catch (error) {
        console.error(`Error generating content for ${targetFormat}:`, error);
        if (error instanceof Error) {
            throw new Error(`Gemini API request failed for ${targetFormat}: ${error.message}`);
        }
        throw new Error(`An unexpected error occurred while contacting the Gemini API for ${targetFormat}.`);
    }
}

async function repurposeForAllFormats(originalContent: string, tone: string, keywords: string, selectedFormats: string[]): Promise<{ [key: string]: string }> {
    if (selectedFormats.length === 0) {
        return {};
    }

    const promises = selectedFormats.map(format => 
        repurposeContent(originalContent, format, tone, keywords).then(content => ({ format, content }))
    );

    const results = await Promise.all(promises);

    const repurposedContent: { [key: string]: string } = {};
    results.forEach(({ format, content }) => {
        repurposedContent[format] = content;
    });

    return repurposedContent;
}

export async function batchRepurposeForAllFormats(contentList: string[], tone: string, keywords: string, selectedFormats: string[]): Promise<{ [key: string]: string }[]> {
    const batchPromises = contentList.map(content => repurposeForAllFormats(content, tone, keywords, selectedFormats));
    return Promise.all(batchPromises);
}

export async function quickRepurpose(originalContent: string, tone: string): Promise<string> {
    const systemInstruction = `You are an expert content repurposing agent. Your task is to repurpose the provided content into a variety of formats.

Adopt a ${tone.toLowerCase()} tone for all outputs.

Structure your response in Markdown format with the following clear headings:

### Tweet Variations (3)
- **Variation 1:** [Tweet text]
- **Variation 2:** [Tweet text]
- **Variation 3:** [Tweet text]

### LinkedIn Post
[LinkedIn post text]

### Instagram Captions (2)
- **Caption 1:** [Instagram caption text]
- **Caption 2:** [Instagram caption text]

### Email Subject Line
[Email subject line text]

Provide only the repurposed content as a direct response, without any introductory phrases.`;

    try {
         const response = await ai.models.generateContent({
            model,
            contents: `Original Content: """${originalContent}"""`,
            config: {
                systemInstruction,
            },
        });
        const text = response.text;
        if (!text) {
            throw new Error('Received an empty response from the Gemini API for quick repurpose.');
        }
        return text.trim();
    } catch(error) {
        console.error('Error during quick repurpose:', error);
         if (error instanceof Error) {
            throw new Error(`Gemini API request failed for quick repurpose: ${error.message}`);
        }
        throw new Error(`An unexpected error occurred while contacting the Gemini API for quick repurpose.`);
    }
}
