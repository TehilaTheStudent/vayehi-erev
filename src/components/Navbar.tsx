'use client';

import Link from 'next/link';
import { Crown } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 p-6 flex justify-between items-center border-b border-stone-100">
      <Link href="/" className="flex items-center gap-2">
        <span className="text-2xl">👑</span>
        <h1 className="text-xl font-black tracking-tighter uppercase text-stone-800">ויהי ערב</h1>
      </Link>
      <Link 
        href="/admin" 
        className="text-stone-100 hover:text-amber-500 transition-colors"
        title="Admin"
      >
        <Crown size={24} />
      </Link>
    </nav>
  );
}
