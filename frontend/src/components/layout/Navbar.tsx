import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Search, ShoppingBag, User, Heart, Menu, X, LayoutDashboard, LogOut, Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { api } from "@/lib/api";
import { AuthModal } from "@/components/shop/AuthModal";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Sarees", to: "/shop?category=sarees" },
  { label: "Kurtis", to: "/shop?category=kurtis" },
  { label: "Dresses", to: "/shop?category=dresses" },
  { label: "Ethnic", to: "/shop?category=ethnic-wear" },
];

export function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState<{ name: string; slug: string }[]>([]);

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {});
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) navigate(`/shop?search=${encodeURIComponent(search.trim())}`);
    setMobileOpen(false);
  }

  function initials() {
    return user?.name?.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "U";
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* top announcement bar */}
      <div className="bg-primary text-primary-foreground">
        <div className="container-page flex h-9 items-center justify-center overflow-hidden text-center text-xs font-medium">
          <span className="hidden sm:inline">✨ Free shipping on orders above $1999 · Cash on Delivery available</span>
          <span className="sm:hidden">✨ Free shipping above $1999</span>
        </div>
      </div>

      {/* main nav */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="container-page flex h-16 items-center gap-3">
          {/* mobile menu button */}
          <button
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6" />
          </button>

          {/* logo */}
          <Link to="/" className="flex items-center gap-1">
            <span className="font-display text-2xl font-bold tracking-tight text-primary">AURA</span>
            <span className="hidden text-[10px] font-medium uppercase tracking-widest text-muted-foreground sm:inline">
              Women's Fashion
            </span>
          </Link>

          {/* desktop nav */}
          <nav className="ml-6 hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:text-primary",
                    isActive ? "text-primary" : "text-foreground/80"
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          {/* search (desktop) */}
          <form onSubmit={handleSearch} className="ml-auto hidden flex-1 max-w-xs items-center md:flex">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search sarees, dresses..."
                className="pl-9"
              />
            </div>
          </form>

          {/* actions */}
          <div className="ml-auto flex items-center gap-1 md:ml-2">
            <button
              className="hidden h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-accent sm:flex"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5" />
            </button>

            {/* cart */}
            <Link
              to="/cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-accent"
              aria-label="Cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <Badge className="absolute -right-0.5 -top-0.5 h-5 min-w-[1.25rem] justify-center px-1 text-[10px]">
                  {count}
                </Badge>
              )}
            </Link>

            {/* user */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="ml-1 rounded-full ring-offset-background transition focus:outline-none focus:ring-2 focus:ring-ring">
                    <Avatar className="h-9 w-9 border">
                      <AvatarFallback className="bg-primary/10 text-primary">{initials()}</AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold">{user.name}</span>
                      <span className="truncate text-xs font-normal text-muted-foreground">{user.email}</span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/account")}>
                    <User className="h-4 w-4" /> My Account
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/orders")}>
                    <Package className="h-4 w-4" /> My Orders
                  </DropdownMenuItem>
                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => navigate("/admin")}>
                        <LayoutDashboard className="h-4 w-4" /> Admin Panel
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive" onClick={logout}>
                    <LogOut className="h-4 w-4" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10"
                onClick={() => setAuthOpen(true)}
                aria-label="Sign in"
              >
                <User className="h-5 w-5" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* mobile search */}
      <div className="border-b bg-background md:hidden">
        <form onSubmit={handleSearch} className="container-page flex h-12 items-center">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="pl-9"
            />
          </div>
        </form>
      </div>

      {/* mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-80 max-w-[85%] animate-in slide-in-from-left bg-background p-5 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-display text-2xl font-bold text-primary">AURA</span>
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X className="h-6 w-6" />
              </button>
            </div>
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-3 text-base font-medium transition-colors hover:bg-accent"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="my-4 h-px bg-border" />
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Categories
            </p>
            <nav className="flex flex-col gap-1">
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  to={`/shop?category=${c.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-accent"
                >
                  {c.name}
                </Link>
              ))}
            </nav>
            {!user && (
              <Button className="mt-6 w-full" onClick={() => { setMobileOpen(false); setAuthOpen(true); }}>
                Sign in
              </Button>
            )}
          </div>
        </div>
      )}

      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </header>
  );
}
