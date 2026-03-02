"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { adminLoginAction } from "@/server/actions/adminActions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/forms/submit-button";

const initialState = { success: false, message: "" };

export function AdminLoginForm() {
  const router = useRouter();
  const [state, action] = useActionState(adminLoginAction, initialState);

  useEffect(() => {
    if (state.success) {
      router.push("/admin/san-pham");
      router.refresh();
    }
  }, [router, state.success]);

  return (
    <form action={action} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
      <div className="space-y-2">
        <Label htmlFor="password">Mật khẩu admin</Label>
        <Input id="password" name="password" type="password" required />
      </div>
      {state.message ? <p className={`text-sm ${state.success ? "text-green-700" : "text-red-600"}`}>{state.message}</p> : null}
      <SubmitButton>Đăng nhập</SubmitButton>
    </form>
  );
}
