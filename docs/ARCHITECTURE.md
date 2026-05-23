# Architecture

## Requirement Breakdown

- Borrower portal: auth, protected pages, personal details, BRE validation, salary-slip upload, loan amount and tenure sliders, simple-interest preview, submit loan.
- Operations dashboard: Sales sees pre-application leads, Sanction reviews applied loans and approves/rejects with reason, Disbursement marks sanctioned loans as disbursed, Collection records payments for disbursed loans.
- RBAC: Admin sees all modules; each executive sees only their own module; borrowers cannot access dashboard.
- Validations: server-side BRE, PAN regex, file type and size, loan amount INR 50K-5L, tenure 30-365 days, unique UTR, payment amount cannot exceed outstanding balance.
- Deliverables: runnable repo, `.env.example`, seed script, credentials, README, API docs, architecture docs, demo script.

## Assumptions

- Borrower self-registration always creates a `borrower` role.
- Internal executive accounts are created only by seed data for this assignment.
- Salary slips are stored locally in API uploads for demo simplicity; production would use object storage.
- Payment can be partial, but cannot overpay. Loan closes when outstanding balance reaches zero.
- Interest uses rounded simple interest in INR: `P * 12 * tenureDays / (365 * 100)`.

## Architecture Decisions

- Monorepo with `apps/api` and `apps/web` keeps independent runtime boundaries while sharing one install command.
- Backend uses controller-service-model layering. Business rules and loan transitions live in services.
- Zod validates DTOs at API boundary and React Hook Form validates UI forms.
- JWT is passed as bearer token and hydrated through Zustand on the client.
- Mongoose unique indexes enforce email, one loan per application, and unique UTR.

## Database Schema

`users`: name, email, passwordHash, role, isActive.

`applications`: borrower, status, personalDetails, BRE result, salarySlip metadata, loanConfig, submittedAt.

`loans`: borrower, application, status, principal, tenureDays, interestRatePa, interestAmount, totalRepayment, totalPaid, outstandingBalance, sanction/rejection/disbursement metadata, closedAt.

`payments`: loan, borrower, utrNumber, amount, paidAt, recordedBy.

## Edge Cases

- Duplicate email returns `409`.
- Invalid or missing token returns `401`.
- Role mismatch returns `403`.
- Failed BRE returns `422` with rule-level failures.
- Upload without passed BRE returns `409`.
- Invalid upload type or size returns `422`.
- Submitting without salary slip returns `409`.
- Sanction/reject/disburse/payment from wrong status returns `409`.
- Duplicate UTR returns `409`.
- Overpayment returns `422`.

## Folder Structure

```text
apps/api/src
  config        environment and database
  constants     roles, statuses, limits
  controllers   HTTP handlers
  dto           Zod request schemas
  middleware    auth, RBAC, validation, upload, errors
  models        Mongoose schemas
  routes        Express route maps
  services      business logic
  utils         shared helpers

apps/web/src
  app           Next.js routes
  components    reusable UI and shell
  constants     labels and config
  lib           API client and math
  store         Zustand auth store
  types         domain types
```

## Execution Plan

1. Architecture and project setup.
2. Backend foundation, models, validation, errors.
3. Auth and RBAC.
4. BRE and loan math.
5. Borrower workflow.
6. Operations dashboard.
7. Frontend polish.
8. Seed data and documentation.
