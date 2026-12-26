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

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col">
      {/* Sticky Top Header */}
      <header className="no-print sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href={`${roleRoot}${navQuerySuffix}`}
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <p className="text-base sm:text-lg font-extrabold tracking-tight text-foreground">
                {centerName}
              </p>
              <p className="text-xs font-medium text-muted-foreground">
                {ROLE_LABELS_BN[role]} প্যানেল
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            {userName ? (
              <span className="hidden sm:inline-block text-sm font-semibold text-foreground">
                {userName}
              </span>
            ) : null}
            <span className="inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs sm:text-sm font-bold text-accent-foreground">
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
          className="no-print hidden md:flex md:w-64 md:shrink-0 md:flex-col border-r border-border bg-card/60 px-3 py-5"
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
                    "flex min-h-12 items-center gap-3 rounded-xl px-4 py-2.5 text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-foreground hover:bg-secondary",
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 px-4 py-5 pb-24 sm:px-6 md:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="মোবাইল মেনু"
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur md:hidden"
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
                    "flex flex-1 flex-col items-center justify-center gap-1 px-1 text-xs font-semibold transition-colors",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-12 items-center justify-center rounded-full transition-colors",
                      isActive ? "bg-accent text-primary" : "",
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
