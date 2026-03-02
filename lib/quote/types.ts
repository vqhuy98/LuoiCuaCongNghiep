import { QuoteStatus } from "@prisma/client";

export type QuoteCartItem = {
  productId: number;
  quantity: number;
  note?: string;
};

export type QuoteFormState = {
  success: boolean;
  message: string;
  quoteCode?: string;
  errors?: Record<string, string[]>;
};

export const quoteStatuses: QuoteStatus[] = ["NEW", "CONTACTED", "QUOTED", "WON", "LOST"];
