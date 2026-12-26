import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./logo";
import { NavLinks, type NavItem } from "./nav-links";

type Props = {
  items: readonly NavItem[];
  /** Aviso no topo, como o de dados inventados. */
  notice?: ReactNode;
  children: ReactNode;
};

/** Moldura das telas: no celular, a navegação desce para perto do polegar. */
export function Shell({ items, notice, children }: Props) {
  return (
    <div className="pb-20 md:pb-0">
      {notice}
      <div className="mx-auto max-w-[100rem] px-5 sm:px-8">
        <header className="flex min-h-18 items-center justify-between gap-8">
          <Link href="/" className="rounded-sm" aria-label="Spendtrail, tela inicial">
            <Logo />
          </Link>
          <NavLinks items={items} />
        </header>
        <main id="conteudo" tabIndex={-1} className="pt-6 pb-20 outline-none">
          {children}
        </main>
      </div>
    </div>
  );
}
