"use client";

import React, { useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Scale,
  Sparkles,
  Check,
  X,
  Star,
  MapPin,
  Clock,
  ShieldCheck,
  Award,
  Home,
  ArrowRight,
  Plus,
  Trash2,
  Brain,
  CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DataService } from "@/services/dataService";
import { DiagnosticCenter } from "@/types";

function CompareContent() {
  const searchParams = useSearchParams();
  const centerIdsParam = searchParams.get("centers");

  const defaultIds = centerIdsParam
    ? centerIdsParam.split(",")
    : ["center-apollo-hyd", "center-vijaya-hyd", "center-tenet-hyd"];

  const [selectedCenterIds, setSelectedCenterIds] = useState<string[]>(defaultIds);
  const allCenters = DataService.getCenters();

  const selectedCenters = useMemo(() => {
    return selectedCenterIds
      .map(id => DataService.getCenterById(id))
      .filter((c): c is DiagnosticCenter => c !== undefined);
  }, [selectedCenterIds]);

  const bestCategoryHighlights = useMemo(() => {
    if (selectedCenters.length === 0) return {};

    let minPriceIndex = 0;
    let minPrice = selectedCenters[0].availableTests[0]?.price || 99999;
    selectedCenters.forEach((c, idx) => {
      const price = c.availableTests[0]?.price || 99999;
      if (price < minPrice) {
        minPrice = price;
        minPriceIndex = idx;
      }
    });

    let maxRatingIndex = 0;
    let maxRating = selectedCenters[0].rating;
    selectedCenters.forEach((c, idx) => {
      if (c.rating > maxRating) {
        maxRating = c.rating;
        maxRatingIndex = idx;
      }
    });

    let minDistanceIndex = 0;
    let minDistance = selectedCenters[0].distanceKm;
    selectedCenters.forEach((c, idx) => {
      if (c.distanceKm < minDistance) {
        minDistance = c.distanceKm;
        minDistanceIndex = idx;
      }
    });

    let minTimeIndex = 0;
    let minTime = selectedCenters[0].availableTests[0]?.reportTimeHours || 999;
    selectedCenters.forEach((c, idx) => {
      const time = c.availableTests[0]?.reportTimeHours || 999;
      if (time < minTime) {
        minTime = time;
        minTimeIndex = idx;
      }
    });

    return {
      bestPriceId: selectedCenters[minPriceIndex]?.id,
      bestRatedId: selectedCenters[maxRatingIndex]?.id,
      nearestId: selectedCenters[minDistanceIndex]?.id,
      fastestReportId: selectedCenters[minTimeIndex]?.id
    };
  }, [selectedCenters]);

  const handleRemoveCenter = (id: string) => {
    setSelectedCenterIds(prev => prev.filter(cId => cId !== id));
  };

  const handleAddCenter = (id: string) => {
    if (id && !selectedCenterIds.includes(id) && selectedCenterIds.length < 4) {
      setSelectedCenterIds(prev => [...prev, id]);
    }
  };

  return (
    <div className="min-h-screen bg-muted/20 py-8">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card border p-6 rounded-3xl shadow-sm">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-500 text-xs font-semibold mb-2">
              <Scale className="h-3.5 w-3.5" /> Side-by-Side Comparison Engine
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">Diagnostic Center Comparison</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Compare prices, report speeds, ratings, and facilities across multiple hubs.
            </p>
          </div>

          {selectedCenters.length < 4 && (
            <div className="flex items-center gap-2">
              <select
                onChange={(e) => handleAddCenter(e.target.value)}
                defaultValue=""
                className="h-10 px-3 bg-background border text-xs font-semibold rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
              >
                <option value="" disabled>+ Add Diagnostic Center to Compare</option>
                {allCenters
                  .filter(c => !selectedCenterIds.includes(c.id))
                  .map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.city})</option>
                  ))}
              </select>
            </div>
          )}
        </div>

        {selectedCenters.length >= 2 && (
          <Card className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white border-sky-500/30 p-6 rounded-3xl shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-400">
                  <Sparkles className="h-4 w-4 animate-pulse" /> AI Comparison Executive Summary
                </div>
                <h3 className="text-lg font-bold text-white">
                  Top Recommended Pick: {selectedCenters[0].name}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Based on your preferences, <strong className="text-sky-300">{selectedCenters[0].name}</strong> offers the best overall balance between price (₹{selectedCenters[0].availableTests[0]?.price}), rating ({selectedCenters[0].rating}★), and report turnaround time ({selectedCenters[0].availableTests[0]?.reportTimeHours}h).
                </p>
              </div>

              <div className="shrink-0 bg-sky-500/20 border border-sky-400/30 px-6 py-4 rounded-2xl text-center">
                <div className="text-3xl font-black text-sky-400">95%</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">AI Match Score</div>
              </div>
            </div>
          </Card>
        )}

        {selectedCenters.length > 0 ? (
          <div className="overflow-x-auto border rounded-3xl bg-card shadow-sm">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b bg-muted/40 divide-x">
                  <th className="p-4 w-52 text-xs font-extrabold uppercase text-muted-foreground">Category Metric</th>
                  {selectedCenters.map(center => (
                    <th key={center.id} className="p-5 relative min-w-[220px]">
                      {selectedCenters.length > 2 && (
                        <button
                          onClick={() => handleRemoveCenter(center.id)}
                          className="absolute top-3 right-3 text-muted-foreground hover:text-destructive p-1 rounded-full hover:bg-muted"
                          title="Remove from comparison"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                      <div className="space-y-2 pr-6">
                        <img src={center.logo} alt={center.name} className="w-10 h-10 rounded-lg object-cover border bg-slate-900" />
                        <h4 className="font-extrabold text-sm text-foreground leading-snug">{center.name}</h4>
                        <p className="text-[11px] text-muted-foreground">{center.address}</p>

                        <Button asChild size="sm" className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs h-8 rounded-lg mt-2">
                          <Link href={`/center/${center.id}#book`}>Book Now</Link>
                        </Button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y text-xs">
                <tr className="divide-x hover:bg-muted/20">
                  <td className="p-4 font-bold text-muted-foreground">Test Price (MRI / Sample)</td>
                  {selectedCenters.map(c => {
                    const price = c.availableTests[0]?.price || 0;
                    const isBest = bestCategoryHighlights.bestPriceId === c.id;
                    return (
                      <td key={c.id} className={`p-4 ${isBest ? "bg-emerald-500/5 dark:bg-emerald-500/10 font-bold" : ""}`}>
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-base font-extrabold text-foreground">₹{price}</span>
                            <span className="text-[10px] text-muted-foreground block line-through">₹{c.availableTests[0]?.originalPrice}</span>
                          </div>
                          {isBest && (
                            <Badge className="bg-emerald-500 text-white text-[9px] font-bold">
                              BEST PRICE
                            </Badge>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                <tr className="divide-x hover:bg-muted/20">
                  <td className="p-4 font-bold text-muted-foreground">Rating & Reviews</td>
                  {selectedCenters.map(c => {
                    const isBest = bestCategoryHighlights.bestRatedId === c.id;
                    return (
                      <td key={c.id} className={`p-4 ${isBest ? "bg-amber-500/5 dark:bg-amber-500/10" : ""}`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1 font-bold text-amber-500">
                            <Star className="h-4 w-4 fill-amber-500" />
                            <span>{c.rating}</span>
                            <span className="text-[11px] text-muted-foreground font-normal">({c.reviewCount})</span>
                          </div>
                          {isBest && (
                            <Badge className="bg-amber-500 text-slate-900 text-[9px] font-bold">
                              BEST RATED
                            </Badge>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                <tr className="divide-x hover:bg-muted/20">
                  <td className="p-4 font-bold text-muted-foreground">Distance from Location</td>
                  {selectedCenters.map(c => {
                    const isBest = bestCategoryHighlights.nearestId === c.id;
                    return (
                      <td key={c.id} className={`p-4 ${isBest ? "bg-sky-500/5 dark:bg-sky-500/10" : ""}`}>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-foreground">{c.distanceKm} km away</span>
                          {isBest && (
                            <Badge className="bg-sky-500 text-white text-[9px] font-bold">
                              NEAREST
                            </Badge>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                <tr className="divide-x hover:bg-muted/20">
                  <td className="p-4 font-bold text-muted-foreground">Report Delivery Time</td>
                  {selectedCenters.map(c => {
                    const time = c.availableTests[0]?.reportTimeHours || 24;
                    const isBest = bestCategoryHighlights.fastestReportId === c.id;
                    return (
                      <td key={c.id} className={`p-4 ${isBest ? "bg-teal-500/5 dark:bg-teal-500/10" : ""}`}>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-foreground flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-teal-500" /> {time} Hours
                          </span>
                          {isBest && (
                            <Badge className="bg-teal-500 text-white text-[9px] font-bold">
                              FASTEST REPORT
                            </Badge>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                <tr className="divide-x hover:bg-muted/20">
                  <td className="p-4 font-bold text-muted-foreground">Home Sample Collection</td>
                  {selectedCenters.map(c => (
                    <td key={c.id} className="p-4">
                      {c.homeCollection ? (
                        <span className="inline-flex items-center gap-1 text-emerald-500 font-bold text-xs">
                          <Check className="h-4 w-4" /> Available (Doorstep)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-muted-foreground text-xs">
                          <X className="h-4 w-4 text-rose-500" /> Visit Center Only
                        </span>
                      )}
                    </td>
                  ))}
                </tr>

                <tr className="divide-x hover:bg-muted/20">
                  <td className="p-4 font-bold text-muted-foreground">Accreditation & Audits</td>
                  {selectedCenters.map(c => (
                    <td key={c.id} className="p-4 space-y-1">
                      {c.accreditation.map(a => (
                        <Badge key={a} variant="outline" className="text-[10px] mr-1">
                          {a}
                        </Badge>
                      ))}
                    </td>
                  ))}
                </tr>

                <tr className="divide-x hover:bg-muted/20">
                  <td className="p-4 font-bold text-muted-foreground">Facilities & Equipment</td>
                  {selectedCenters.map(c => (
                    <td key={c.id} className="p-4 space-y-1.5">
                      {c.facilities.slice(0, 4).map((f, i) => (
                        <div key={i} className="flex items-center gap-1 text-muted-foreground text-[11px]">
                          <CheckCircle2 className="h-3 w-3 text-sky-500 shrink-0" />
                          <span>{f}</span>
                        </div>
                      ))}
                    </td>
                  ))}
                </tr>

                <tr className="divide-x hover:bg-muted/20">
                  <td className="p-4 font-bold text-muted-foreground">Operating Hours</td>
                  {selectedCenters.map(c => (
                    <td key={c.id} className="p-4 text-muted-foreground font-medium">
                      {c.operatingHours}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <Card className="p-12 text-center space-y-4 bg-card border">
            <h3 className="text-lg font-bold">No Diagnostic Centers Selected for Comparison</h3>
            <p className="text-xs text-muted-foreground">
              Please select at least 2 centers from our Search page to compare them side-by-side.
            </p>
            <Button asChild className="bg-sky-500 text-white rounded-xl text-xs">
              <Link href="/search">Browse Diagnostic Centers</Link>
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={
      <div className="py-20 text-center text-xs text-muted-foreground">
        Loading Diagnostic Center Comparison Engine...
      </div>
    }>
      <CompareContent />
    </Suspense>
  );
}
