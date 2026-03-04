'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Menu, LogOut, User as UserIcon } from 'lucide-react';
import { useState } from 'react';

export function Header() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
              D
            </div>
            <span className="font-bold text-lg text-foreground">DataExtract</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {user ? (
              <>
                <Link href="/dashboard" className="text-sm text-foreground hover:text-primary transition">
                  Dashboard
                </Link>
                <Link href="/pricing" className="text-sm text-foreground hover:text-primary transition">
                  Pricing
                </Link>
                <Link href="/settings" className="text-sm text-foreground hover:text-primary transition">
                  Settings
                </Link>
              </>
            ) : (
              <>
                <Link href="/" className="text-sm text-foreground hover:text-primary transition">
                  Home
                </Link>
                <Link href="/pricing" className="text-sm text-foreground hover:text-primary transition">
                  Pricing
                </Link>
              </>
            )}
          </nav>

          {/* Auth Section */}
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="text-sm text-muted-foreground">
                  {user.name}
                </div>
                <Button
                  onClick={logout}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </Button>
              </div>
            ) : (
              <Link href="/login">
                <Button size="sm">
                  Sign In
                </Button>
              </Link>
            )}
            <button
              className="md:hidden p-2"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && !user && (
          <nav className="md:hidden mt-4 flex flex-col gap-3 pb-3">
            <Link href="/" className="text-sm text-foreground hover:text-primary transition py-2">
              Home
            </Link>
            <Link href="/pricing" className="text-sm text-foreground hover:text-primary transition py-2">
              Pricing
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
