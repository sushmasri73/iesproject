"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  Star,
  MapPin,
  Phone,
  Mail,
  Clock,
  Home,
  CheckCircle2,
  Calendar,
  Sparkles,
  ArrowRight,
  Share2,
  Heart,
  Navigation,
  UserCheck,
  Building2,
  Award,
  ChevronRight,
  SlidersHorizontal,
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataService } from "@/services/dataService";
import { BookingModal } from "@/components/BookingModal";

function CenterDetailsContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const centerId = params.id as string;
  const initialTestId = searchParams.get("testId") || "";

  const center = DataService.getCenterById(centerId);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [isFavorite, setIsFavorite] = useState(false);

  // Booking Modal State
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [activeTestId, setActiveTestId] = useState<string>(initialTestId);

  if (!center) {
    return (
      <div className="container max-w-7xl mx-auto py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold">Diagnostic Center Not Found</h1>
        <p className="text-muted-foreground text-xs">The center you requested does not exist or has been relocated.</p>
        <Button asChild className="bg-sky-500 text-white rounded-xl text-xs">
          <Link href="/search">Return to Search</Link>
        </Button>
      </div>
    );
  }

  const categories = ["All", "Blood Tests", "Imaging", "Cardiology", "Pathology", "Dental", "Health Packages"];

  const filteredTests = selectedCategory === "All"
    ? center.availableTests
    : center.availableTests.filter(t => t.category === selectedCategory);

  const handleOpenBooking = (testId: string) => {
    setActiveTestId(testId);
    setIsBookingOpen(true);
  };

  return (
    <div className="min-h-screen bg-muted/20 pb-16">
      {/* 1. Profile Header Banner */}
      <div className="bg-slate-950 text-white border-b border-slate-800 py-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10 space-y-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Link href="/search" className="hover:text-sky-400">Centers</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/search" className="hover:text-sky-400">{center.city}</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-200 font-semibold">{center.name}</span>
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <img src={center.logo} alt={center.name} className="w-20 h-20 rounded-2xl object-cover border-2 border-sky-500/30 bg-slate-900 shadow-xl shrink-0" />
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{center.name}</h1>
                  {center.isVerified && (
                    <Badge className="bg-sky-500 text-white text-xs">
                      <ShieldCheck className="h-3.5 w-3.5 mr-1" /> NABL Verified
                    </Badge>
                  )}
                  {center.homeCollection && (
                    <Badge variant="outline" className="text-teal-400 border-teal-500/40 text-xs">
                      <Home className="h-3.5 w-3.5 mr-1" /> Home Sample Collection
                    </Badge>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-300 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-sky-400 shrink-0" /> {center.address} • <span className="text-sky-300 font-semibold">{center.distanceKm} km away</span>
                </p>

                <div className="flex items-center gap-4 text-xs pt-1">
                  <span className="flex items-center gap-1 text-amber-400 font-bold">
                    <Star className="h-4 w-4 fill-amber-400" /> {center.rating}
                    <span className="text-slate-400 font-normal">({center.reviewCount} Reviews)</span>
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="text-slate-300 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-teal-400" /> {center.operatingHours}
                  </span>
                </div>
              </div>
            </div>

            {/* Top Action Buttons */}
            <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setIsFavorite(!isFavorite)}
                className={`rounded-xl border-slate-700 ${isFavorite ? "text-rose-500 bg-rose-500/10 border-rose-500/30" : "text-slate-300 hover:bg-slate-800"}`}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? "fill-rose-500" : ""}`} />
              </Button>

              <Button
                asChild
                variant="outline"
                className="border-slate-700 text-slate-300 hover:bg-slate-800 text-xs rounded-xl h-11 px-4 gap-1.5"
              >
                <Link href={`/compare?centers=${center.id}`}>
                  <SlidersHorizontal className="h-4 w-4 text-sky-400" /> Compare
                </Link>
              </Button>

              <Button
                onClick={() => handleOpenBooking(center.availableTests[0]?.id || "test-mri-brain")}
                className="flex-1 md:flex-initial bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white font-bold text-xs h-11 px-6 rounded-xl shadow-lg shadow-sky-500/25"
              >
                Book Appointment Now
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Content Tabs */}
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 mt-8">
        <Tabs defaultValue="tests" className="space-y-6">
          <TabsList className="bg-card border p-1 rounded-2xl h-12 w-full justify-start overflow-x-auto">
            <TabsTrigger value="tests" className="rounded-xl text-xs font-bold px-5 h-10">Available Tests & Pricing</TabsTrigger>
            <TabsTrigger value="overview" className="rounded-xl text-xs font-bold px-5 h-10">Overview & Accreditation</TabsTrigger>
            <TabsTrigger value="facilities" className="rounded-xl text-xs font-bold px-5 h-10">Facilities & Staff</TabsTrigger>
            <TabsTrigger value="reviews" className="rounded-xl text-xs font-bold px-5 h-10">Patient Reviews ({center.reviewCount})</TabsTrigger>
            <TabsTrigger value="map" className="rounded-xl text-xs font-bold px-5 h-10">Location & Map</TabsTrigger>
          </TabsList>

          {/* TAB 1: Available Tests */}
          <TabsContent value="tests" className="space-y-6">
            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {categories.map((cat) => (
                <Button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  variant={selectedCategory === cat ? "default" : "outline"}
                  className={`rounded-xl text-xs h-9 px-4 whitespace-nowrap ${
                    selectedCategory === cat ? "bg-sky-500 text-white font-bold" : "border-border text-muted-foreground"
                  }`}
                >
                  {cat}
                </Button>
              ))}
            </div>

            {/* Tests Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTests.map((test) => (
                <Card key={test.id} className="bg-card border rounded-2xl overflow-hidden hover:border-sky-500/50 transition-all hover:shadow-md flex flex-col justify-between">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start justify-between">
                      <Badge variant="secondary" className="text-[10px]">{test.category}</Badge>
                      <span className="text-xs text-teal-600 dark:text-teal-400 font-semibold flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {test.reportTimeHours}h Report
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-base text-foreground leading-snug">{test.name}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">{test.description}</p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-muted/30 border border-border/50 text-[11px] space-y-1">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Home Pickup:</span>
                        <span className="font-semibold text-foreground">{test.homeCollectionAvailable ? "Available" : "Not Available"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Fasting:</span>
                        <span className="font-semibold text-foreground">{test.fastingRequired ? "Required (10h)" : "Not Required"}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-muted-foreground block">Offered Rate</span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-black text-foreground">₹{test.price}</span>
                          <span className="text-xs text-muted-foreground line-through">₹{test.originalPrice}</span>
                        </div>
                      </div>

                      <Button
                        onClick={() => handleOpenBooking(test.id)}
                        className="bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs rounded-xl h-9 px-4"
                      >
                        Book Test
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* TAB 2: Overview & Accreditation */}
          <TabsContent value="overview" className="space-y-6">
            <Card className="bg-card border p-6 rounded-2xl space-y-6">
              <div>
                <h3 className="font-extrabold text-lg mb-2">About {center.name}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {center.name} is a premier healthcare diagnostic destination in {center.city}, offering state-of-the-art diagnostic imaging, automated robotic pathology, digital cardiology, and preventative health packages. Equipped with advanced 3T MRI, 64-slice CT scanners, and NABL/CAP gold-standard reference laboratories.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                <div className="p-4 rounded-xl bg-muted/30 border space-y-1">
                  <Award className="h-5 w-5 text-sky-500" />
                  <h4 className="font-bold text-xs">NABL Accredited</h4>
                  <p className="text-[11px] text-muted-foreground">Highest laboratory standard in India.</p>
                </div>
                <div className="p-4 rounded-xl bg-muted/30 border space-y-1">
                  <UserCheck className="h-5 w-5 text-teal-500" />
                  <h4 className="font-bold text-xs">Expert Radiologists</h4>
                  <p className="text-[11px] text-muted-foreground">In-house senior MD diagnostic specialists.</p>
                </div>
                <div className="p-4 rounded-xl bg-muted/30 border space-y-1">
                  <Clock className="h-5 w-5 text-amber-500" />
                  <h4 className="font-bold text-xs">Express Reports</h4>
                  <p className="text-[11px] text-muted-foreground">Digital PDF delivery directly to dashboard.</p>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* TAB 3: Facilities */}
          <TabsContent value="facilities" className="space-y-6">
            <Card className="bg-card border p-6 rounded-2xl space-y-4">
              <h3 className="font-extrabold text-lg">Key Center Infrastructure & Amenities</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {center.facilities.map((fac, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-muted/40 border border-border/60 flex items-center gap-2.5 text-xs font-semibold">
                    <CheckCircle2 className="h-4 w-4 text-sky-500 shrink-0" />
                    <span>{fac}</span>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* TAB 4: Patient Reviews */}
          <TabsContent value="reviews" className="space-y-6">
            <Card className="bg-card border p-6 rounded-2xl space-y-6">
              <div className="flex items-center justify-between border-b pb-4">
                <div>
                  <h3 className="font-extrabold text-lg">Patient Reviews & Feedback</h3>
                  <div className="flex items-center gap-2 text-amber-500 font-bold text-sm mt-1">
                    <Star className="h-4 w-4 fill-amber-500" /> {center.rating} / 5.0
                    <span className="text-xs text-muted-foreground font-normal">({center.reviewCount} total patient ratings)</span>
                  </div>
                </div>
              </div>

              {/* Sample Review Cards */}
              <div className="space-y-4 divide-y">
                {[
                  { name: "K. Sravan Kumar", date: "August 20, 2026", rating: 5, text: "Very polite staff and extremely clean center. Got my MRI scan done smoothly with zero wait time." },
                  { name: "Priya Sharma", date: "August 12, 2026", rating: 5, text: "Home collection phlebotomist was very professional. Blood report delivered on dashboard by 4 PM." },
                  { name: "M. David", date: "July 28, 2026", rating: 4, text: "Great equipment and hygienic lounge. Transparent pricing without any hidden costs." },
                ].map((rev, i) => (
                  <div key={i} className="pt-4 first:pt-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs">{rev.name}</h4>
                      <span className="text-[10px] text-muted-foreground">{rev.date}</span>
                    </div>
                    <div className="flex gap-0.5 text-amber-500">
                      {[...Array(rev.rating)].map((_, r) => (
                        <Star key={r} className="h-3.5 w-3.5 fill-amber-500" />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{rev.text}</p>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* TAB 5: Interactive Map */}
          <TabsContent value="map" className="space-y-6">
            <Card className="bg-card border p-6 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-lg">Center Location Map</h3>
                  <p className="text-xs text-muted-foreground">{center.address}</p>
                </div>
                <Button
                  onClick={() => alert(`Directions opened for ${center.address}`)}
                  className="bg-sky-500 hover:bg-sky-600 text-white text-xs rounded-xl gap-1.5"
                >
                  <Navigation className="h-3.5 w-3.5" /> Get Driving Directions
                </Button>
              </div>

              {/* Interactive Visual Map Placeholder */}
              <div className="relative h-80 rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center">
                {/* Decorative Map Grid Background */}
                <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px] opacity-15" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center space-y-3 relative z-10">
                  <div className="h-14 w-14 rounded-full bg-sky-500/20 border-2 border-sky-400 text-sky-400 flex items-center justify-center mx-auto shadow-2xl animate-bounce">
                    <MapPin className="h-7 w-7" />
                  </div>
                  <div className="p-3 bg-slate-900/90 border border-slate-800 rounded-xl backdrop-blur-md shadow-xl text-white">
                    <h4 className="font-bold text-xs">{center.name}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">{center.address}</p>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Multi-step Booking Flow Modal Component */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        center={center}
        initialTestId={activeTestId}
      />
    </div>
  );
}

export default function CenterDetailsPage() {
  return (
    <Suspense fallback={
      <div className="py-20 text-center text-xs text-muted-foreground">
        Loading Diagnostic Center Details...
      </div>
    }>
      <CenterDetailsContent />
    </Suspense>
  );
}
