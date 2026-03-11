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

  const { emotion, verses, userName } = parsed.data;

  const versesList = verses
    .map((v) => `${v.reference}: "${v.text}"`)
    .join("\n");

  const nameGreeting = userName ? `for ${userName}` : "for someone";

  const systemPrompt = `You are a compassionate, biblically-grounded pastoral counselor who writes heartfelt, personalized prayers. Your prayers are:
- Warm, personal, and comforting
- Rooted in Scripture and the character of God
- Sensitive to the person's emotional state
- Approximately 150-200 words
- Written in a reverent but accessible style (not overly archaic)
- Addressed directly to God/Heavenly Father
Write only the prayer text, no introduction or explanation.`;

  const userPrompt = `Write a compassionate prayer ${nameGreeting} who is feeling ${emotion}. 

The prayer should weave in themes from these Bible verses:
${versesList}

The prayer should:
1. Acknowledge the feeling of ${emotion} with empathy
2. Draw comfort from God's promises shown in the verses
3. Ask for God's specific help with this emotion
4. End with hope and trust in God's goodness`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    max_tokens: 400,
  });

  const prayer = completion.choices[0]?.message?.content?.trim() ?? "";

  res.json(GeneratePrayerResponse.parse({ prayer, emotion }));
});

export default router;
