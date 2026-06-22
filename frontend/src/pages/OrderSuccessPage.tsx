import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle2, Package, MapPin, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatPrice, formatDate } from "@/lib/utils";
import { SafeImage } from "@/components/ui/SafeImage";

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (id) api.order(Number(id)).then(setOrder).catch(() => {});
  }, [id]);

  return (
    <div className="container-page py-10 lg:py-16">
      <div className="mx-auto max-w-2xl">
        {/* success header */}
        <div className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2 className="h-12 w-12 text-emerald-600" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold sm:text-4xl">Order Confirmed!</h1>
          <p className="mt-2 text-muted-foreground">Thank you for your purchase. Your order is being processed.</p>
          {order && (
            <p className="mt-1 text-sm">Order number: <span className="font-bold text-primary">{order.order_number}</span></p>
          )}
        </div>

        {order ? (
          <div className="mt-8 rounded-xl border p-6">
            {/* tracking */}
            <div className="mb-6 flex items-center justify-center gap-2">
              <Step icon={CheckCircle2} label="Confirmed" active />
              <div className="h-px w-8 bg-border" />
              <Step icon={Package} label="Packed" />
              <div className="h-px w-8 bg-border" />
              <Step icon={Package} label="Shipped" />
              <div className="h-px w-8 bg-border" />
              <Step icon={MapPin} label="Delivered" />
            </div>

            <Separator className="my-5" />

            {/* items */}
            <h3 className="mb-3 font-semibold">Items Ordered</h3>
            <div className="space-y-3">
              {order.items.map((it) => (
                <div key={it.id} className="flex gap-3">
                  <SafeImage src={it.product_image || ""} alt="" className="h-16 w-14 rounded-md object-cover" fallbackName={it.product_name} />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{it.product_name}</p>
                    <p className="text-xs text-muted-foreground">Qty: {it.quantity} {[it.size, it.color].filter(Boolean).join(" · ")}</p>
                  </div>
                  <p className="text-sm font-semibold">{formatPrice(it.price * it.quantity)}</p>
                </div>
              ))}
            </div>

            <Separator className="my-5" />

            {/* address */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold"><MapPin className="h-4 w-4 text-primary" /> Delivery Address</h4>
                <p className="text-sm text-muted-foreground">{order.full_name}</p>
                <p className="text-sm text-muted-foreground">{order.address_line}</p>
                <p className="text-sm text-muted-foreground">{order.city}, {order.state} - {order.pincode}</p>
                <p className="text-sm text-muted-foreground">Phone: {order.phone}</p>
              </div>
              <div className="sm:text-right">
                <h4 className="mb-2 text-sm font-semibold">Payment</h4>
                <p className="text-sm text-muted-foreground">Cash on Delivery</p>
                <p className="mt-3 text-sm font-semibold">Total: {formatPrice(order.total)}</p>
                <p className="text-xs text-muted-foreground">Placed on {formatDate(order.created_at)}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="btn-shimmer flex-1"><Link to="/orders">Track My Orders <ArrowRight className="h-4 w-4" /></Link></Button>
              <Button asChild variant="outline" className="flex-1"><Link to="/shop">Continue Shopping</Link></Button>
            </div>
          </div>
        ) : (
          <div className="mt-8 h-64 animate-pulse rounded-xl bg-muted" />
        )}
      </div>
    </div>
  );
}

function Step({ icon: Icon, label, active }: { icon: React.ElementType; label: string; active?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`flex h-10 w-10 items-center justify-center rounded-full ${active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
        <Icon className="h-5 w-5" />
      </div>
      <span className={`text-[11px] ${active ? "font-semibold text-primary" : "text-muted-foreground"}`}>{label}</span>
    </div>
  );
}
