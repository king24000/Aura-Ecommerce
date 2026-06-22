import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Banknote, Lock, Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import { SafeImage } from "@/components/ui/SafeImage";

const INDIAN_STATES = [
  "Maharashtra","Delhi","Karnataka","Tamil Nadu","Telangana","Gujarat","Rajasthan",
  "West Bengal","Uttar Pradesh","Punjab","Haryana","Kerala","Madhya Pradesh",
  "Bihar","Odisha","Other",
];

export default function CheckoutPage() {
  const { cart, subtotal, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);

  const [form, setForm] = useState({
    full_name: user?.name || "",
    phone: user?.phone || "",
    address_line: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
  });

  const shipping = subtotal >= 1999 ? 0 : 99;
  const total = subtotal + shipping;

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!cart || cart.items.length === 0) { toast.error("Your cart is empty"); return; }
    setPlacing(true);
    try {
      const order = await api.placeOrder({ ...form, payment_method: "COD" });
      await clear();
      toast.success("Order placed successfully! 🎉");
      navigate(`/order-success/${order.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setPlacing(false);
    }
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container-page flex flex-col items-center justify-center py-24 text-center">
        <h2 className="font-display text-2xl font-bold">Nothing to checkout</h2>
        <p className="mt-2 text-muted-foreground">Your cart is empty.</p>
        <Button asChild className="mt-6"><Link to="/shop">Browse Products</Link></Button>
      </div>
    );
  }

  return (
    <div className="container-page py-8 lg:py-10">
      <nav className="mb-6 flex items-center gap-1 text-sm text-muted-foreground">
        <Link to="/cart" className="hover:text-primary">Cart</Link>
        <ChevronRight className="h-4 w-4" /> <span className="text-foreground">Checkout</span>
      </nav>

      <h1 className="mb-6 font-display text-3xl font-bold sm:text-4xl">Checkout</h1>

      <form onSubmit={placeOrder} className="grid gap-8 lg:grid-cols-3">
        {/* LEFT */}
        <div className="space-y-6 lg:col-span-2">
          {/* shipping */}
          <section className="rounded-xl border p-5">
            <h2 className="mb-4 text-lg font-bold">Shipping Address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full Name" required>
                <Input required value={form.full_name} onChange={(e) => set("full_name", e.target.value)} placeholder="Priya Sharma" />
              </Field>
              <Field label="Phone" required>
                <Input required value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="98765 43210" />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Address" required>
                  <Input required value={form.address_line} onChange={(e) => set("address_line", e.target.value)} placeholder="Flat / House no, Street, Area" />
                </Field>
              </div>
              <Field label="City" required>
                <Input required value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="Mumbai" />
              </Field>
              <Field label="Pincode" required>
                <Input required value={form.pincode} onChange={(e) => set("pincode", e.target.value)} placeholder="400001" maxLength={6} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="State" required>
                  <select
                    value={form.state}
                    onChange={(e) => set("state", e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </Field>
              </div>
            </div>
          </section>

          {/* payment */}
          <section className="rounded-xl border p-5">
            <h2 className="mb-4 text-lg font-bold">Payment Method</h2>
            <div className={cn(
              "flex items-center gap-4 rounded-lg border-2 border-primary bg-primary/5 p-4"
            )}>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Banknote className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="font-semibold">Cash on Delivery</p>
                <p className="text-sm text-muted-foreground">Pay in cash when your order arrives</p>
              </div>
              <Check className="h-5 w-5 text-primary" />
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              💳 Online payment options coming soon. For now, enjoy hassle-free COD on all orders.
            </p>
          </section>
        </div>

        {/* RIGHT: summary */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-xl border p-5">
            <h2 className="text-lg font-bold">Order Summary</h2>

            <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="relative shrink-0">
                    <SafeImage src={item.product?.images[0]?.url} alt="" className="h-16 w-14 rounded-md object-cover" fallbackName={item.product?.name} />
                    <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium">{item.product?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {[item.size, item.color].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">{formatPrice((item.product?.effective_price || 0) * item.quantity)}</p>
                </div>
              ))}
            </div>

            <Separator className="my-4" />

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className={shipping === 0 ? "text-emerald-600" : ""}>{shipping === 0 ? "FREE" : formatPrice(shipping)}</span></div>
            </div>

            <Separator className="my-4" />

            <div className="flex items-center justify-between">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-bold">{formatPrice(total)}</span>
            </div>

            <Button type="submit" size="lg" className="mt-5 w-full btn-shimmer" disabled={placing}>
              {placing ? "Placing Order..." : <>Place Order <Lock className="h-4 w-4" /></>}
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              By placing your order you agree to our Terms & Privacy Policy.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}{required && <span className="text-destructive"> *</span>}</Label>
      {children}
    </div>
  );
}
