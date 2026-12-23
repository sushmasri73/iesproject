"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, Shield, Heart, MapPin, Phone, Mail, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Footer() {
  return (
    <footer className="w-full bg-slate-950 text-slate-200 border-t border-slate-800">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Column 1: Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-sky-500 to-teal-400 flex items-center justify-center text-white shadow-md shadow-sky-500/20">
                <Sparkles className="h-5 w-5 fill-white/20" />
              </div>
              <span className="text-white font-extrabold text-lg">
                Diagno<span className="text-sky-400">AI</span>
              </span>
            </Link>
            <p className="text-slate-400 text-xs leading-relaxed">
              India's premier AI-powered diagnostic center discovery, price comparison, and instant booking portal. Empowering patients with transparent healthcare choices.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <BadgeIcon icon={<Shield className="h-4 w-4 text-sky-400" />} text="100% NABL Verified" />
              <BadgeIcon icon={<Award className="h-4 w-4 text-teal-400" />} text="Best HealthTech 2026" />
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase">Platform</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link href="/search" className="hover:text-sky-400 transition-colors">Find Diagnostic Centers</Link></li>
              <li><Link href="/compare" className="hover:text-sky-400 transition-colors">Compare Prices & Tests</Link></li>
              <li><Link href="/search?ai=true" className="hover:text-sky-400 transition-colors">AI Match Assistant</Link></li>
              <li><Link href="/dashboard" className="hover:text-sky-400 transition-colors">User Dashboard</Link></li>
              <li><Link href="/admin" className="hover:text-sky-400 transition-colors">Center Partner Login</Link></li>
            </ul>
          </div>

          {/* Column 3: Top Diagnostic Locations */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase">Popular Cities</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link href="/search?location=Hyderabad" className="hover:text-sky-400 transition-colors">Hyderabad Diagnostic Centers</Link></li>
              <li><Link href="/search?location=Bangalore" className="hover:text-sky-400 transition-colors">Bangalore Diagnostic Centers</Link></li>
              <li><Link href="/search?location=Mumbai" className="hover:text-sky-400 transition-colors">Mumbai Diagnostic Centers</Link></li>
              <li><Link href="/search?location=Chennai" className="hover:text-sky-400 transition-colors">Chennai Diagnostic Centers</Link></li>
              <li><Link href="/search?location=Delhi" className="hover:text-sky-400 transition-colors">Delhi NCR Diagnostic Centers</Link></li>
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase">Health Updates</h3>
            <p className="text-xs text-slate-400">
              Get price drop alerts & health checkup discounts delivered to your inbox.
            </p>
            <form onSubmit={(e) => { e.preventDefault(); alert("Subscribed to health alerts!"); }} className="space-y-2">
              <Input
                type="email"
                placeholder="Enter your email"
                className="bg-slate-900 border-slate-800 text-xs text-white placeholder:text-slate-500 rounded-lg focus-visible:ring-sky-500"
                required
              />
              <Button type="submit" className="w-full text-xs font-semibold bg-sky-500 hover:bg-sky-600 text-white rounded-lg transition-colors">
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 DiagnoAI Technologies Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="#" className="hover:text-slate-400">Privacy Policy</Link>
            <Link href="#" className="hover:text-slate-400">Terms of Service</Link>
            <Link href="#" className="hover:text-slate-400">HIPAA Compliance</Link>
            <Link href="#" className="hover:text-slate-400">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function BadgeIcon({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-[11px] font-medium text-slate-300">
      {icon}
      <span>{text}</span>
    </div>
  );
}
