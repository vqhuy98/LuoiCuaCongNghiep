import { QuoteStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma/client";
import { QuoteCartItem } from "@/lib/quote/types";

type QuoteContactInput = {
  companyName: string;
  contactName: string;
  phone: string;
  email?: string;
  address?: string;
  note?: string;
};

async function generateQuoteCode(now: Date, offset = 0) {
  const year = now.getFullYear();
  const start = new Date(year, 0, 1);
  const end = new Date(year + 1, 0, 1);
  const yearlyCount = await prisma.quote.count({
    where: {
      createdAt: {
        gte: start,
        lt: end
      }
    }
  });

  const sequence = String(yearlyCount + 1 + offset).padStart(4, "0");
  return `Q-${year}-${sequence}`;
}

export async function createQuoteFromCart(input: QuoteContactInput, cartItems: QuoteCartItem[]) {
  if (cartItems.length === 0) {
    throw new Error("Giỏ báo giá đang trống.");
  }

  const uniqueProductIds = [...new Set(cartItems.map((item) => item.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: uniqueProductIds } },
    select: {
      id: true,
      name: true,
      priceVnd: true
    }
  });
  const productMap = new Map(products.map((product) => [product.id, product]));

  const createItems = cartItems.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new Error(`Sản phẩm #${item.productId} không tồn tại.`);
    }
    return {
      productId: item.productId,
      quantity: item.quantity,
      note: item.note || null,
      productNameSnapshot: product.name,
      priceVndSnapshot: product.priceVnd
    };
  });

  const now = new Date();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = await generateQuoteCode(now, attempt);
    try {
      const quote = await prisma.quote.create({
        data: {
          code,
          companyName: input.companyName,
          contactName: input.contactName,
          phone: input.phone,
          email: input.email || null,
          address: input.address || null,
          note: input.note || null,
          items: {
            create: createItems
          }
        },
        select: {
          id: true,
          code: true
        }
      });
      return quote;
    } catch (error) {
      if (attempt < 4 && typeof error === "object" && error && "code" in error && (error as { code?: string }).code === "P2002") {
        continue;
      }
      throw error;
    }
  }

  throw new Error("Không thể tạo mã báo giá, vui lòng thử lại.");
}

export async function listQuotes() {
  return prisma.quote.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        orderBy: { id: "asc" }
      }
    }
  });
}

export async function updateQuoteStatus(quoteId: number, status: QuoteStatus) {
  return prisma.quote.update({
    where: { id: quoteId },
    data: { status }
  });
}
