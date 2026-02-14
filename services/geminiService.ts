
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";

// Initialize the GoogleGenAI client using the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAiReply = async (history: { role: string, parts: { text: string }[] }[], userPrompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        ...history,
        { role: 'user', parts: [{ text: userPrompt }] }
      ],
      config: {
        systemInstruction: "You are a helpful and witty AI assistant integrated into a messenger app. Keep replies concise and friendly. Use emojis where appropriate.",
        temperature: 0.8,
        topP: 0.95,
      }
    });

    return response.text || "I'm sorry, I couldn't think of a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Oops! I hit a snag.";
  }
};

export const generateBananaArt = async (prompt: string) => {
  try {
    // Create a new instance for image generation to ensure current API key is used.
    const genAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await genAi.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `A creative, artistic, and fun depiction of a banana: ${prompt}. Cinematic lighting, vibrant colors.` }],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image Gen Error:", error);
    return null;
  }
};

export function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const connectLiveVoice = (callbacks: {
  onMessage: (message: LiveServerMessage) => void;
  onOpen: () => void;
  onClose: () => void;
  onError: (e: ErrorEvent) => void;
}) => {
  const liveAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return liveAi.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-12-2025',
    callbacks: {
      onopen: callbacks.onOpen,
      onmessage: callbacks.onMessage,
      onclose: callbacks.onClose,
      onerror: callbacks.onError,
    },
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
      },
      systemInstruction: 'You are a helpful AI voice assistant.',
      inputAudioTranscription: {},
      outputAudioTranscription: {},
    },
  });
};
