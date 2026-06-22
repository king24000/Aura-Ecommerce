import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, ChevronRight } from "lucide-react";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, formatDate, cn } from "@/lib/utils";
import { SafeImage } from "@/components/ui/SafeImage";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.myOrders().then(setOrders).finally(() => setLoading(false));
  }, []);

  return (
    <div className="container-page py-8 lg:py-10">
      <h1 className="mb-6 font-display text-3xl font-bold sm:text-4xl">My Orders</h1>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-secondary">
            <Package className="h-12 w-12 text-primary" />
          </div>
          <h2 className="mt-6 font-display text-2xl font-bold">No orders yet</h2>
          <p className="mt-2 text-muted-foreground">When you place an order, it'll show up here.</p>
          <Button asChild className="mt-6 btn-shimmer"><Link to="/shop">Start Shopping</Link></Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <Link
              key={o.id}
              to={`/order-success/${o.id}`}
              className="block rounded-xl border p-4 transition-all hover:shadow-md sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{o.order_number}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(o.created_at)}</p>
                </div>
                <Badge className={cn("border-0", STATUS_STYLES[o.status])}>{o.status}</Badge>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <div className="flex -space-x-3">
                  {o.items.slice(0, 3).map((it) => (
                    <SafeImage key={it.id} src={it.product_image || ""} alt="" className="h-12 w-12 rounded-full border-2 border-background object-cover animate-none" fallbackName={it.product_name} />
                  ))}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">
                    {o.items.length} item{o.items.length > 1 ? "s" : ""} · {o.items.map((i) => i.product_name).slice(0, 1).join(", ")}
                    {o.items.length > 1 && " ..."}
                  </p>
                  <p className="font-bold">{formatPrice(o.total)}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
