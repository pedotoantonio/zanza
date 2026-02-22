import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '../../../lib/prisma';
import { withErrorHandler } from '../../../lib/api-handler';

export default withErrorHandler(async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
  const session = await getSession({ req });
  if (!session) return res.status(401).json({ error: 'Unauthorized' });
  const userId = session.user.id;
  const role = session.user.role;
  let transactions;
  if (role === 'SCOUT') {
    transactions = await prisma.transaction.findMany({
      where: { scoutId: userId },
      include: { offer: true }
    });
  } else if (role === 'SKILLED') {
    transactions = await prisma.transaction.findMany({
      where: { offer: { skilledId: userId } },
      include: { offer: true }
    });
  } else {
    return res.status(403).json({ error: 'Forbidden' });
  }
  return res.status(200).json(transactions);
});
