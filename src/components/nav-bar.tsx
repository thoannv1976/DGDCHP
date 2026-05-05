"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";

const NAV_ITEMS: ReadonlyArray<{ href: string; label: string; adminOnly?: boolean }> = [
  { href: "/dashboard", label: "Lịch sử" },
  { href: "/upload", label: "Đánh giá mới" },
  { href: "/settings/rubric", label: "Rubric", adminOnly: true },
];

export function NavBar(): JSX.Element {
  const { user, isAdmin, signOutAll } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const onSignOut = async (): Promise<void> => {
    await signOutAll();
    router.replace("/");
  };

  return (
    <header className="border-b bg-white">
      <div className="container flex h-14 items-center justify-between gap-4">
        <Link href="/dashboard" className="font-semibold">
          {APP_NAME}
        </Link>
        <nav className="flex items-center gap-1">
          {NAV_ITEMS.filter((i) => !i.adminOnly || isAdmin).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium hover:bg-accent",
                pathname?.startsWith(item.href) && "bg-accent",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {isAdmin && <Badge variant="warning">Admin</Badge>}
          <span className="text-sm text-muted-foreground">{user?.email}</span>
          <Button variant="outline" size="sm" onClick={onSignOut}>
            Đăng xuất
          </Button>
        </div>
      </div>
    </header>
  );
}
