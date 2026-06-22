import { useEffect, useState } from "react";
import {
  DollarSign, ShoppingBag, Package, Users, Tags, Building2, AlertTriangle,
} from "lucide-react";
import { api } from "@/lib/api";
import type { AdminStats } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, formatDate, cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.adminStats().then(setStats).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const cards = [
    { label: "Total Revenue", value: formatPrice(stats.total_revenue), icon: DollarSign, color: "text-emerald-600 bg-emerald-100" },
    { label: "Total Orders", value: String(stats.total_orders), icon: ShoppingBag, color: "text-blue-600 bg-blue-100" },
    { label: "Products", value: String(stats.total_products), icon: Package, color: "text-purple-600 bg-purple-100" },
    { label: "Customers", value: String(stats.total_users), icon: Users, color: "text-pink-600 bg-pink-100" },
    { label: "Categories", value: String(stats.total_categories), icon: Tags, color: "text-amber-600 bg-amber-100" },
    { label: "Brands", value: String(stats.total_brands), icon: Building2, color: "text-indigo-600 bg-indigo-100" },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>

      {/* stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">{c.label}</CardTitle>
              <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", c.color)}>
                <c.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{c.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* recent orders */}
        <Card>
          <CardHeader><CardTitle>Recent Orders</CardTitle></CardHeader>
          <CardContent>
            {stats.recent_orders.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No orders yet</p>
            ) : (
              <div className="space-y-3">
                {stats.recent_orders.map((o) => (
                  <div key={o.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="font-medium">{o.order_number}</p>
                      <p className="text-xs text-muted-foreground">{o.customer} · {formatDate(o.created_at)}</p>
                    </div>
                    <div className="text-right">
                      <Badge className={cn("border-0", STATUS_STYLES[o.status] || "")}>{o.status}</Badge>
                      <p className="mt-1 text-sm font-semibold">{formatPrice(o.total)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* low stock */}
        <Card>
          <CardHeader className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <CardTitle>Low Stock Alert</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.low_stock.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">All products are well-stocked</p>
            ) : (
              <div className="space-y-3">
                {stats.low_stock.map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-lg border p-3">
                    <p className="text-sm font-medium">{p.name}</p>
                    <Badge variant={p.stock <= 2 ? "destructive" : "warning"}>{p.stock} left</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
