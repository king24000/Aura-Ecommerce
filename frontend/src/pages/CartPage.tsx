import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { formatPrice } from "@/lib/utils";
import { AuthModal } from "@/components/shop/AuthModal";
import { SafeImage } from "@/components/ui/SafeImage";

export default function CartPage() {
  const { cart, loading, subtotal, count, updateItem, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);
  const [promo, setPromo] = useState("");
  const [discount, setDiscount] = useState(0);

  const shipping = subtotal >= 1999 || subtotal === 0 ? 0 : 99;
  const total = subtotal - discount + shipping;

  function applyPromo(e: React.FormEvent) {
    e.preventDefault();
    if (promo.toUpperCase() === "AURA200" && subtotal > 0) {
      setDiscount(200);
      toast.success("Promo applied! $200 off 🎉");
    } else {
      setDiscount(0);
      toast.error("Invalid promo code");
    }
  }

  function proceedToCheckout() {
    if (!user) { setAuthOpen(true); return; }
    navigate("/checkout");
  }

  if (loading) {
    return <div className="container-page py-20"><div className="mx-auto h-64 max-w-md animate-pulse rounded-xl bg-muted" /></div>;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container-page flex flex-col items-center justify-center py-24 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-secondary">
          <ShoppingBag className="h-12 w-12 text-primary" />
        </div>
        <h2 className="mt-6 font-display text-2xl font-bold">Your cart is empty</h2>
        <p className="mt-2 text-muted-foreground">Looks like you haven't added anything yet.</p>
        <Button asChild size="lg" className="mt-6 btn-shimmer">
          <Link to="/shop">Start Shopping <ArrowRight className="h-4 w-4" /></Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container-page py-8 lg:py-10">
      <h1 className="mb-6 font-display text-3xl font-bold sm:text-4xl">
        Shopping Cart <span className="text-lg font-normal text-muted-foreground">({count} items)</span>
      </h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* ITEMS */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {cart.items.map((item) => (
              <div key={item.id} className="flex gap-4 rounded-xl border p-3 sm:p-4">
                <Link to={`/product/${item.product?.slug}`} className="shrink-0">
                  <SafeImage
                    src={item.product?.images[0]?.url}
                    alt={item.product?.name}
                    className="h-28 w-24 rounded-lg object-cover sm:h-32 sm:w-28"
                    fallbackName={item.product?.name}
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      {item.product?.brand && (
                        <p className="text-xs font-semibold uppercase tracking-wide text-primary">{item.product.brand.name}</p>
                      )}
                      <Link to={`/product/${item.product?.slug}`} className="line-clamp-2 font-medium hover:text-primary">
                        {item.product?.name}
                      </Link>
                      <div className="mt-1 flex flex-wrap gap-2 text-xs text-muted-foreground">
                        {item.size && <span>Size: <b className="text-foreground">{item.size}</b></span>}
                        {item.color && <span>Color: <b className="text-foreground">{item.color}</b></span>}
                      </div>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-muted-foreground transition-colors hover:text-destructive"
                      aria-label="Remove"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="flex items-center rounded-lg border">
                      <button onClick={() => item.product && updateItem(item.id, item.product.id, Math.max(1, item.quantity - 1), item.size || undefined, item.color || undefined)} className="flex h-9 w-9 items-center justify-center hover:bg-accent">
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-9 text-center text-sm font-semibold">{item.quantity}</span>
                      <button onClick={() => item.product && updateItem(item.id, item.product.id, item.quantity + 1, item.size || undefined, item.color || undefined)} className="flex h-9 w-9 items-center justify-center hover:bg-accent">
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{formatPrice((item.product?.effective_price || 0) * item.quantity)}</p>
                      {item.product?.sale_price && (
                        <p className="text-xs text-muted-foreground line-through">{formatPrice(item.product.price * item.quantity)}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Button asChild variant="ghost" className="mt-4">
            <Link to="/shop">← Continue shopping</Link>
          </Button>
        </div>

        {/* SUMMARY */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-xl border p-5">
            <h2 className="text-lg font-bold">Order Summary</h2>

            <form onSubmit={applyPromo} className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder="Promo code (AURA200)" className="pl-9 uppercase" />
              </div>
              <Button type="submit" variant="secondary">Apply</Button>
            </form>

            <Separator className="my-4" />

            <div className="space-y-2.5 text-sm">
              <Row label={`Subtotal (${count} items)`} value={formatPrice(subtotal)} />
              {discount > 0 && <Row label="Discount" value={`- ${formatPrice(discount)}`} className="text-emerald-600" />}
              <Row label="Shipping" value={shipping === 0 ? "FREE" : formatPrice(shipping)} className={shipping === 0 ? "text-emerald-600" : ""} />
            </div>

            <Separator className="my-4" />

            <div className="flex items-center justify-between">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-bold">{formatPrice(total)}</span>
            </div>

            <Button size="lg" className="mt-5 w-full btn-shimmer" onClick={proceedToCheckout}>
              Checkout <ArrowRight className="h-4 w-4" />
            </Button>

            {shipping > 0 && (
              <p className="mt-3 text-center text-xs text-muted-foreground">
                Add {formatPrice(1999 - subtotal)} more for FREE shipping 🚚
              </p>
            )}
            <p className="mt-2 text-center text-xs text-muted-foreground">Try promo: <b>AURA200</b></p>
          </div>
        </div>
      </div>

      <AuthModal open={authOpen} onOpenChange={setAuthOpen} redirectAfter="/checkout" />
    </div>
  );
}

function Row({ label, value, className = "" }: { label: string; value: string; className?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-medium ${className}`}>{value}</span>
    </div>
  );
}
