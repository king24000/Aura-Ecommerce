import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { api } from "@/lib/api";
import type { Product, Category, Brand } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectTrigger, SelectContent, SelectItem, SelectValue,
} from "@/components/ui/select";
import { formatPrice } from "@/lib/utils";
import { SafeImage } from "@/components/ui/SafeImage";

const EMPTY_FORM = {
  name: "", description: "", price: 0, sale_price: 0,
  category_id: 0, brand_id: 0, sizes: ["S", "M", "L"] as string[], colors: ["Black"] as string[],
  stock: 10, is_featured: false, rating: 4.5, image_urls: [] as string[],
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [sizesInput, setSizesInput] = useState("S,M,L");
  const [colorsInput, setColorsInput] = useState("Black");
  const [saving, setSaving] = useState(false);
  const [imagesInput, setImagesInput] = useState("");

  function fetch() {
    setLoading(true);
    Promise.all([
      api.products({ page_size: 100 }),
      api.categories(),
      api.brands(),
    ]).then(([p, c, b]) => {
      setProducts(p.items);
      setCategories(c);
      setBrands(b);
    }).finally(() => setLoading(false));
  }

  useEffect(() => { fetch(); }, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, category_id: categories[0]?.id || 0, brand_id: brands[0]?.id || 0 });
    setSizesInput("S,M,L");
    setColorsInput("Black");
    setImagesInput("");
    setDialogOpen(true);
  }

  function openEdit(p: Product) {
    setEditing(p);
    setForm({
      name: p.name, description: p.description || "", price: p.price,
      sale_price: p.sale_price || 0, category_id: p.category_id, brand_id: p.brand_id,
      sizes: p.sizes, colors: p.colors, stock: p.stock,
      is_featured: p.is_featured, rating: p.rating,
      image_urls: p.images.map((i) => i.url),
    });
    setSizesInput(p.sizes.join(","));
    setColorsInput(p.colors.join(","));
    setImagesInput(p.images.map((i) => i.url).join("\n"));
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const payload = {
        ...form,
        sizes: sizesInput.split(",").map((s) => s.trim()).filter(Boolean),
        colors: colorsInput.split(",").map((c) => c.trim()).filter(Boolean),
        image_urls: imagesInput.split("\n").map((s) => s.trim()).filter(Boolean),
      };
      if (editing) {
        await api.adminUpdateProduct(editing.id, payload);
        if (imagesInput.trim()) await api.adminUpdateProductImages(editing.id, payload.image_urls);
        toast.success("Product updated");
      } else {
        await api.adminCreateProduct(payload);
        toast.success("Product created");
      }
      setDialogOpen(false);
      fetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(p: Product) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    try {
      await api.adminDeleteProduct(p.id);
      toast.success("Product deleted");
      fetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  }

  function setF<K extends typeof form>(key: string, value: unknown) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Product</Button>
      </div>

      <div className="mb-4 max-w-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="pl-9" />
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Product</th>
                <th className="px-4 py-3 text-left font-medium">Category</th>
                <th className="px-4 py-3 text-left font-medium">Brand</th>
                <th className="px-4 py-3 text-left font-medium">Price</th>
                <th className="px-4 py-3 text-left font-medium">Stock</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <SafeImage src={p.images[0]?.url} alt="" className="h-10 w-10 rounded-md object-cover" fallbackName={p.name} />
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-muted-foreground">ID: {p.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{p.category?.name || "—"}</td>
                  <td className="px-4 py-3">{p.brand?.name || "—"}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{formatPrice(p.effective_price)}</p>
                    {p.sale_price && <p className="text-xs text-muted-foreground line-through">{formatPrice(p.price)}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={p.stock <= 5 ? "destructive" : p.stock <= 15 ? "warning" : "secondary"}>
                      {p.stock}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {p.is_featured && <Badge variant="default">Featured</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(p)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="py-8 text-center text-muted-foreground">No products found</p>}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Product" : "Add Product"}</DialogTitle>
            <DialogDescription>Fill in the product details below.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Product Name">
                <Input value={form.name} onChange={(e) => setF("name", e.target.value)} placeholder="Royal Silk Saree" />
              </Field>
              <Field label="Price">
                <Input type="number" value={form.price} onChange={(e) => setF("price", +e.target.value)} />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Sale Price (0 = no sale)">
                <Input type="number" value={form.sale_price} onChange={(e) => setF("sale_price", +e.target.value)} />
              </Field>
              <Field label="Stock">
                <Input type="number" value={form.stock} onChange={(e) => setF("stock", +e.target.value)} />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category">
                <select value={form.category_id} onChange={(e) => setF("category_id", +e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Brand">
                <select value={form.brand_id} onChange={(e) => setF("brand_id", +e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </Field>
            </div>

            <Field label="Sizes (comma separated)">
              <Input value={sizesInput} onChange={(e) => setSizesInput(e.target.value)} placeholder="S,M,L,XL" />
            </Field>
            <Field label="Colors (comma separated)">
              <Input value={colorsInput} onChange={(e) => setColorsInput(e.target.value)} placeholder="Black,Red,Blue" />
            </Field>
            <Field label="Description">
              <textarea value={form.description} onChange={(e) => setF("description", e.target.value)}
                className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            </Field>
            <Field label="Image URLs (one per line)">
              <textarea value={imagesInput} onChange={(e) => setImagesInput(e.target.value)}
                className="flex min-h-16 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="https://images.unsplash.com/photo-..." />
            </Field>
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => setF("is_featured", e.target.checked)} className="rounded" />
              <Label>Featured product</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !form.name}>
              {saving ? "Saving..." : editing ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
