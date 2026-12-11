import { Loan, Member, Store, Tool } from '../models/types';
import { addDays, now } from '../utils/clock';

// Dates are relative to "now" so the seed data always has a sensible mix of
// current, overdue and returned loans, whenever the server is started.
export function buildSeed(): Store {
  const today = now();
  const daysFromNow = (days: number) => addDays(today, days).toISOString();

  const tools: Tool[] = [
    { id: 1, name: 'Cordless Drill', category: 'power', condition: 'good', available: true },
    { id: 2, name: 'Circular Saw', category: 'power', condition: 'good', available: true },
    { id: 3, name: 'Orbital Sander', category: 'power', condition: 'fair', available: true },
    { id: 4, name: 'Step Ladder', category: 'access', condition: 'good', available: true },
    { id: 5, name: 'Wheelbarrow', category: 'garden', condition: 'fair', available: true },
    { id: 6, name: 'Pressure Washer', category: 'cleaning', condition: 'good', available: true },
    { id: 7, name: 'Tile Cutter', category: 'hand', condition: 'fair', available: true },
    { id: 8, name: 'Hedge Trimmer', category: 'garden', condition: 'good', available: true },
    { id: 9, name: 'Socket Set', category: 'hand', condition: 'good', available: true },
    { id: 10, name: 'Spirit Level', category: 'hand', condition: 'poor', available: true },
    { id: 11, name: 'Wallpaper Steamer', category: 'cleaning', condition: 'fair', available: true },
  ];

  const members: Member[] = [
    { id: 1, name: 'Maya Chen', email: 'maya.chen@example.com', tier: 'premium' },
    { id: 2, name: 'Tom Okafor', email: 'tom.okafor@example.com', tier: 'standard' },
    { id: 3, name: 'Priya Nair', email: 'priya.nair@example.com', tier: 'standard' },
    { id: 4, name: 'Liam Brennan', email: 'liam.brennan@example.com', tier: 'standard' },
    { id: 5, name: 'Elena Rossi', email: 'elena.rossi@example.com', tier: 'premium' },
  ];

  const loan = (
    id: number,
    toolId: number,
    memberId: number,
    borrowedDaysFromNow: number,
    dueDaysFromNow: number,
    returnedDaysFromNow: number | null,
  ): Loan => ({
    id,
    toolId,
    memberId,
    borrowedAt: daysFromNow(borrowedDaysFromNow),
    dueAt: daysFromNow(dueDaysFromNow),
    returnedAt: returnedDaysFromNow === null ? null : daysFromNow(returnedDaysFromNow),
  });

  const loans: Loan[] = [
    loan(1, 1, 2, -12, -5, null),
    loan(2, 2, 1, -3, 4, null),
    loan(3, 6, 3, -10, -3, null),
    loan(4, 8, 2, -2, 5, null),
    loan(5, 3, 4, -20, -13, -12),
    loan(6, 4, 5, -30, -23, -24),
    loan(7, 5, 1, -15, -8, -9),
    loan(8, 7, 5, -25, -18, null),
  ];

  // A tool that is currently out on loan isn't available.
  for (const l of loans) {
    if (l.returnedAt === null) {
      const tool = tools.find((t) => t.id === l.toolId);
      if (tool) {
        tool.available = false;
      }
    }
  }

  return { tools, members, loans, nextToolId: 12, nextLoanId: 9 };
}
