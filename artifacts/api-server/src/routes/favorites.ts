import { Router, type IRouter } from "express";
import { db, favoritesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  AddFavoriteBody,
  DeleteFavoriteParams,
  ListFavoritesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/favorites", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const favorites = await db
    .select()
    .from(favoritesTable)
    .where(eq(favoritesTable.userId, req.user.id))
    .orderBy(favoritesTable.createdAt);

  res.json(ListFavoritesResponse.parse({ favorites: favorites.map(f => ({
    ...f,
    createdAt: f.createdAt.toISOString(),
  })) }));
});

router.post("/favorites", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = AddFavoriteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [favorite] = await db
    .insert(favoritesTable)
    .values({
      userId: req.user.id,
      type: parsed.data.type,
      emotion: parsed.data.emotion,
      content: parsed.data.content,
      reference: parsed.data.reference ?? null,
    })
    .returning();

  res.status(201).json({
    ...favorite,
    createdAt: favorite.createdAt.toISOString(),
  });
});

router.delete("/favorites/:id", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = DeleteFavoriteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(favoritesTable)
    .where(
      and(
        eq(favoritesTable.id, params.data.id),
        eq(favoritesTable.userId, req.user.id)
      )
    )
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Favorite not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
