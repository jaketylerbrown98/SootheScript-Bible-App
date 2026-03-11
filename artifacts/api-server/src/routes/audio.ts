import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { TextToSpeechBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/audio/speak", async (req, res): Promise<void> => {
  const parsed = TextToSpeechBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { text, voice = "nova" } = parsed.data;

  try {
    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: voice as "nova" | "alloy" | "echo" | "fable" | "onyx" | "shimmer",
      input: text.substring(0, 4096),
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());
    const audioBase64 = buffer.toString("base64");
    res.json({ audioBase64 });
  } catch (err) {
    console.error("TTS error:", err);
    res.status(503).json({ error: "Text-to-speech unavailable" });
  }
});

export default router;
