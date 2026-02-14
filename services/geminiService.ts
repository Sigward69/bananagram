
import { GoogleGenAI, LiveServerMessage, Modality, GenerateContentResponse, Type } from "@google/genai";
import { AI_MODELS, AI_INSTRUCTIONS } from "./apiConfig.ts";

const API_KEY = 'AIzaSyAvR-TqAMepgHnbOq6DtVPL02VLEB7BmOQ';
const ai = new GoogleGenAI({ apiKey: API_KEY });

export const getAiReply = async (
  history: any[], 
  userPrompt: string, 
  options: { 
    thinking?: boolean, 
    fast?: boolean, 
    useMaps?: boolean,
    image?: string,
    video?: string
  } = {}
) => {
  try {
    let model = options.fast ? AI_MODELS.TEXT_FAST : AI_MODELS.TEXT_GENERAL;
    if (options.thinking) model = AI_MODELS.TEXT_PRO;
    if (options.useMaps) model = AI_MODELS.MAPS;
    if (options.image || options.video) model = AI_MODELS.TEXT_PRO;

    const parts: any[] = [{ text: userPrompt }];
    
    if (options.image) {
      parts.push({
        inlineData: {
          mimeType: options.image.split(';')[0].split(':')[1],
          data: options.image.split(',')[1]
        }
      });
    }

    if (options.video) {
      parts.push({
        inlineData: {
          mimeType: 'video/mp4', // Assuming mp4 for analyzer
          data: options.video.split(',')[1]
        }
      });
    }

    const config: any = {
      systemInstruction: AI_INSTRUCTIONS.GENERAL,
      tools: []
    };

    if (options.useMaps) {
      config.tools.push({ googleMaps: {} });
      // Get location for better maps results
      try {
        const pos = await new Promise<GeolocationPosition>((res, rej) => 
          navigator.geolocation.getCurrentPosition(res, rej));
        config.toolConfig = {
          retrievalConfig: {
            latLng: { latitude: pos.coords.latitude, longitude: pos.coords.longitude }
          }
        };
      } catch (e) { console.debug("Geo failed, using generic maps."); }
    } else {
      config.tools.push({ googleSearch: {} });
    }

    if (options.thinking) {
      config.thinkingConfig = { thinkingBudget: 32768 };
    }

    const response = await ai.models.generateContent({
      model,
      contents: [...history, { role: 'user', parts }],
      config
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks.map((c: any) => {
      if (c.web) return { uri: c.web.uri, title: c.web.title };
      if (c.maps) return { uri: c.maps.uri, title: c.maps.title };
      return null;
    }).filter(Boolean);

    return { text: response.text || "...", sources };
  } catch (error) {
    console.error("AI Reply Error:", error);
    return { text: "AI is currently offline.", sources: [] };
  }
};

export const translateText = async (text: string, targetLang: string) => {
  try {
    const response = await ai.models.generateContent({
      model: AI_MODELS.TEXT_GENERAL,
      contents: [{ parts: [{ text: `Translate the following text to ${targetLang}: "${text}"` }] }],
      config: {
        systemInstruction: "You are a professional translator. Provide only the translated text without quotes or extra comments.",
      }
    });
    return response.text?.trim() || text;
  } catch (e) {
    console.error("Translation error", e);
    return text;
  }
};

export const generateImage = async (prompt: string, config: { aspectRatio: string, imageSize: "1K"|"2K"|"4K" }) => {
  try {
    const response = await ai.models.generateContent({
      model: AI_MODELS.IMAGE_PRO,
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: config.aspectRatio,
          imageSize: config.imageSize
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    return null;
  } catch (e) {
    console.error("Image Gen failed", e);
    return null;
  }
};

export const editImage = async (prompt: string, base64Image: string) => {
  try {
    const response = await ai.models.generateContent({
      model: AI_MODELS.IMAGE_FAST,
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/png', data: base64Image.split(',')[1] } },
          { text: prompt }
        ]
      }
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    return null;
  } catch (e) { return null; }
};

export const generateVideo = async (prompt: string, base64Image?: string) => {
  try {
    let payload: any = {
      model: AI_MODELS.VIDEO_GEN,
      prompt,
      config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
    };
    if (base64Image) {
      payload.image = { imageBytes: base64Image.split(',')[1], mimeType: 'image/png' };
    }

    let operation = await ai.models.generateVideos(payload);
    while (!operation.done) {
      await new Promise(r => setTimeout(r, 5000));
      operation = await ai.operations.getVideosOperation({ operation });
    }
    const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
    const res = await fetch(`${uri}&key=${API_KEY}`);
    const blob = await res.blob();
    return new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    });
  } catch (e) { return null; }
};

export const transcribeAudio = async (base64Audio: string) => {
  try {
    const response = await ai.models.generateContent({
      model: AI_MODELS.TEXT_GENERAL,
      contents: {
        parts: [
          { inlineData: { mimeType: 'audio/webm', data: base64Audio.split(',')[1] } },
          { text: "Transcribe this audio exactly as spoken." }
        ]
      }
    });
    return response.text;
  } catch (e) { return null; }
};

export const textToSpeech = async (text: string) => {
  try {
    const response = await ai.models.generateContent({
      model: AI_MODELS.TTS,
      contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } }
      }
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (e) { return null; }
};

// Re-export utility functions
export function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

export function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes;
}

export async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
  }
  return buffer;
}
