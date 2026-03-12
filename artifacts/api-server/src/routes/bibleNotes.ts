import { Router, type IRouter } from "express";
import { db, bibleNotesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

router.get("/bible-notes/:date", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const date = req.params.date;
  if (!DATE_RE.test(date)) {
    res.status(400).json({ error: "Invalid date format" });
    return;
  }

  const [note] = await db
    .select()
    .from(bibleNotesTable)
    .where(
      and(
        eq(bibleNotesTable.userId, req.user.id),
        eq(bibleNotesTable.date, date)
      )
    );

  res.json({
    note: note
      ? { ...note, createdAt: note.createdAt.toISOString(), updatedAt: note.updatedAt.toISOString() }
      : null,
  });
});

router.post("/bible-notes", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const { date, content } = req.body as { date?: string; content?: string };
  if (!date || !DATE_RE.test(date)) {
    res.status(400).json({ error: "Invalid or missing date" });
    return;
  }
  if (typeof content !== "string") {
    res.status(400).json({ error: "content must be a string" });
    return;
  }

  const existing = await db
    .select()
    .from(bibleNotesTable)
    .where(
      and(
        eq(bibleNotesTable.userId, req.user.id),
        eq(bibleNotesTable.date, date)
      )
    );

  let note;
  if (existing.length > 0) {
    [note] = await db
      .update(bibleNotesTable)
      .set({ content })
      .where(
        and(
          eq(bibleNotesTable.userId, req.user.id),
          eq(bibleNotesTable.date, date)
        )
      )
      .returning();
  } else {
    [note] = await db
      .insert(bibleNotesTable)
      .values({ userId: req.user.id, date, content })
      .returning();
  }

  res.json({ ...note, createdAt: note.createdAt.toISOString(), updatedAt: note.updatedAt.toISOString() });
});

export default router;
