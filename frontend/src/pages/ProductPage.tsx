import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "sonner";
import {
  ShoppingBag, Heart, Truck, RotateCcw, ShieldCheck, Minus, Plus, ChevronRight, Check,
} from "lucide-react";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Rating } from "@/components/shop/Rating";
import { ProductCard } from "@/components/shop/ProductCard";
import { useCart } from "@/context/CartContext";
import { cn, formatPrice, discountPercent } from "@/lib/utils";
import { SafeImage } from "@/components/ui/SafeImage";

export default function ProductPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setLoading(true);
    setActiveImage(0);
    api.product(slug!)
      .then((p) => {
        setProduct(p);
        setSize(p.sizes[0] || "");
        setColor(p.colors[0] || "");
        // related: same category
        api.products({ category: p.category?.slug, page_size: 4 })
          .then((r) => setRelated(r.items.filter((x) => x.id !== p.id).slice(0, 4)))
          .catch(() => {});
      })
      .catch(() => toast.error("Product not found"))
      .finally(() => setLoading(false));
    window.scrollTo(0, 0);
  }, [slug]);

  async function handleAdd() {
    if (!product) return;
    if (product.sizes.length > 0 && !size) { toast.error("Please select a size"); return; }
    setAdding(true);
    try {
      await addItem(product.id, qty, size || undefined, color || undefined);
      toast.success("Added to cart", { description: `${qty} × ${product.name}` });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add");
    } finally {
      setAdding(false);
    }
  }

  if (loading) {
    return (
      <div className="container-page grid gap-10 py-10 lg:grid-cols-2">
        <div className="aspect-[3/4] animate-pulse rounded-xl bg-muted" />
        <div className="space-y-4">
          <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
          <div className="h-6 w-1/3 animate-pulse rounded bg-muted" />
          <div className="h-24 animate-pulse rounded bg-muted" />
        </div>
      </div>
    );
  }

  if (!product) return null;

  const discount = discountPercent(product.price, product.sale_price);

  return (
    <div className="container-page py-6 lg:py-10">
      {/* breadcrumb */}
      <nav className="mb-6 flex items-center gap-1 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <Link to="/shop" className="hover:text-primary">Shop</Link>
        <ChevronRight className="h-4 w-4" />
        {product.category && (
          <>
            <Link to={`/shop?category=${product.category.slug}`} className="hover:text-primary">{product.category.name}</Link>
            <ChevronRight className="h-4 w-4" />
          </>
        )}
        <span className="truncate text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* GALLERY */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-muted">
            <SafeImage src={product.images[activeImage]?.url} alt={product.name} className="h-full w-full object-cover" fallbackName={product.name} />
            {discount > 0 && <Badge variant="destructive" className="absolute left-4 top-4 text-sm">-{discount}% OFF</Badge>}
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto no-scrollbar">
              {product.images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "h-20 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition",
                    i === activeImage ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
                  )}
                >
                  <SafeImage src={img.url} alt="" className="h-full w-full object-cover" fallbackName="Preview" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* INFO */}
        <div>
          {product.brand && (
            <Link to={`/shop?brand=${product.brand.slug}`} className="text-sm font-semibold uppercase tracking-wide text-primary hover:underline">
              {product.brand.name}
            </Link>
          )}
          <h1 className="mt-1 font-display text-3xl font-bold leading-tight sm:text-4xl">{product.name}</h1>

          <div className="mt-3 flex items-center gap-3">
            <Rating value={product.rating} size={18} />
            <span className="text-sm text-muted-foreground">{product.rating.toFixed(1)} · {product.review_count} reviews</span>
          </div>

          {/* price */}
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{formatPrice(product.effective_price)}</span>
            {product.sale_price && (
              <span className="text-lg text-muted-foreground line-through">{formatPrice(product.price)}</span>
            )}
            {discount > 0 && <Badge variant="success">You save {discount}%</Badge>}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Inclusive of all taxes</p>

          <p className="mt-5 text-muted-foreground">{product.description}</p>

          {/* stock */}
          <div className="mt-4">
            {product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                <Check className="h-4 w-4" /> In stock {product.stock < 10 && `· Only ${product.stock} left!`}
              </span>
            ) : (
              <span className="text-sm font-medium text-destructive">Out of stock</span>
            )}
          </div>

          {/* sizes */}
          {product.sizes.length > 0 && (
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold">Select Size</span>
                <button className="text-xs text-primary hover:underline">Size guide</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={cn(
                      "h-11 min-w-12 rounded-lg border px-3 text-sm font-medium transition-all",
                      size === s ? "border-primary bg-primary text-primary-foreground shadow-sm" : "hover:border-primary hover:bg-accent"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* colors */}
          {product.colors.length > 0 && (
            <div className="mt-6">
              <span className="mb-2 block text-sm font-semibold">Color: <span className="font-normal text-muted-foreground">{color}</span></span>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={cn(
                      "rounded-full border-2 px-4 py-1.5 text-sm transition-all",
                      color === c ? "border-primary bg-primary/10 font-semibold" : "hover:bg-accent"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* qty + add */}
          <div className="mt-7 flex items-center gap-3">
            <div className="flex items-center rounded-lg border">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-11 w-11 items-center justify-center hover:bg-accent">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center text-sm font-semibold">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))} className="flex h-11 w-11 items-center justify-center hover:bg-accent">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <Button size="lg" className="btn-shimmer flex-1" onClick={handleAdd} disabled={adding || product.stock === 0}>
              <ShoppingBag className="h-5 w-5" />
              {adding ? "Adding..." : "Add to Cart"}
            </Button>
            <Button size="lg" variant="outline" className="px-3" onClick={() => toast("Added to wishlist 💖")}>
              <Heart className="h-5 w-5" />
            </Button>
          </div>

          {/* assurances */}
          <div className="mt-7 grid grid-cols-3 gap-3 border-t pt-6">
            {[
              { icon: Truck, label: "Free Shipping", sub: "Above $1999" },
              { icon: RotateCcw, label: "7-Day Returns", sub: "Easy returns" },
              { icon: ShieldCheck, label: "Authentic", sub: "100% original" },
            ].map((a) => (
              <div key={a.label} className="text-center">
                <a.icon className="mx-auto h-6 w-6 text-primary" />
                <p className="mt-1.5 text-xs font-semibold">{a.label}</p>
                <p className="text-[11px] text-muted-foreground">{a.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="mt-14">
        <Tabs defaultValue="desc">
          <TabsList className="h-auto flex-wrap">
            <TabsTrigger value="desc" className="px-6 py-2.5">Description</TabsTrigger>
            <TabsTrigger value="details" className="px-6 py-2.5">Details</TabsTrigger>
            <TabsTrigger value="shipping" className="px-6 py-2.5">Shipping & Returns</TabsTrigger>
          </TabsList>
          <TabsContent value="desc" className="mt-6 max-w-3xl text-muted-foreground leading-relaxed">
            {product.description}
            <p className="mt-4">
              Designed with care and crafted from premium materials, the {product.name} brings effortless
              style to your wardrobe. A versatile piece by {product.brand?.name} that pairs beautifully
              across occasions.
            </p>
          </TabsContent>
          <TabsContent value="details" className="mt-6 max-w-3xl">
            <ul className="space-y-2 text-sm">
              <Detail label="Brand" value={product.brand?.name || "—"} />
              <Detail label="Category" value={product.category?.name || "—"} />
              <Detail label="Available Sizes" value={product.sizes.join(", ") || "—"} />
              <Detail label="Colors" value={product.colors.join(", ") || "—"} />
              <Detail label="Rating" value={`${product.rating} / 5`} />
            </ul>
          </TabsContent>
          <TabsContent value="shipping" className="mt-6 max-w-3xl text-sm text-muted-foreground leading-relaxed">
            <p>✓ Free standard shipping on orders above $1999.</p>
            <p className="mt-2">✓ Cash on Delivery available across India.</p>
            <p className="mt-2">✓ Easy 7-day returns. Items must be unused with tags intact.</p>
            <p className="mt-2">✓ Delivery in 3–7 business days.</p>
          </TabsContent>
        </Tabs>
      </div>

      {/* RELATED */}
      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="mb-6 font-display text-2xl font-bold sm:text-3xl">You may also like</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex border-b pb-2">
      <span className="w-40 font-medium text-foreground">{label}</span>
      <span className="text-muted-foreground">{value}</span>
    </li>
  );
}
