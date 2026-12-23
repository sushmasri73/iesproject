"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  User,
  Calendar,
  FileText,
  Heart,
  Settings,
  Download,
  Clock,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Building2,
  Sparkles,
  Search,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  RefreshCw,
  XCircle,
  LogIn
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataService } from "@/services/dataService";
import { Booking, UserProfile } from "@/types";
import { downloadBookingReceipt, downloadLabReport } from "@/lib/receiptGenerator";

export default function UserDashboardPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingFilter, setBookingFilter] = useState<"All" | "Upcoming" | "Completed" | "Cancelled">("All");

  useEffect(() => {
    setUser(DataService.getUser());
    setBookings(DataService.getBookings());
  }, []);

  const handleSignIn = () => {
    const loggedIn = DataService.login({ role: "patient" });
    setUser(loggedIn);
    setBookings(DataService.getBookings());
  };

  const favorites = DataService.getCenters().slice(0, 3);

  const filteredBookings = bookingFilter === "All"
    ? bookings
    : bookings.filter(b => b.status === bookingFilter);

  const sampleReports = [
    { id: "REP-9921", testName: "MRI Brain (3T)", centerName: "Apollo Diagnostics", date: "August 20, 2026", status: "Verified by MD Radiologist", size: "2.4 MB" },
    { id: "REP-8810", testName: "HbA1c Blood Panel", centerName: "Tenet Diagnostics", date: "July 14, 2026", status: "Verified by MD Pathologist", size: "1.1 MB" },
    { id: "REP-7734", testName: "Full Body Health Checkup", centerName: "Vijaya Diagnostic Centre", date: "May 02, 2026", status: "Verified by Chief Pathologist", size: "4.8 MB" }
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-muted/20 py-16 flex items-center justify-center">
        <div className="container max-w-md mx-auto px-4 text-center">
          <Card className="p-8 rounded-3xl border shadow-xl bg-card space-y-5">
            <div className="h-16 w-16 rounded-2xl bg-sky-500/10 text-sky-500 flex items-center justify-center mx-auto">
              <User className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-foreground">Sign In to View Dashboard</h2>
              <p className="text-xs text-muted-foreground mt-2">
                Access your scheduled appointments, verified diagnostic lab reports, and saved diagnostic centers.
              </p>
            </div>
            <Button
              onClick={handleSignIn}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white font-bold text-xs shadow-lg shadow-sky-500/20"
            >
              <LogIn className="h-4 w-4 mr-2" /> Sign In as Demo Patient
            </Button>
            <div className="pt-2 border-t border-border">
              <Link href="/" className="text-xs font-semibold text-sky-500 hover:underline">
                Return to Home Page
              </Link>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 py-8">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 space-y-8">

        {/* User Profile Summary Header */}
        <div className="bg-slate-950 text-white border border-slate-800 p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-center gap-4 relative z-10">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-sky-500 to-teal-400 text-white font-extrabold text-2xl flex items-center justify-center shadow-lg border-2 border-white/20">
              {user.name.charAt(0)}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white">{user.name}</h1>
                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px]">
                  Verified Patient
                </Badge>
              </div>
              <p className="text-xs text-slate-300">
                {user.email} • {user.phone} • {user.city || "Hyderabad"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 relative z-10 text-center">
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="text-xl font-black text-sky-400">{bookings.length}</div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Total Bookings</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="text-xl font-black text-teal-400">{sampleReports.length}</div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Lab Reports</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="text-xl font-black text-amber-400">{favorites.length}</div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Saved Hubs</div>
            </div>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <Tabs defaultValue="bookings" className="space-y-6">
          <TabsList className="bg-card border p-1 rounded-2xl h-12 w-full justify-start overflow-x-auto">
            <TabsTrigger value="bookings" className="rounded-xl text-xs font-bold px-5 h-10 gap-2">
              <Calendar className="h-4 w-4" /> My Bookings
            </TabsTrigger>
            <TabsTrigger value="reports" className="rounded-xl text-xs font-bold px-5 h-10 gap-2">
              <FileText className="h-4 w-4" /> Diagnostic Reports
            </TabsTrigger>
            <TabsTrigger value="saved" className="rounded-xl text-xs font-bold px-5 h-10 gap-2">
              <Heart className="h-4 w-4" /> Saved Centers
            </TabsTrigger>
            <TabsTrigger value="profile" className="rounded-xl text-xs font-bold px-5 h-10 gap-2">
              <Settings className="h-4 w-4" /> Profile Settings
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: MY BOOKINGS */}
          <TabsContent value="bookings" className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                {(["All", "Upcoming", "Completed", "Cancelled"] as const).map((filter) => (
                  <Button
                    key={filter}
                    onClick={() => setBookingFilter(filter)}
                    variant={bookingFilter === filter ? "default" : "outline"}
                    className={`rounded-xl text-xs h-8 px-3.5 ${
                      bookingFilter === filter ? "bg-sky-500 text-white font-bold" : "border-border text-muted-foreground"
                    }`}
                  >
                    {filter}
                  </Button>
                ))}
              </div>

              <Button asChild size="sm" className="bg-sky-500 hover:bg-sky-600 text-white text-xs rounded-xl h-8">
                <Link href="/search">+ Book New Test</Link>
              </Button>
            </div>

            <div className="space-y-4">
              {filteredBookings.length > 0 ? (
                filteredBookings.map((b) => (
                  <Card key={b.id} className="bg-card border rounded-2xl p-5 hover:shadow-md transition-all space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-sky-500 uppercase">{b.id}</span>
                          <Badge className={`text-[10px] ${
                            b.status === "Confirmed" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                            b.status === "Completed" ? "bg-sky-500/10 text-sky-500 border-sky-500/20" :
                            "bg-rose-500/10 text-rose-500 border-rose-500/20"
                          }`}>
                            {b.status}
                          </Badge>
                          <Badge variant="outline" className="text-[10px]">
                            {b.collectionType}
                          </Badge>
                        </div>
                        <h3 className="font-extrabold text-base text-foreground mt-1">{b.testName}</h3>
                        <p className="text-xs text-muted-foreground">{b.centerName}</p>
                      </div>

                      <div className="text-left sm:text-right">
                        <div className="text-base font-black text-foreground">₹{b.totalAmount}</div>
                        <span className="text-[10px] text-muted-foreground block">{b.paymentStatus} via {b.paymentMethod}</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-muted/40 border text-xs flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-4 text-muted-foreground">
                        <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-sky-500" /> {b.date}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-teal-500" /> {b.timeSlot}</span>
                        <span>Patient: <strong className="text-foreground">{b.patientName}</strong></span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => downloadBookingReceipt(b)}
                          className="text-[11px] h-7 rounded-lg font-semibold cursor-pointer gap-1"
                        >
                          <Download className="h-3 w-3 text-sky-500" /> Receipt
                        </Button>
                        {b.status === "Confirmed" && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              DataService.updateBookingStatus(b.id, "Cancelled");
                              setBookings(DataService.getBookings());
                            }}
                            className="text-[11px] h-7 rounded-lg cursor-pointer"
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <Card className="p-8 text-center bg-card border rounded-2xl">
                  <p className="text-xs text-muted-foreground">No bookings found for this category.</p>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* TAB 2: DIAGNOSTIC REPORTS */}
          <TabsContent value="reports" className="space-y-4">
            <Card className="bg-card border p-6 rounded-2xl space-y-4">
              <h3 className="font-extrabold text-base">Verified Health Test Reports</h3>
              <p className="text-xs text-muted-foreground">Digital lab reports signed by certified pathologists and radiologists.</p>

              <div className="space-y-3">
                {sampleReports.map((rep) => (
                  <div key={rep.id} className="p-4 rounded-xl border bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center font-bold shrink-0">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-foreground">{rep.testName}</h4>
                        <p className="text-[11px] text-muted-foreground">{rep.centerName} • {rep.date}</p>
                        <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1 mt-0.5">
                          <CheckCircle2 className="h-3 w-3" /> {rep.status}
                        </span>
                      </div>
                    </div>

                    <Button
                      onClick={() => downloadLabReport({ ...rep, patientName: user?.name })}
                      className="bg-sky-500 hover:bg-sky-600 text-white text-xs h-9 rounded-xl gap-1.5 shrink-0 font-semibold cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" /> Download PDF ({rep.size})
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* TAB 3: SAVED CENTERS */}
          <TabsContent value="saved" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {favorites.map((c) => (
                <Card key={c.id} className="bg-card border p-4 rounded-2xl space-y-3">
                  <div className="flex items-center gap-3">
                    <img src={c.logo} alt={c.name} className="w-12 h-12 rounded-xl object-cover border bg-slate-900" />
                    <div>
                      <h4 className="font-bold text-xs text-foreground line-clamp-1">{c.name}</h4>
                      <p className="text-[11px] text-muted-foreground">{c.city} • {c.rating}★</p>
                    </div>
                  </div>
                  <Button asChild size="sm" className="w-full bg-sky-500 text-white text-xs h-8 rounded-lg">
                    <Link href={`/center/${c.id}`}>Book Test</Link>
                  </Button>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* TAB 4: PROFILE SETTINGS */}
          <TabsContent value="profile" className="space-y-4">
            <Card className="bg-card border p-6 rounded-2xl space-y-4 max-w-xl">
              <h3 className="font-extrabold text-base">Account Information</h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-muted-foreground block mb-1">Full Name</label>
                  <input defaultValue={user.name} className="w-full h-10 px-3 border rounded-xl bg-background" />
                </div>
                <div>
                  <label className="font-semibold text-muted-foreground block mb-1">Email Address</label>
                  <input defaultValue={user.email} className="w-full h-10 px-3 border rounded-xl bg-background" />
                </div>
                <div>
                  <label className="font-semibold text-muted-foreground block mb-1">Phone Number</label>
                  <input defaultValue={user.phone} className="w-full h-10 px-3 border rounded-xl bg-background" />
                </div>
                <div>
                  <label className="font-semibold text-muted-foreground block mb-1">Primary City</label>
                  <input defaultValue={user.city || "Hyderabad"} className="w-full h-10 px-3 border rounded-xl bg-background" />
                </div>
                <Button className="bg-sky-500 text-white text-xs h-9 rounded-xl font-bold">Save Preferences</Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
