"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap } from "lucide-react";
import { LogoutButton } from "@/components/auth/logout-button";
import { ROLE_NAV_ITEMS } from "@/components/layout/nav-config";
import { ROLE_LABELS_BN, type UserRole } from "@/types/roles";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: React.ReactNode;
  role?: UserRole;
  centerName?: string;
  userName?: string;
  showLogout?: boolean;
  /** Optional query string (e.g. `?student=<id>`) preserved across all nav links */
  navQuerySuffix?: string;
}

/**
 * Mobile-first application shell for CoachingOS.
 * - Mobile: clean top bar + large bottom navigation bar (max 5 items, icon + short Bangla label).
 * - Desktop: clean top bar + fixed left sidebar navigation.
 * - Print: navigation chrome hides automatically via `.no-print`.
 */
export function AppShell({
  children,
  role = "admin",
  centerName = "কোচিংওএস",
  userName,
  showLogout = false,
  navQuerySuffix = "",
}: AppShellProps) {
  const pathname = usePathname();
  const navItems = ROLE_NAV_ITEMS[role];
  const mobileNavItems = navItems.filter((item) => item.mobileVisible !== false);
  const roleRoot = `/${role}`;

  const userInitial = userName?.trim().charAt(0) || ROLE_LABELS_BN[role].charAt(0);

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col">
      {/* Sticky Top Header */}
      <header className="no-print sticky top-0 z-30 border-b border-border/75 bg-card/85 backdrop-blur-md shadow-[0_1px_12px_-4px_rgba(15,23,42,0.06)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href={`${roleRoot}${navQuerySuffix}`}
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl group"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#128a80] to-[#0b5d56] text-primary-foreground shadow-[0_4px_12px_-3px_rgba(15,118,110,0.45)] transition-transform duration-150 group-hover:scale-105">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <p className="text-base sm:text-lg font-extrabold tracking-tight text-foreground">
                {centerName}
              </p>
              <p className="text-xs font-semibold text-muted-foreground">
                {ROLE_LABELS_BN[role]} প্যানেল
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            {userName ? (
              <div className="hidden sm:flex items-center gap-2 rounded-full border border-border/80 bg-secondary/50 py-1 pl-1.5 pr-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/12 text-xs font-extrabold text-primary">
                  {userInitial}
                </span>
                <span className="text-sm font-semibold text-foreground max-w-36 truncate">
                  {userName}
                </span>
              </div>
            ) : null}
            <span className="inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs sm:text-sm font-bold text-accent-foreground ring-1 ring-inset ring-primary/15">
              {ROLE_LABELS_BN[role]}
            </span>
            {showLogout ? <LogoutButton /> : null}
          </div>
        </div>
      </header>

      {/* Body Wrapper */}
      <div className="mx-auto flex w-full max-w-6xl flex-1">
        {/* Desktop Sidebar */}
        <aside
          aria-label="প্রধান মেনু"
          className="no-print hidden md:flex md:w-64 md:shrink-0 md:flex-col justify-between border-r border-border/75 bg-card/65 backdrop-blur-xs px-3.5 py-5"
        >
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === roleRoot
                  ? pathname === roleRoot
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={`${item.href}${navQuerySuffix}`}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 items-center gap-3 rounded-xl px-4 py-2.5 text-[15px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-gradient-to-r from-[#0f766e] to-[#118279] text-primary-foreground shadow-[0_4px_14px_-3px_rgba(15,118,110,0.45)]"
                      : "text-foreground/85 hover:bg-secondary/90 hover:text-foreground",
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 rounded-xl border border-border/70 bg-secondary/40 px-3.5 py-2.5 text-xs text-muted-foreground">
            <p className="font-bold text-foreground/80">কোচিংওএস</p>
            <p className="mt-0.5">সহজ বাংলা কোচিং ব্যবস্থাপনা</p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 px-4 py-5 pb-24 sm:px-6 md:py-7 md:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="মোবাইল মেনু"
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-border/80 bg-card/90 backdrop-blur-lg shadow-[0_-4px_20px_-6px_rgba(15,23,42,0.08)] pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul
          className="grid h-16 items-stretch"
          style={{
            gridTemplateColumns: `repeat(${mobileNavItems.length}, minmax(0, 1fr))`,
          }}
        >
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === roleRoot
                ? pathname === roleRoot
                : pathname.startsWith(item.href);

            return (
              <li key={item.href} className="flex">
                <Link
                  href={`${item.href}${navQuerySuffix}`}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex flex-1 flex-col items-center justify-center gap-1 px-1 text-[11px] font-bold transition-colors",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-12 items-center justify-center rounded-full transition-all duration-150",
                      isActive
                        ? "bg-accent text-primary ring-1 ring-inset ring-primary/20 shadow-2xs"
                        : "",
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="truncate max-w-full">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
