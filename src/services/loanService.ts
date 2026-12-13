import { getStore } from '../data/store';
import { AppError } from '../middleware/errorHandler';
import { Loan, MembershipTier, OverdueLoan } from '../models/types';
import { addDays, now, MS_PER_DAY } from '../utils/clock';

export const DEFAULT_LOAN_DAYS = 7;
export const MAX_LOAN_DAYS = 28;

const LOAN_LIMITS: Record<MembershipTier, number> = {
  standard: 2,
  premium: 5,
};

interface LoanFilter {
  memberId?: number;
  activeOnly?: boolean;
}

export function listLoans(filter: LoanFilter = {}): Loan[] {
  let { loans } = getStore();

  if (filter.memberId !== undefined) {
    loans = loans.filter((l) => l.memberId === filter.memberId);
  }
  if (filter.activeOnly) {
    loans = loans.filter((l) => l.returnedAt === null);
  }

  return loans;
}

export function getLoan(id: number): Loan | undefined {
  return getStore().loans.find((l) => l.id === id);
}

export function getActiveLoansForMember(memberId: number): Loan[] {
  return getStore().loans.filter((l) => l.memberId === memberId && l.returnedAt === null);
}

export function getOverdueLoans(memberId: number | undefined): OverdueLoan[] {
  const { members, tools } = getStore();
  let { loans } = getStore();
  const nowMs = now().getTime();

  if (memberId !== undefined) {
    loans = loans.filter((l) => l.memberId === memberId);
  }

  return loans
    .filter((l) => l.returnedAt === null && new Date(l.dueAt).getTime() < nowMs)
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
    .map((l) => {
      const member = members.find((m) => m.id === l.memberId);
      if (!member) {
        throw new AppError(500, `Data integrity error: loan ${l.id} references member ${l.memberId}, who does not exist`);
      }

      const tool = tools.find((t) => t.id === l.toolId);
      if (!tool) {
        throw new AppError(500, `Data integrity error: loan ${l.id} references tool ${l.toolId}, which does not exist`);
      }

      return {
        loanId: l.id,
        toolName: tool.name,
        memberName: member.name,
        memberEmail: member.email,
        dueAt: l.dueAt,
        daysOverdue: Math.ceil((nowMs - new Date(l.dueAt).getTime()) / MS_PER_DAY),
      };
    });
}

export function borrowTool(toolId: number, memberId: number, days: number = DEFAULT_LOAN_DAYS): Loan {
  const store = getStore();

  const tool = store.tools.find((t) => t.id === toolId);
  if (!tool) {
    throw new AppError(404, `Tool ${toolId} not found`);
  }

  const member = store.members.find((m) => m.id === memberId);
  if (!member) {
    throw new AppError(404, `Member ${memberId} not found`);
  }

  if (!tool.available) {
    throw new AppError(409, 'Tool is not available');
  }

  const activeLoans = getActiveLoansForMember(memberId);
  if (activeLoans.length > LOAN_LIMITS[member.tier]) {
    throw new AppError(409, `Loan limit reached for ${member.tier} members`);
  }

  const borrowedAt = now();
  const loan: Loan = {
    id: store.nextLoanId++,
    toolId,
    memberId,
    borrowedAt: borrowedAt.toISOString(),
    dueAt: addDays(borrowedAt, days).toISOString(),
    returnedAt: null,
  };

  store.loans.push(loan);
  tool.available = false;

  return loan;
}

export function returnLoan(loanId: number): Loan {
  const loan = getLoan(loanId);
  if (!loan) {
    throw new AppError(404, `Loan ${loanId} not found`);
  }
  if (loan.returnedAt !== null) {
    throw new AppError(409, 'Loan has already been returned');
  }

  const tool = getStore().tools.find((t) => t.id === loan.toolId);
  if (!tool) {
    throw new AppError(500, `Data integrity error: loan ${loan.id} references tool ${loan.toolId}, which does not exist`);
  }
  tool.available = true;

  loan.returnedAt = now().toISOString();

  return loan;
}
