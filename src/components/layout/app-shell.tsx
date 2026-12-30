"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, MoreHorizontal, X } from "lucide-react";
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
 * Apple-caliber responsive shell:
 * - Desktop: Light translucent macOS sidebar with crisp floating active pills.
 * - Mobile: Frosted vibrancy top header + tactile iOS bottom tab bar.
 * - Print: Navigation chrome hides cleanly via `.no-print`.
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
  const [moreOpen, setMoreOpen] = useState(false);
  const navItems = ROLE_NAV_ITEMS[role];
  const mobileNavItems = navItems.filter((item) => item.mobileVisible !== false);
  const hiddenMobileItems = navItems.filter(
    (item) => item.mobileVisible === false,
  );
  const hasMoreMenu = hiddenMobileItems.length > 0;
  const mobileTabCount = mobileNavItems.length + (hasMoreMenu ? 1 : 0);
  const roleRoot = `/${role}`;
  const isMoreActive = hiddenMobileItems.some((item) =>
    item.href === roleRoot
      ? pathname === roleRoot
      : pathname.startsWith(item.href),
  );
  const userInitial =
    userName?.trim().charAt(0) || ROLE_LABELS_BN[role].charAt(0);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMoreOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [moreOpen]);

  return (
    <div className="min-h-dvh bg-background text-foreground flex">
      {/* Desktop Light Translucent macOS Sidebar */}
      <aside
        aria-label="প্রধান মেনু"
        className="no-print glass-sidebar hidden md:flex md:w-64 md:shrink-0 md:flex-col justify-between sticky top-0 h-dvh border-r border-black/[0.06]"
      >
        <div className="flex flex-col flex-1 overflow-y-auto px-3.5 py-5">
          {/* Brand Header */}
          <Link
            href={`${roleRoot}${navQuerySuffix}`}
            className="tactile flex items-center gap-2.5 rounded-2xl px-2.5 py-2 mb-5 hover:bg-black/[0.04] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-gradient-to-br from-[#4f46e5] to-[#3730a3] text-white shadow-[0_3px_10px_-2px_rgba(67,56,202,0.45)]">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[15px] font-bold tracking-[-0.015em] text-foreground">
                {centerName}
              </p>
              <p className="text-xs font-medium text-muted-foreground">
                {ROLE_LABELS_BN[role]}
              </p>
            </div>
          </Link>

          {/* Navigation Items */}
          <nav className="space-y-1">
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
                    "tactile relative flex min-h-10 items-center gap-3 rounded-[12px] px-3 py-2 text-[14px] font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20",
                    isActive
                      ? "bg-white text-foreground shadow-[0_1px_3px_rgba(0,0,0,0.07),0_1px_1px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.04]"
                      : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground",
                  )}
                >
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary"
                    />
                  ) : null}
                  <Icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0 transition-colors",
                      isActive ? "text-primary" : "text-muted-foreground",
                    )}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Profile Footer */}
        <div className="border-t border-black/[0.06] px-3.5 py-3.5">
          <div className="flex items-center gap-2.5 rounded-2xl bg-white/75 px-3 py-2 ring-1 ring-black/[0.04]">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
              {userInitial}
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[13px] font-semibold text-foreground">
                {userName ?? ROLE_LABELS_BN[role]}
              </p>
              <p className="text-xs text-muted-foreground">
                কোচিংওএস • {ROLE_LABELS_BN[role]}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Column: Translucent Top Bar + Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print glass-bar sticky top-0 z-30 border-b border-black/[0.06]">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
            {/* Mobile Brand */}
            <Link
              href={`${roleRoot}${navQuerySuffix}`}
              className="tactile flex md:hidden items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#4f46e5] to-[#3730a3] text-white shadow-xs">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="leading-tight">
                <p className="text-[15px] font-bold tracking-[-0.015em] text-foreground max-w-44 truncate">
                  {centerName}
                </p>
                <p className="text-[11px] font-medium text-muted-foreground">
                  {ROLE_LABELS_BN[role]}
                </p>
              </div>
            </Link>

            {/* Desktop subtle context */}
            <div className="hidden md:flex items-center gap-2 text-[13px]">
              <span className="font-semibold text-foreground">{centerName}</span>
              <span className="text-black/20">/</span>
              <span className="font-medium text-muted-foreground">
                {ROLE_LABELS_BN[role]} প্যানেল
              </span>
            </div>

            <div className="flex items-center gap-2">
              {showLogout ? <LogoutButton /> : null}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-24 sm:px-6 md:py-8 md:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile "আরও" Bottom Sheet */}
      {hasMoreMenu && moreOpen ? (
        <div className="no-print md:hidden">
          <div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
            aria-hidden="true"
            onClick={() => setMoreOpen(false)}
          />
          <div
            id="mobile-more-menu"
            role="dialog"
            aria-label="আরও মেনু"
            className="fixed inset-x-3 bottom-[74px] z-50 rounded-[24px] border border-black/[0.08] bg-card/98 p-4 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.28)] backdrop-blur-xl"
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <p className="text-sm font-bold text-foreground">আরও মেনু</p>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="মেনু বন্ধ করুন"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <ul className="grid grid-cols-2 gap-2.5">
              {hiddenMobileItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === roleRoot
                    ? pathname === roleRoot
                    : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={`${item.href}${navQuerySuffix}`}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setMoreOpen(false)}
                      className={cn(
                        "tactile flex min-h-14 items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-sm font-semibold transition-colors",
                        isActive
                          ? "border-primary/30 bg-accent text-primary"
                          : "border-border bg-secondary/45 text-foreground hover:bg-secondary",
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-5 w-5 shrink-0",
                          isActive ? "text-primary" : "text-muted-foreground",
                        )}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : null}

      {/* Mobile Frosted iOS Tab Bar */}
      <nav
        aria-label="মোবাইল মেনু"
        className="no-print glass-bar fixed inset-x-0 bottom-0 z-30 border-t border-black/[0.08] pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul
          className="grid h-[64px] items-stretch"
          style={{
            gridTemplateColumns: `repeat(${mobileTabCount}, minmax(0, 1fr))`,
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
                    "flex flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[13px] font-semibold leading-tight transition-all duration-150 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-90",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-[22px] w-[22px] transition-transform duration-150",
                      isActive ? "scale-105" : "",
                    )}
                    strokeWidth={isActive ? 2.25 : 1.75}
                    aria-hidden="true"
                  />
                  <span className="truncate max-w-full">{item.label}</span>
                </Link>
              </li>
            );
          })}

          {hasMoreMenu ? (
            <li className="flex">
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                aria-expanded={moreOpen}
                aria-controls="mobile-more-menu"
                className={cn(
                  "flex flex-1 flex-col items-center justify-center gap-0.5 px-1 text-xs font-semibold leading-tight transition-all duration-150 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-90",
                  moreOpen || isMoreActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <MoreHorizontal
                  className={cn(
                    "h-[22px] w-[22px] transition-transform duration-150",
                    moreOpen || isMoreActive ? "scale-105" : "",
                  )}
                  strokeWidth={moreOpen || isMoreActive ? 2.25 : 1.75}
                  aria-hidden="true"
                />
                <span className="truncate max-w-full">আরও</span>
              </button>
            </li>
          ) : null}
        </ul>
      </nav>
    </div>
  );
}
