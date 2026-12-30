import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, PhoneCall, FileCheck2 } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isContact = location.pathname === '/contact';

  const navLinks = [
    { label: 'Hospitals', href: '/#hospitals', isRoute: false },
    { label: 'Doctors', href: '/#doctors', isRoute: false },
    { label: 'About Us', href: '/about', isRoute: true },
    { label: 'FAQ', href: '/faq', isRoute: true },
    { label: 'Track Case', href: '/#tracker', isRoute: false },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-white/95 backdrop-blur-md">
      <div className="container-medical flex h-16 items-center justify-between gap-4">
        <Link to="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
          <BrandLogo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-4 xl:gap-6" aria-label="Primary navigation">
          {navLinks.map((item) =>
            item.isRoute ? (
              <Link
                key={item.href}
                to={item.href}
                className="whitespace-nowrap text-[0.875rem] font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-primary)] btn-transition"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap text-[0.875rem] font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-primary)] btn-transition"
              >
                {item.label}
              </a>
            )
          )}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <a
            href="tel:+911140009900"
            className="whitespace-nowrap inline-flex items-center gap-1.5 text-[0.85rem] font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-primary-hover)] px-2.5 py-2 rounded-lg"
          >
            <PhoneCall className="w-4 h-4 shrink-0" />
            <span>+91 11 4000 9900</span>
          </a>
          <Link
            to="/contact"
            className={`whitespace-nowrap inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[0.875rem] font-semibold btn-transition ${
              isContact
                ? 'bg-[var(--brand-primary-hover)] text-white'
                : 'bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)] shadow-sm'
            }`}
          >
            <FileCheck2 className="w-4 h-4 shrink-0" />
            <span>Request Callback</span>
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          className="lg:hidden inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border-subtle)] bg-white px-5 py-4 space-y-3">
          <nav className="flex flex-col space-y-2" aria-label="Mobile navigation">
            {navLinks.map((item) =>
              item.isRoute ? (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-[0.95rem] font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--brand-primary)]"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-[0.95rem] font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--brand-primary)]"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>
          <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-col gap-2.5">
            <a
              href="tel:+911140009900"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] px-4 py-2.5 text-[0.92rem] font-semibold text-[var(--brand-primary)]"
            >
              <PhoneCall className="w-4 h-4" />
              <span>24/7 Desk: +91 11 4000 9900</span>
            </a>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 py-2.5 text-[0.95rem] font-semibold text-white"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Start 5-Step Patient Form</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
