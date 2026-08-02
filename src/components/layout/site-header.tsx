"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Building2,
  GitCompareArrows,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ShieldCheck,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_LINKS } from "@/lib/constants";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/components/providers/auth-provider";
import { useSaved } from "@/components/providers/saved-provider";

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, signOut } = useAuth();
  const { saved, compare } = useSaved();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMobileOpen(false), [pathname]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "glass-strong border-b shadow-soft"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="container-page flex h-16 items-center gap-3 lg:h-[4.5rem]">
        <Logo />

        <nav className="ml-6 hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "relative rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive(link.href)
                  ? "text-brand"
                  : "text-foreground/75 hover:text-foreground hover:bg-accent/60",
              )}
            >
              {link.label}
              {isActive(link.href) && (
                <span className="bg-brand absolute inset-x-3 -bottom-px h-0.5 rounded-full" />
              )}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="relative hidden sm:inline-flex"
            aria-label={`Compare (${compare.length})`}
          >
            <Link href="/compare">
              <GitCompareArrows className="size-[1.15rem]" />
              {compare.length > 0 && <CountDot value={compare.length} />}
            </Link>
          </Button>

          <Button
            asChild
            variant="ghost"
            size="icon"
            className="relative"
            aria-label={`Wishlist (${saved.length})`}
          >
            <Link href="/dashboard/saved">
              <Heart className="size-[1.15rem]" />
              {saved.length > 0 && <CountDot value={saved.length} />}
            </Link>
          </Button>

          <ThemeToggle />

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="ring-border hover:ring-brand/50 ml-1 rounded-full ring-2 transition"
                  aria-label="Account menu"
                >
                  <Avatar className="size-8">
                    <AvatarImage src={user.photoURL} alt="" />
                    <AvatarFallback className="bg-brand/12 text-brand text-xs font-bold">
                      {user.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="flex flex-col gap-0.5">
                  <span className="truncate font-semibold">{user.name}</span>
                  <span className="text-muted-foreground truncate text-xs font-normal">
                    {user.email || user.phone}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard">
                    <LayoutDashboard className="size-4" /> Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/listings">
                    <Building2 className="size-4" /> My listings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/profile">
                    <User className="size-4" /> Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/admin">
                    <ShieldCheck className="size-4" /> Admin panel
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => void signOut()}>
                  <LogOut className="size-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link href="/login">Log in</Link>
            </Button>
          )}

          <Button
            asChild
            size="sm"
            className="bg-brand-gradient hover:shadow-glow ml-1 hidden font-semibold text-white shadow-none transition-shadow sm:inline-flex"
          >
            <Link href="/add-property">
              <Plus className="size-4" />
              Post property
              <Badge className="bg-gold text-gold-foreground ml-1 h-[1.1rem] px-1.5 text-[0.62rem] font-bold">
                FREE
              </Badge>
            </Link>
          </Button>

          {/* Mobile menu ------------------------------------------------ */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[19rem] p-0">
              <SheetHeader className="border-b px-5 py-4">
                <SheetTitle className="text-left">
                  <Logo />
                </SheetTitle>
              </SheetHeader>

              <nav className="flex flex-col gap-1 p-3">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive(link.href)
                        ? "bg-brand/10 text-brand"
                        : "hover:bg-accent",
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="bg-border my-2 h-px" />
                <Link href="/compare" className="hover:bg-accent rounded-lg px-3 py-2.5 text-sm font-medium">
                  Compare ({compare.length})
                </Link>
                <Link href="/dashboard/saved" className="hover:bg-accent rounded-lg px-3 py-2.5 text-sm font-medium">
                  Wishlist ({saved.length})
                </Link>
                <Link href="/dashboard" className="hover:bg-accent rounded-lg px-3 py-2.5 text-sm font-medium">
                  Dashboard
                </Link>
                <Link href="/about" className="hover:bg-accent rounded-lg px-3 py-2.5 text-sm font-medium">
                  About
                </Link>
                <Link href="/contact" className="hover:bg-accent rounded-lg px-3 py-2.5 text-sm font-medium">
                  Contact
                </Link>
              </nav>

              <div className="mt-auto space-y-2 border-t p-4">
                <Button asChild className="bg-brand-gradient w-full font-semibold text-white">
                  <Link href="/add-property">
                    <Plus className="size-4" /> Post property free
                  </Link>
                </Button>
                {user ? (
                  <Button variant="outline" className="w-full" onClick={() => void signOut()}>
                    <LogOut className="size-4" /> Sign out
                  </Button>
                ) : (
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/login">Log in / Register</Link>
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function CountDot({ value }: { value: number }) {
  return (
    <span className="bg-gold text-gold-foreground absolute -top-0.5 -right-0.5 flex size-[1.05rem] items-center justify-center rounded-full text-[0.6rem] font-bold">
      {value > 9 ? "9+" : value}
    </span>
  );
}
