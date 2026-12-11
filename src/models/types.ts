export type ToolCondition = 'good' | 'fair' | 'poor';

export interface Tool {
  id: number;
  name: string;
  category: string;
  condition: ToolCondition;
  available: boolean;
}

export type MembershipTier = 'standard' | 'premium';

export interface Member {
  id: number;
  name: string;
  email: string;
  tier: MembershipTier;
}

export interface Loan {
  id: number;
  toolId: number;
  memberId: number;
  borrowedAt: string; // ISO 8601
  dueAt: string; // ISO 8601
  returnedAt: string | null; // ISO 8601, null while the tool is still out
}

export interface OverdueLoan {
  loanId: number;
  toolName: string;
  memberName: string;
  memberEmail: string;
  dueAt: string; // ISO 8601
  daysOverdue: number;
}

export interface Store {
  tools: Tool[];
  members: Member[];
  loans: Loan[];
  nextToolId: number;
  nextLoanId: number;
}
