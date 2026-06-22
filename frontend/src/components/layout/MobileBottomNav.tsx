import { NavLink } from "react-router-dom";
import { Home, Search, ShoppingBag, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function MobileBottomNav() {
  const { user } = useAuth();
  const { count } = useCart();

  const items = [
    { to: "/", icon: Home, label: "Home", end: true },
    { to: "/shop", icon: Search, label: "Shop" },
    { to: "/cart", icon: ShoppingBag, label: "Cart", badge: count },
    { to: user ? "/account" : "/login", icon: User, label: user ? "Account" : "Sign in" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background/95 backdrop-blur lg:hidden">
      <div className="grid grid-cols-4">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                "relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
            {item.badge ? (
              <Badge className="absolute right-1/2 top-1 h-4 min-w-4 translate-x-3 justify-center px-1 text-[9px]">
                {item.badge}
              </Badge>
            ) : null}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
