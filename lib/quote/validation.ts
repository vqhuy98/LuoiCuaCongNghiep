import { z } from "zod";

export const quoteFormSchema = z.object({
  companyName: z.string().min(2, "Vui lòng nhập tên công ty."),
  contactName: z.string().min(2, "Vui lòng nhập tên liên hệ."),
  phone: z.string().min(8, "Số điện thoại không hợp lệ."),
  email: z.string().email("Email không hợp lệ.").optional().or(z.literal("")),
  address: z.string().max(300).optional().or(z.literal("")),
  note: z.string().max(1000).optional().or(z.literal(""))
});
