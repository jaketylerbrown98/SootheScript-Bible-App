import express, { Router, type IRouter, type Request, type Response } from "express";
import Stripe from "stripe";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

// ─── Helper: get Stripe client ────────────────────────────────────────────────
function getStripe() {
  const key = process.env["STRIPE_SECRET_KEY"];
  if (!key) throw new Error("STRIPE_SECRET_KEY not set");
  return new Stripe(key);
}

// ─── Helper: look up user by stripeCustomerId ─────────────────────────────────
async function findUserByCustomerId(customerId: string) {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.stripeCustomerId, customerId))
    .limit(1);
  return user ?? null;
}

// ─── Helper: get period end from a Stripe subscription ───────────────────────
async function getPeriodEnd(stripe: Stripe, subscriptionId: string): Promise<Date | null> {
  try {
    const sub = await stripe.subscriptions.retrieve(subscriptionId);
    return new Date(sub.current_period_end * 1000);
  } catch {
    return null;
  }
}

// ─── Webhook handler ──────────────────────────────────────────────────────────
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
      // ── Initial checkout completion ─────────────────────────────────────────
      if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.client_reference_id;
        const customerId = session.customer as string | null;

        if (!userId) {
          console.warn("checkout.session.completed: missing client_reference_id");
          res.json({ received: true });
          return;
        }

        // Try to get the real period end from the subscription
        let subscriptionEndsAt: Date = new Date();
        subscriptionEndsAt.setMonth(subscriptionEndsAt.getMonth() + 1); // fallback

        if (session.subscription) {
          const periodEnd = await getPeriodEnd(stripe, session.subscription as string);
          if (periodEnd) subscriptionEndsAt = periodEnd;
        }

        await db
          .update(usersTable)
          .set({
            isPremium: true,
            subscriptionEndsAt,
            ...(customerId ? { stripeCustomerId: customerId } : {}),
          })
          .where(eq(usersTable.id, userId));

        console.log(`✓ checkout: user ${userId} premium until ${subscriptionEndsAt.toISOString()}`);
      }

      // ── Subscription created (catches any checkout.session race) ────────────
      if (event.type === "customer.subscription.created") {
        const sub = event.data.object as Stripe.Subscription;
        const customerId = sub.customer as string;
        const subscriptionEndsAt = new Date(sub.current_period_end * 1000);

        const user = await findUserByCustomerId(customerId);
        if (user) {
          await db
            .update(usersTable)
            .set({ isPremium: true, subscriptionEndsAt })
            .where(eq(usersTable.id, user.id));
          console.log(`✓ subscription.created: user ${user.id} premium until ${subscriptionEndsAt.toISOString()}`);
        } else {
          console.warn(`subscription.created: no user found for customerId ${customerId}`);
        }
      }

      // ── Successful invoice payment = subscription renewed ───────────────────
      if (event.type === "invoice.paid") {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        // Only process recurring subscription invoices (billing_reason = 'subscription_cycle')
        if (invoice.billing_reason !== "subscription_create" && invoice.subscription) {
          const periodEnd = await getPeriodEnd(stripe, invoice.subscription as string);
          if (periodEnd) {
            const user = await findUserByCustomerId(customerId);
            if (user) {
              await db
                .update(usersTable)
                .set({ isPremium: true, subscriptionEndsAt: periodEnd })
                .where(eq(usersTable.id, user.id));
              console.log(`✓ invoice.paid: user ${user.id} premium extended to ${periodEnd.toISOString()}`);
            }
          }
        }
      }

      // ── Cancellation / lapse ────────────────────────────────────────────────
      if (
        event.type === "customer.subscription.deleted" ||
        (event.type === "customer.subscription.updated" &&
          ["canceled", "unpaid", "past_due"].includes(
            (event.data.object as Stripe.Subscription).status
          ))
      ) {
        const sub = event.data.object as Stripe.Subscription;
        const customerId = sub.customer as string;

        const user = await findUserByCustomerId(customerId);
        if (user) {
          await db
            .update(usersTable)
            .set({ isPremium: false, subscriptionEndsAt: null })
            .where(eq(usersTable.id, user.id));
          console.log(`✓ subscription cancelled: user ${user.id} (status: ${sub.status})`);
        } else {
          console.warn(`cancellation: no user found for customerId ${customerId}`);
        }
      }
    } catch (err) {
      console.error("Webhook processing error:", err);
    }

    res.json({ received: true });
  }
);

export default router;
