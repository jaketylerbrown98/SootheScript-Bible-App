import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { GeneratePrayerBody, GeneratePrayerResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/prayer/generate", async (req, res): Promise<void> => {
  const parsed = GeneratePrayerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { emotions, verses = [], userName, translation } = parsed.data;

  const translationName = translation ?? "KJV";
  const emotionsList = emotions.join(", ");
  const versesList = verses.length > 0
    ? verses.map((v) => `${v.reference}: "${v.text}"`).join("\n")
    : "";

  const nameGreeting = userName ? `for ${userName}` : "for someone";

  const systemPrompt = `You are a compassionate, biblically-grounded pastoral counselor who writes heartfelt, personalized prayers. Your prayers are:
- Warm, personal, and comforting
- Rooted in Scripture and the character of God
- Sensitive to the person's emotional state
- Approximately 150-200 words
- Written in a reverent but accessible style (not overly archaic)
- Addressed directly to God/Heavenly Father
- When quoting or referencing Scripture, use the ${translationName} translation
Write only the prayer text, no introduction or explanation.`;

  const versePart = versesList
    ? `\n\nThe prayer should weave in themes from these Bible verses:\n${versesList}`
    : "";

  const userPrompt = `Write a compassionate prayer ${nameGreeting} who is feeling ${emotionsList}.${versePart}

The prayer should:
1. Acknowledge the feelings of ${emotionsList} with empathy
2. Draw comfort and strength from God's promises
3. Ask for God's specific help with these emotions
4. End with hope and trust in God's goodness`;

  let completion;
  try {
    completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_completion_tokens: 400,
    });
  } catch (err) {
    console.error("OpenAI prayer error:", err);
    res.status(500).json({ error: "Failed to generate prayer" });
    return;
  }

  const prayer = completion.choices[0]?.message?.content?.trim() ?? "";
  console.log("Prayer generated, length:", prayer.length);

  res.json(GeneratePrayerResponse.parse({ prayer, emotions }));
});

export default router;
