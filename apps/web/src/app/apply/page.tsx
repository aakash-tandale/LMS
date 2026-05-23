"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calculator, FileUp, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";
import { Badge, Button, Field, Input, Panel, Select } from "@/components/ui";
import { api, apiErrorMessage } from "@/lib/api";
import { calculateLoan, formatCurrency } from "@/lib/loanMath";
import { useAuthStore } from "@/store/authStore";
import type { Application, Loan } from "@/types/domain";

const personalSchema = z.object({
  fullName: z.string().min(2),
  pan: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, "Use PAN format ABCDE1234F"),
  dateOfBirth: z.string().min(1),
  monthlySalary: z.coerce.number().min(1),
  employmentMode: z.enum(["salaried", "self_employed", "unemployed"])
});

type PersonalValues = z.infer<typeof personalSchema>;

export default function ApplyPage() {
  const router = useRouter();
  const { user, hydrated, hydrate } = useAuthStore();
  const [application, setApplication] = useState<Application | null>(null);
  const [loan, setLoan] = useState<Loan | null>(null);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [amount, setAmount] = useState(100000);
  const [tenureDays, setTenureDays] = useState(90);
  const math = useMemo(() => calculateLoan(amount, tenureDays), [amount, tenureDays]);

  const form = useForm<PersonalValues>({
    resolver: zodResolver(personalSchema),
    defaultValues: { employmentMode: "salaried", monthlySalary: 45000, pan: "ABCDE1234F" }
  });

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) router.push("/login");
    if (user && user.role !== "borrower") router.push("/dashboard");
  }, [hydrated, router, user]);

  async function refresh() {
    try {
      const { data } = await api.get<{ application: Application | null; loan: Loan | null }>("/applications/me");
      setApplication(data.application);
      setLoan(data.loan);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.role === "borrower") void refresh();
  }, [user]);

  async function savePersonal(values: PersonalValues) {
    try {
      const { data } = await api.put<{ application: Application }>("/applications/personal-details", values);
      setApplication(data.application);
      toast.success("Eligibility passed");
    } catch (error) {
      toast.error(apiErrorMessage(error));
      await refresh();
    }
  }

  async function upload() {
    if (!file) return toast.error("Choose a salary slip first");
    const body = new FormData();
    body.append("salarySlip", file);
    try {
      const { data } = await api.post<{ application: Application }>("/applications/salary-slip", body);
      setApplication(data.application);
      toast.success("Salary slip uploaded");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  }

  async function submitLoan() {
    try {
      const { data } = await api.post<{ application: Application; loan: Loan }>("/applications/submit", { amount, tenureDays });
      setApplication(data.application);
      setLoan(data.loan);
      toast.success("Loan application submitted");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  }

  if (loading || !hydrated) return <Panel>Loading application...</Panel>;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <section className="grid gap-5">
        <div>
          <p className="text-sm font-semibold text-brand">Borrower Portal</p>
          <h1 className="text-3xl font-bold">Loan application</h1>
        </div>
        <Panel>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">1. Personal details and BRE</h2>
            {application?.bre?.passed ? <Badge tone="green">Eligible</Badge> : <Badge>Pending</Badge>}
          </div>
          <form onSubmit={form.handleSubmit(savePersonal)} className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" error={form.formState.errors.fullName?.message}>
              <Input {...form.register("fullName")} defaultValue={application?.personalDetails?.fullName} />
            </Field>
            <Field label="PAN" error={form.formState.errors.pan?.message}>
              <Input {...form.register("pan")} />
            </Field>
            <Field label="Date of birth" error={form.formState.errors.dateOfBirth?.message}>
              <Input type="date" {...form.register("dateOfBirth")} />
            </Field>
            <Field label="Monthly salary" error={form.formState.errors.monthlySalary?.message}>
              <Input type="number" {...form.register("monthlySalary")} />
            </Field>
            <Field label="Employment mode" error={form.formState.errors.employmentMode?.message}>
              <Select {...form.register("employmentMode")}>
                <option value="salaried">Salaried</option>
                <option value="self_employed">Self-employed</option>
                <option value="unemployed">Unemployed</option>
              </Select>
            </Field>
            <div className="flex items-end">
              <Button disabled={form.formState.isSubmitting}>Run eligibility</Button>
            </div>
          </form>
          {application?.bre?.failures?.length ? (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {application.bre.failures.map((failure) => (
                <p key={failure.rule}><strong>{failure.rule}:</strong> {failure.message}</p>
              ))}
            </div>
          ) : null}
        </Panel>

        <Panel>
          <h2 className="text-lg font-bold">2. Upload salary slip</h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Input type="file" accept="application/pdf,image/jpeg,image/png" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
            <Button onClick={upload} disabled={!application?.bre?.passed}>
              <FileUp size={16} /> Upload
            </Button>
          </div>
          <p className="mt-2 text-sm text-muted">
            {application?.salarySlip ? `Uploaded: ${application.salarySlip.originalName}` : "PDF, JPG, or PNG up to 5 MB."}
          </p>
        </Panel>

        <Panel>
          <h2 className="text-lg font-bold">3. Loan configuration</h2>
          <div className="mt-5 grid gap-5">
            <Field label={`Loan amount: ${formatCurrency(amount)}`}>
              <input type="range" min={50000} max={500000} step={10000} value={amount} onChange={(event) => setAmount(Number(event.target.value))} />
            </Field>
            <Field label={`Tenure: ${tenureDays} days`}>
              <input type="range" min={30} max={365} step={5} value={tenureDays} onChange={(event) => setTenureDays(Number(event.target.value))} />
            </Field>
            <Button onClick={submitLoan} disabled={!application?.salarySlip || Boolean(loan)}>
              <Send size={16} />
              {loan ? "Application submitted" : "Apply"}
            </Button>
          </div>
        </Panel>
      </section>
      <aside className="grid content-start gap-5">
        <Panel>
          <div className="flex items-center gap-2">
            <Calculator size={18} />
            <h2 className="font-bold">Live repayment</h2>
          </div>
          <dl className="mt-5 grid gap-3 text-sm">
            <div className="flex justify-between"><dt>Principal</dt><dd className="font-semibold">{formatCurrency(amount)}</dd></div>
            <div className="flex justify-between"><dt>Interest rate</dt><dd className="font-semibold">12% p.a.</dd></div>
            <div className="flex justify-between"><dt>Interest</dt><dd className="font-semibold">{formatCurrency(math.interestAmount)}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-base"><dt>Total</dt><dd className="font-bold">{formatCurrency(math.totalRepayment)}</dd></div>
          </dl>
        </Panel>
        <Panel>
          <h2 className="font-bold">Current status</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone={loan ? "blue" : "neutral"}>{loan?.status ?? application?.status ?? "not started"}</Badge>
            {loan ? <Badge tone="amber">Outstanding {formatCurrency(loan.outstandingBalance)}</Badge> : null}
          </div>
        </Panel>
      </aside>
    </div>
  );
}
