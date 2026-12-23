"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/components/theme-provider";
import { 
  Sparkles, 
  Search, 
  Scale, 
  Bot, 
  Bell, 
  Moon, 
  Sun, 
  User, 
  ShieldCheck, 
  Menu, 
  X,
  Calendar,
  FileText,
  LogOut,
  ChevronDown,
  LogIn,
  CheckCircle2,
  Lock,
  UserPlus,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { DataService } from "@/services/dataService";
import { UserProfile } from "@/types";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme, mounted } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  
  // Auth Modal State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Registration Form State
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regCity, setRegCity] = useState("Hyderabad");
  const [regRole, setRegRole] = useState<"patient" | "admin">("patient");

  // Load user on client mount
  useEffect(() => {
    setUser(DataService.getUser());
  }, []);

  const handleSignOut = () => {
    DataService.logout();
    setUser(null);
    if (pathname === "/dashboard" || pathname === "/admin") {
      router.push("/");
    }
  };

  const handleLoginSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    const identifier = loginIdentifier.trim();
    if (!identifier) {
      setAuthError("Please enter your username or email address.");
      return;
    }

    const result = DataService.loginWithCredentials(identifier, loginPassword.trim());
    if (!result.success || !result.user) {
      setAuthError(result.error || "Login failed. Please check your credentials.");
      return;
    }

    setUser(result.user);
    setAuthSuccess(`Welcome back, ${result.user.name}!`);
    setTimeout(() => {
      setIsAuthOpen(false);
      setLoginIdentifier("");
      setLoginPassword("");
      setAuthSuccess(null);
    }, 600);
  };

  const handleRegisterSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (!regName.trim()) {
      setAuthError("Please enter your full name or username.");
      return;
    }
    if (!regEmail.trim() || !regEmail.includes("@")) {
      setAuthError("Please enter a valid email address.");
      return;
    }

    const result = DataService.register({
      name: regName.trim(),
      email: regEmail.trim(),
      phone: regPhone.trim(),
      city: regCity,
      password: regPassword || "password123",
      role: regRole
    });

    if (!result.success || !result.user) {
      setAuthError(result.error || "Registration failed. Please try again.");
      return;
    }

    setUser(result.user);
    setAuthSuccess(`Account created successfully! Welcome, ${result.user.name}.`);
    setTimeout(() => {
      setIsAuthOpen(false);
      setRegName("");
      setRegEmail("");
      setRegPhone("");
      setRegPassword("");
      setAuthSuccess(null);
    }, 700);
  };

  const handleQuickPreset = (presetName: string, email: string, password = "password123") => {
    setLoginIdentifier(email);
    setLoginPassword(password);
    const result = DataService.loginWithCredentials(email, password);
    if (result.success && result.user) {
      setUser(result.user);
      setIsAuthOpen(false);
    }
  };

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Find Centers", href: "/search" },
    { label: "Compare", href: "/compare" },
    { label: "AI Recommendation", href: "/search?ai=true" },
    { label: "Dashboard", href: "/dashboard" },
  ];

  const notifications = [
    { id: 1, text: "Your MRI appointment is tomorrow at 10:30 AM.", time: "10 min ago", unread: true },
    { id: 2, text: "Your blood test report from Vijaya Diagnostic is ready.", time: "2 hours ago", unread: true },
    { id: 3, text: "Booking confirmed: DIAG-2026-8891.", time: "Yesterday", unread: false },
    { id: 4, text: "Special Offer: 15% discount on Thyroid Profile at Thyrocare.", time: "2 days ago", unread: false },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md transition-colors">
      <div className="container max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight group">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-sky-500 to-teal-400 flex items-center justify-center text-white shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform">
            <Sparkles className="h-5 w-5 fill-white/20 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="text-foreground font-extrabold text-lg leading-tight flex items-center gap-1">
              Diagno<span className="text-sky-500 font-black">AI</span>
            </span>
            <span className="text-[10px] text-muted-foreground font-medium -mt-1 tracking-wider uppercase">
              Smart Health Hub
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 rounded-lg transition-all ${
                  isActive
                    ? "bg-sky-500/10 text-sky-500 font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Section Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Dark Mode Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-full w-9 h-9 cursor-pointer"
            title="Toggle theme"
          >
            {mounted ? (
              theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400 transition-all" />
              ) : (
                <Moon className="h-4 w-4 text-slate-700 transition-all" />
              )
            ) : (
              <Sun className="h-4 w-4 text-muted-foreground transition-all" />
            )}
          </Button>

          {/* Notifications Popover */}
          <Popover>
            <PopoverTrigger
              onClick={() => setNotificationsRead(true)}
              className="relative inline-flex items-center justify-center rounded-full w-9 h-9 text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors cursor-pointer outline-none"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {!notificationsRead && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-sky-500 animate-ping" />
              )}
              {!notificationsRead && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-sky-500" />
              )}
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0 rounded-2xl shadow-2xl border border-border bg-card">
              <div className="p-3 border-b border-border flex items-center justify-between bg-muted/40">
                <span className="font-bold text-xs text-foreground">Notifications</span>
                <Badge variant="secondary" className="text-[10px] bg-sky-500/10 text-sky-500 border-sky-500/20">
                  4 New
                </Badge>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-border/40 text-xs">
                {notifications.map((n) => (
                  <div key={n.id} className="p-3 hover:bg-muted/40 transition-colors">
                    <p className="font-medium text-foreground leading-relaxed text-xs">{n.text}</p>
                    <span className="text-[10px] text-muted-foreground mt-1 block">{n.time}</span>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          {/* User Profile or Sign In Button */}
          {user ? (
            <Popover>
              <PopoverTrigger className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full hover:bg-accent/60 transition-colors cursor-pointer outline-none border border-transparent hover:border-border">
                <Avatar className="h-7 w-7 border border-sky-500/30">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="bg-sky-500 text-white font-bold text-xs">
                    {user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:inline font-semibold text-xs text-foreground max-w-[120px] truncate">
                  {user.name}
                </span>
                <ChevronDown className="h-3 w-3 text-muted-foreground hidden sm:inline" />
              </PopoverTrigger>
              <PopoverContent align="end" className="w-56 p-2 rounded-2xl shadow-2xl border border-border bg-card">
                <div className="px-3 py-2 border-b border-border/60 mb-1">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-xs text-foreground truncate">{user.name}</p>
                    <Badge variant="outline" className="text-[9px] uppercase px-1.5 py-0 text-sky-500 border-sky-500/30">
                      {user.role}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                </div>

                <Link 
                  href="/dashboard" 
                  className="flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-accent font-medium text-foreground transition-colors"
                >
                  <User className="h-3.5 w-3.5 text-sky-500" /> My Dashboard
                </Link>

                <Link 
                  href="/dashboard?tab=bookings" 
                  className="flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-accent font-medium text-foreground transition-colors"
                >
                  <Calendar className="h-3.5 w-3.5 text-teal-500" /> My Bookings
                </Link>

                <Link 
                  href="/admin" 
                  className="flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-accent font-medium text-foreground transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-purple-500" /> Admin Portal
                </Link>

                <div className="border-t border-border/60 my-1" />

                <button 
                  onClick={handleSignOut} 
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-xl hover:bg-destructive/10 text-destructive transition-colors text-left cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </PopoverContent>
            </Popover>
          ) : (
            <Button
              onClick={() => {
                setAuthError(null);
                setAuthSuccess(null);
                setIsAuthOpen(true);
              }}
              className="h-8.5 px-4 text-xs font-bold rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white shadow-md shadow-sky-500/20 cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5 mr-1.5" /> Sign In / Register
            </Button>
          )}

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden rounded-xl h-9 w-9"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b bg-background px-4 py-4 space-y-2 animate-in slide-in-from-top-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl font-medium text-sm text-foreground hover:bg-accent"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t flex flex-col gap-2">
            {user ? (
              <>
                <Link 
                  href="/admin" 
                  onClick={() => setMobileMenuOpen(false)} 
                  className="px-3 py-2.5 rounded-xl font-medium text-sm text-purple-500 hover:bg-purple-500/10 flex items-center gap-2"
                >
                  <ShieldCheck className="h-4 w-4" /> Admin Portal
                </Link>
                <button
                  onClick={() => {
                    handleSignOut();
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-2.5 rounded-xl font-medium text-sm text-destructive hover:bg-destructive/10 flex items-center gap-2 text-left"
                >
                  <LogOut className="h-4 w-4" /> Sign Out ({user.name})
                </button>
              </>
            ) : (
              <Button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthError(null);
                  setAuthSuccess(null);
                  setIsAuthOpen(true);
                }}
                className="w-full text-xs font-bold rounded-xl bg-sky-500 text-white"
              >
                <LogIn className="h-4 w-4 mr-2" /> Sign In / Register Account
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Full Authentication Modal (Sign In & Register) */}
      <Dialog open={isAuthOpen} onOpenChange={setIsAuthOpen}>
        <DialogContent className="sm:max-w-md p-6 rounded-3xl border-border bg-card">
          <DialogHeader className="text-left space-y-1">
            <div className="h-10 w-10 rounded-xl bg-sky-500/20 text-sky-500 flex items-center justify-center font-bold mb-2">
              {authMode === "login" ? <Lock className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
            </div>
            <DialogTitle className="text-xl font-extrabold text-foreground">
              {authMode === "login" ? "Sign In to DiagnoAI" : "Create DiagnoAI Account"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {authMode === "login" 
                ? "Enter your username or email address to access your dashboard & bookings." 
                : "Register a new patient or diagnostic hospital admin account."}
            </DialogDescription>
          </DialogHeader>

          {/* Auth Mode Toggle (Login vs Register) */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-muted/50 rounded-2xl border border-border/50 mt-1">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setAuthError(null);
              }}
              className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                authMode === "login"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setAuthError(null);
              }}
              className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                authMode === "register"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Register New User
            </button>
          </div>

          {/* Error & Success Messages */}
          {authError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-xs flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}
          {authSuccess && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-500 text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{authSuccess}</span>
            </div>
          )}

          {/* MODE 1: SIGN IN */}
          {authMode === "login" && (
            <form onSubmit={handleLoginSubmit} className="space-y-4 pt-1">
              {/* Quick Demo Preset Pills */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted-foreground">Demo Accounts:</label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleQuickPreset("Bharat Kumar", "bharat@example.com")}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-sky-500/10 text-sky-500 hover:bg-sky-500/20 transition-colors border border-sky-500/20 cursor-pointer"
                  >
                    👤 Bharat Kumar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickPreset("Dr. Rajesh Sharma", "rajesh.sharma@example.com")}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-muted hover:bg-accent text-foreground transition-colors border border-border cursor-pointer"
                  >
                    👨‍⚕️ Dr. Rajesh
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickPreset("Hospital Admin", "admin@diagnoai.com", "admin123")}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-purple-500/10 text-purple-500 hover:bg-purple-500/20 transition-colors border border-purple-500/20 cursor-pointer"
                  >
                    🏢 Admin Hub
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1 text-xs">
                  <label className="font-semibold text-muted-foreground">Username or Email</label>
                  <Input 
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="Enter any registered name or email" 
                    className="h-10 text-xs rounded-xl focus-visible:ring-sky-500" 
                  />
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between items-center">
                    <label className="font-semibold text-muted-foreground">Password</label>
                    <span className="text-[10px] text-muted-foreground">(Default: password123)</span>
                  </div>
                  <Input 
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password" 
                    className="h-10 text-xs rounded-xl focus-visible:ring-sky-500" 
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-11 text-xs font-bold rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white shadow-lg shadow-sky-500/20 cursor-pointer"
              >
                Sign In to Account
              </Button>

              <div className="text-center pt-1">
                <p className="text-[11px] text-muted-foreground">
                  Don't have an account yet?{" "}
                  <button
                    type="button"
                    onClick={() => setAuthMode("register")}
                    className="text-sky-500 font-bold hover:underline"
                  >
                    Register here
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* MODE 2: REGISTER NEW ACCOUNT */}
          {authMode === "register" && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3 pt-1">
              {/* Account Type */}
              <div className="space-y-1 text-xs">
                <label className="font-semibold text-muted-foreground">Account Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegRole("patient")}
                    className={`py-1.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                      regRole === "patient"
                        ? "border-sky-500 bg-sky-500/10 text-sky-500"
                        : "border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    Patient / Individual
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegRole("admin")}
                    className={`py-1.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                      regRole === "admin"
                        ? "border-purple-500 bg-purple-500/10 text-purple-500"
                        : "border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    Hospital / Diagnostic Admin
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1 text-xs">
                  <label className="font-semibold text-muted-foreground">Full Name / Username *</label>
                  <Input 
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Bharat Kumar" 
                    className="h-9.5 text-xs rounded-xl focus-visible:ring-sky-500" 
                    required
                  />
                </div>

                <div className="space-y-1 text-xs">
                  <label className="font-semibold text-muted-foreground">Email Address *</label>
                  <Input 
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="e.g. bharat@example.com" 
                    className="h-9.5 text-xs rounded-xl focus-visible:ring-sky-500" 
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1 text-xs">
                  <label className="font-semibold text-muted-foreground">Phone Number</label>
                  <Input 
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+91 98765 43210" 
                    className="h-9.5 text-xs rounded-xl focus-visible:ring-sky-500" 
                  />
                </div>

                <div className="space-y-1 text-xs">
                  <label className="font-semibold text-muted-foreground">City</label>
                  <select
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    className="w-full h-9.5 px-3 border border-input bg-background rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
                  >
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Bangalore">Bangalore</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Delhi">Delhi</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <label className="font-semibold text-muted-foreground">Password</label>
                <Input 
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create a password (min 6 characters)" 
                  className="h-9.5 text-xs rounded-xl focus-visible:ring-sky-500" 
                />
              </div>

              <Button
                type="submit"
                className="w-full h-10.5 text-xs font-bold rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white shadow-lg shadow-sky-500/20 cursor-pointer mt-2"
              >
                Create Account & Sign In
              </Button>

              <div className="text-center pt-1">
                <p className="text-[11px] text-muted-foreground">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setAuthMode("login")}
                    className="text-sky-500 font-bold hover:underline"
                  >
                    Sign In
                  </button>
                </p>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </header>
  );
}
