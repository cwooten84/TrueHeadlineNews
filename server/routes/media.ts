import { Router } from "express";
import { z } from "zod";
import { db } from "../storage";
import { mediaAssets, scripts } from "../db/schema";
import { eq, and } from "drizzle-orm";
import { geminiTTS } from "../services/geminiTTS";
import { vertexAI } from "../services/vertexAI";
import { requireAuth } from "../middleware/auth";
import { promises as fs } from "fs";
import path from "path";
import { env } from "../config/env";

const router = Router();

// TTS generation schema
const generateTTSSchema = z.object({
  scriptId: z.string().uuid(),
  voiceName: z.string().optional(),
  speakingRate: z.number().min(0.5).max(2).optional(),
  pitch: z.number().min(-20).max(20).optional(),
});

// Available voices
const AVAILABLE_VOICES = [
  // Male voices
  { id: "en-US-Studio-M", name: "Studio M", gender: "male", language: "en-US" },
  { id: "en-US-Neural2-A", name: "Neural2 A", gender: "male", language: "en-US" },
  { id: "en-US-Neural2-D", name: "Neural2 D", gender: "male", language: "en-US" },
  { id: "en-US-Neural2-I", name: "Neural2 I", gender: "male", language: "en-US" },
  { id: "en-US-News-K", name: "News K", gender: "male", language: "en-US" },
  { id: "en-US-News-N", name: "News N", gender: "male", language: "en-US" },
  { id: "en-US-Polyglot-1", name: "Polyglot 1", gender: "male", language: "en-US" },
  { id: "en-US-Standard-A", name: "Standard A", gender: "male", language: "en-US" },
  { id: "en-US-Standard-B", name: "Standard B", gender: "male", language: "en-US" },
  { id: "en-US-Standard-D", name: "Standard D", gender: "male", language: "en-US" },
  { id: "en-US-Standard-I", name: "Standard I", gender: "male", language: "en-US" },
  { id: "en-US-Standard-J", name: "Standard J", gender: "male", language: "en-US" },
  { id: "en-US-Studio-Q", name: "Studio Q", gender: "male", language: "en-US" },
  { id: "en-US-Wavenet-A", name: "Wavenet A", gender: "male", language: "en-US" },
  { id: "en-US-Wavenet-B", name: "Wavenet B", gender: "male", language: "en-US" },
  { id: "en-US-Wavenet-D", name: "Wavenet D", gender: "male", language: "en-US" },
  { id: "en-US-Wavenet-I", name: "Wavenet I", gender: "male", language: "en-US" },
  { id: "en-US-Wavenet-J", name: "Wavenet J", gender: "male", language: "en-US" },
  // Female voices
  { id: "en-US-Studio-O", name: "Studio O", gender: "female", language: "en-US" },
  { id: "en-US-Neural2-C", name: "Neural2 C", gender: "female", language: "en-US" },
  { id: "en-US-Neural2-E", name: "Neural2 E", gender: "female", language: "en-US" },
  { id: "en-US-Neural2-F", name: "Neural2 F", gender: "female", language: "en-US" },
  { id: "en-US-Neural2-G", name: "Neural2 G", gender: "female", language: "en-US" },
  { id: "en-US-Neural2-H", name: "Neural2 H", gender: "female", language: "en-US" },
  { id: "en-US-News-L", name: "News L", gender: "female", language: "en-US" },
  { id: "en-US-News-M", name: "News M", gender: "female", language: "en-US" },
  { id: "en-US-Standard-C", name: "Standard C", gender: "female", language: "en-US" },
  { id: "en-US-Standard-E", name: "Standard E", gender: "female", language: "en-US" },
  { id: "en-US-Standard-F", name: "Standard F", gender: "female", language: "en-US" },
  { id: "en-US-Standard-G", name: "Standard G", gender: "female", language: "en-US" },
  { id: "en-US-Standard-H", name: "Standard H", gender: "female", language: "en-US" },
  { id: "en-US-Studio-T", name: "Studio T", gender: "female", language: "en-US" },
  { id: "en-US-Wavenet-C", name: "Wavenet C", gender: "female", language: "en-US" },
  { id: "en-US-Wavenet-E", name: "Wavenet E", gender: "female", language: "en-US" },
  { id: "en-US-Wavenet-F", name: "Wavenet F", gender: "female", language: "en-US" },
  { id: "en-US-Wavenet-G", name: "Wavenet G", gender: "female", language: "en-US" },
  { id: "en-US-Wavenet-H", name: "Wavenet H", gender: "female", language: "en-US" },
];

// Get available voices
router.get("/voices", requireAuth, async (req, res) => {
  try {
    const { gender } = z.object({
      gender: z.enum(["male", "female", "all"]).optional().default("all"),
    }).parse(req.query);

    const voices = gender === "all" 
      ? AVAILABLE_VOICES 
      : AVAILABLE_VOICES.filter(v => v.gender === gender);

    res.json({ voices });
  } catch (error) {
    console.error("Error fetching voices:", error);
    res.status(400).json({ error: "Invalid request" });
  }
});

// Generate TTS audio
router.post("/tts/generate", requireAuth, async (req, res) => {
  try {
    const params = generateTTSSchema.parse(req.body);
    
    // Get script
    const script = await db
      .select()
      .from(scripts)
      .where(and(
        eq(scripts.id, params.scriptId),
        eq(scripts.userId, req.user!.id)
      ))
      .limit(1);

    if (!script.length) {
      return res.status(404).json({ error: "Script not found" });
    }

    // Generate audio using Gemini TTS
    const audioResult = await geminiTTS.generateAudio({
      text: script[0].finalScript,
      voiceName: params.voiceName || env.TTS_DEFAULT_VOICE,
      speakingRate: params.speakingRate || env.TTS_SPEAKING_RATE,
      pitch: params.pitch || env.TTS_PITCH,
    });

    // Save audio file
    const fileName = `${params.scriptId}_${Date.now()}.wav`;
    const filePath = path.join(env.UPLOAD_DIR, "audio", fileName);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, audioResult.audioBuffer);

    // Save media asset to database
    const [mediaAsset] = await db
      .insert(mediaAssets)
      .values({
        scriptId: params.scriptId,
        ttsAudioUrl: `/uploads/audio/${fileName}`,
        voiceConfig: {
          voiceName: params.voiceName || env.TTS_DEFAULT_VOICE,
          gender: AVAILABLE_VOICES.find(v => v.id === (params.voiceName || env.TTS_DEFAULT_VOICE))?.gender,
          language: "en-US",
          speed: params.speakingRate || env.TTS_SPEAKING_RATE,
          pitch: params.pitch || env.TTS_PITCH,
        },
        duration: audioResult.duration,
        fileSize: audioResult.audioBuffer.length,
      })
      .returning();

    res.json({
      media: mediaAsset,
      message: "Audio generated successfully",
    });
  } catch (error) {
    console.error("Error generating TTS:", error);
    res.status(500).json({ error: "Failed to generate audio" });
  }
});

// Generate image prompts
router.post("/image-prompts", requireAuth, async (req, res) => {
  try {
    const { scriptId } = z.object({
      scriptId: z.string().uuid(),
    }).parse(req.body);

    // Get script
    const script = await db
      .select()
      .from(scripts)
      .where(and(
        eq(scripts.id, scriptId),
        eq(scripts.userId, req.user!.id)
      ))
      .limit(1);

    if (!script.length) {
      return res.status(404).json({ error: "Script not found" });
    }

    // Generate image prompts using Vertex AI
    const prompts = await vertexAI.generateImagePrompts(script[0].finalScript);

    // Update media assets with prompts
    const existingMedia = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.scriptId, scriptId))
      .limit(1);

    if (existingMedia.length) {
      await db
        .update(mediaAssets)
        .set({
          imagePrompts: prompts,
        })
        .where(eq(mediaAssets.scriptId, scriptId));
    } else {
      await db
        .insert(mediaAssets)
        .values({
          scriptId,
          imagePrompts: prompts,
        });
    }

    res.json({
      prompts,
      message: "Image prompts generated successfully",
    });
  } catch (error) {
    console.error("Error generating image prompts:", error);
    res.status(500).json({ error: "Failed to generate image prompts" });
  }
});

// Preview TTS (short sample)
router.post("/tts/preview", requireAuth, async (req, res) => {
  try {
    const { text, voiceName } = z.object({
      text: z.string().max(200),
      voiceName: z.string(),
    }).parse(req.body);

    const audioResult = await geminiTTS.generateAudio({
      text: text || "Hello, this is a preview of the selected voice.",
      voiceName,
      speakingRate: 1.0,
      pitch: 0,
    });

    res.set({
      "Content-Type": "audio/wav",
      "Content-Length": audioResult.audioBuffer.length.toString(),
    });
    
    res.send(audioResult.audioBuffer);
  } catch (error) {
    console.error("Error generating preview:", error);
    res.status(500).json({ error: "Failed to generate preview" });
  }
});

// Export batch file
router.get("/export/:scriptId", requireAuth, async (req, res) => {
  try {
    const { scriptId } = req.params;
    
    // Get media assets
    const media = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.scriptId, scriptId))
      .limit(1);

    if (!media.length || !media[0].imagePrompts) {
      return res.status(404).json({ error: "No image prompts found for this script" });
    }

    // Create batch file content
    const batchContent = media[0].imagePrompts.join("\n\n---\n\n");
    
    res.set({
      "Content-Type": "text/plain",
      "Content-Disposition": `attachment; filename="image_prompts_${scriptId}.txt"`,
    });
    
    res.send(batchContent);
  } catch (error) {
    console.error("Error exporting batch file:", error);
    res.status(500).json({ error: "Failed to export batch file" });
  }
});

export default router;