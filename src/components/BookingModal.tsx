"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Calendar as CalendarIcon,
  Clock,
  User,
  Home,
  CreditCard,
  Building2,
  Sparkles,
  Download,
  X,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  QrCode
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DiagnosticCenter, TestItem, Booking } from "@/types";
import { DataService } from "@/services/dataService";
import { downloadBookingReceipt } from "@/lib/receiptGenerator";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  center: DiagnosticCenter;
  initialTestId?: string;
}

export function BookingModal({ isOpen, onClose, center, initialTestId }: BookingModalProps) {
  const router = useRouter();
  const [step, setStep] = useState<number>(1);

  // Form State
  const [selectedTestId, setSelectedTestId] = useState<string>(
    initialTestId || center.availableTests[0]?.id || ""
  );
  const [selectedDate, setSelectedDate] = useState<string>("2026-08-27");
  const [selectedSlot, setSelectedSlot] = useState<string>("10:00 AM");

  // Patient Info
  const user = DataService.getUser();
  const [patientName, setPatientName] = useState(user?.name || "Dr. Rajesh Sharma");
  const [patientAge, setPatientAge] = useState(user?.age || 38);
  const [patientGender, setPatientGender] = useState<"Male" | "Female" | "Other">(user?.gender || "Male");
  const [patientPhone, setPatientPhone] = useState(user?.phone || "+91 98765 43210");
  const [patientEmail, setPatientEmail] = useState(user?.email || "rajesh.sharma@example.com");

  // Preferences
  const [collectionType, setCollectionType] = useState<"Visit Center" | "Home Collection">("Visit Center");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Credit Card" | "Debit Card" | "Net Banking">("UPI");

  // Processing & Confirmation
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (initialTestId) setSelectedTestId(initialTestId);
  }, [initialTestId]);

  const selectedTest = center.availableTests.find(t => t.id === selectedTestId) || center.availableTests[0];

  const handleCompleteBooking = () => {
    setIsProcessing(true);

    setTimeout(() => {
      const newBooking = DataService.addBooking({
        userId: user?.id || "usr-guest-001",
        patientName,
        patientAge,
        patientGender,
        patientPhone,
        patientEmail,
        centerId: center.id,
        centerName: center.name,
        testId: selectedTest.id,
        testName: selectedTest.name,
        category: selectedTest.category,
        date: selectedDate,
        timeSlot: selectedSlot,
        collectionType,
        totalAmount: selectedTest.price,
        paymentMethod,
        paymentStatus: "Paid",
        status: "Confirmed"
      });

      setConfirmedBooking(newBooking);
      setIsProcessing(false);
      setStep(7); // Confirmation screen
    }, 1200);
  };

  const handleResetAndClose = () => {
    setStep(1);
    setConfirmedBooking(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleResetAndClose}>
      <DialogContent className="sm:max-w-2xl p-0 gap-0 overflow-hidden rounded-3xl border-border bg-card">
        {/* Header indicator */}
        <div className="p-4 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-sm font-bold text-white">
                {step === 7 ? "Booking Confirmed" : `Book Appointment — Step ${step} of 6`}
              </DialogTitle>
              <p className="text-[10px] text-slate-400">{center.name}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={handleResetAndClose} className="h-7 w-7 text-slate-400 hover:text-white rounded-full">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Modal Body Container */}
        <div className="p-6 max-h-[80vh] overflow-y-auto">

          {/* STEP 1: Select Test */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="font-extrabold text-base">Step 1: Select Test or Health Service</h3>
              <div className="space-y-2">
                {center.availableTests.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTestId(t.id)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                      selectedTestId === t.id ? "border-sky-500 bg-sky-500/10 shadow-sm" : "border-border hover:bg-muted/40"
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-xs text-foreground">{t.name}</h4>
                      <p className="text-[11px] text-muted-foreground">{t.reportTimeHours}h report delivery • {t.fastingRequired ? "Fasting Required" : "No Fasting"}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-black text-sm text-foreground">₹{t.price}</span>
                      <span className="text-[10px] text-muted-foreground block line-through">₹{t.originalPrice}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2 & 3: Select Date & Time Slot */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h3 className="font-extrabold text-base mb-1">Step 2: Choose Appointment Date</h3>
                <p className="text-xs text-muted-foreground">Select an available date for sample collection or scan</p>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="mt-2 text-xs h-11 rounded-xl w-full"
                />
              </div>

              <div>
                <h3 className="font-extrabold text-base mb-1">Step 3: Choose Time Slot</h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-2">
                  {center.availableSlots.map((slot) => (
                    <Button
                      key={slot}
                      type="button"
                      variant={selectedSlot === slot ? "default" : "outline"}
                      onClick={() => setSelectedSlot(slot)}
                      className={`text-xs h-10 rounded-xl font-semibold ${
                        selectedSlot === slot ? "bg-sky-500 text-white" : ""
                      }`}
                    >
                      {slot}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Patient Details */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="font-extrabold text-base">Step 4: Patient Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Full Name</label>
                  <Input value={patientName} onChange={(e) => setPatientName(e.target.value)} className="h-10 text-xs rounded-xl" />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Age</label>
                  <Input type="number" value={patientAge} onChange={(e) => setPatientAge(Number(e.target.value))} className="h-10 text-xs rounded-xl" />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Gender</label>
                  <select
                    value={patientGender}
                    onChange={(e) => setPatientGender(e.target.value as any)}
                    className="w-full h-10 px-3 border bg-background rounded-xl text-xs"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Phone Number</label>
                  <Input value={patientPhone} onChange={(e) => setPatientPhone(e.target.value)} className="h-10 text-xs rounded-xl" />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="font-semibold text-muted-foreground">Email Address</label>
                  <Input value={patientEmail} onChange={(e) => setPatientEmail(e.target.value)} className="h-10 text-xs rounded-xl" />
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Collection Preference */}
          {step === 4 && (
            <div className="space-y-4">
              <h3 className="font-extrabold text-base">Step 5: Collection Preference</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card
                  onClick={() => setCollectionType("Visit Center")}
                  className={`p-4 rounded-2xl cursor-pointer transition-all border ${
                    collectionType === "Visit Center" ? "border-sky-500 bg-sky-500/10" : "hover:bg-muted/40"
                  }`}
                >
                  <Building2 className="h-6 w-6 text-sky-500 mb-2" />
                  <h4 className="font-bold text-xs">Visit Diagnostic Center</h4>
                  <p className="text-[11px] text-muted-foreground mt-1">Walk in at your scheduled time slot: {selectedSlot}.</p>
                </Card>

                <Card
                  onClick={() => center.homeCollection && setCollectionType("Home Collection")}
                  className={`p-4 rounded-2xl cursor-pointer transition-all border ${
                    !center.homeCollection ? "opacity-50 pointer-events-none" : collectionType === "Home Collection" ? "border-teal-500 bg-teal-500/10" : "hover:bg-muted/40"
                  }`}
                >
                  <Home className="h-6 w-6 text-teal-500 mb-2" />
                  <h4 className="font-bold text-xs">Doorstep Home Collection</h4>
                  <p className="text-[11px] text-muted-foreground mt-1">Certified phlebotomist collects sample at your address.</p>
                </Card>
              </div>
            </div>
          )}

          {/* STEP 6: Payment */}
          {step === 5 && (
            <div className="space-y-5">
              <h3 className="font-extrabold text-base">Step 6: Secure Payment</h3>

              {/* Order Summary */}
              <div className="p-4 rounded-2xl bg-muted/40 border text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Center:</span>
                  <span className="font-bold">{center.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Test:</span>
                  <span className="font-bold">{selectedTest.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date & Slot:</span>
                  <span className="font-bold">{selectedDate} at {selectedSlot}</span>
                </div>
                <div className="flex justify-between border-t pt-2 text-sm">
                  <span className="font-bold">Total Payable:</span>
                  <span className="font-black text-sky-500">₹{selectedTest.price}</span>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-2">
                <label className="text-xs font-semibold">Select Payment Method</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {["UPI", "Credit Card", "Debit Card", "Net Banking"].map((m) => (
                    <Button
                      key={m}
                      type="button"
                      variant={paymentMethod === m ? "default" : "outline"}
                      onClick={() => setPaymentMethod(m as any)}
                      className={`h-11 rounded-xl justify-start px-4 text-xs font-semibold ${
                        paymentMethod === m ? "bg-sky-500 text-white" : ""
                      }`}
                    >
                      <CreditCard className="h-4 w-4 mr-2 shrink-0" /> {m}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: Confirmation Receipt Screen */}
          {step === 7 && confirmedBooking && (
            <div className="py-4 text-center space-y-5 animate-in zoom-in-95">
              <div className="h-16 w-16 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto shadow-xl">
                <CheckCircle2 className="h-10 w-10 animate-bounce" />
              </div>

              <div>
                <Badge className="bg-emerald-500 text-white text-xs mb-2">Booking Confirmed</Badge>
                <h2 className="text-2xl font-black text-foreground">Appointment Booked!</h2>
                <p className="text-xs text-muted-foreground mt-1">Booking ID: <strong className="text-foreground">{confirmedBooking.id}</strong></p>
              </div>

              {/* Printable Receipt Card */}
              <Card className="p-4 rounded-2xl bg-muted/30 border text-left text-xs space-y-2.5 max-w-md mx-auto">
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Diagnostic Center</span>
                  <span className="font-bold text-foreground text-right">{confirmedBooking.centerName}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Diagnostic Service</span>
                  <span className="font-bold text-foreground text-right">{confirmedBooking.testName}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Scheduled Date</span>
                  <span className="font-bold text-foreground">{confirmedBooking.date} at {confirmedBooking.timeSlot}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Patient Name</span>
                  <span className="font-bold text-foreground">{confirmedBooking.patientName}</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="font-bold text-foreground">Amount Paid</span>
                  <span className="font-black text-sky-500 text-sm">₹{confirmedBooking.totalAmount} (Paid via {confirmedBooking.paymentMethod})</span>
                </div>
              </Card>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <Button
                  onClick={() => downloadBookingReceipt(confirmedBooking)}
                  variant="outline"
                  className="flex-1 text-xs rounded-xl h-10 gap-1.5 font-bold cursor-pointer"
                >
                  <Download className="h-4 w-4 text-sky-500" /> Download PDF Receipt
                </Button>

                <Button
                  onClick={() => {
                    handleResetAndClose();
                    router.push("/dashboard");
                  }}
                  className="flex-1 bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs rounded-xl h-10"
                >
                  View in Dashboard
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Navigation */}
        {step < 7 && (
          <div className="p-4 bg-muted/30 border-t flex items-center justify-between">
            {step > 1 ? (
              <Button variant="ghost" onClick={() => setStep(step - 1)} className="text-xs h-9 gap-1">
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
            ) : <div />}

            {step < 5 ? (
              <Button onClick={() => setStep(step + 1)} className="bg-sky-500 hover:bg-sky-600 text-white text-xs h-9 px-5 rounded-xl">
                Next <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button
                onClick={handleCompleteBooking}
                disabled={isProcessing}
                className="bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white font-bold text-xs h-10 px-6 rounded-xl shadow-lg"
              >
                {isProcessing ? "Processing Payment..." : `Pay ₹${selectedTest.price} & Confirm`}
              </Button>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
