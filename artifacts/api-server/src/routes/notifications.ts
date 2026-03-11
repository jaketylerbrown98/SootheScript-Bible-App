import { Router, type IRouter } from "express";
import { db, notificationPreferencesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  UpdateNotificationPreferencesBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/notifications/preferences", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  let [prefs] = await db
    .select()
    .from(notificationPreferencesTable)
    .where(eq(notificationPreferencesTable.userId, req.user.id));

  if (!prefs) {
    [prefs] = await db
      .insert(notificationPreferencesTable)
      .values({
        userId: req.user.id,
        enabled: false,
        time: "07:00",
      })
      .returning();
  }

  res.json({ id: prefs.id, userId: prefs.userId, enabled: prefs.enabled, time: prefs.time });
});

router.put("/notifications/preferences", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = UpdateNotificationPreferencesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(notificationPreferencesTable)
    .where(eq(notificationPreferencesTable.userId, req.user.id));

  let prefs;
  if (existing.length === 0) {
    [prefs] = await db
      .insert(notificationPreferencesTable)
      .values({
        userId: req.user.id,
        enabled: parsed.data.enabled,
        time: parsed.data.time,
      })
      .returning();
  } else {
    [prefs] = await db
      .update(notificationPreferencesTable)
      .set({ enabled: parsed.data.enabled, time: parsed.data.time })
      .where(eq(notificationPreferencesTable.userId, req.user.id))
      .returning();
  }

  res.json({ id: prefs.id, userId: prefs.userId, enabled: prefs.enabled, time: prefs.time });
});

export default router;
