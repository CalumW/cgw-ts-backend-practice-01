# TL-142: Overdue loans report, plus a bug from the front desk

Hi,

Two things have come in from the library team. The first is the one we'd like done properly. The second is a bug report from the front desk.

This was written in a hurry. If anything is unclear, make a reasonable call and note your assumption.

## 1. Overdue loans report

Staff want to see which tools are overdue so they can chase members. Please add an endpoint that returns all loans that are currently overdue.

For each overdue loan they need:

- the tool's name
- the member's name and email
- when it was due
- how many days overdue it is

Most overdue first.

Staff should also be able to narrow the report down to a single member.

Something like this for each item:

```json
{
  "loanId": 8,
  "toolName": "Tile Cutter",
  "memberName": "Elena Rossi",
  "memberEmail": "elena.rossi@example.com",
  "dueAt": "2026-11-23T10:15:00.000Z",
  "daysOverdue": 18
}
```

## 2. Bug report

From the front desk:

> A tool was handed back this morning and the system recorded it as returned. When we tried to lend it out again, the system said it wasn't available. It seems to happen with every tool that comes back.

Please find out what's going on and fix it.

## 3. Stretch: paginate the tools list

The tools list is getting long. Please add pagination to `GET /tools`, including the total number of tools so a client can work out how many pages there are.

The mobile app calls `GET /tools` with no parameters today and needs to keep working.

## Constraints

- Keep TypeScript strict mode on.
- Follow the conventions already in the codebase where they make sense.
- Avoid adding new runtime dependencies unless you have a good reason.
- Add tests for anything you build or fix.

There's no time limit on this run. Take it at whatever pace helps you understand the code.
