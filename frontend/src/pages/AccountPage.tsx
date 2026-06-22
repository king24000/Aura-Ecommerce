import { Link } from "react-router-dom";
import { User, Package, MapPin, LogOut, Heart, LayoutDashboard } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

export default function AccountPage() {
  const { user, logout, isAdmin } = useAuth();

  if (!user) return null;

  function initials() {
    return user!.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  }

  const menu = [
    { icon: Package, label: "My Orders", desc: "Track & view your orders", to: "/orders" },
    { icon: MapPin, label: "Saved Addresses", desc: "Manage delivery addresses", to: "/orders" },
    { icon: Heart, label: "Wishlist", desc: "Your saved items", to: "/shop" },
    ...(isAdmin ? [{ icon: LayoutDashboard, label: "Admin Panel", desc: "Manage the store", to: "/admin" }] : []),
  ];

  return (
    <div className="container-page py-8 lg:py-10">
      <h1 className="mb-6 font-display text-3xl font-bold sm:text-4xl">My Account</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* profile card */}
        <Card className="lg:col-span-1">
          <CardContent className="p-6 text-center">
            <Avatar className="mx-auto h-20 w-20 border-2 border-primary/20">
              <AvatarFallback className="bg-primary/10 text-2xl font-bold text-primary">{initials()}</AvatarFallback>
            </Avatar>
            <h2 className="mt-4 text-xl font-bold">{user.name}</h2>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            {user.phone && <p className="mt-1 text-sm text-muted-foreground">{user.phone}</p>}
            <span className="mt-3 inline-block rounded-full bg-secondary px-3 py-1 text-xs font-semibold capitalize text-secondary-foreground">
              {user.role} member
            </span>
            <Separator className="my-5" />
            <Button variant="outline" className="w-full text-destructive hover:text-destructive" onClick={() => { logout(); toast.success("Signed out"); }}>
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </CardContent>
        </Card>

        {/* menu */}
        <div className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            {menu.map((m) => (
              <Link key={m.label} to={m.to}>
                <Card className="h-full transition-all hover:-translate-y-1 hover:shadow-md">
                  <CardContent className="flex items-start gap-4 p-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <m.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-semibold">{m.label}</p>
                      <p className="text-sm text-muted-foreground">{m.desc}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          <Card className="mt-4">
            <CardContent className="p-5">
              <div className="mb-3 flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Account Details</h3>
              </div>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-muted-foreground">Full Name</dt><dd className="font-medium">{user.name}</dd></div>
                <div><dt className="text-muted-foreground">Email</dt><dd className="font-medium">{user.email}</dd></div>
                <div><dt className="text-muted-foreground">Phone</dt><dd className="font-medium">{user.phone || "Not provided"}</dd></div>
                <div><dt className="text-muted-foreground">Role</dt><dd className="font-medium capitalize">{user.role}</dd></div>
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
