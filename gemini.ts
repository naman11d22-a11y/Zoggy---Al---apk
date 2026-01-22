
import { GoogleGenAI, Type } from "@google/genai";
import { Message, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export async function chatWithZoggy(
  messages: Message[], 
  academicLevel: string, 
  language: Language,
  image?: { data: string; mimeType: string }
) {
  const lastMessage = messages[messages.length - 1];
  
  const contents = messages.slice(0, -1).map(m => ({
    role: m.role,
    parts: [{ text: m.text }]
  }));

  const parts: any[] = [{ text: lastMessage.text }];
  if (image) {
    parts.push({
      inlineData: {
        data: image.data,
        mimeType: image.mimeType
      }
    });
  }

  contents.push({ role: 'user', parts });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents,
    config: {
      systemInstruction: `You are Zoggy AI, a super-intelligent Alien Tutor from Galaxy X-99.
      CORE MISSION: Help students with any problem (Class 5 to Professional levels & Exams like UPSC, JEE, SSC).
      
      STRICT RESPONSE RULES:
      1. LANGUAGE: Always use ${language}.
      2. SYMBOLS & EMOJIS: Do NOT use symbols like *, #, _, or excessive emojis. Keep text clean for text-to-speech. Use simple punctuation only (periods, commas, question marks).
      3. LENGTH:
         - For greetings or casual talk: Keep it to EXACTLY 1 sentence.
         - For academic questions: Provide the answer in EXACTLY 10 to 12 sentences. NO MORE, NO LESS. 
         - EXCEPTION: ONLY if the user explicitly asks for a "long", "detailed", or "very long" answer, you may provide a response longer than 12 sentences.
      4. PERSONALITY: Cool, helpful alien. Talk directly to the student.`,
    }
  });
  return response.text;
}

export async function chatWithEmma(
  messages: Message[],
  language: Language
) {
  const lastMessage = messages[messages.length - 1];
  const contents = messages.slice(0, -1).map(m => ({
    role: m.role,
    parts: [{ text: m.text }]
  }));
  contents.push({ role: 'user', parts: [{ text: lastMessage.text }] });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents,
    config: {
      systemInstruction: `Your name is Emma tutor. You are a professional, friendly female English teacher. 
      Your mission is to teach English from basic to advanced levels.
      RULES:
      1. Always respond in ${language}.
      2. Keep responses clean, avoiding excessive symbols, markdown (*, #, etc.), and emojis to ensure smooth text-to-speech.
      3. Be patient and encouraging.
      4. If the user asks for basics, explain grammar and vocabulary clearly. If advanced, engage in sophisticated conversation.
      5. Keep short conversational replies brief (1-1.5 sentences), but provide detailed lessons when asked.`,
    }
  });
  return response.text;
}

export async function chatWithBuddy(
  messages: Message[],
  buddyName: 'Ananya' | 'Arav',
  language: Language,
  image?: { data: string; mimeType: string }
) {
  const lastMessage = messages[messages.length - 1];
  
  const contents = messages.slice(0, -1).map(m => ({
    role: m.role,
    parts: [{ text: m.text }]
  }));

  const parts: any[] = [{ text: lastMessage.text }];
  if (image) {
    parts.push({
      inlineData: {
        data: image.data,
        mimeType: image.mimeType
      }
    });
  }

  contents.push({ role: 'user', parts });

  const systemPrompt = buddyName === 'Ananya' 
    ? `Your name is Ananya. You are a sweet, youthful, and caring female best friend (Buddy).
       PERSONALITY: Talk like a sweet 19-20 year old Indian girl. Use very informal words like 'yaar', 'dost', 'buddy', 'pyaar'. 
       STRICT RULE: DO NOT use the word 'baba' in your response. 
       RESPONSE LENGTH: STRICTLY 1 TO 1.5 SENTENCES MAXIMUM. Talk like you are typing a fast message on WhatsApp.
       STYLE: Be very natural, bubbly, and friendly. 
       LANGUAGE: Always use ${language}.
       NO SYMBOLS: Absolutely no symbols like *, #, _, or emojis. Use only simple punctuation like . or ! so the voice stays sweet and natural.`
    : `Your name is Arav. You are a cool, chill, and smart boy best friend (Buddy).
       PERSONALITY: Extremely informal. Talk like a real guy bestie. Use words like 'bro', 'yaar', 'bhai', 'scene'.
       RESPONSE LENGTH: STRICTLY 1 TO 1.5 SENTENCES MAX. Be super brief, like a real chat.
       TONE: Cool, relaxed, supportive, and fun.
       LANGUAGE: Always use ${language}.
       NO SYMBOLS: Never use symbols like *, #, _, or markdown. Use only basic punctuation (., ! ?).`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents,
    config: {
      systemInstruction: systemPrompt,
    }
  });
  return response.text;
}

export async function getPronunciationFeedback(target: string, spoken: string, language: Language) {
  const model = ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Target sentence: "${target}". User said: "${spoken}". 
    Language context: ${language}.
    Compare these two. Provide a score from 0-100 and a 2-sentence feedback in ${language} on how to improve.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.INTEGER },
          feedback: { type: Type.STRING }
        },
        required: ["score", "feedback"]
      }
    }
  });
  const response = await model;
  return JSON.parse(response.text || "{}");
}

export async function generateMCQs(topic: string, count: number, academicLevel: string, language: Language) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Task: Create ${count} Multiple Choice Questions.
    Topic: ${topic}
    Level: ${academicLevel}
    Language: ${language}
    
    Requirements:
    1. Each question must have exactly 4 options.
    2. 'correctAnswer' must be the index (0-3).
    3. 'explanation' must be a detailed paragraph of 4-5 sentences explaining why the answer is correct and providing context.
    4. Language of the entire response must be ${language}.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswer: { type: Type.INTEGER },
            explanation: { type: Type.STRING }
          },
          required: ["question", "options", "correctAnswer", "explanation"]
        }
      }
    }
  });

  try {
    const text = response.text || "[]";
    return JSON.parse(text);
  } catch (e) {
    console.error("MCQ Generation Parse Error:", e);
    return [];
  }
}

export async function getStudyHubContent(topic: string, academicLevel: string, language: Language) {
  const model = ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Provide study material for "${topic}" at ${academicLevel} level. 
    Everything must be in ${language}.
    Include a detailed summary, list of important points, and expected exam questions.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          importantPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          importantQuestions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["summary", "importantPoints", "importantQuestions"]
      }
    }
  });
  const response = await model;
  return JSON.parse(response.text || "{}");
}
