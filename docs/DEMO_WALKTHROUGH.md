# Demo Walkthrough Script

1. Start MongoDB, run `npm run seed`, then `npm run dev`.
2. Log in as `borrower@lms.test` / `Password@123`.
3. Show BRE fail: use invalid PAN, salary below 25000, or unemployed. Confirm rule messages appear.
4. Show BRE pass: PAN `ABCDE1234F`, DOB `1994-01-01`, salary `55000`, employment `Salaried`.
5. Upload a PDF/JPG/PNG salary slip under 5 MB.
6. Move amount and tenure sliders. Point out live simple-interest repayment.
7. Submit the application. Status becomes `applied`.
8. Log in as `sanction@lms.test`. Approve the applied loan.
9. Log in as `disbursement@lms.test`. Mark the sanctioned loan as disbursed.
10. Log in as `collection@lms.test`. Record a payment using a unique UTR.
11. Use the exact outstanding balance for the final payment. Confirm the loan auto-closes.
12. Log in as Admin and show access to all modules.
