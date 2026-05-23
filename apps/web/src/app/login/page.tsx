"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";
import { Button, Field, Input, Panel } from "@/components/ui";
import { demoCredentials } from "@/constants/config";
import { api, apiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import type { User } from "@/types/domain";

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "borrower@lms.test", password: "Password@123" }
  });

  async function submit(values: FormValues) {
    try {
      const { data } = await api.post<{ token: string; user: User }>("/auth/login", values);
      setSession(data.token, data.user);
      toast.success("Logged in");
      router.push(data.user.role === "borrower" ? "/apply" : "/dashboard");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-120px)] place-items-center">
      <div className="grid w-full max-w-5xl gap-6 lg:grid-cols-[1fr_380px]">
        <section className="flex flex-col justify-center rounded-lg bg-ink p-8 text-white">
          <p className="text-sm font-semibold text-brand">Loan Management System</p>
          <h1 className="mt-3 max-w-xl text-4xl font-bold tracking-normal">A polished workflow for applications, approvals, disbursals, and collections.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">
            Demo-ready credentials are seeded for every role so evaluators can test RBAC and the complete lifecycle immediately.
          </p>
          <div className="mt-6 grid gap-2 text-sm text-slate-200 sm:grid-cols-2">
            {demoCredentials.map(([role, email]) => (
              <button
                key={email}
                onClick={() => form.setValue("email", email)}
                className="rounded-md border border-white/10 px-3 py-2 text-left hover:bg-white/10"
              >
                <span className="font-semibold">{role}</span>
                <span className="block text-xs text-slate-400">{email}</span>
              </button>
            ))}
          </div>
        </section>
        <Panel>
          <h2 className="text-xl font-bold text-ink">Sign in</h2>
          <p className="mt-1 text-sm text-muted">Use a seeded role or create a borrower account.</p>
          <form onSubmit={form.handleSubmit(submit)} className="mt-5 grid gap-4">
            <Field label="Email" error={form.formState.errors.email?.message}>
              <Input {...form.register("email")} />
            </Field>
            <Field label="Password" error={form.formState.errors.password?.message}>
              <Input type="password" {...form.register("password")} />
            </Field>
            <Button disabled={form.formState.isSubmitting}>
              <LogIn size={16} />
              {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>
          <p className="mt-4 text-sm text-muted">
            New borrower?{" "}
            <Link className="font-semibold text-ocean" href="/register">
              Create account
            </Link>
          </p>
        </Panel>
      </div>
    </div>
  );
}
