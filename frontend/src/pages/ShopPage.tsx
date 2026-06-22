import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X, ChevronLeft, ChevronRight, PackageSearch } from "lucide-react";
import { api } from "@/lib/api";
import type { Category, Brand, Product, ProductListResponse } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductCard, ProductCardSkeleton } from "@/components/shop/ProductCard";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn, formatPrice } from "@/lib/utils";

const ALL_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Free Size"];
const PRICE_CAP = 10000;

export default function ShopPage() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [data, setData] = useState<ProductListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const category = params.get("category") || "";
  const brand = params.get("brand") || "";
  const size = params.get("size") || "";
  const color = params.get("color") || "";
  const search = params.get("search") || "";
  const sort = params.get("sort") || "newest";
  const page = parseInt(params.get("page") || "1");
  const minPrice = params.get("min_price") ? Number(params.get("min_price")) : 0;
  const maxPrice = params.get("max_price") ? Number(params.get("max_price")) : PRICE_CAP;

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {});
    api.brands().then(setBrands).catch(() => {});
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.products({
        category, brand, size, color, search, sort, page,
        min_price: minPrice, max_price: maxPrice === PRICE_CAP ? undefined : maxPrice,
        page_size: 12,
      });
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [category, brand, size, color, search, sort, page, minPrice, maxPrice]);

  useEffect(() => { fetchData(); }, [fetchData]);

  function update(key: string, value: string | null) {
    const next = new URLSearchParams(params);
    if (!value) next.delete(key);
    else next.set(key, value);
    if (key !== "page") next.delete("page");
    setParams(next);
  }

  function toggleArray(key: string, value: string) {
    update(key, params.get(key) === value ? null : value);
  }

  const activeColor = color;
  const allColors = ["Black", "White", "Red", "Pink", "Blue", "Green", "Maroon", "Gold", "Beige", "Yellow"];

  const activeFilterCount = [category, brand, size, color].filter(Boolean).length +
    (minPrice > 0 || maxPrice < PRICE_CAP ? 1 : 0);

  return (
    <div className="container-page py-8">
      {/* header */}
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          {search ? `Results for "${search}"` : category ? categories.find((c) => c.slug === category)?.name || "Shop" : "All Products"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {data ? `${data.total} products` : "Loading..."}
          {brand && ` · ${brands.find((b) => b.slug === brand)?.name}`}
        </p>
      </div>

      <div className="flex gap-8">
        {/* SIDEBAR (desktop) */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <FilterPanel
            categories={categories} brands={brands}
            category={category} brand={brand} size={size} color={activeColor}
            minPrice={minPrice} maxPrice={maxPrice}
            onCategory={(v) => update("category", v)}
            onBrand={(v) => update("brand", v)}
            onSize={(v) => toggleArray("size", v)}
            onColor={(v) => toggleArray("color", v)}
            onPrice={(min, max) => { update("min_price", min ? String(min) : null); update("max_price", max === PRICE_CAP ? null : String(max)); }}
          />
        </aside>

        {/* MAIN */}
        <div className="min-w-0 flex-1">
          {/* toolbar */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setDrawerOpen(true)}>
              <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
              {activeFilterCount > 0 && (
                <Badge className="ml-2 h-5 min-w-5 justify-center px-1">{activeFilterCount}</Badge>
              )}
            </Button>

            <div className="ml-auto flex items-center gap-2">
              <span className="hidden text-sm text-muted-foreground sm:inline">Sort by:</span>
              <Select value={sort} onValueChange={(v) => update("sort", v)}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price_asc">Price: Low to High</SelectItem>
                  <SelectItem value="price_desc">Price: High to Low</SelectItem>
                  <SelectItem value="rating">Top Rated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* active chips */}
          {activeFilterCount > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {category && <Chip label={categories.find((c) => c.slug === category)?.name} onClear={() => update("category", null)} />}
              {brand && <Chip label={brands.find((b) => b.slug === brand)?.name} onClear={() => update("brand", null)} />}
              {size && <Chip label={`Size: ${size}`} onClear={() => update("size", null)} />}
              {color && <Chip label={`Color: ${color}`} onClear={() => update("color", null)} />}
              {(minPrice > 0 || maxPrice < PRICE_CAP) && (
                <Chip label={`${formatPrice(minPrice)} - ${formatPrice(maxPrice)}`} onClear={() => { update("min_price", null); update("max_price", null); }} />
              )}
            </div>
          )}

          {/* grid */}
          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : data && data.items.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {data.items.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <PackageSearch className="h-16 w-16 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">No products found</h3>
              <p className="mt-1 text-sm text-muted-foreground">Try adjusting your filters</p>
              <Button className="mt-4" variant="outline" onClick={() => setParams(new URLSearchParams())}>
                Clear all filters
              </Button>
            </div>
          )}

          {/* pagination */}
          {data && data.total_pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <Button variant="outline" size="icon" disabled={page <= 1} onClick={() => update("page", String(page - 1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {Array.from({ length: data.total_pages }).slice(0, 7).map((_, i) => {
                const p = i + 1;
                return (
                  <Button
                    key={p}
                    variant={p === page ? "default" : "outline"}
                    size="icon"
                    className="h-10 w-10"
                    onClick={() => update("page", String(p))}
                  >
                    {p}
                  </Button>
                );
              })}
              <Button variant="outline" size="icon" disabled={page >= data.total_pages} onClick={() => update("page", String(page + 1))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* MOBILE DRAWER */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-80 max-w-[85%] overflow-y-auto bg-background p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Filters</h3>
              <button onClick={() => setDrawerOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <FilterPanel
              categories={categories} brands={brands}
              category={category} brand={brand} size={size} color={activeColor}
              minPrice={minPrice} maxPrice={maxPrice}
              onCategory={(v) => update("category", v)}
              onBrand={(v) => update("brand", v)}
              onSize={(v) => toggleArray("size", v)}
              onColor={(v) => toggleArray("color", v)}
              onPrice={(min, max) => { update("min_price", min ? String(min) : null); update("max_price", max === PRICE_CAP ? null : String(max)); }}
            />
            <Button className="mt-6 w-full" onClick={() => setDrawerOpen(false)}>
              Show {data?.total || ""} results
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Chip({ label, onClear }: { label?: string; onClear: () => void }) {
  return (
    <Badge variant="secondary" className="gap-1 px-3 py-1.5 text-sm">
      {label}
      <button onClick={onClear} className="ml-1 rounded-full hover:bg-background/50"><X className="h-3 w-3" /></button>
    </Badge>
  );
}

function FilterPanel(props: {
  categories: Category[]; brands: Brand[];
  category: string; brand: string; size: string; color: string;
  minPrice: number; maxPrice: number;
  onCategory: (v: string | null) => void;
  onBrand: (v: string | null) => void;
  onSize: (v: string) => void;
  onColor: (v: string) => void;
  onPrice: (min: number, max: number) => void;
}) {
  return (
    <div className="space-y-6">
      <FilterGroup title="Category">
        <FilterItem label="All" active={!props.category} onClick={() => props.onCategory(null)} />
        {props.categories.map((c) => (
          <FilterItem key={c.id} label={c.name} active={props.category === c.slug} onClick={() => props.onCategory(c.slug)} />
        ))}
      </FilterGroup>

      <FilterGroup title="Brand">
        <FilterItem label="All Brands" active={!props.brand} onClick={() => props.onBrand(null)} />
        {props.brands.map((b) => (
          <FilterItem key={b.id} label={b.name} active={props.brand === b.slug} onClick={() => props.onBrand(b.slug)} />
        ))}
      </FilterGroup>

      <FilterGroup title="Size">
        <div className="flex flex-wrap gap-2">
          {ALL_SIZES.map((s) => (
            <button
              key={s}
              onClick={() => props.onSize(s)}
              className={cn(
                "h-9 min-w-9 rounded-md border px-2 text-xs font-medium transition-colors",
                props.size === s ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary hover:bg-accent"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Color">
        <div className="flex flex-wrap gap-2">
          {props.color && <FilterItem label="Any color" active={false} onClick={() => props.onColor("__clear__")} />}
          {["Black","White","Red","Pink","Blue","Green","Maroon","Gold","Beige","Yellow"].map((c) => (
            <button
              key={c}
              onClick={() => props.onColor(props.color === c ? "__clear__" : c)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors",
                props.color === c ? "border-primary bg-primary/10" : "hover:bg-accent"
              )}
            >
              <span className={cn("h-3 w-3 rounded-full border", colorDot(c))} />
              {c}
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Price Range">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span>{formatPrice(props.minPrice)}</span>
            <span>{props.maxPrice >= PRICE_CAP ? `${formatPrice(PRICE_CAP)}+` : formatPrice(props.maxPrice)}</span>
          </div>
          <input
            type="range" min={0} max={PRICE_CAP} step={500} value={props.maxPrice}
            onChange={(e) => props.onPrice(props.minPrice, Number(e.target.value))}
            className="w-full accent-primary"
          />
          <div className="grid grid-cols-3 gap-1.5">
            {[2000, 4000, 6000].map((p) => (
              <button
                key={p}
                onClick={() => props.onPrice(0, p)}
                className="rounded-md border py-1 text-xs hover:bg-accent"
              >
                Under {formatPrice(p)}
              </button>
            ))}
          </div>
        </div>
      </FilterGroup>
    </div>
  );
}

function colorDot(color: string): string {
  const map: Record<string, string> = {
    Black: "bg-black", White: "bg-white", Red: "bg-red-500", Pink: "bg-pink-400",
    Blue: "bg-blue-500", Green: "bg-green-500", Maroon: "bg-red-800", Gold: "bg-yellow-500",
    Beige: "bg-amber-200", Yellow: "bg-yellow-400",
  };
  return map[color] || "bg-gray-300";
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide">{title}</h4>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function FilterItem({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "block w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors",
        active ? "bg-primary/10 font-semibold text-primary" : "hover:bg-accent"
      )}
    >
      {label}
    </button>
  );
}
