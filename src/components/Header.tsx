import Link from "next/link";
import { Logo } from "./Logo";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" aria-label="Vouch home">
          <Logo />
        </Link>
        <nav className="flex items-center gap-1 text-sm font-medium">
          <Link href="/search" className="rounded-full px-4 py-2 hover:bg-ink/5">
            Search
          </Link>
          <Link href="/discover" className="rounded-full bg-ink px-4 py-2 text-paper hover:bg-ink/85">
            Discover
          </Link>
        </nav>
      </div>
    </header>
  );
}
