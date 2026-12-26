"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string };

export function NavLinks({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-tinta bg-fundo md:static md:border-0"
    >
      <ul className="flex md:gap-1">
        {items.map(({ href, label }) => (
          <li key={href} className="flex-1">
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="flex min-h-14 items-center justify-center px-2 font-medium hover:underline hover:underline-offset-4 aria-[current=page]:bg-tinta aria-[current=page]:text-fundo aria-[current=page]:no-underline md:min-h-10 md:rounded-md md:px-3.5"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
