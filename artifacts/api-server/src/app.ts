import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { authMiddleware } from "./middlewares/authMiddleware";
import router from "./routes";
import stripeRouter from "./routes/stripe";

const app: Express = express();

app.use(cors({ credentials: true, origin: true }));
app.use(cookieParser());

// Stripe webhook must be mounted before express.json() — it needs the raw body for signature verification
app.use("/api", stripeRouter);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(authMiddleware);

app.use("/api", router);

export default app;
