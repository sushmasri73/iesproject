"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  Filter,
  SlidersHorizontal,
  Star,
  Clock,
  ShieldCheck,
  Home,
  ArrowUpDown,
  Sparkles,
  CheckCircle2,
  Calendar,
  CheckSquare,
  Square,
  ArrowRight,
  RefreshCw,
  Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { DataService } from "@/services/dataService";
import { DiagnosticCenter, TestItem } from "@/types";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialTest = searchParams.get("test") || searchParams.get("q") || "";
  const initialLocation = searchParams.get("location") || "Hyderabad";
  const initialAi = searchParams.get("ai") === "true";
  const initialHome = searchParams.get("homeCollection") === "true";

  // Filter States
  const [testQuery, setTestQuery] = useState(initialTest);
  const [location, setLocation] = useState(initialLocation);
  const [maxPrice, setMaxPrice] = useState<number>(6000);
  const [maxDistance, setMaxDistance] = useState<number>(10);
  const [minRating, setMinRating] = useState<number>(0);
  const [homeCollectionOnly, setHomeCollectionOnly] = useState<boolean>(initialHome);
  const [selectedAccreditation, setSelectedAccreditation] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"recommended" | "lowestPrice" | "nearest" | "highestRated" | "fastestReport">("recommended");
  const [showAiRecommendations, setShowAiRecommendations] = useState<boolean>(initialAi);

  // Compare selection state
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  // Search Results
  const searchResults = useMemo(() => {
    return DataService.searchCenters({
      testQuery,
      location,
      maxPrice,
      maxDistance,
      minRating,
      homeCollectionOnly,
      sortBy
    });
  }, [testQuery, location, maxPrice, maxDistance, minRating, homeCollectionOnly, sortBy]);

  // AI Recommendation Scored Results
  const aiResults = useMemo(() => {
    return DataService.getAIRecommendations({
      testQuery: testQuery || "Blood Test",
      location,
      weights: {
        priceWeight: 30,
        ratingWeight: 25,
        distanceWeight: 20,
        speedWeight: 15,
        homeCollectionWeight: homeCollectionOnly ? 40 : 10
      }
    });
  }, [testQuery, location, homeCollectionOnly]);

  const toggleCompare = (centerId: string) => {
    setSelectedForCompare(prev =>
      prev.includes(centerId) ? prev.filter(id => id !== centerId) : prev.length < 3 ? [...prev, centerId] : prev
    );
  };

  const handleResetFilters = () => {
    setTestQuery("");
    setLocation("Hyderabad");
    setMaxPrice(6000);
    setMaxDistance(10);
    setMinRating(0);
    setHomeCollectionOnly(false);
    setSelectedAccreditation([]);
    setSortBy("recommended");
  };

  return (
    <div className="min-h-screen bg-muted/20 py-8">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 space-y-6">

        {/* Top Search Filter Bar */}
        <Card className="bg-card border-border p-4 rounded-2xl shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            {/* Test input */}
            <div className="sm:col-span-5 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={testQuery}
                onChange={(e) => setTestQuery(e.target.value)}
                placeholder="Search test, scan, or category (e.g. MRI, Blood Test)..."
                className="pl-10 h-11 text-xs sm:text-sm rounded-xl"
              />
            </div>

            {/* City dropdown */}
            <div className="sm:col-span-3 relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full h-11 pl-10 pr-4 bg-background border border-input text-foreground text-xs sm:text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 appearance-none cursor-pointer"
              >
                <option value="Hyderabad">Hyderabad</option>
                <option value="Bangalore">Bangalore</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Chennai">Chennai</option>
                <option value="Delhi">Delhi NCR</option>
              </select>
            </div>

            {/* AI Recommendation Toggle */}
            <div className="sm:col-span-4 flex items-center gap-2">
              <Button
                onClick={() => setShowAiRecommendations(!showAiRecommendations)}
                variant={showAiRecommendations ? "default" : "outline"}
                className={`w-full h-11 text-xs font-bold rounded-xl flex items-center justify-center gap-2 ${
                  showAiRecommendations ? "bg-gradient-to-r from-sky-500 to-teal-500 text-white" : "text-sky-500 border-sky-500/30"
                }`}
              >
                <Sparkles className="h-4 w-4 fill-current animate-pulse" />
                <span>{showAiRecommendations ? "AI Match Mode Active" : "Enable AI Recommendations"}</span>
              </Button>
            </div>
          </div>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left Sidebar Filter Panel */}
          <aside className="lg:col-span-3 space-y-4">
            <Card className="bg-card border-border p-5 rounded-2xl space-y-6">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Filter className="h-4 w-4 text-sky-500" /> Filter Results
                </div>
                <button
                  onClick={handleResetFilters}
                  className="text-[11px] text-muted-foreground hover:text-sky-500 flex items-center gap-1 font-medium"
                >
                  <RefreshCw className="h-3 w-3" /> Reset
                </button>
              </div>

              {/* Price Filter */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Max Price</span>
                  <span className="text-sky-500">₹{maxPrice}</span>
                </div>
                <input
                  type="range"
                  min="300"
                  max="6000"
                  step="100"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-sky-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>₹300</span>
                  <span>₹6,000</span>
                </div>
              </div>

              {/* Distance Filter */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Max Distance</span>
                  <span className="text-sky-500">{maxDistance} km</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="0.5"
                  value={maxDistance}
                  onChange={(e) => setMaxDistance(Number(e.target.value))}
                  className="w-full accent-sky-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>1 km</span>
                  <span>10 km</span>
                </div>
              </div>

              {/* Minimum Rating */}
              <div className="space-y-2">
                <label className="text-xs font-semibold block">Minimum Rating</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[0, 4.0, 4.5, 4.8].map((ratingVal) => (
                    <Button
                      key={ratingVal}
                      variant={minRating === ratingVal ? "default" : "outline"}
                      size="sm"
                      onClick={() => setMinRating(ratingVal)}
                      className={`text-[11px] h-8 rounded-lg ${minRating === ratingVal ? "bg-sky-500 text-white" : ""}`}
                    >
                      {ratingVal === 0 ? "Any" : `${ratingVal}+ ★`}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Home Collection Checkbox */}
              <div className="pt-2 border-t flex items-center justify-between">
                <label className="text-xs font-semibold flex items-center gap-2 cursor-pointer">
                  <Home className="h-3.5 w-3.5 text-teal-500" /> Home Sample Collection
                </label>
                <Checkbox
                  checked={homeCollectionOnly}
                  onCheckedChange={(c) => setHomeCollectionOnly(!!c)}
                />
              </div>

              {/* Accreditation Filters */}
              <div className="space-y-2 pt-2 border-t">
                <label className="text-xs font-semibold block">Accreditation</label>
                {["NABL Certified", "CAP Accredited", "ISO 9001"].map((acc) => (
                  <label key={acc} className="flex items-center justify-between text-xs text-muted-foreground cursor-pointer py-1">
                    <span>{acc}</span>
                    <Checkbox
                      checked={selectedAccreditation.includes(acc)}
                      onCheckedChange={(chk) => {
                        if (chk) setSelectedAccreditation([...selectedAccreditation, acc]);
                        else setSelectedAccreditation(selectedAccreditation.filter(a => a !== acc));
                      }}
                    />
                  </label>
                ))}
              </div>
            </Card>
          </aside>

          {/* Right Results Section */}
          <main className="lg:col-span-9 space-y-5">
            {/* Sorting & Header Info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card border p-4 rounded-2xl">
              <div>
                <h1 className="font-extrabold text-lg flex items-center gap-2">
                  <span>Diagnostic Centers in {location}</span>
                  <Badge variant="secondary" className="text-xs">
                    {showAiRecommendations ? aiResults.length : searchResults.length} Found
                  </Badge>
                </h1>
                <p className="text-xs text-muted-foreground">
                  Showing verified diagnostic centers for "{testQuery || "All Tests"}"
                </p>
              </div>

              {/* Sort By Dropdown */}
              <div className="flex items-center gap-2 shrink-0">
                <ArrowUpDown className="h-4 w-4 text-sky-500" />
                <span className="text-xs text-muted-foreground font-medium">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="h-9 px-3 bg-background border text-xs font-semibold rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                >
                  <option value="recommended">AI Recommended</option>
                  <option value="lowestPrice">Lowest Price</option>
                  <option value="nearest">Nearest First</option>
                  <option value="highestRated">Highest Rated</option>
                  <option value="fastestReport">Fastest Report Time</option>
                </select>
              </div>
            </div>

            {/* AI Recommendation Mode Header Banner */}
            {showAiRecommendations && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-950 via-slate-900 to-slate-950 border border-sky-500/30 text-white flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
                    <Sparkles className="h-5 w-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xs sm:text-sm text-sky-300">AI Match Engine Active</h3>
                    <p className="text-[11px] text-slate-300">
                      Centers are ranked using multi-objective scoring (Price 30%, Rating 25%, Distance 20%, Speed 15%).
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  onClick={() => setShowAiRecommendations(false)}
                  variant="outline"
                  className="text-[11px] border-sky-400/40 text-sky-300 hover:bg-sky-500/20 h-8 rounded-lg shrink-0"
                >
                  Show Standard List
                </Button>
              </div>
            )}

            {/* Diagnostic Center Cards List */}
            <div className="space-y-4">
              {showAiRecommendations ? (
                aiResults.map(({ center, matchedTest, aiScore, reasons }) => (
                  <CenterCardItem
                    key={center.id}
                    center={center}
                    test={matchedTest}
                    aiScore={aiScore}
                    reasons={reasons}
                    isSelectedForCompare={selectedForCompare.includes(center.id)}
                    onToggleCompare={() => toggleCompare(center.id)}
                  />
                ))
              ) : searchResults.length > 0 ? (
                searchResults.map(({ center, matchedTest }) => (
                  <CenterCardItem
                    key={center.id}
                    center={center}
                    test={matchedTest}
                    isSelectedForCompare={selectedForCompare.includes(center.id)}
                    onToggleCompare={() => toggleCompare(center.id)}
                  />
                ))
              ) : (
                /* Empty state UI */
                <Card className="p-12 text-center space-y-4 bg-card border">
                  <div className="h-16 w-16 rounded-full bg-sky-500/10 text-sky-500 flex items-center justify-center mx-auto">
                    <Info className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-bold">No Diagnostic Centers Found</h3>
                  <p className="text-xs text-muted-foreground max-w-md mx-auto">
                    Try adjusting your search criteria, widening the maximum distance slider, or clearing active filters.
                  </p>
                  <Button onClick={handleResetFilters} variant="outline" className="text-xs rounded-xl">
                    Clear All Filters
                  </Button>
                </Card>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Floating Comparison Action Bar */}
      {selectedForCompare.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-950 text-white border border-sky-500/40 px-6 py-3.5 rounded-full shadow-2xl backdrop-blur-xl flex items-center gap-6 animate-in slide-in-from-bottom-5">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-sky-400 animate-ping" />
            <span className="text-xs font-bold text-sky-300">
              {selectedForCompare.length} {selectedForCompare.length === 1 ? "Center" : "Centers"} Selected for Comparison
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setSelectedForCompare([])}
              variant="ghost"
              size="sm"
              className="text-xs text-slate-400 hover:text-white h-8"
            >
              Clear
            </Button>
            <Button
              asChild
              size="sm"
              className="bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white font-bold text-xs h-8 px-5 rounded-full shadow-lg shadow-sky-500/30"
            >
              <Link href={`/compare?centers=${selectedForCompare.join(",")}`}>
                Compare Now Side-by-Side
              </Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function CenterCardItem({
  center,
  test,
  aiScore,
  reasons,
  isSelectedForCompare,
  onToggleCompare
}: {
  center: DiagnosticCenter;
  test?: TestItem;
  aiScore?: number;
  reasons?: string[];
  isSelectedForCompare: boolean;
  onToggleCompare: () => void;
}) {
  return (
    <Card className={`bg-card border rounded-2xl overflow-hidden hover:shadow-lg transition-all ${isSelectedForCompare ? "border-sky-500 ring-2 ring-sky-500/20" : "border-border"}`}>
      <CardContent className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
          
          {/* Logo & Center info */}
          <div className="flex items-start gap-4">
            <img src={center.logo} alt={center.name} className="w-14 h-14 rounded-xl object-cover border shrink-0 bg-slate-900" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-extrabold text-base text-foreground hover:text-sky-500 transition-colors">
                  <Link href={`/center/${center.id}`}>{center.name}</Link>
                </h3>
                {center.isVerified && (
                  <Badge className="bg-sky-500/10 text-sky-500 border-sky-500/20 text-[10px]">
                    <ShieldCheck className="h-3 w-3 mr-1" /> Verified Hub
                  </Badge>
                )}
                {center.homeCollection && (
                  <Badge variant="outline" className="text-[10px] text-teal-600 dark:text-teal-400 border-teal-500/30">
                    <Home className="h-3 w-3 mr-1" /> Home Pickup
                  </Badge>
                )}
              </div>

              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin className="h-3.5 w-3.5 text-sky-500 shrink-0" /> {center.address} • <span className="font-semibold text-foreground">{center.distanceKm} km away</span>
              </p>

              <div className="flex items-center gap-3 text-xs mt-2">
                <span className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="h-3.5 w-3.5 fill-amber-500" /> {center.rating}
                  <span className="text-muted-foreground font-normal">({center.reviewCount} reviews)</span>
                </span>
                <span className="text-muted-foreground">|</span>
                <span className="text-muted-foreground text-[11px]">Accreditation: {center.accreditation.join(", ")}</span>
              </div>
            </div>
          </div>

          {/* AI Score Badge if present */}
          {aiScore !== undefined && (
            <div className="sm:text-right shrink-0 bg-sky-500/10 border border-sky-500/20 p-2.5 rounded-xl text-center">
              <div className="text-xl font-black text-sky-500">{aiScore}%</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">AI Match Score</div>
            </div>
          )}
        </div>

        {/* Selected Test Details & Price */}
        {test && (
          <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-[10px] font-bold text-sky-500 uppercase tracking-wider block">Target Service</span>
              <span className="font-bold text-foreground text-sm">{test.name}</span>
              <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-0.5">
                <span className="flex items-center gap-1"><Clock className="h-3 w-3 text-teal-500" /> {test.reportTimeHours}h Report</span>
                <span>•</span>
                <span>{test.fastingRequired ? "Fasting Required" : "No Fasting Needed"}</span>
              </div>
            </div>

            <div className="sm:text-right">
              <div className="flex items-baseline gap-2 sm:justify-end">
                <span className="text-lg font-black text-foreground">₹{test.price}</span>
                <span className="text-xs text-muted-foreground line-through">₹{test.originalPrice}</span>
                <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px]">
                  {Math.round(((test.originalPrice - test.price) / test.originalPrice) * 100)}% Off
                </Badge>
              </div>
            </div>
          </div>
        )}

        {/* AI Match Reasons */}
        {reasons && reasons.length > 0 && (
          <div className="flex flex-wrap gap-2 text-[11px]">
            {reasons.map((r, i) => (
              <span key={i} className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-400 bg-teal-500/10 px-2.5 py-1 rounded-md">
                <CheckCircle2 className="h-3 w-3" /> {r}
              </span>
            ))}
          </div>
        )}

        {/* Card Actions */}
        <div className="pt-3 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Compare Checkbox */}
          <button
            onClick={onToggleCompare}
            className={`flex items-center gap-2 text-xs font-semibold transition-colors ${
              isSelectedForCompare ? "text-sky-500" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {isSelectedForCompare ? <CheckSquare className="h-4 w-4 text-sky-500" /> : <Square className="h-4 w-4" />}
            <span>{isSelectedForCompare ? "Selected to Compare" : "Compare this Center"}</span>
          </button>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm" className="text-xs rounded-xl h-9">
              <Link href={`/center/${center.id}`}>View Details</Link>
            </Button>
            <Button asChild size="sm" className="bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs rounded-xl h-9 px-5">
              <Link href={`/center/${center.id}?testId=${test?.id || "test-mri-brain"}#book`}>Book Now</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="py-20 text-center text-xs text-muted-foreground">
        Loading Diagnostic Centers & AI Matching...
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
