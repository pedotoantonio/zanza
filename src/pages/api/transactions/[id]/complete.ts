import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '../../../../lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
  const session = await getSession({ req });
  if (!session) return res.status(401).json({ error: 'Unauthorized' });
  const { id } = req.query;
  // Only SKILLED owner can mark as completed
  // @ts-ignore
  if (session.user.role !== 'SKILLED') return res.status(403).json({ error: 'Forbidden' });
  const transaction = await prisma.transaction.findUnique({ where: { id: id as string } });
  if (!transaction) return res.status(404).json({ error: 'Transaction not found' });
  // verify ownership: the offer owner matches user
  const offer = await prisma.offer.findUnique({ where: { id: transaction.offerId } });
  if (!offer || offer.skilledId !== session.user.id) {
    return res.status(403).json({ error: 'Not the owner of this transaction' });
  }
  const updated = await prisma.transaction.update({
    where: { id: id as string },
    data: { status: 'COMPLETED' }
  });
  return res.status(200).json(updated);
}