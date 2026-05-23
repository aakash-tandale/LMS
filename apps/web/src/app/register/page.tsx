"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";
import { Button, Field, Input, Panel } from "@/components/ui";
import { api, apiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import type { User } from "@/types/domain";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8)
});

type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const form = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function submit(values: FormValues) {
    try {
      const { data } = await api.post<{ token: string; user: User }>("/auth/register", values);
      setSession(data.token, data.user);
      toast.success("Account created");
      router.push("/apply");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  }

  return (
    <div className="mx-auto max-w-md pt-10">
      <Panel>
        <h1 className="text-2xl font-bold">Create borrower account</h1>
        <form onSubmit={form.handleSubmit(submit)} className="mt-5 grid gap-4">
          <Field label="Full name" error={form.formState.errors.name?.message}>
            <Input {...form.register("name")} />
          </Field>
          <Field label="Email" error={form.formState.errors.email?.message}>
            <Input {...form.register("email")} />
          </Field>
          <Field label="Password" error={form.formState.errors.password?.message}>
            <Input type="password" {...form.register("password")} />
          </Field>
          <Button disabled={form.formState.isSubmitting}>
            <UserPlus size={16} />
            Create account
          </Button>
        </form>
        <p className="mt-4 text-sm text-muted">
          Already registered? <Link className="font-semibold text-ocean" href="/login">Sign in</Link>
        </p>
      </Panel>
    </div>
  );
}
