import { removeQuoteCartItem, updateQuoteCartItem } from "@/server/actions/quoteActions";
import { formatVnd } from "@/lib/catalog/format";
import { Button } from "@/components/ui/button";

type QuoteCartViewItem = {
  productId: number;
  name: string;
  slug: string;
  quantity: number;
  note?: string;
  priceVnd: number;
};

type QuoteCartTableProps = {
  items: QuoteCartViewItem[];
};

export function QuoteCartTable({ items }: QuoteCartTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-sm">
        <thead className="bg-slate-50">
          <tr className="text-left text-slate-700">
            <th className="p-3">Sản phẩm</th>
            <th className="p-3">Đơn giá</th>
            <th className="p-3">Số lượng</th>
            <th className="p-3">Thành tiền</th>
            <th className="p-3">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.productId} className="border-t border-slate-200">
              <td className="p-3">
                <a href={`/san-pham/${item.slug}`} className="font-medium text-slate-900 hover:text-primary">
                  {item.name}
                </a>
                {item.note ? <p className="mt-1 text-xs text-slate-500">Ghi chú: {item.note}</p> : null}
              </td>
              <td className="p-3">{formatVnd(item.priceVnd)}</td>
              <td className="p-3">
                <form action={updateQuoteCartItem} className="flex items-center gap-2">
                  <input type="hidden" name="productId" value={item.productId} />
                  <input
                    type="number"
                    name="quantity"
                    min={1}
                    defaultValue={item.quantity}
                    className="h-9 w-20 rounded-md border border-slate-300 px-2"
                  />
                  <input type="hidden" name="note" value={item.note || ""} />
                  <Button size="sm" variant="outline" type="submit">
                    Cập nhật
                  </Button>
                </form>
              </td>
              <td className="p-3 font-medium">{formatVnd(item.priceVnd * item.quantity)}</td>
              <td className="p-3">
                <form action={removeQuoteCartItem}>
                  <input type="hidden" name="productId" value={item.productId} />
                  <Button type="submit" size="sm" variant="ghost">
                    Xóa
                  </Button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
