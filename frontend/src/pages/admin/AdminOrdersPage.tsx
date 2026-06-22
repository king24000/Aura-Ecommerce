import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectTrigger, SelectContent, SelectItem, SelectValue,
} from "@/components/ui/select";
import { formatPrice, formatDate, cn } from "@/lib/utils";
import { SafeImage } from "@/components/ui/SafeImage";

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  function fetch() {
    setLoading(true);
    api.adminAllOrders().then(setOrders).finally(() => setLoading(false));
  }

  useEffect(() => { fetch(); }, []);

  async function updateStatus(id: number, status: string) {
    try {
      await api.adminUpdateOrderStatus(id, status);
      toast.success(`Order status updated to ${status}`);
      fetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Orders</h1>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border py-16 text-center text-muted-foreground">No orders yet</div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="rounded-xl border p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{o.order_number}</p>
                  <p className="text-xs text-muted-foreground">
                    {o.full_name} · {o.phone} · {formatDate(o.created_at)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {o.address_line}, {o.city}, {o.state} - {o.pincode}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={cn("border-0", STATUS_STYLES[o.status] || "")}>{o.status}</Badge>
                  <Select value={o.status} onValueChange={(v) => updateStatus(o.id, v)}>
                    <SelectTrigger className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {o.items.map((it) => (
                  <div key={it.id} className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-1.5">
                    {it.product_image && <SafeImage src={it.product_image} alt="" className="h-8 w-8 rounded object-cover" fallbackName={it.product_name} />}
                    <span className="text-sm">{it.product_name}</span>
                    <span className="text-xs text-muted-foreground">×{it.quantity}</span>
                    <span className="text-sm font-semibold">{formatPrice(it.price * it.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{o.payment_method}</span>
                <span className="text-lg font-bold">{formatPrice(o.total)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
