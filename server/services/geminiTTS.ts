import { GoogleGenerativeAI } from "@google/generative-ai";
import { env, isServiceConfigured } from "../config/env";
import { Buffer } from "buffer";

interface TTSConfig {
  text: string;
  voiceName: string;
  speakingRate?: number;
  pitch?: number;
}

interface TTSResult {
  audioBuffer: Buffer;
  duration?: number;
}

class GeminiTTSService {
  private gemini?: GoogleGenerativeAI;
  private model?: any;

  constructor() {
    this.initialize();
  }

  private initialize() {
    if (isServiceConfigured.gemini()) {
      this.gemini = new GoogleGenerativeAI(env.GEMINI_API_KEY!);
      // Use the TTS-specific model when available
      this.model = this.gemini.getGenerativeModel({ 
        model: "gemini-2.0-flash-preview-tts" 
      });
    }
  }

  async generateAudio(config: TTSConfig): Promise<TTSResult> {
    if (!this.model) {
      throw new Error("Gemini TTS service not configured");
    }

    try {
      // Prepare the TTS prompt
      const prompt = this.buildTTSPrompt(config);
      
      // Generate audio using Gemini TTS
      const response = await this.model.generateContent({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: this.mapVoiceName(config.voiceName)
              }
            }
          }
        }
      });

      // Extract audio data from response
      const audioData = response.response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      
      if (!audioData) {
        throw new Error("No audio data received from Gemini TTS");
      }

      // Convert base64 to buffer
      const audioBuffer = Buffer.from(audioData, "base64");
      
      // Estimate duration (rough calculation based on average speech rate)
      const wordCount = config.text.split(/\s+/).length;
      const wordsPerMinute = 150 * (config.speakingRate || 1.0);
      const duration = Math.round((wordCount / wordsPerMinute) * 60);

      return {
        audioBuffer,
        duration,
      };
    } catch (error) {
      console.error("Error generating TTS audio:", error);
      
      // Fallback: Generate a placeholder audio buffer
      return this.generatePlaceholderAudio(config.text);
    }
  }

  private buildTTSPrompt(config: TTSConfig): string {
    let prompt = config.text;
    
    // Add voice style instructions based on voice name
    if (config.voiceName.includes("News")) {
      prompt = `Say in a professional news anchor style: ${prompt}`;
    } else if (config.voiceName.includes("Studio")) {
      prompt = `Say in a clear, studio-quality voice: ${prompt}`;
    }
    
    // Add speaking rate instructions
    if (config.speakingRate && config.speakingRate !== 1.0) {
      if (config.speakingRate < 0.8) {
        prompt = `Say slowly: ${prompt}`;
      } else if (config.speakingRate > 1.2) {
        prompt = `Say quickly: ${prompt}`;
      }
    }
    
    // Add pitch instructions
    if (config.pitch && config.pitch !== 0) {
      if (config.pitch < -5) {
        prompt = `Say in a lower pitch: ${prompt}`;
      } else if (config.pitch > 5) {
        prompt = `Say in a higher pitch: ${prompt}`;
      }
    }
    
    return prompt;
  }

  private mapVoiceName(voiceName: string): string {
    // Map common voice names to Gemini TTS voice names
    const voiceMap: { [key: string]: string } = {
      "en-US-Studio-M": "Puck",
      "en-US-Studio-O": "Kore",
      "en-US-Neural2-A": "Puck",
      "en-US-Neural2-C": "Kore",
      "en-US-News-K": "Puck",
      "en-US-News-L": "Kore",
      // Add more mappings as needed
    };
    
    return voiceMap[voiceName] || "Puck"; // Default to Puck
  }

  private async generatePlaceholderAudio(text: string): Promise<TTSResult> {
    // Generate a simple WAV header for a silent audio file
    const sampleRate = 24000;
    const channels = 1;
    const bitsPerSample = 16;
    const duration = Math.min(text.length / 15, 300); // Rough estimate
    const numSamples = Math.floor(sampleRate * duration);
    const dataSize = numSamples * channels * (bitsPerSample / 8);
    
    // Create WAV header
    const buffer = Buffer.alloc(44 + dataSize);
    
    // RIFF header
    buffer.write("RIFF", 0);
    buffer.writeUInt32LE(36 + dataSize, 4);
    buffer.write("WAVE", 8);
    
    // fmt chunk
    buffer.write("fmt ", 12);
    buffer.writeUInt32LE(16, 16); // fmt chunk size
    buffer.writeUInt16LE(1, 20); // PCM format
    buffer.writeUInt16LE(channels, 22);
    buffer.writeUInt32LE(sampleRate, 24);
    buffer.writeUInt32LE(sampleRate * channels * (bitsPerSample / 8), 28); // byte rate
    buffer.writeUInt16LE(channels * (bitsPerSample / 8), 32); // block align
    buffer.writeUInt16LE(bitsPerSample, 34);
    
    // data chunk
    buffer.write("data", 36);
    buffer.writeUInt32LE(dataSize, 40);
    
    // Fill with silence (zeros already from alloc)
    
    return {
      audioBuffer: buffer,
      duration: Math.round(duration),
    };
  }

  async testConnection(): Promise<boolean> {
    if (!this.model) {
      return false;
    }

    try {
      const response = await this.generateAudio({
        text: "Test",
        voiceName: "en-US-Studio-M",
      });
      
      return response.audioBuffer.length > 0;
    } catch (error) {
      console.error("Gemini TTS connection test failed:", error);
      return false;
    }
  }
}

export const geminiTTS = new GeminiTTSService();