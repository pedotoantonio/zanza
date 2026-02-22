import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '../../../lib/prisma';
import { withErrorHandler } from '../../../lib/api-handler';
import { requireString, requireNumber } from '../../../lib/validation';

export default withErrorHandler(async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getSession({ req });
  if (req.method === 'GET') {
    const { category, search } = req.query;
    const where: any = {};
    if (category) where.category = category;
    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } }
      ];
    }
    const offers = await prisma.offer.findMany({ where });
    return res.status(200).json(offers);
  }
  if (req.method === 'POST') {
    if (!session) return res.status(401).json({ error: 'Unauthorized' });
    if (session.user.role !== 'SKILLED') return res.status(403).json({ error: 'Forbidden' });

    const title = requireString(req.body.title, 'title', { minLength: 3, maxLength: 200 });
    const description = requireString(req.body.description, 'description', { minLength: 10, maxLength: 5000 });
    const category = requireString(req.body.category, 'category', { minLength: 2, maxLength: 100 });
    const price = requireNumber(req.body.price, 'price', { min: 0.01, max: 100000 });
    const duration = requireNumber(req.body.duration, 'duration', { min: 1, max: 1440 });

    const offer = await prisma.offer.create({
      data: {
        title,
        description,
        category,
        price,
        duration: Math.round(duration),
        skilledId: session.user.id
      }
    });
    return res.status(201).json(offer);
  }
  res.setHeader('Allow', ['GET', 'POST']);
  res.status(405).end(`Method ${req.method} Not Allowed`);
});
