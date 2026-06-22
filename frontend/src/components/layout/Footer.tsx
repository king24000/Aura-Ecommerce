import { Link } from "react-router-dom";
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function Footer() {
  function subscribe(e: React.FormEvent) {
    e.preventDefault();
    toast.success("Subscribed! 🎉 Watch your inbox for exclusive offers.");
    (e.target as HTMLFormElement).reset();
  }

  return (
    <footer className="mt-20 border-t bg-secondary/40">
      {/* newsletter */}
      <div className="border-b">
        <div className="container-page flex flex-col items-center gap-6 py-12 text-center md:flex-row md:justify-between md:text-left">
          <div className="max-w-md">
            <h3 className="font-display text-2xl font-bold">Join the AURA Club</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Get $200 off your first order plus early access to sales & new drops.
            </p>
          </div>
          <form onSubmit={subscribe} className="flex w-full max-w-md gap-2">
            <Input type="email" required placeholder="Enter your email" className="bg-background" />
            <Button type="submit" className="btn-shimmer whitespace-nowrap">Subscribe</Button>
          </form>
        </div>
      </div>

      {/* links */}
      <div className="container-page grid gap-10 py-12 md:grid-cols-4">
        <div>
          <span className="font-display text-2xl font-bold text-primary">AURA</span>
          <p className="mt-3 text-sm text-muted-foreground">
            Curated women's fashion — from timeless ethnic wear to the latest western trends.
            Crafted for the modern woman.
          </p>
          <div className="mt-4 flex gap-2">
            {[Instagram, Facebook, Twitter].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-full border transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                aria-label="social"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <FooterCol title="Shop" links={[
          { label: "All Products", to: "/shop" },
          { label: "Sarees", to: "/shop?category=sarees" },
          { label: "Kurtis", to: "/shop?category=kurtis" },
          { label: "Dresses", to: "/shop?category=dresses" },
          { label: "Ethnic Wear", to: "/shop?category=ethnic-wear" },
        ]} />

        <FooterCol title="Help" links={[
          { label: "My Account", to: "/account" },
          { label: "Track Order", to: "/orders" },
          { label: "Cart", to: "/cart" },
          { label: "Admin Panel", to: "/admin" },
        ]} />

        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide">Contact</h4>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Mumbai, India</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /> +91 98765 43210</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> hello@aura.store</li>
          </ul>
        </div>
      </div>

      <div className="border-t">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} AURA. All rights reserved.</p>
          <p className="flex gap-3">
            <span>Privacy Policy</span><span>·</span><span>Terms</span><span>·</span><span>Shipping</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <div>
      <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide">{title}</h4>
      <ul className="space-y-2.5 text-sm text-muted-foreground">
        {links.map((l) => (
          <li key={l.label}>
            <Link to={l.to} className="transition-colors hover:text-primary">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
