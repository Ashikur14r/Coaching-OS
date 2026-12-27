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
 * Editorial mobile-first application shell for CoachingOS:
 * - Desktop: Deep Forest left sidebar rail + warm alabaster paper main canvas.
 * - Mobile: Crisp warm-paper top bar + frosted bottom navigation (max 5 large targets).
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
  const navItems = ROLE_NAV_ITEMS[role];
  const mobileNavItems = navItems.filter((item) => item.mobileVisible !== false);
  const roleRoot = `/${role}`;
  const userInitial =
    userName?.trim().charAt(0) || ROLE_LABELS_BN[role].charAt(0);

  return (
    <div className="min-h-dvh bg-background text-foreground flex">
      {/* Desktop Deep Forest Editorial Sidebar */}
      <aside
        aria-label="প্রধান মেনু"
        className="no-print bg-forest-surface hidden md:flex md:w-68 md:shrink-0 md:flex-col justify-between sticky top-0 h-dvh text-[#f5f1e8] border-r border-black/10"
      >
        <div className="flex flex-col flex-1 overflow-y-auto px-4 py-6">
          {/* Center Brand inside Sidebar */}
          <Link
            href={`${roleRoot}${navQuerySuffix}`}
            className="flex items-center gap-3 rounded-xl px-2 pb-6 mb-4 border-b border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5a93c]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/12 text-[#f6d086] ring-1 ring-inset ring-white/20">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-base font-extrabold tracking-tight text-white">
                {centerName}
              </p>
              <p className="text-xs font-semibold text-[#b8d4cf]">
                {ROLE_LABELS_BN[role]} প্যানেল
              </p>
            </div>
          </Link>

          {/* Navigation Links */}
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
                    "relative flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5a93c]",
                    isActive
                      ? "bg-white/14 text-white ring-1 ring-inset ring-white/15"
                      : "text-[#c8dfdb] hover:bg-white/8 hover:text-white",
                  )}
                >
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-[#e5a93c]"
                    />
                  ) : null}
                  <Icon
                    className={cn(
                      "h-5 w-5 shrink-0",
                      isActive ? "text-[#f6d086]" : "text-[#95bbb4]",
                    )}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: User Chip */}
        <div className="border-t border-white/10 px-4 py-4">
          <div className="flex items-center gap-2.5 rounded-xl bg-white/8 px-3 py-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e5a93c]/25 text-xs font-extrabold text-[#f6d086]">
              {userInitial}
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-bold text-white">
                {userName ?? ROLE_LABELS_BN[role]}
              </p>
              <p className="text-[11px] font-medium text-[#95bbb4]">
                কোচিংওএস • {ROLE_LABELS_BN[role]}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Column: Top Header + Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Header */}
        <header className="no-print sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
            {/* Mobile Brand (hidden on desktop since sidebar shows it) */}
            <Link
              href={`${roleRoot}${navQuerySuffix}`}
              className="flex md:hidden items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#092e2b] text-[#f6d086]">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="leading-tight">
                <p className="text-base font-extrabold tracking-tight text-foreground max-w-44 truncate">
                  {centerName}
                </p>
                <p className="text-[11px] font-semibold text-muted-foreground">
                  {ROLE_LABELS_BN[role]} প্যানেল
                </p>
              </div>
            </Link>

            {/* Desktop subtle context breadcrumb */}
            <div className="hidden md:flex items-center gap-2 text-sm">
              <span className="font-bold text-foreground">{centerName}</span>
              <span className="text-muted-foreground/60">/</span>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold text-primary">
                {ROLE_LABELS_BN[role]}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="md:hidden inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-primary">
                {ROLE_LABELS_BN[role]}
              </span>
              {showLogout ? <LogoutButton /> : null}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-24 sm:px-6 md:py-8 md:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="মোবাইল মেনু"
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur-lg shadow-[0_-6px_24px_-8px_rgba(22,27,26,0.1)] pb-[env(safe-area-inset-bottom)] md:hidden"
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
                        ? "bg-[#092e2b] text-[#f6d086] shadow-xs"
                        : "",
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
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
