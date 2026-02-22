import { NextApiRequest, NextApiResponse } from 'next';
import { ValidationError } from './validation';
import { Prisma } from '@prisma/client';

type ApiHandler = (req: NextApiRequest, res: NextApiResponse) => Promise<any>;

export function withErrorHandler(handler: ApiHandler): ApiHandler {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      await handler(req, res);
    } catch (error) {
      if (error instanceof ValidationError) {
        return res.status(400).json({ error: error.message });
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          return res.status(404).json({ error: 'Record not found' });
        }
        if (error.code === 'P2002') {
          return res.status(409).json({ error: 'Record already exists' });
        }
      }
      console.error('Unhandled API error:', error);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  };
}
