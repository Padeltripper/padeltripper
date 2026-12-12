'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname() ?? '/';
  const isHome = pathname === '/';
  const isMayLanding = pathname === '/may-padel-retreat';
  const isPadelHolidaysLanding = pathname === '/padel-holidays-spain';
  const isBookingSubmitted = pathname === '/booking-submitted';
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));

  useEffect(() => {
    let ticking = false;
    let lastValue = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const nextValue = window.scrollY > 50;
        if (nextValue !== lastValue) {
          lastValue = nextValue;
          setScrolled(nextValue);
        }
        ticking = false;
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const showTransparent = (isHome || isMayLanding || isPadelHolidaysLanding || isBookingSubmitted) && !scrolled;

  return (
    <nav className={cn(
      "fixed top-0 w-full z-50 transition-all duration-500",
      showTransparent
        ? "bg-transparent"
        : "bg-white/90 backdrop-blur-xl shadow-[0_1px_0_rgba(0,0,0,0.06)]"
    )}>
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" aria-label="Padel Tripper — Padel holidays Spain">
          <Image
            src={showTransparent ? "/images/logos/logo-white-landscape.png" : "/images/logos/logo-landscape.png"}
            alt="Padel Tripper logo"
            width={210}
            height={40}
            quality={48}
            sizes="(max-width: 768px) 150px, 210px"
            className={cn(
              "w-auto transition-opacity duration-500",
              showTransparent ? "h-10" : "h-8"
            )}
          />
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(prev => !prev)}
          className={cn(
            "lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors",
            showTransparent ? "bg-white/10 text-white hover:bg-white/20" : "bg-stone-100 text-brand-dark hover:bg-stone-200"
          )}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-menu"
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        <div className="hidden lg:flex items-center gap-6 text-[13px] font-semibold uppercase tracking-wider">
          <Link href="/" className={cn(
            "transition-colors duration-300",
            isActive('/')
              ? (showTransparent ? "text-white font-bold" : "text-brand-dark font-bold")
              : (showTransparent ? "text-white/80 hover:text-white" : "text-stone-500 hover:text-brand-dark")
          )}>Home</Link>
          <Link href="/events" className={cn(
            "transition-colors duration-300",
            isActive('/events')
              ? (showTransparent ? "text-white font-bold" : "text-brand-dark font-bold")
              : (showTransparent ? "text-white/80 hover:text-white" : "text-stone-500 hover:text-brand-dark")
           )}>Dates</Link>
          <Link href="/events#full-itinerary" className={cn("transition-colors duration-300", showTransparent ? "text-white/80 hover:text-white" : "text-stone-500 hover:text-brand-dark")}>Itinerary</Link>
          <Link href="/about" className={cn(
            "transition-colors duration-300",
            isActive('/about')
              ? (showTransparent ? "text-white font-bold" : "text-brand-dark font-bold")
              : (showTransparent ? "text-white/80 hover:text-white" : "text-stone-500 hover:text-brand-dark")
          )}>About</Link>
          <Link href="/venues" className={cn(
            "transition-colors duration-300",
            isActive('/venues')
              ? (showTransparent ? "text-white font-bold" : "text-brand-dark font-bold")
              : (showTransparent ? "text-white/80 hover:text-white" : "text-stone-500 hover:text-brand-dark")
          )}>Play &amp; Stay</Link>
          <Link href="/partners" className={cn(
            "transition-colors duration-300",
            isActive('/partners')
              ? (showTransparent ? "text-white font-bold" : "text-brand-dark font-bold")
              : (showTransparent ? "text-white/80 hover:text-white" : "text-stone-500 hover:text-brand-dark")
          )}>Partners</Link>
          <Link href="/tailored-events" className={cn(
            "transition-colors duration-300",
            isActive('/tailored-events')
              ? (showTransparent ? "text-white font-bold" : "text-brand-dark font-bold")
              : (showTransparent ? "text-white/80 hover:text-white" : "text-stone-500 hover:text-brand-dark")
          )}>Tailored</Link>
          
        </div>
      </div>

      {mobileMenuOpen && (
        <div id="mobile-nav-menu" className="lg:hidden border-t border-black/10 bg-white/95 backdrop-blur-xl">
          <div className="px-6 py-4 space-y-1">
            <Link href="/" className={cn(
              "block rounded-lg px-3 py-2.5 text-sm font-semibold uppercase tracking-wider transition-colors",
              isActive('/') ? "bg-stone-100 text-brand-dark font-bold" : "text-stone-600 hover:bg-stone-100 hover:text-brand-dark"
            )}>
              Home
            </Link>
            <Link href="/events" className={cn(
              "block rounded-lg px-3 py-2.5 text-sm font-semibold uppercase tracking-wider transition-colors",
              isActive('/events') ? "bg-stone-100 text-brand-dark font-bold" : "text-stone-600 hover:bg-stone-100 hover:text-brand-dark"
            )}>
              Dates
            </Link>
            <Link href="/events#full-itinerary" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold uppercase tracking-wider text-stone-600 hover:bg-stone-100">Itinerary</Link>
            <Link href="/about" className={cn(
              "block rounded-lg px-3 py-2.5 text-sm font-semibold uppercase tracking-wider transition-colors",
              isActive('/about') ? "bg-stone-100 text-brand-dark font-bold" : "text-stone-600 hover:bg-stone-100 hover:text-brand-dark"
            )}>
              About
            </Link>
            <Link href="/venues" className={cn(
              "block rounded-lg px-3 py-2.5 text-sm font-semibold uppercase tracking-wider transition-colors",
              isActive('/venues') ? "bg-stone-100 text-brand-dark font-bold" : "text-stone-600 hover:bg-stone-100 hover:text-brand-dark"
            )}>
              Play &amp; Stay
            </Link>
            <Link href="/partners" className={cn(
              "block rounded-lg px-3 py-2.5 text-sm font-semibold uppercase tracking-wider transition-colors",
              isActive('/partners') ? "bg-stone-100 text-brand-dark font-bold" : "text-stone-600 hover:bg-stone-100 hover:text-brand-dark"
            )}>
              Partners
            </Link>
            <Link href="/tailored-events" className={cn(
              "block rounded-lg px-3 py-2.5 text-sm font-semibold uppercase tracking-wider transition-colors",
              isActive('/tailored-events') ? "bg-stone-100 text-brand-dark font-bold" : "text-stone-600 hover:bg-stone-100 hover:text-brand-dark"
            )}>
              Tailored
            </Link>
            
          </div>
        </div>
      )}
    </nav>
  );
}
