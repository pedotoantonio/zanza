import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '../../../lib/prisma';
import { withErrorHandler } from '../../../lib/api-handler';
import { requireString, requireNumber } from '../../../lib/validation';

export default withErrorHandler(async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getSession({ req });
  if (req.method === 'GET') {
    const { offerId } = req.query;
    if (!offerId) return res.status(400).json({ error: 'Missing offerId' });
    const reviews = await prisma.review.findMany({
      where: { offerId: offerId as string },
      include: { reviewer: { select: { id: true, name: true, image: true } } }
    });
    return res.status(200).json(reviews);
  }
  if (req.method === 'POST') {
    if (!session) return res.status(401).json({ error: 'Unauthorized' });
    if (session.user.role !== 'SCOUT') return res.status(403).json({ error: 'Forbidden' });

    const offerId = requireString(req.body.offerId, 'offerId');
    const rating = requireNumber(req.body.rating, 'rating', { min: 1, max: 5 });
    let comment: string | undefined;
    if (req.body.comment !== undefined && req.body.comment !== null && req.body.comment !== '') {
      comment = requireString(req.body.comment, 'comment', { maxLength: 2000 });
    }

    const tx = await prisma.transaction.findFirst({
      where: { offerId, scoutId: session.user.id, status: 'COMPLETED' }
    });
    if (!tx) {
      return res.status(403).json({ error: 'No completed transaction for this offer' });
    }
    const offer = await prisma.offer.findUnique({ where: { id: offerId } });
    if (!offer) return res.status(404).json({ error: 'Offer not found' });
    const review = await prisma.review.create({
      data: {
        rating: Math.round(rating),
        comment,
        reviewerId: session.user.id,
        revieweeId: offer.skilledId,
        offerId: offer.id
      }
    });
    return res.status(201).json(review);
  }
  res.setHeader('Allow', ['GET', 'POST']);
  res.status(405).end(`Method ${req.method} Not Allowed`);
});
