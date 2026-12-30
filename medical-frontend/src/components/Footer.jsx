import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="bg-[var(--bg-dark)] text-[var(--ink-on-dark)] border-t border-[#144a55]">
      <div className="container-medical py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo variant="dark" />
            <p className="text-sm text-[#b9d6dc] leading-relaxed max-w-xs">
              Coordinating affordable, accredited surgical care across India with end-to-end visa, hotel, hygienic fooding, and airport cab support.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#104955] px-3 py-1.5 text-xs font-medium text-[#d4ecee]">
              <ShieldCheck className="w-4 h-4 text-[#5eead4]" />
              <span>Encrypted Patient Intake · Private Storage</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3.5">Patient Services</h3>
            <ul className="space-y-2.5 text-sm text-[#b9d6dc]">
              <li><a href="/#hospitals" className="hover:text-white">JCI &amp; NABH Partner Hospitals</a></li>
              <li><a href="/#concierge" className="hover:text-white">Hotel, Fooding &amp; Cabs</a></li>
              <li><a href="/#costs" className="hover:text-white">Surgery Cost Comparison</a></li>
              <li><a href="/#ads" className="hover:text-white">Promotional Ad Creatives</a></li>
              <li><a href="/#tracker" className="hover:text-white">Track Patient Reference ID</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3.5">Care Desk &amp; Legal</h3>
            <ul className="space-y-2.5 text-sm text-[#b9d6dc]">
              <li><Link to="/contact" className="hover:text-white">5-Step Patient Intake Form</Link></li>
              <li><Link to="/about" className="hover:text-white">About Us</Link></li>
              <li><Link to="/faq" className="hover:text-white">Frequently Asked Questions</Link></li>
              <li><Link to="/terms" className="hover:text-white">Terms &amp; Conditions</Link></li>
              <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/admin" className="hover:text-white text-[#5eead4]">Coordinator Admin Login</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3.5">24/7 Coordinator Hub</h3>
            <ul className="space-y-3 text-sm text-[#b9d6dc]">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 mt-0.5 text-[#5eead4] shrink-0" />
                <span>+91 11 4000 9900 (Intl &amp; Domestic)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 mt-0.5 text-[#5eead4] shrink-0" />
                <span>care@medbridgeindia.org</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 mt-0.5 text-[#5eead4] shrink-0" />
                <span>New Delhi · Chennai · Mumbai · Gurugram</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#144a55] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9ac0c8]">
          <p>© {new Date().getFullYear()} MedBridge India Healthcare Facilitation. All medical records handled under strict confidentiality.</p>
          <p>Consent Version: v1.0-2026 · PostgreSQL + Supabase Ready</p>
        </div>
      </div>
    </footer>
  );
}
