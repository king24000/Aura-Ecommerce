import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Truck, ShieldCheck, RotateCcw, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import type { Category, Brand, Product } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ProductCard, ProductCardSkeleton } from "@/components/shop/ProductCard";
import { SafeImage } from "@/components/ui/SafeImage";

const HERO_SLIDES = [
  {
    title: "Timeless Elegance",
    subtitle: "Ethnic Edit",
    desc: "Handcrafted sarees & lehengas for the woman who owns every room.",
    cta: "Shop Ethnic",
    href: "/shop?category=ethnic-wear",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1400&q=80",
    align: "left",
  },
  {
    title: "Dress to Impress",
    subtitle: "Western Collection",
    desc: "From cocktail bodycons to breezy maxis — find your perfect fit.",
    cta: "Shop Dresses",
    href: "/shop?category=dresses",
    image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=1400&q=80",
    align: "left",
  },
  {
    title: "Everyday Chic",
    subtitle: "Kurti Festival",
    desc: "Comfort meets style with our breathable everyday kurtis.",
    cta: "Shop Kurtis",
    href: "/shop?category=kurtis",
    image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=1400&q=80",
    align: "left",
  },
];

export default function HomePage() {
  const [slide, setSlide] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    Promise.all([
      api.categories(),
      api.brands(),
      api.products({ featured: true, page_size: 8 }),
      api.products({ sort: "newest", page_size: 4 }),
    ])
      .then(([c, b, f, n]) => {
        setCategories(c);
        setBrands(b);
        setFeatured(f.items);
        setNewArrivals(n.items);
      })
      .finally(() => setLoading(false));
  }, []);

  const hero = HERO_SLIDES[slide];

  return (
    <div>
      {/* HERO */}
      <section className="relative h-[78vh] min-h-[480px] w-full overflow-hidden">
        {HERO_SLIDES.map((s, i) => (
          <div
            key={i}
            className="absolute inset-0 bg-gradient-to-br from-neutral-950 via-rose-950 to-neutral-900 transition-opacity duration-1000"
            style={{ opacity: i === slide ? 1 : 0 }}
          >
            <img
              src={s.image}
              alt={s.title}
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
          </div>
        ))}

        <div className="container-page relative flex h-full items-center">
          <div className="max-w-xl text-white">
            <span className="inline-block animate-fade-in rounded-full bg-white/15 px-4 py-1 text-xs font-semibold uppercase tracking-widest backdrop-blur">
              {hero.subtitle}
            </span>
            <h1 className="mt-4 font-display text-5xl font-bold leading-tight drop-shadow-lg sm:text-6xl lg:text-7xl">
              {hero.title}
            </h1>
            <p className="mt-4 max-w-md text-base text-white/90 sm:text-lg">{hero.desc}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="btn-shimmer">
                <Link to={hero.href}>{hero.cta}</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white hover:text-foreground">
                <Link to="/shop">Explore All</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* dots */}
        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlide(i)}
              className={`h-2 rounded-full transition-all ${
                i === slide ? "w-8 bg-white" : "w-2 bg-white/50"
              }`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="border-b bg-secondary/40">
        <div className="container-page grid grid-cols-2 gap-4 py-6 md:grid-cols-4">
          {[
            { icon: Truck, title: "Free Shipping", desc: "On orders above $1999" },
            { icon: ShieldCheck, title: "Secure Payment", desc: "100% protected checkout" },
            { icon: RotateCcw, title: "Easy Returns", desc: "7-day return policy" },
            { icon: Sparkles, title: "Premium Quality", desc: "Curated branded fashion" },
          ].map((f) => (
            <div key={f.title} className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">{f.title}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-page py-16">
        <SectionHeading title="Shop by Category" subtitle="Find exactly what you're looking for" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/shop?category=${c.slug}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-xl"
            >
              <SafeImage
                src={c.image || ""}
                alt={c.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                fallbackName={c.name}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3 text-center">
                <p className="text-sm font-semibold text-white">{c.name}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="bg-secondary/30 py-16">
        <div className="container-page">
          <div className="mb-8 flex items-end justify-between">
            <SectionHeading title="Featured Picks" subtitle="Hand-selected favourites" noMargin />
            <Link to="/shop" className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline sm:flex">
              View all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* PROMO BANNER */}
      <section className="container-page py-16">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-pink-600 px-8 py-14 text-center text-white sm:py-20">
          <div className="relative z-10">
            <p className="text-sm font-semibold uppercase tracking-widest text-white/80">Limited Time</p>
            <h2 className="mt-2 font-display text-4xl font-bold sm:text-5xl">Mega Fashion Sale</h2>
            <p className="mx-auto mt-3 max-w-lg text-white/90">
              Up to 40% off on premium brands. Refresh your wardrobe with AURA.
            </p>
            <Button asChild size="lg" variant="secondary" className="mt-6 btn-shimmer">
              <Link to="/shop">Shop the Sale</Link>
            </Button>
          </div>
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-16 right-32 h-52 w-52 rounded-full bg-white/10" />
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="container-page pb-16">
        <SectionHeading title="New Arrivals" subtitle="Fresh styles just dropped" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : newArrivals.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* BRANDS */}
      <section className="border-t bg-secondary/30 py-16">
        <div className="container-page">
          <SectionHeading title="Top Brands" subtitle="The names women trust" />
          <div className="flex flex-wrap items-center justify-center gap-6">
            {brands.map((b) => (
              <Link
                key={b.id}
                to={`/shop?brand=${b.slug}`}
                className="flex h-24 w-40 items-center justify-center rounded-xl border bg-background px-6 text-center text-lg font-bold text-foreground transition-all hover:-translate-y-1 hover:border-primary hover:shadow-md"
              >
                {b.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHeading({ title, subtitle, noMargin }: { title: string; subtitle?: string; noMargin?: boolean }) {
  return (
    <div className={noMargin ? "" : "mb-8"}>
      <h2 className="font-display text-3xl font-bold sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
    </div>
  );
}
