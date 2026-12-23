"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  Building2,
  Calendar,
  Users,
  DollarSign,
  ShieldCheck,
  Star,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
  Filter,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  MoreVertical,
  Check,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataService } from "@/services/dataService";
import { DiagnosticCenter, Booking } from "@/types";

// Recharts components
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from "recharts";

export default function AdminDashboardPage() {
  const [centers, setCenters] = useState<DiagnosticCenter[]>(DataService.getCenters());
  const [bookings, setBookings] = useState<Booking[]>(DataService.getBookings());
  const [centerSearch, setCenterSearch] = useState("");

  // Analytics Sample Data for Recharts
  const revenueData = [
    { month: "Jan", revenue: 120000, bookings: 140 },
    { month: "Feb", revenue: 160000, bookings: 190 },
    { month: "Mar", revenue: 210000, bookings: 240 },
    { month: "Apr", revenue: 280000, bookings: 310 },
    { month: "May", revenue: 350000, bookings: 420 },
    { month: "Jun", revenue: 420000, bookings: 510 },
    { month: "Jul", revenue: 530000, bookings: 680 },
    { month: "Aug", revenue: 640000, bookings: 820 },
  ];

  const categoryDistribution = [
    { name: "MRI Scans", value: 35, color: "#38bdf8" },
    { name: "Blood Panels", value: 30, color: "#2dd4bf" },
    { name: "CT Scans", value: 15, color: "#fbbf24" },
    { name: "Ultrasound", value: 12, color: "#a855f7" },
    { name: "Health Packages", value: 8, color: "#f43f5e" },
  ];

  const toggleVerification = (centerId: string) => {
    setCenters(prev => prev.map(c => c.id === centerId ? { ...c, isVerified: !c.isVerified } : c));
  };

  const updateBookingStatus = (bookingId: string, status: "Confirmed" | "Completed" | "Cancelled") => {
    DataService.updateBookingStatus(bookingId, status);
    setBookings(DataService.getBookings());
  };

  const filteredCenters = centers.filter(c =>
    c.name.toLowerCase().includes(centerSearch.toLowerCase()) ||
    c.city.toLowerCase().includes(centerSearch.toLowerCase())
  );

  const totalRevenue = bookings.reduce((sum, b) => sum + b.totalAmount, 0) + 1285000;

  return (
    <div className="min-h-screen bg-slate-950 text-white py-8">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 space-y-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 text-xs font-semibold mb-2 border border-sky-500/20">
              <Activity className="h-3.5 w-3.5" /> Portal Operations & Oversight
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Admin Executive Portal</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Manage diagnostic center listings, platform revenue analytics, and real-time patient booking streams.
            </p>
          </div>

          <Button
            onClick={() => alert("Partner Center Onboarding Drawer Opened.")}
            className="bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white font-bold text-xs h-10 px-5 rounded-xl shrink-0"
          >
            <Plus className="h-4 w-4 mr-1" /> Onboard New Diagnostic Center
          </Button>
        </div>

        {/* Executive Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total Platform Revenue"
            value={`₹${(totalRevenue / 100000).toFixed(2)} Lakhs`}
            trend="+24.5% vs last month"
            icon={<DollarSign className="h-5 w-5 text-emerald-400" />}
          />
          <MetricCard
            title="Active Patient Bookings"
            value="3,290"
            trend="+18.2% new patients"
            icon={<Calendar className="h-5 w-5 text-sky-400" />}
          />
          <MetricCard
            title="Partner Diagnostic Hubs"
            value={`${centers.length} Centers`}
            trend="100% NABL Verified"
            icon={<Building2 className="h-5 w-5 text-teal-400" />}
          />
          <MetricCard
            title="Average Satisfaction"
            value="4.86 / 5.0"
            trend="Based on 12.4k reviews"
            icon={<Star className="h-5 w-5 text-amber-400" />}
          />
        </div>

        {/* Visual Analytics Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Revenue Growth Area Chart */}
          <Card className="lg:col-span-8 bg-slate-900/90 border-slate-800 p-5 rounded-3xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-sky-400" /> Platform Revenue Trend (2026)
                </h3>
                <p className="text-xs text-slate-400">Monthly booking volume and revenue accumulation</p>
              </div>
              <Badge className="bg-sky-500/20 text-sky-300 border-sky-500/30 text-[10px]">Real-time Sync</Badge>
            </div>

            <div className="h-64 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `₹${v/1000}k`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "12px", color: "#fff", fontSize: "12px" }}
                    formatter={(val: any) => [`₹${Number(val).toLocaleString()}`, "Revenue"]}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#38bdf8" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Test Category Distribution Donut Chart */}
          <Card className="lg:col-span-4 bg-slate-900/90 border-slate-800 p-5 rounded-3xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                <PieChartIcon className="h-4 w-4 text-teal-400" /> Test Share
              </h3>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "12px", color: "#fff", fontSize: "11px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-800 text-xs">
              {categoryDistribution.map((c) => (
                <div key={c.name} className="flex items-center justify-between text-slate-300">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                    <span className="text-[11px]">{c.name}</span>
                  </div>
                  <span className="font-bold text-white text-[11px]">{c.value}%</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Operations Data Tables Tabs */}
        <Tabs defaultValue="centers" className="space-y-6">
          <TabsList className="bg-slate-900 border border-slate-800 p-1 rounded-2xl h-12 w-full justify-start">
            <TabsTrigger value="centers" className="rounded-xl text-xs font-bold px-5 h-10 gap-2">
              <Building2 className="h-4 w-4" /> Diagnostic Center Partners ({centers.length})
            </TabsTrigger>
            <TabsTrigger value="bookings" className="rounded-xl text-xs font-bold px-5 h-10 gap-2">
              <Calendar className="h-4 w-4" /> Patient Booking Stream ({bookings.length})
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: CENTERS MANAGEMENT TABLE */}
          <TabsContent value="centers" className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  value={centerSearch}
                  onChange={(e) => setCenterSearch(e.target.value)}
                  placeholder="Filter centers by name or city..."
                  className="w-full pl-10 h-10 bg-slate-900 border border-slate-800 text-white text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-900/80">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px]">
                  <tr>
                    <th className="p-4">Center Info</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Accreditation</th>
                    <th className="p-4">Rating</th>
                    <th className="p-4">Verification</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredCenters.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={c.logo} alt={c.name} className="w-9 h-9 rounded-lg object-cover bg-slate-950 border border-slate-800" />
                          <div>
                            <span className="font-bold text-white block">{c.name}</span>
                            <span className="text-[10px] text-slate-400">{c.availableTests.length} Tests Listed</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-slate-300">{c.city}</td>
                      <td className="p-4">
                        <div className="flex gap-1 flex-wrap">
                          {c.accreditation.map(a => (
                            <Badge key={a} variant="outline" className="text-[9px] border-slate-700 text-slate-300">
                              {a}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 font-bold text-amber-400">
                        {c.rating}★ <span className="text-[10px] text-slate-400 font-normal">({c.reviewCount})</span>
                      </td>
                      <td className="p-4">
                        {c.isVerified ? (
                          <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px]">
                            Verified Partner
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-rose-400 border-rose-500/30 text-[10px]">
                            Pending Verification
                          </Badge>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleVerification(c.id)}
                          className="text-[10px] h-7 rounded-lg border-slate-700 hover:bg-slate-800"
                        >
                          {c.isVerified ? "Revoke Verification" : "Approve NABL Badge"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* TAB 2: BOOKINGS STREAM TABLE */}
          <TabsContent value="bookings" className="space-y-4">
            <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-900/80">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px]">
                  <tr>
                    <th className="p-4">Booking ID</th>
                    <th className="p-4">Patient</th>
                    <th className="p-4">Diagnostic Hub</th>
                    <th className="p-4">Test Service</th>
                    <th className="p-4">Scheduled Slot</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4 font-mono font-bold text-sky-400">{b.id}</td>
                      <td className="p-4">
                        <span className="font-bold text-white block">{b.patientName}</span>
                        <span className="text-[10px] text-slate-400">{b.patientPhone}</span>
                      </td>
                      <td className="p-4 text-slate-300">{b.centerName}</td>
                      <td className="p-4 text-slate-300">{b.testName}</td>
                      <td className="p-4 text-slate-400">{b.date} at {b.timeSlot}</td>
                      <td className="p-4 font-bold text-white">₹{b.totalAmount}</td>
                      <td className="p-4">
                        <Badge className={`text-[10px] ${
                          b.status === "Confirmed" ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" :
                          b.status === "Completed" ? "bg-sky-500/20 text-sky-400 border-sky-500/30" :
                          "bg-rose-500/20 text-rose-400 border-rose-500/30"
                        }`}>
                          {b.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-right space-x-1">
                        {b.status === "Confirmed" && (
                          <Button
                            size="sm"
                            onClick={() => updateBookingStatus(b.id, "Completed")}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] h-7 rounded-lg"
                          >
                            Mark Completed
                          </Button>
                        )}
                        {b.status !== "Cancelled" && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => updateBookingStatus(b.id, "Cancelled")}
                            className="text-[10px] h-7 rounded-lg"
                          >
                            Cancel
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function MetricCard({ title, value, trend, icon }: { title: string; value: string; trend: string; icon: React.ReactNode }) {
  return (
    <Card className="bg-slate-900/90 border-slate-800 p-5 rounded-3xl space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400">{title}</span>
        <div className="p-2 rounded-xl bg-slate-800">{icon}</div>
      </div>
      <div className="text-2xl font-black text-white">{value}</div>
      <p className="text-[11px] text-teal-400 font-medium">{trend}</p>
    </Card>
  );
}
