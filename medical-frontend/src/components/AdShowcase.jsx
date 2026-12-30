import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Share2, Copy, Check, Megaphone, ArrowRight, Sparkles } from 'lucide-react';
import { PROMOTIONAL_ADS } from '../data/medicalData';
import { MotionStaggerGroup, MotionStaggerItem } from './motion/MotionKit';

export function AdShowcase() {
  const [copiedId, setCopiedId] = useState(null);

  const handleCopyAd = async (ad) => {
    const shareUrl = `${window.location.origin}/contact?specialty=${encodeURIComponent(ad.specialtyPrefill)}`;
    const text = `${ad.headline}\n${ad.subcopy}\nApply now: ${shareUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(ad.id);
      toast.success('Ad creative & referral link copied to clipboard!');
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      toast.error('Could not access clipboard. Please copy the link manually.');
    }
  };

  return (
    <section id="ads" className="py-16 md:py-20 bg-[var(--bg-surface)] border-y border-[var(--border-subtle)]">
      <div className="container-medical">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)] mb-3">
              <Megaphone className="w-3.5 h-3.5" />
              <span>Shareable Patient Awareness Ads</span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl text-[var(--ink-primary)] leading-tight">
              Spread the word about affordable care in India
            </h2>
            <p className="mt-2.5 text-[var(--ink-secondary)]">
              Preview and share our verified facility ads with family, community groups, or international patients looking for trusted surgery, hotel stay, fooding, and cab support.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-primary-hover)] shrink-0"
          >
            <span>Open patient form directly</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <MotionStaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PROMOTIONAL_ADS.map((ad) => {
            const isCopied = copiedId === ad.id;
            return (
              <MotionStaggerItem key={ad.id}>
                <article className="h-full flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm hover:shadow-md btn-transition">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--bg-surface-alt)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                        <Sparkles className="w-3.5 h-3.5" />
                        {ad.badge}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[var(--ink-primary)] leading-snug">
                      {ad.headline}
                    </h3>
                    <p className="mt-2.5 text-sm text-[var(--ink-secondary)] leading-relaxed">
                      {ad.subcopy}
                    </p>
                    <p className="mt-4 text-xs font-medium text-[var(--ink-muted)] border-t border-[var(--border-subtle)] pt-3">
                      {ad.metrics}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/contact?specialty=${encodeURIComponent(ad.specialtyPrefill)}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-primary-hover)] btn-transition"
                    >
                      <span>{ad.cta}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleCopyAd(ad)}
                      aria-label={`Copy shareable ad: ${ad.headline}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2.5 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] btn-transition"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-4 h-4 text-[var(--status-success)]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-4 h-4 text-[var(--brand-primary)]" />
                          <span className="sr-only sm:not-sr-only">Share Ad</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              </MotionStaggerItem>
            );
          })}
        </MotionStaggerGroup>
      </div>
    </section>
  );
}
