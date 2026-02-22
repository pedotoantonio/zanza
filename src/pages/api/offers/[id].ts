import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '../../../lib/prisma';
import { withErrorHandler } from '../../../lib/api-handler';
import { requireString, requireNumber } from '../../../lib/validation';

export default withErrorHandler(async function handler(req: NextApiRequest, res: NextApiResponse) {
  const {
    query: { id },
    method
  } = req;
  const session = await getSession({ req });
  if (method === 'GET') {
    const offer = await prisma.offer.findUnique({
      where: { id: id as string },
      include: { skilled: { select: { id: true, name: true, image: true } }, reviews: true }
    });
    if (!offer) return res.status(404).json({ error: 'Offer not found' });
    return res.status(200).json(offer);
  }
  if (!session) return res.status(401).json({ error: 'Unauthorized' });
  if (session.user.role !== 'SKILLED') return res.status(403).json({ error: 'Forbidden' });
  const existing = await prisma.offer.findUnique({ where: { id: id as string } });
  if (!existing || existing.skilledId !== session.user.id) {
    return res.status(403).json({ error: 'Not the owner' });
  }
  if (method === 'PUT') {
    const title = requireString(req.body.title, 'title', { minLength: 3, maxLength: 200 });
    const description = requireString(req.body.description, 'description', { minLength: 10, maxLength: 5000 });
    const category = requireString(req.body.category, 'category', { minLength: 2, maxLength: 100 });
    const price = requireNumber(req.body.price, 'price', { min: 0.01, max: 100000 });
    const duration = requireNumber(req.body.duration, 'duration', { min: 1, max: 1440 });

    const updated = await prisma.offer.update({
      where: { id: id as string },
      data: { title, description, category, price, duration: Math.round(duration) }
    });
    return res.status(200).json(updated);
  }
  if (method === 'DELETE') {
    await prisma.offer.delete({ where: { id: id as string } });
    return res.status(204).end();
  }
  res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
  res.status(405).end(`Method ${method} Not Allowed`);
});
