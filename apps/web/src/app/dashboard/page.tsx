"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Banknote, Check, CircleDollarSign, SendHorizonal, X } from "lucide-react";
import toast from "react-hot-toast";
import { Badge, Button, Field, Input, Panel, SecondaryButton } from "@/components/ui";
import { roleLabels } from "@/constants/config";
import { api, apiErrorMessage } from "@/lib/api";
import { formatCurrency } from "@/lib/loanMath";
import { useAuthStore } from "@/store/authStore";
import type { Loan, Role, User } from "@/types/domain";

type Lead = Pick<User, "id" | "name" | "email"> & { createdAt: string };
type ModuleKey = "sales" | "sanction" | "disbursement" | "collection";

const moduleByRole: Record<Role, ModuleKey[]> = {
  admin: ["sales", "sanction", "disbursement", "collection"],
  sales: ["sales"],
  sanction: ["sanction"],
  disbursement: ["disbursement"],
  collection: ["collection"],
  borrower: []
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, hydrated, hydrate } = useAuthStore();
  const [active, setActive] = useState<ModuleKey>("sales");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState("");
  const [payment, setPayment] = useState({ utrNumber: "", amount: "", paidAt: new Date().toISOString().slice(0, 10) });
  const modules = useMemo(() => (user ? moduleByRole[user.role] : []), [user]);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) router.push("/login");
    if (user?.role === "borrower") router.push("/apply");
    if (user && moduleByRole[user.role][0]) setActive(moduleByRole[user.role][0]);
  }, [hydrated, router, user]);

  async function load(module = active) {
    setLoading(true);
    try {
      if (module === "sales") {
        const { data } = await api.get<{ leads: Lead[] }>("/dashboard/sales/leads");
        setLeads(data.leads);
        setLoans([]);
      } else {
        const { data } = await api.get<{ loans: Loan[] }>(`/dashboard/modules/${module}`);
        setLoans(data.loans);
        setLeads([]);
      }
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user && modules.length) void load(active);
  }, [active, user]);

  async function action(path: string, body = {}) {
    try {
      await api.post(path, body);
      toast.success("Updated");
      await load();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  }

  if (!hydrated || !user) return <Panel>Loading dashboard...</Panel>;

  return (
    <div className="grid gap-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-brand">Operations Dashboard</p>
          <h1 className="text-3xl font-bold">{roleLabels[user.role]} workspace</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {modules.map((module) => (
            <button
              key={module}
              onClick={() => setActive(module)}
              className={`rounded-md px-3 py-2 text-sm font-semibold capitalize ${active === module ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-line"}`}
            >
              {module}
            </button>
          ))}
        </div>
      </div>

      {active === "sales" ? (
        <Panel>
          <div className="flex items-center gap-2">
            <SendHorizonal size={18} />
            <h2 className="font-bold">Registered borrowers without submitted loans</h2>
          </div>
          {loading ? <p className="mt-4 text-sm text-muted">Loading leads...</p> : null}
          {!loading && leads.length === 0 ? <p className="mt-4 text-sm text-muted">No pre-application leads right now.</p> : null}
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {leads.map((lead) => (
              <div key={lead.email} className="rounded-lg border border-line p-4">
                <p className="font-semibold">{lead.name}</p>
                <p className="text-sm text-muted">{lead.email}</p>
                <Badge>Lead</Badge>
              </div>
            ))}
          </div>
        </Panel>
      ) : (
        <div className="grid gap-4">
          {loading ? <Panel>Loading loans...</Panel> : null}
          {!loading && loans.length === 0 ? <Panel>No loans waiting in this module.</Panel> : null}
          {loans.map((loan) => {
            const borrower = typeof loan.borrower === "string" ? { name: "Borrower", email: "" } : loan.borrower;
            return (
              <Panel key={loan._id}>
                <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold">{borrower.name}</h2>
                      <Badge tone={loan.status === "closed" ? "green" : "blue"}>{loan.status}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted">{borrower.email}</p>
                    <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-4">
                      <Metric label="Principal" value={formatCurrency(loan.principal)} />
                      <Metric label="Interest" value={formatCurrency(loan.interestAmount)} />
                      <Metric label="Total" value={formatCurrency(loan.totalRepayment)} />
                      <Metric label="Outstanding" value={formatCurrency(loan.outstandingBalance)} />
                    </dl>
                  </div>
                  <div className="grid content-start gap-3">
                    {active === "sanction" ? (
                      <>
                        <Button onClick={() => action(`/dashboard/loans/${loan._id}/sanction`)}>
                          <Check size={16} /> Approve
                        </Button>
                        <Field label="Rejection reason">
                          <Input value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Reason" />
                        </Field>
                        <SecondaryButton onClick={() => action(`/dashboard/loans/${loan._id}/reject`, { reason })}>
                          <X size={16} /> Reject
                        </SecondaryButton>
                      </>
                    ) : null}
                    {active === "disbursement" ? (
                      <Button onClick={() => action(`/dashboard/loans/${loan._id}/disburse`, { reference: `DISB-${Date.now()}` })}>
                        <Banknote size={16} /> Mark disbursed
                      </Button>
                    ) : null}
                    {active === "collection" ? (
                      <>
                        <Field label="UTR number">
                          <Input value={payment.utrNumber} onChange={(event) => setPayment({ ...payment, utrNumber: event.target.value })} />
                        </Field>
                        <Field label="Amount">
                          <Input type="number" value={payment.amount} onChange={(event) => setPayment({ ...payment, amount: event.target.value })} />
                        </Field>
                        <Field label="Payment date">
                          <Input type="date" value={payment.paidAt} onChange={(event) => setPayment({ ...payment, paidAt: event.target.value })} />
                        </Field>
                        <Button
                          onClick={() =>
                            action(`/dashboard/loans/${loan._id}/payments`, {
                              utrNumber: payment.utrNumber,
                              amount: Number(payment.amount),
                              paidAt: payment.paidAt
                            })
                          }
                        >
                          <CircleDollarSign size={16} /> Record payment
                        </Button>
                      </>
                    ) : null}
                  </div>
                </div>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-slate-50 p-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 font-bold">{value}</dd>
    </div>
  );
}
