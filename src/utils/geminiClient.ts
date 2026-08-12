import { GoogleGenAI } from '@google/genai';
import { getStoredAiKey } from './aiKey';

export async function callGemini(prompt: string, systemInstruction?: string): Promise<string> {
  const apiKey = getStoredAiKey();
  if (!apiKey) {
    throw new Error('AI 키를 먼저 넣어 주세요.');
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: systemInstruction ? { systemInstruction } : undefined,
    });

    if (!response.text) {
      throw new Error('Gemini 응답 결과가 비어 있습니다.');
    }

    return response.text;
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    if (error?.message?.includes('API_KEY_INVALID') || error?.message?.includes('API key not valid')) {
      throw new Error('입력하신 Gemini API 키가 유효하지 않습니다. 키를 다시 확인해주세요.');
    }
    throw new Error(error?.message || 'AI 분석 응답을 가져오는 중 오류가 발생했습니다.');
  }
}
