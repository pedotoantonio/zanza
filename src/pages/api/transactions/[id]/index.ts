import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '../../../../lib/prisma';
import { withErrorHandler } from '../../../../lib/api-handler';

export default withErrorHandler(async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
  const session = await getSession({ req });
  if (!session) return res.status(401).json({ error: 'Unauthorized' });
  const userId = session.user.id;
  const role = session.user.role;
  const { id } = req.query;
  const transaction = await prisma.transaction.findUnique({
    where: { id: id as string },
    include: { offer: true }
  });
  if (!transaction) return res.status(404).json({ error: 'Transaction not found' });
  if (role === 'SCOUT' && transaction.scoutId !== userId) {
    return res.status(403).json({ error: 'Forbidden' });
  } else if (role === 'SKILLED') {
    const offer = await prisma.offer.findUnique({ where: { id: transaction.offerId } });
    if (!offer || offer.skilledId !== userId) {
      return res.status(403).json({ error: 'Forbidden' });
    }
  } else {
    return res.status(403).json({ error: 'Forbidden' });
  }
  return res.status(200).json(transaction);
});
