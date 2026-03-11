import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import versesRouter from "./verses";
import prayerRouter from "./prayer";
import audioRouter from "./audio";
import favoritesRouter from "./favorites";
import notificationsRouter from "./notifications";
import userRouter from "./user";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(versesRouter);
router.use(prayerRouter);
router.use(audioRouter);
router.use(favoritesRouter);
router.use(notificationsRouter);
router.use(userRouter);

export default router;
