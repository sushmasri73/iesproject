"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Search,
  MapPin,
  ShieldCheck,
  Zap,
  CheckCircle2,
  SlidersHorizontal,
  Star,
  Clock,
  ArrowRight,
  TrendingUp,
  Activity,
  Heart,
  ChevronRight,
  HelpCircle,
  Brain,
  Calendar,
  Building2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DataService } from "@/services/dataService";

export default function LandingPage() {
  const router = useRouter();
  const [testQuery, setTestQuery] = useState("");
  const [location, setLocation] = useState("Hyderabad");

  // AI Interactive Demo Widget state
  const [selectedPreference, setSelectedPreference] = useState<string>("price");
  const [demoAnalyzing, setDemoAnalyzing] = useState(false);

  const featuredCenters = DataService.getCenters().slice(0, 4);

  const popularTests = [
    { name: "MRI Brain (3T)", category: "Imaging", price: "₹4,500", time: "12 Hrs", icon: Brain, href: "/search?test=MRI" },
    { name: "HbA1c Blood Test", category: "Blood Tests", price: "₹390", time: "6 Hrs", icon: Activity, href: "/search?test=HbA1c" },
    { name: "Full Body Checkup", category: "Health Packages", price: "₹1,999", time: "24 Hrs", icon: TrendingUp, href: "/search?test=Full+Body" },
    { name: "HRCT Chest Scan", category: "Imaging", price: "₹3,200", time: "8 Hrs", icon: ShieldCheck, href: "/search?test=CT" },
    { name: "Ultrasound Abdomen", category: "Imaging", price: "₹1,200", time: "4 Hrs", icon: Activity, href: "/search?test=Ultrasound" },
    { name: "Dental 2D OPG", category: "Dental", price: "₹800", time: "2 Hrs", icon: Star, href: "/search?test=Dental" },
  ];

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?test=${encodeURIComponent(testQuery)}&location=${encodeURIComponent(location)}`);
  };

  const sampleSearchChips = [
    "Blood Test",
    "MRI Scan",
    "CT Scan",
    "X-Ray",
    "Ultrasound",
    "ECG",
    "Health Package",
    "Dental X-Ray"
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white pt-12 pb-20 md:pt-20 md:pb-32">
        {/* Background glow graphics */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-500/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Headline & Hero Search */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 text-xs font-semibold backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 fill-sky-400 animate-pulse" />
                <span>Next-Gen Healthcare AI Engine</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                Find the Right Diagnostic Center. <br />
                <span className="bg-gradient-to-r from-sky-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                  Powered by AI.
                </span>
              </h1>

              <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Compare diagnostic centers, prices, availability and services in one place — and let AI recommend the best option tailored for you.
              </p>

              {/* Main Search Bar Card */}
              <Card className="glass-panel border-white/10 p-2 sm:p-3 shadow-2xl rounded-2xl max-w-2xl mx-auto lg:mx-0">
                <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      value={testQuery}
                      onChange={(e) => setTestQuery(e.target.value)}
                      placeholder="What test or service are you looking for?"
                      className="pl-10 h-12 bg-slate-900/60 border-slate-700/50 text-white placeholder:text-slate-400 text-xs sm:text-sm rounded-xl focus-visible:ring-sky-500"
                    />
                  </div>

                  <div className="relative sm:w-48">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full h-12 pl-10 pr-4 bg-slate-900/60 border border-slate-700/50 text-white text-xs sm:text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 appearance-none cursor-pointer"
                    >
                      <option value="Hyderabad" className="bg-slate-900 text-white">Hyderabad</option>
                      <option value="Bangalore" className="bg-slate-900 text-white">Bangalore</option>
                      <option value="Mumbai" className="bg-slate-900 text-white">Mumbai</option>
                      <option value="Chennai" className="bg-slate-900 text-white">Chennai</option>
                      <option value="Delhi" className="bg-slate-900 text-white">Delhi NCR</option>
                    </select>
                  </div>

                  <Button
                    type="submit"
                    className="h-12 px-7 bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-sky-500/25 transition-transform hover:scale-[1.02] shrink-0 flex items-center justify-center gap-2"
                  >
                    <span>Search</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </form>

                {/* Popular Chips */}
                <div className="mt-3 pt-3 border-t border-white/5 flex flex-wrap items-center gap-1.5 px-1">
                  <span className="text-[11px] text-slate-400 font-medium">Popular:</span>
                  {sampleSearchChips.map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setTestQuery(chip);
                        router.push(`/search?test=${encodeURIComponent(chip)}&location=${encodeURIComponent(location)}`);
                      }}
                      className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-800/70 hover:bg-sky-500/20 hover:text-sky-300 text-slate-300 transition-colors border border-slate-700/50"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </Card>

              {/* Trust Features Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <TrustBadge icon={<Brain className="h-4 w-4 text-sky-400" />} title="AI Recommendations" />
                <TrustBadge icon={<ShieldCheck className="h-4 w-4 text-teal-400" />} title="Verified Centers" />
                <TrustBadge icon={<Zap className="h-4 w-4 text-amber-400" />} title="Transparent Pricing" />
                <TrustBadge icon={<Calendar className="h-4 w-4 text-emerald-400" />} title="Easy Online Booking" />
              </div>
            </div>

            {/* Right Column: Animated Interactive AI Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md">
                {/* Decorative border animation frame */}
                <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-sky-500 via-teal-400 to-cyan-500 opacity-30 blur-lg animate-pulse" />

                <Card className="relative bg-slate-900/90 border-slate-800 text-white rounded-3xl p-6 shadow-2xl backdrop-blur-xl space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-10 w-10 rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400">
                        <Sparkles className="h-5 w-5 animate-spin" style={{ animationDuration: '8s' }} />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-white">Live AI Recommendation</h3>
                        <p className="text-[11px] text-slate-400">Real-time multi-metric scoring</p>
                      </div>
                    </div>
                    <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px] px-2 py-0.5">
                      Active AI Engine
                    </Badge>
                  </div>

                  {/* Simulated AI Score Card */}
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-sky-500 text-white font-bold flex items-center justify-center text-xs">
                          A
                        </div>
                        <div>
                          <p className="font-bold text-xs text-white">Apollo Diagnostics Main Hub</p>
                          <p className="text-[10px] text-slate-400">Jubilee Hills • 2.1 km away</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-black text-sky-400 flex items-center gap-0.5">
                          <span>96%</span>
                          <span className="text-[10px] font-medium text-slate-400">Match</span>
                        </div>
                        <Badge className="bg-sky-500/20 text-sky-300 text-[9px] py-0">Top Pick</Badge>
                      </div>
                    </div>

                    {/* Progress score bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Price vs Distance Score</span>
                        <span className="text-teal-400 font-semibold">Excellent Balance</span>
                      </div>
                      <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-sky-400 to-teal-400 w-[96%] rounded-full animate-pulse" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <CheckCircle2 className="h-3.5 w-3.5 text-teal-400 shrink-0" />
                        <span>MRI: ₹4,500 (25% Off)</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <CheckCircle2 className="h-3.5 w-3.5 text-teal-400 shrink-0" />
                        <span>12h Express Report</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <CheckCircle2 className="h-3.5 w-3.5 text-teal-400 shrink-0" />
                        <span>4.8 ★ (1,420 reviews)</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <CheckCircle2 className="h-3.5 w-3.5 text-teal-400 shrink-0" />
                        <span>NABL Gold Standard</span>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Button */}
                  <Button
                    asChild
                    className="w-full bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 font-semibold text-xs h-10 rounded-xl flex items-center justify-center gap-2"
                  >
                    <Link href="/compare?centers=center-apollo-hyd,center-vijaya-hyd">
                      <span>Test Live Center Comparison</span>
                      <ChevronRight className="h-4 w-4 text-sky-400" />
                    </Link>
                  </Button>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STATS SECTION */}
      <section className="bg-slate-900 border-y border-slate-800 py-8">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <StatItem count="500+" label="Verified Diagnostic Centers" />
            <StatItem count="10,000+" label="Available Tests & Scans" />
            <StatItem count="50,000+" label="Patient Appointments Booked" />
            <StatItem count="4.8 / 5" label="Average Patient Rating" />
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <Badge variant="outline" className="text-sky-500 border-sky-500/30 px-3 py-1 text-xs">Seamless Process</Badge>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">How DiagnoAI Works</h2>
            <p className="text-muted-foreground text-sm">
              Four simple steps to find the best healthcare diagnostic center with maximum accuracy and minimum cost.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            <StepCard number="01" title="Search Tests" desc="Enter required scan or blood panel and select your location." />
            <StepCard number="02" title="Compare Prices" desc="View distance, facilities, turnaround time, and total costs side-by-side." />
            <StepCard number="03" title="Get AI Reco" desc="Our algorithm ranks centers based on your custom preferences." />
            <StepCard number="04" title="Instant Booking" desc="Choose a date & slot, confirm payment, and receive digital receipt." />
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE AI RECOMMENDATION PREVIEW WIDGET */}
      <section className="py-16 bg-slate-950 text-white relative overflow-hidden">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-400 text-xs font-semibold border border-sky-500/30">
                <Brain className="h-4 w-4" /> AI Preference Matcher
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold">What Matters Most to You?</h2>
              <p className="text-slate-400 text-xs sm:text-sm">
                Select your top priority and watch our recommendation model rank the diagnostic centers in real-time.
              </p>

              {/* Preference Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
                {[
                  { id: "price", label: "Lowest Price" },
                  { id: "distance", label: "Closest Distance" },
                  { id: "rating", label: "Highest Rating" },
                  { id: "speed", label: "Fastest Report Time" },
                  { id: "home", label: "Home Collection Available" }
                ].map((pref) => (
                  <Button
                    key={pref.id}
                    onClick={() => {
                      setSelectedPreference(pref.id);
                      setDemoAnalyzing(true);
                      setTimeout(() => setDemoAnalyzing(false), 500);
                    }}
                    variant={selectedPreference === pref.id ? "default" : "outline"}
                    className={`rounded-xl text-xs h-10 px-4 transition-all ${
                      selectedPreference === pref.id
                        ? "bg-sky-500 hover:bg-sky-600 text-white font-bold"
                        : "border-slate-800 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    {pref.label}
                  </Button>
                ))}
              </div>

              {/* Live Scored Results */}
              <div className="mt-8 pt-6 border-t border-slate-800">
                {demoAnalyzing ? (
                  <div className="py-8 space-y-2 text-center text-sky-400 text-xs animate-pulse">
                    <Sparkles className="h-6 w-6 mx-auto animate-spin" />
                    <p>Re-calculating weighted scores across 10 centers...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                    {DataService.getAIRecommendations({
                      testQuery: "MRI",
                      location: "Hyderabad",
                      weights: {
                        priceWeight: selectedPreference === "price" ? 80 : 20,
                        distanceWeight: selectedPreference === "distance" ? 80 : 20,
                        ratingWeight: selectedPreference === "rating" ? 80 : 20,
                        speedWeight: selectedPreference === "speed" ? 80 : 20,
                        homeCollectionWeight: selectedPreference === "home" ? 80 : 20,
                      }
                    }).slice(0, 3).map((item, idx) => (
                      <Card key={item.center.id} className="bg-slate-950 border-slate-800 text-white p-4 rounded-2xl relative">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rank #{idx + 1}</span>
                          <Badge className="bg-sky-500/20 text-sky-300 border-sky-500/30 text-[10px]">
                            {item.aiScore}% Match
                          </Badge>
                        </div>
                        <h4 className="font-bold text-sm text-white mb-1 line-clamp-1">{item.center.name}</h4>
                        <p className="text-[11px] text-slate-400 mb-3">{item.center.address}</p>
                        
                        <div className="space-y-1 border-t border-slate-800/80 pt-2 text-[11px] text-slate-300">
                          {item.reasons.slice(0, 2).map((r, i) => (
                            <div key={i} className="flex items-center gap-1.5 text-teal-400">
                              <CheckCircle2 className="h-3 w-3 shrink-0" />
                              <span className="line-clamp-1">{r}</span>
                            </div>
                          ))}
                        </div>
                        
                        <Button asChild size="sm" className="w-full mt-3 bg-sky-500 hover:bg-sky-600 text-white text-xs h-8 rounded-lg">
                          <Link href={`/center/${item.center.id}`}>Book Appointment</Link>
                        </Button>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. POPULAR DIAGNOSTIC TESTS */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <Badge variant="outline" className="text-sky-500 border-sky-500/30 mb-2">High Demand</Badge>
              <h2 className="text-3xl font-extrabold tracking-tight">Popular Diagnostic Tests</h2>
              <p className="text-muted-foreground text-sm">Transparent rates across NABL accredited labs</p>
            </div>
            <Button asChild variant="outline" className="rounded-xl text-xs gap-1.5">
              <Link href="/search">
                <span>View All 20+ Tests</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularTests.map((t, i) => {
              const Icon = t.icon;
              return (
                <Card key={i} className="group hover:border-sky-500/50 transition-all hover:shadow-lg rounded-2xl">
                  <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="h-10 w-10 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center font-bold">
                        <Icon className="h-5 w-5" />
                      </div>
                      <Badge variant="secondary" className="text-[10px] font-medium">{t.category}</Badge>
                    </div>

                    <div>
                      <h3 className="font-bold text-base group-hover:text-sky-500 transition-colors">{t.name}</h3>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                        <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-teal-500" /> {t.time} Report</span>
                        <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-sky-500" /> NABL Certified</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t flex items-center justify-between">
                      <div>
                        <span className="text-xs text-muted-foreground block">Starting from</span>
                        <span className="text-lg font-extrabold text-foreground">{t.price}</span>
                      </div>
                      <Button asChild size="sm" className="bg-sky-500 hover:bg-sky-600 text-white rounded-xl text-xs">
                        <Link href={t.href}>Book Test</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. TOP DIAGNOSTIC CENTERS */}
      <section className="py-16 bg-muted/30 border-y">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <h2 className="text-3xl font-extrabold tracking-tight">Top Verified Centers</h2>
            <p className="text-muted-foreground text-sm">Partnered with India's leading health technology brands</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCenters.map((c) => (
              <Card key={c.id} className="rounded-2xl overflow-hidden hover:shadow-xl transition-all border-border">
                <div className="h-36 bg-slate-900 relative overflow-hidden flex items-center justify-center">
                  <img src={c.logo} alt={c.name} className="w-full h-full object-cover opacity-80" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent" />
                  <Badge className="absolute top-3 right-3 bg-sky-500 text-white text-[10px]">
                    Verified Partner
                  </Badge>
                </div>
                <CardContent className="p-4 space-y-3">
                  <div>
                    <h3 className="font-bold text-sm line-clamp-1">{c.name}</h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3 text-sky-500 shrink-0" /> {c.address}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1 border-t">
                    <div className="flex items-center gap-1 font-semibold text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-500" />
                      <span>{c.rating}</span>
                      <span className="text-[10px] text-muted-foreground font-normal">({c.reviewCount})</span>
                    </div>
                    <span className="text-muted-foreground font-medium">{c.distanceKm} km away</span>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button asChild variant="outline" size="sm" className="flex-1 text-xs rounded-xl h-8">
                      <Link href={`/center/${c.id}`}>Details</Link>
                    </Button>
                    <Button asChild size="sm" className="flex-1 bg-sky-500 hover:bg-sky-600 text-white text-xs rounded-xl h-8">
                      <Link href={`/center/${c.id}#book`}>Book Now</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 7. PATIENT TESTIMONIALS */}
      <section className="py-16 bg-background">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold tracking-tight">Trusted by 50,000+ Patients</h2>
            <p className="text-muted-foreground text-sm mt-2">Here is what our users say about DiagnoAI</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <TestimonialCard
              quote="I saved ₹1,500 on my father's MRI scan using DiagnoAI's comparison tool. The AI recommendation picked Apollo Diagnostics which delivered the report in under 12 hours!"
              author="Ananya Verma"
              role="Hyderabad"
              stars={5}
            />
            <TestimonialCard
              quote="The home collection booking was seamless. Phlebotomist arrived on time with cold-chain box, and I viewed the digital blood report on my dashboard by evening."
              author="Vikramaditya Rao"
              role="Bangalore"
              stars={5}
            />
            <TestimonialCard
              quote="Comparing 3 centers side-by-side made all the difference. Transparency in diagnostic pricing is long overdue and DiagnoAI executed it perfectly."
              author="Sanjay Mehta"
              role="Mumbai"
              stars={5}
            />
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION SECTION */}
      <section className="py-16 bg-muted/20 border-t">
        <div className="container max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 space-y-2">
            <h2 className="text-3xl font-extrabold tracking-tight">Frequently Asked Questions</h2>
            <p className="text-muted-foreground text-sm">Everything you need to know about diagnostic booking</p>
          </div>

          <div className="space-y-4">
            <FAQItem
              q="How does the AI Recommendation score work?"
              a="Our AI engine evaluates centers using a weighted algorithm considering price, distance from your location, verified user ratings, report delivery turnaround speed, and home sample collection availability."
            />
            <FAQItem
              q="Are the prices on DiagnoAI accurate and updated?"
              a="Yes! All prices listed on DiagnoAI are directly synced with our partner diagnostic centers. You get transparent rates with no hidden center charges."
            />
            <FAQItem
              q="How do I receive my test report?"
              a="Once the diagnostic center finishes processing your sample or scan, your digital report is automatically uploaded to your private DiagnoAI User Dashboard under the 'Reports' tab."
            />
            <FAQItem
              q="Can I reschedule or cancel a booking?"
              a="Yes, you can reschedule or cancel any upcoming appointment directly through your User Dashboard up to 2 hours prior to the scheduled slot."
            />
          </div>
        </div>
      </section>

      {/* 9. FINAL CTA */}
      <section className="py-16 bg-gradient-to-r from-sky-600 via-teal-600 to-sky-700 text-white text-center relative overflow-hidden">
        <div className="container max-w-4xl mx-auto px-4 sm:px-6 relative z-10 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Find Your Best Diagnostic Center Today
          </h2>
          <p className="text-sky-100 text-sm sm:text-base max-w-xl mx-auto">
            Get instant transparent price comparison, AI recommendations, and priority slot booking across 500+ NABL accredited hubs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <Button asChild size="lg" className="bg-white text-slate-900 hover:bg-slate-100 font-bold text-sm h-12 px-8 rounded-xl shadow-xl">
              <Link href="/search">Find a Diagnostic Center</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 font-bold text-sm h-12 px-8 rounded-xl">
              <Link href="/compare">Compare Centers Side-by-Side</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

function TrustBadge({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-300 text-xs font-medium backdrop-blur-sm">
      {icon}
      <span>{title}</span>
    </div>
  );
}

function StatItem({ count, label }: { count: string; label: string }) {
  return (
    <div className="space-y-1">
      <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight bg-gradient-to-r from-sky-400 to-teal-300 bg-clip-text text-transparent">
        {count}
      </div>
      <div className="text-xs text-slate-400 font-medium">{label}</div>
    </div>
  );
}

function StepCard({ number, title, desc }: { number: string; title: string; desc: string }) {
  return (
    <Card className="rounded-2xl p-6 relative bg-card border-border hover:border-sky-500/40 transition-all">
      <span className="text-4xl font-black text-sky-500/20 block mb-2">{number}</span>
      <h3 className="font-bold text-lg mb-2">{title}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
    </Card>
  );
}

function TestimonialCard({ quote, author, role, stars }: { quote: string; author: string; role: string; stars: number }) {
  return (
    <Card className="rounded-2xl p-6 flex flex-col justify-between bg-card border-border">
      <div className="space-y-3">
        <div className="flex gap-1 text-amber-500">
          {[...Array(stars)].map((_, i) => (
            <Star key={i} className="h-4 w-4 fill-amber-500" />
          ))}
        </div>
        <p className="text-xs text-foreground leading-relaxed italic">"{quote}"</p>
      </div>
      <div className="pt-4 border-t mt-4 flex items-center justify-between">
        <div>
          <h4 className="font-bold text-xs">{author}</h4>
          <span className="text-[10px] text-muted-foreground">{role}</span>
        </div>
        <Badge variant="outline" className="text-[9px]">Verified Patient</Badge>
      </div>
    </Card>
  );
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl bg-card overflow-hidden transition-colors">
      <button
        onClick={() => setOpen(!open)}
        className="w-full p-4 text-left font-bold text-xs sm:text-sm flex items-center justify-between gap-4 hover:bg-muted/40 transition-colors"
      >
        <span>{q}</span>
        <ChevronRight className={`h-4 w-4 text-sky-500 transition-transform ${open ? "rotate-90" : ""}`} />
      </button>
      {open && (
        <div className="p-4 pt-0 text-xs text-muted-foreground border-t border-border/50 leading-relaxed bg-muted/10">
          {a}
        </div>
      )}
    </div>
  );
}
