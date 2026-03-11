import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GetUserPremiumStatusResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/user/premium", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.user.id));

  if (!user) {
    res.status(401).json({ error: "User not found" });
    return;
  }

  res.json(GetUserPremiumStatusResponse.parse({
    isPremium: user.isPremium,
    userId: user.id,
    subscriptionEndsAt: user.subscriptionEndsAt?.toISOString() ?? null,
  }));
});

export default router;
