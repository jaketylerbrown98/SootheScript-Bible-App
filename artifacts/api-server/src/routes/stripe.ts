import express, { Router, type IRouter, type Request, type Response } from "express";
import Stripe from "stripe";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.post(
  "/stripe/webhook",
  express.raw({ type: "application/json" }),
  async (req: Request, res: Response): Promise<void> => {
    const stripeSecret = process.env["STRIPE_SECRET_KEY"];
    const webhookSecret = process.env["STRIPE_WEBHOOK_SECRET"];

    if (!stripeSecret || !webhookSecret) {
      console.error("Stripe env vars not configured");
      res.status(500).json({ error: "Stripe not configured" });
      return;
    }

    const stripe = new Stripe(stripeSecret);
    const sig = req.headers["stripe-signature"];

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig as string, webhookSecret);
    } catch (err) {
      console.error("Webhook signature verification failed:", err);
      res.status(400).json({ error: "Invalid signature" });
      return;
    }

    try {
      if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.client_reference_id;

        if (!userId) {
          console.warn("checkout.session.completed: missing client_reference_id — user ID not passed");
          res.json({ received: true });
          return;
        }

        const subscriptionEndsAt = new Date();
        subscriptionEndsAt.setMonth(subscriptionEndsAt.getMonth() + 1);

        await db
          .update(usersTable)
          .set({ isPremium: true, subscriptionEndsAt })
          .where(eq(usersTable.id, userId));

        console.log(`✓ User ${userId} marked as premium until ${subscriptionEndsAt.toISOString()}`);
      }

      if (
        event.type === "customer.subscription.deleted" ||
        (event.type === "customer.subscription.updated" &&
          ["canceled", "unpaid", "past_due"].includes(
            (event.data.object as Stripe.Subscription).status
          ))
      ) {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;
        const customer = (await stripe.customers.retrieve(customerId)) as Stripe.Customer;
        const userId = customer.metadata?.userId;

        if (userId) {
          await db
            .update(usersTable)
            .set({ isPremium: false, subscriptionEndsAt: null })
            .where(eq(usersTable.id, userId));
          console.log(`✓ User ${userId} premium revoked (status: ${subscription.status})`);
        }
      }
    } catch (err) {
      console.error("Webhook processing error:", err);
    }

    res.json({ received: true });
  }
);

export default router;
