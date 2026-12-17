import Link from "next/link";
export function Nav(){return <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
<Link href="/" className="flex items-center gap-2 font-bold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-700 text-white">F</span>Flowboard</Link>
<nav className="hidden gap-7 text-sm text-slate-700 md:flex"><Link href="/#features">Features</Link><Link href="/#pricing">Pricing</Link><Link href="/#enterprise">Enterprise</Link><Link href="/#faq">Blog</Link><Link href="/#faq">Community</Link></nav>
<div className="flex items-center gap-3"><Link href="/login" className="text-sm font-medium">Login</Link><Link href="/register" className="rounded-full bg-black px-5 py-2 text-sm font-medium text-white">Get started</Link></div>
</header>;}
