import { Router } from 'express';
import { getStore } from '../data/store';
import { AppError } from '../middleware/errorHandler';
import { parseId } from '../utils/validators';

const router = Router();

router.get('/', (_req, res) => {
  res.json(getStore().members);
});

router.get('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    throw new AppError(400, 'Invalid member id');
  }

  const member = getStore().members.find((m) => m.id === id);
  if (!member) {
    throw new AppError(404, `Member ${id} not found`);
  }

  res.json(member);
});

export default router;
