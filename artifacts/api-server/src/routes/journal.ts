import { Router, type IRouter } from "express";
import { db, journalEntriesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { UpsertJournalEntryBody, GetJournalEntryByDateParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/journal", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const entries = await db
    .select()
    .from(journalEntriesTable)
    .where(eq(journalEntriesTable.userId, req.user.id))
    .orderBy(journalEntriesTable.date);

  res.json({
    entries: entries.map((e) => ({
      ...e,
      createdAt: e.createdAt.toISOString(),
      updatedAt: e.updatedAt.toISOString(),
    })),
  });
});

router.post("/journal", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = UpsertJournalEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { date, content, mood } = parsed.data;

  const existing = await db
    .select()
    .from(journalEntriesTable)
    .where(
      and(
        eq(journalEntriesTable.userId, req.user.id),
        eq(journalEntriesTable.date, date)
      )
    );

  let entry;
  if (existing.length > 0) {
    [entry] = await db
      .update(journalEntriesTable)
      .set({ content, mood: mood ?? null })
      .where(
        and(
          eq(journalEntriesTable.userId, req.user.id),
          eq(journalEntriesTable.date, date)
        )
      )
      .returning();
  } else {
    [entry] = await db
      .insert(journalEntriesTable)
      .values({
        userId: req.user.id,
        date,
        content,
        mood: mood ?? null,
      })
      .returning();
  }

  res.json({
    ...entry,
    createdAt: entry.createdAt.toISOString(),
    updatedAt: entry.updatedAt.toISOString(),
  });
});

router.get("/journal/:date", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = GetJournalEntryByDateParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [entry] = await db
    .select()
    .from(journalEntriesTable)
    .where(
      and(
        eq(journalEntriesTable.userId, req.user.id),
        eq(journalEntriesTable.date, params.data.date)
      )
    );

  res.json({
    entry: entry
      ? {
          ...entry,
          createdAt: entry.createdAt.toISOString(),
          updatedAt: entry.updatedAt.toISOString(),
        }
      : null,
  });
});

export default router;
