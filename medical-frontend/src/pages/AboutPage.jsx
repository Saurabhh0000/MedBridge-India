import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Building2,
  HeartHandshake,
  Globe2,
  BedDouble,
  Utensils,
  CarFront,
  ArrowRight,
  Check,
} from 'lucide-react';
import { MotionReveal, MotionStaggerGroup, MotionStaggerItem } from '../components/motion/MotionKit';

const PILLARS = [
  {
    icon: Building2,
    title: 'Accredited Indian Hospitals Only',
    description:
      'We partner exclusively with JCI and NABH-accredited quaternary-care centers across New Delhi NCR, Mumbai, Chennai, Hyderabad, and Bengaluru.',
  },
  {
    icon: HeartHandshake,
    title: 'Zero Hidden Brokerage',
    description:
      'Patients receive itemized treatment estimates directly from the hospital. Our coordination, visa letter assistance, and doctor matching carry zero hidden markups.',
  },
  {
    icon: Globe2,
    title: 'Built for International & Domestic Patients',
    description:
      'Whether you are flying to India on a Medical Visa or traveling from another Indian state, a dedicated coordinator manages every appointment.',
  },
];

export function AboutPage() {
  return (
    <main className="bg-white">
      {/* Header */}
      <section className="bg-gradient-to-b from-[var(--bg-surface)] to-white border-b border-[var(--border-subtle)] py-14 md:py-20">
        <div className="container-medical max-w-4xl space-y-5">
          <MotionReveal y={12}>
            <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-semibold text-[var(--brand-primary)]">
              <ShieldCheck className="w-4 h-4 text-[var(--brand-accent)]" />
              <span>About MedBridge India</span>
            </span>
          </MotionReveal>
          <MotionReveal delay={0.05} y={14}>
            <h1 className="font-display text-4xl sm:text-5xl text-[var(--ink-primary)] leading-tight">
              Bridging patients to India’s finest surgical care—with dignity and transparency.
            </h1>
          </MotionReveal>
          <MotionReveal delay={0.1} y={14}>
            <p className="text-base sm:text-lg text-[var(--ink-secondary)] leading-relaxed">
              MedBridge India was created to solve two overwhelming challenges patients face when seeking specialized surgery in India: finding the right accredited surgeon quickly, and managing travel, stay, fooding, and local transport in an unfamiliar city.
            </p>
          </MotionReveal>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="py-14 md:py-18">
        <div className="container-medical">
          <MotionStaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <MotionStaggerItem key={item.title}>
                  <div className="h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-[var(--border-subtle)] text-[var(--brand-primary)] shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h2 className="text-lg font-bold text-[var(--ink-primary)]">{item.title}</h2>
                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">{item.description}</p>
                  </div>
                </MotionStaggerItem>
              );
            })}
          </MotionStaggerGroup>
        </div>
      </section>

      {/* End-to-End Concierge Commitment */}
      <section className="py-14 md:py-18 bg-[#09353e] text-white">
        <div className="container-medical grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-3xl md:text-4xl text-white">
              Care that continues outside the hospital ward
            </h2>
            <p className="text-sm sm:text-base text-[#b9d6dc] leading-relaxed">
              Recovery depends on rest, clean nutrition, and stress-free commutes. Every patient who checks our concierge options receives coordinated support across:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm text-[#e0f2f4]">
              <li className="flex items-center gap-2.5">
                <BedDouble className="w-4 h-4 text-[#5eead4] shrink-0" />
                <span>Vetted recovery hotels &amp; guest houses</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Utensils className="w-4 h-4 text-[#5eead4] shrink-0" />
                <span>Hygienic custom diet &amp; Halal/veg fooding</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CarFront className="w-4 h-4 text-[#5eead4] shrink-0" />
                <span>24/7 airport pickup &amp; hospital cabs</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#5eead4] shrink-0" />
                <span>Medical Visa letters &amp; language translators</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#1a5662] bg-[#0d414c] p-6 sm:p-8 space-y-4">
            <h3 className="text-xl font-bold text-white">Ready to speak with a coordinator?</h3>
            <p className="text-xs sm:text-sm text-[#c5dfe4]">
              Submit your medical reports through our encrypted 5-step intake wizard or book a real-time video consultation with an Indian specialist.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-accent)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--brand-accent-hover)]"
              >
                <span>Start Patient Form</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/faq"
                className="inline-flex items-center justify-center rounded-xl border border-[#2a6f7d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#135664]"
              >
                Read FAQs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
