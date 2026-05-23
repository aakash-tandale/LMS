# API Contract

Base URL: `http://localhost:4000/api`

All protected routes use:

```http
Authorization: Bearer <token>
```

## Auth

`POST /auth/register`

```json
{ "name": "Aakash", "email": "aakash@example.com", "password": "Password@123" }
```

Creates a borrower and returns `{ token, user }`.

`POST /auth/login`

```json
{ "email": "borrower@lms.test", "password": "Password@123" }
```

Returns `{ token, user }`.

`GET /auth/me`

Returns the authenticated user.

## Borrower Application

`GET /applications/me`

Returns latest `{ application, loan }` for the borrower.

`PUT /applications/personal-details`

```json
{
  "fullName": "Borrower Demo",
  "pan": "ABCDE1234F",
  "dateOfBirth": "1994-01-01",
  "monthlySalary": 55000,
  "employmentMode": "salaried"
}
```

Runs BRE. Failed rules return `422`.

`POST /applications/salary-slip`

Multipart form field: `salarySlip`. Accepts PDF/JPG/PNG, max 5 MB.

`POST /applications/submit`

```json
{ "amount": 100000, "tenureDays": 90 }
```

Creates a loan with `applied` status.

## Dashboard

`GET /dashboard/sales/leads`

Roles: Admin, Sales.

Returns registered borrowers without submitted loans.

`GET /dashboard/modules/:module`

`module` is `sanction`, `disbursement`, or `collection`.

Roles: Admin or the matching executive role.

`POST /dashboard/loans/:loanId/sanction`

Roles: Admin, Sanction.

```json
{ "notes": "Approved after review" }
```

Valid transition: `applied -> sanctioned`.

`POST /dashboard/loans/:loanId/reject`

Roles: Admin, Sanction.

```json
{ "reason": "Documents insufficient" }
```

Valid transition: `applied -> rejected`.

`POST /dashboard/loans/:loanId/disburse`

Roles: Admin, Disbursement.

```json
{ "reference": "DISB-1001" }
```

Valid transition: `sanctioned -> disbursed`.

`POST /dashboard/loans/:loanId/payments`

Roles: Admin, Collection.

```json
{ "utrNumber": "UTR123456", "amount": 102959, "paidAt": "2026-05-23" }
```

Records payment. Auto-closes if outstanding balance becomes zero.

`GET /dashboard/loans/:loanId/payments`

Roles: Admin, Collection.
