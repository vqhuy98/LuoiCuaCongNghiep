"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { QuoteFormState } from "@/lib/quote/types";
import { submitQuoteRequest } from "@/server/actions/quoteActions";

const initialState: QuoteFormState = {
  success: false,
  message: ""
};

export function QuoteRequestForm() {
  const [state, action] = useActionState(submitQuoteRequest, initialState);

  return (
    <form action={action} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-slate-900">Thông tin nhận báo giá</h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="companyName">Công ty</Label>
          <Input id="companyName" name="companyName" required />
          {state.errors?.companyName ? <p className="text-sm text-red-600">{state.errors.companyName[0]}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="contactName">Người liên hệ</Label>
          <Input id="contactName" name="contactName" required />
          {state.errors?.contactName ? <p className="text-sm text-red-600">{state.errors.contactName[0]}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Điện thoại</Label>
          <Input id="phone" name="phone" required />
          {state.errors?.phone ? <p className="text-sm text-red-600">{state.errors.phone[0]}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" />
          {state.errors?.email ? <p className="text-sm text-red-600">{state.errors.email[0]}</p> : null}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Địa chỉ</Label>
        <Input id="address" name="address" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="note">Ghi chú thêm</Label>
        <Textarea id="note" name="note" rows={4} />
      </div>

      {state.message ? (
        <p className={`text-sm ${state.success ? "text-green-700" : "text-red-600"}`}>
          {state.message}
          {state.quoteCode ? ` Mã yêu cầu: ${state.quoteCode}` : ""}
        </p>
      ) : null}

      <SubmitButton pendingText="Đang gửi yêu cầu...">Gửi yêu cầu báo giá</SubmitButton>
    </form>
  );
}
