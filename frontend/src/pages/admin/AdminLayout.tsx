import { NavLink, Outlet, Navigate } from "react-router-dom";
import {
  LayoutDashboard, Package, ShoppingBag, Tags, Building2, Users,
  ChevronLeft, LogOut, ArrowLeft, Menu, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { useState } from "react";

const SIDEBAR_LINKS = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard", end: true },
  { to: "/admin/products", icon: Package, label: "Products" },
  { to: "/admin/orders", icon: ShoppingBag, label: "Orders" },
  { to: "/admin/categories", icon: Tags, label: "Categories" },
  { to: "/admin/brands", icon: Building2, label: "Brands" },
  { to: "/admin/users", icon: Users, label: "Users" },
];

export function AdminLayout() {
  const { user, logout, loading } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (!user || user.role !== "admin") return <Navigate to="/" replace />;

  function SidebarNav({ mobile = false }: { mobile?: boolean }) {
    return (
      <nav className={cn("flex flex-col gap-1 p-3", mobile && "px-4 py-6")}>
        <div className="mb-4 flex items-center justify-between">
          <span className={cn("font-display text-xl font-bold text-primary", collapsed && !mobile && "hidden lg:block")}>
            AURA Admin
          </span>
          {mobile && <button onClick={() => setMobileOpen(false)}><X className="h-6 w-6" /></button>}
        </div>

        {SIDEBAR_LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            onClick={() => mobile && setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent",
                collapsed && !mobile && "justify-center lg:flex"
              )
            }
          >
            <l.icon className="h-5 w-5 shrink-0" />
            <span className={cn(collapsed && !mobile && "hidden lg:inline")}>{l.label}</span>
          </NavLink>
        ))}

        <Separator className="my-3" />

        <NavLink
          to="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent"
        >
          <ArrowLeft className="h-5 w-5 shrink-0" />
          <span className={cn(collapsed && !mobile && "hidden lg:inline")}>Back to Store</span>
        </NavLink>

        <button
          onClick={logout}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          <span className={cn(collapsed && !mobile && "hidden lg:inline")}>Sign out</span>
        </button>

        {!mobile && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="mt-auto hidden rounded-lg border p-2 text-muted-foreground transition-colors hover:bg-accent lg:flex"
          >
            <ChevronLeft className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />
          </button>
        )}
      </nav>
    );
  }

  return (
    <div className="flex min-h-screen bg-secondary/30">
      {/* Desktop sidebar */}
      <aside className={cn(
        "sticky top-0 hidden h-screen shrink-0 border-r bg-background transition-all lg:block",
        collapsed ? "w-[72px]" : "w-64"
      )}>
        <SidebarNav />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 bg-background shadow-xl">
            <SidebarNav mobile />
          </div>
        </div>
      )}

      {/* main */}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur">
          <button className="lg:hidden" onClick={() => setMobileOpen(true)}>
            <Menu className="h-6 w-6" />
          </button>
          <span className="text-sm font-medium text-muted-foreground">Admin Panel</span>
        </header>
        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
