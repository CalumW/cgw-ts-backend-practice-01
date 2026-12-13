import { Router } from 'express';
import { requireApiKey } from '../middleware/apiKey';
import { AppError } from '../middleware/errorHandler';
import { borrowTool, getLoan, listLoans, MAX_LOAN_DAYS, returnLoan, getOverdueLoans } from '../services/loanService';
import { isPositiveInteger, parseId } from '../utils/validators';

// Type unknown because Express types req.query values loosely
function parseOptionalMemberId(memberId: unknown): number | undefined {
  if (memberId !== undefined) {
    const parsed = parseId(String(memberId));
    if (parsed === null) {
      throw new AppError(400, 'memberId must be a positive whole number');
    }
    return parsed;
  }
  return undefined;
}

const router = Router();

router.get('/', (req, res) => {
  const memberId: number | undefined = parseOptionalMemberId(req.query.memberId);

  const activeOnly = req.query.active === 'true';

  res.json(listLoans({ memberId, activeOnly }));
});

router.get('/overdue', (req, res) => {
  const memberId: number | undefined = parseOptionalMemberId(req.query.memberId);

  res.json(getOverdueLoans(memberId));
});

router.get('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    throw new AppError(400, 'Invalid loan id');
  }

  const loan = getLoan(id);
  if (!loan) {
    throw new AppError(404, `Loan ${id} not found`);
  }

  res.json(loan);
});

router.post('/', requireApiKey, (req, res) => {
  const { toolId, memberId, days } = req.body ?? {};

  if (!isPositiveInteger(toolId) || !isPositiveInteger(memberId)) {
    throw new AppError(400, 'toolId and memberId must be positive whole numbers');
  }
  if (days !== undefined && (!isPositiveInteger(days) || days > MAX_LOAN_DAYS)) {
    throw new AppError(400, `days must be a whole number between 1 and ${MAX_LOAN_DAYS}`);
  }

  const loan = borrowTool(toolId, memberId, days);
  res.status(201).json(loan);
});

router.post('/:id/return', requireApiKey, (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    throw new AppError(400, 'Invalid loan id');
  }

  res.json(returnLoan(id));
});

export default router;
