import { NextApiRequest, NextApiResponse } from 'next';
import { buffer } from 'micro';
import stripe from '../../../lib/stripe';
import prisma from '../../../lib/prisma';
import Stripe from 'stripe';

export const config = { api: { bodyParser: false } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET is not configured');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  const sig = req.headers['stripe-signature'] || '';
  const buf = await buffer(req);
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(buf.toString(), sig, webhookSecret);
  } catch (err: any) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const sessionObj = event.data.object as Stripe.Checkout.Session;
    const metadata = sessionObj.metadata as { offerId?: string; scoutId?: string };
    if (metadata?.offerId && metadata?.scoutId) {
      const stripeSessionId = sessionObj.id;

      // Idempotency check: skip if already processed
      const existing = await prisma.transaction.findUnique({
        where: { stripeSessionId }
      });
      if (!existing) {
        await prisma.transaction.create({
          data: {
            amount: (sessionObj.amount_total || 0) / 100,
            currency: sessionObj.currency || 'usd',
            offerId: metadata.offerId,
            scoutId: metadata.scoutId,
            stripeSessionId
          }
        });
      }
    }
  }
  res.json({ received: true });
}
