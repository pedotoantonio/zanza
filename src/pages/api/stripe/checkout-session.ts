import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import stripe from '../../../lib/stripe';
import prisma from '../../../lib/prisma';
import { withErrorHandler } from '../../../lib/api-handler';
import { requireString, requireNumber } from '../../../lib/validation';

export default withErrorHandler(async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }
  const sessionNext = await getSession({ req });
  if (!sessionNext) return res.status(401).json({ error: 'Unauthorized' });
  if (sessionNext.user.role !== 'SCOUT') return res.status(403).json({ error: 'Forbidden' });

  const offerId = requireString(req.body.offerId, 'offerId');
  const quantity = req.body.quantity !== undefined
    ? requireNumber(req.body.quantity, 'quantity', { min: 1, max: 10 })
    : 1;

  const offer = await prisma.offer.findUnique({ where: { id: offerId } });
  if (!offer) return res.status(404).json({ error: 'Offer not found' });

  const baseUrl = process.env.NEXTAUTH_URL;
  if (!baseUrl) {
    return res.status(500).json({ error: 'Server configuration error' });
  }

  const stripeSession = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: { name: offer.title },
          unit_amount: Math.round(offer.price * 100),
        },
        quantity: Math.round(quantity)
      }
    ],
    mode: 'payment',
    metadata: {
      offerId: offer.id,
      scoutId: sessionNext.user.id
    },
    success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/cancel`,
  });
  return res.status(200).json({ id: stripeSession.id });
});
