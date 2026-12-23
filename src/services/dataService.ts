import { DiagnosticCenter, TestItem, Booking, UserProfile, ScoredCenter, AIRecommendationRequest } from "@/types";
import { INITIAL_CENTERS, INITIAL_BOOKINGS, INITIAL_USER, SAMPLE_TESTS } from "@/lib/mockData";

const CENTERS_STORAGE_KEY = "diagno_ai_centers";
const BOOKINGS_STORAGE_KEY = "diagno_ai_bookings";
const FAVORITES_STORAGE_KEY = "diagno_ai_favorites";
const USER_STORAGE_KEY = "diagno_ai_user";
const LOGGED_IN_KEY = "diagno_ai_is_logged_in";
const REGISTERED_USERS_KEY = "diagno_ai_registered_users";

export interface RegisteredAccount extends UserProfile {
  password?: string;
  createdAt: string;
}

const DEFAULT_ACCOUNTS: RegisteredAccount[] = [
  {
    id: "usr-demo-001",
    name: "Dr. Rajesh Sharma",
    email: "rajesh.sharma@example.com",
    phone: "+91 98765 43210",
    gender: "Male",
    age: 38,
    city: "Hyderabad",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    role: "patient",
    password: "password123",
    createdAt: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "usr-demo-002",
    name: "Bharat Kumar",
    email: "bharat@example.com",
    phone: "+91 98123 45678",
    gender: "Male",
    age: 28,
    city: "Hyderabad",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    role: "patient",
    password: "password123",
    createdAt: "2026-02-15T00:00:00.000Z"
  },
  {
    id: "usr-admin-001",
    name: "Dr. Diagnostic Admin",
    email: "admin@diagnoai.com",
    phone: "+91 99887 76655",
    gender: "Male",
    age: 42,
    city: "Hyderabad",
    avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200",
    role: "admin",
    password: "admin123",
    createdAt: "2026-01-01T00:00:00.000Z"
  }
];

export class DataService {

  // Initialize storage if needed
  private static initStorage() {
    if (typeof window === "undefined") return;
    if (!localStorage.getItem(CENTERS_STORAGE_KEY)) {
      localStorage.setItem(CENTERS_STORAGE_KEY, JSON.stringify(INITIAL_CENTERS));
    }
    if (!localStorage.getItem(BOOKINGS_STORAGE_KEY)) {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(INITIAL_BOOKINGS));
    }
    if (!localStorage.getItem(FAVORITES_STORAGE_KEY)) {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(["center-apollo-hyd", "center-tenet-hyd"]));
    }
    if (!localStorage.getItem(REGISTERED_USERS_KEY)) {
      localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
    }
    if (!localStorage.getItem(USER_STORAGE_KEY) && localStorage.getItem(LOGGED_IN_KEY) !== "false") {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(INITIAL_USER));
      localStorage.setItem(LOGGED_IN_KEY, "true");
    }
  }

  // Get all Diagnostic Centers
  public static getCenters(): DiagnosticCenter[] {
    if (typeof window === "undefined") return INITIAL_CENTERS;
    this.initStorage();
    try {
      const data = localStorage.getItem(CENTERS_STORAGE_KEY);
      return data ? JSON.parse(data) : INITIAL_CENTERS;
    } catch {
      return INITIAL_CENTERS;
    }
  }

  // Get single center by ID
  public static getCenterById(id: string): DiagnosticCenter | undefined {
    return this.getCenters().find(c => c.id === id);
  }

  // Get all unique tests across centers
  public static getAllTests(): TestItem[] {
    return SAMPLE_TESTS;
  }

  // Search & Filter Diagnostic Centers
  public static searchCenters(params: {
    testQuery?: string;
    location?: string;
    maxPrice?: number;
    maxDistance?: number;
    minRating?: number;
    homeCollectionOnly?: boolean;
    accreditation?: string;
    sortBy?: "recommended" | "lowestPrice" | "nearest" | "highestRated" | "fastestReport";
  }): { center: DiagnosticCenter; matchedTest?: TestItem }[] {
    const centers = this.getCenters();
    const {
      testQuery = "",
      location = "",
      maxPrice,
      maxDistance,
      minRating = 0,
      homeCollectionOnly = false,
      sortBy = "recommended"
    } = params;

    let filtered = centers.map(center => {
      // Find best test match if query provided
      let matchedTest = center.availableTests.find(t =>
        t.name.toLowerCase().includes(testQuery.toLowerCase()) ||
        t.category.toLowerCase().includes(testQuery.toLowerCase())
      );
      if (!matchedTest && center.availableTests.length > 0) {
        matchedTest = center.availableTests[0];
      }

      return { center, matchedTest };
    });

    // Location filter
    if (location.trim()) {
      const loc = location.toLowerCase();
      filtered = filtered.filter(item =>
        item.center.city.toLowerCase().includes(loc) ||
        item.center.address.toLowerCase().includes(loc)
      );
      if (filtered.length === 0) {
        // Fallback to all centers if specific city search returns zero in demo
        filtered = centers.map(c => ({ center: c, matchedTest: c.availableTests[0] }));
      }
    }

    // Rating filter
    if (minRating > 0) {
      filtered = filtered.filter(item => item.center.rating >= minRating);
    }

    // Distance filter
    if (maxDistance) {
      filtered = filtered.filter(item => item.center.distanceKm <= maxDistance);
    }

    // Home Collection filter
    if (homeCollectionOnly) {
      filtered = filtered.filter(item => item.center.homeCollection);
    }

    // Price filter
    if (maxPrice) {
      filtered = filtered.filter(item => (item.matchedTest ? item.matchedTest.price <= maxPrice : true));
    }

    // Sorting
    filtered.sort((a, b) => {
      if (sortBy === "lowestPrice") {
        const priceA = a.matchedTest ? a.matchedTest.price : 99999;
        const priceB = b.matchedTest ? b.matchedTest.price : 99999;
        return priceA - priceB;
      }
      if (sortBy === "nearest") {
        return a.center.distanceKm - b.center.distanceKm;
      }
      if (sortBy === "highestRated") {
        return b.center.rating - a.center.rating;
      }
      if (sortBy === "fastestReport") {
        const speedA = a.matchedTest ? a.matchedTest.reportTimeHours : 999;
        const speedB = b.matchedTest ? b.matchedTest.reportTimeHours : 999;
        return speedA - speedB;
      }
      // default: recommended
      return b.center.rating * 10 - b.center.distanceKm - a.center.rating * 10 + a.center.distanceKm;
    });

    return filtered;
  }

  // AI Recommendation Engine Logic
  public static getAIRecommendations(req: AIRecommendationRequest): ScoredCenter[] {
    const centers = this.getCenters();
    const { testQuery, weights } = req;

    const scored: ScoredCenter[] = centers.map(center => {
      const matchedTest = center.availableTests.find(t =>
        t.name.toLowerCase().includes(testQuery.toLowerCase())
      ) || center.availableTests[0];

      // Normalize metrics
      // 1. Price Score: max test price ~6000. Lower price = higher score.
      const priceScore = Math.max(0, Math.min(100, 100 - (matchedTest.price / 5000) * 100));

      // 2. Rating Score: 0 to 5 -> 0 to 100
      const ratingScore = (center.rating / 5) * 100;

      // 3. Distance Score: 0 to 10km -> 100 to 0
      const distanceScore = Math.max(0, Math.min(100, 100 - (center.distanceKm / 10) * 100));

      // 4. Report Speed Score: 2h to 24h -> 100 to 20
      const speedScore = Math.max(20, Math.min(100, 100 - (matchedTest.reportTimeHours / 24) * 80));

      // 5. Home Collection Score
      const homeScore = center.homeCollection ? 100 : 30;

      // Weighted calculation
      const totalWeight =
        weights.priceWeight +
        weights.distanceWeight +
        weights.ratingWeight +
        weights.speedWeight +
        weights.homeCollectionWeight || 1;

      const rawScore =
        (priceScore * weights.priceWeight +
          ratingScore * weights.ratingWeight +
          distanceScore * weights.distanceWeight +
          speedScore * weights.speedWeight +
          homeScore * weights.homeCollectionWeight) / totalWeight;

      const aiScore = Math.round(Math.min(99, Math.max(65, rawScore)));

      // Generate reasons
      const reasons: string[] = [];
      if (priceScore > 65) reasons.push(`Competitive pricing (₹${matchedTest.price})`);
      if (center.rating >= 4.7) reasons.push(`High rating (${center.rating}/5 stars)`);
      if (center.distanceKm <= 3.0) reasons.push(`Close distance (${center.distanceKm} km away)`);
      if (matchedTest.reportTimeHours <= 6) reasons.push(`Express report delivery (${matchedTest.reportTimeHours} hours)`);
      if (center.homeCollection) reasons.push(`Free home sample collection available`);
      if (center.accreditation.includes("NABL")) reasons.push(`NABL & CAP Gold standard accredited`);

      return {
        center,
        matchedTest,
        aiScore,
        reasons: reasons.slice(0, 4)
      };
    });

    return scored.sort((a, b) => b.aiScore - a.aiScore);
  }

  // Bookings CRUD
  public static getBookings(): Booking[] {
    if (typeof window === "undefined") return INITIAL_BOOKINGS;
    this.initStorage();
    try {
      const data = localStorage.getItem(BOOKINGS_STORAGE_KEY);
      return data ? JSON.parse(data) : INITIAL_BOOKINGS;
    } catch {
      return INITIAL_BOOKINGS;
    }
  }

  public static addBooking(bookingData: Omit<Booking, "id" | "createdAt" | "bookingStatus" | "reportStatus">): Booking {
    const bookings = this.getBookings();
    const newId = `DIAG-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newBooking: Booking = {
      ...bookingData,
      id: newId,
      status: "Confirmed",
      bookingStatus: "Confirmed",
      reportStatus: "Processing",
      createdAt: new Date().toISOString()
    };

    const updated = [newBooking, ...bookings];
    if (typeof window !== "undefined") {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(updated));
    }
    return newBooking;
  }

  public static updateBookingStatus(id: string, status: "Confirmed" | "Completed" | "Cancelled"): Booking | undefined {
    const bookings = this.getBookings();
    const index = bookings.findIndex(b => b.id === id);
    if (index === -1) return undefined;
    bookings[index].bookingStatus = status;
    if (status === "Completed") {
      bookings[index].reportStatus = "Ready";
    }
    if (typeof window !== "undefined") {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    }
    return bookings[index];
  }

  // Favorites CRUD
  public static getFavorites(): string[] {
    if (typeof window === "undefined") return ["center-apollo-hyd", "center-tenet-hyd"];
    this.initStorage();
    try {
      const data = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return data ? JSON.parse(data) : ["center-apollo-hyd", "center-tenet-hyd"];
    } catch {
      return ["center-apollo-hyd", "center-tenet-hyd"];
    }
  }

  public static toggleFavorite(centerId: string): boolean {
    const favorites = this.getFavorites();
    const index = favorites.indexOf(centerId);
    let isFav = false;
    if (index >= 0) {
      favorites.splice(index, 1);
      isFav = false;
    } else {
      favorites.push(centerId);
      isFav = true;
    }
    if (typeof window !== "undefined") {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    }
    return isFav;
  }

  // Logout - clear session data
  public static logout(): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(LOGGED_IN_KEY, "false");
    localStorage.removeItem(USER_STORAGE_KEY);
  }

  // Get all registered accounts
  public static getRegisteredAccounts(): RegisteredAccount[] {
    if (typeof window === "undefined") return DEFAULT_ACCOUNTS;
    this.initStorage();
    try {
      const data = localStorage.getItem(REGISTERED_USERS_KEY);
      return data ? JSON.parse(data) : DEFAULT_ACCOUNTS;
    } catch {
      return DEFAULT_ACCOUNTS;
    }
  }

  // Register a new user account
  public static register(userData: {
    name: string;
    email: string;
    password?: string;
    phone?: string;
    city?: string;
    gender?: "Male" | "Female" | "Other";
    age?: number;
    role?: "patient" | "admin";
  }): { success: boolean; user?: UserProfile; error?: string } {
    if (typeof window === "undefined") {
      return { success: false, error: "Cannot register on server" };
    }

    const name = userData.name?.trim();
    const email = userData.email?.trim().toLowerCase();

    if (!name) {
      return { success: false, error: "Please enter your full name or username." };
    }
    if (!email || !email.includes("@")) {
      return { success: false, error: "Please enter a valid email address." };
    }

    const accounts = this.getRegisteredAccounts();
    const existing = accounts.find(a => a.email.toLowerCase() === email);
    if (existing) {
      return { success: false, error: "An account with this email already exists. Please Sign In." };
    }

    const newAccount: RegisteredAccount = {
      id: `usr-${userData.role === "admin" ? "admin" : "patient"}-${Date.now().toString().slice(-5)}`,
      name: name,
      email: email,
      phone: userData.phone?.trim() || "+91 98765 43210",
      gender: userData.gender || "Male",
      age: userData.age || 30,
      city: userData.city || "Hyderabad",
      avatar: userData.role === "admin"
        ? "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200"
        : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
      role: userData.role || "patient",
      password: userData.password || "password123",
      createdAt: new Date().toISOString()
    };

    const updatedAccounts = [...accounts, newAccount];
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(updatedAccounts));

    // Automatically log in as the newly registered user
    localStorage.setItem(LOGGED_IN_KEY, "true");
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newAccount));

    return { success: true, user: newAccount };
  }

  // Login with credentials (email/username + password)
  public static loginWithCredentials(
    identifier: string,
    password?: string
  ): { success: boolean; user?: UserProfile; error?: string } {
    if (typeof window === "undefined") {
      return { success: false, error: "Cannot login on server" };
    }

    const trimmed = identifier.trim();
    if (!trimmed) {
      return { success: false, error: "Please enter your username or email address." };
    }

    const accounts = this.getRegisteredAccounts();
    const found = accounts.find(
      a =>
        a.email.toLowerCase() === trimmed.toLowerCase() ||
        a.name.toLowerCase() === trimmed.toLowerCase()
    );

    if (found) {
      // If password provided and account has password, verify it
      if (password && found.password && found.password !== password) {
        return { success: false, error: "Incorrect password. Please try again." };
      }

      localStorage.setItem(LOGGED_IN_KEY, "true");
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(found));
      return { success: true, user: found };
    }

    // If not found in registered accounts, create on the fly so ANY username can log in
    const autoUser = this.login({
      name: trimmed,
      email: trimmed.includes("@") ? trimmed : `${trimmed.toLowerCase().replace(/[^a-z0-9]/g, "")}@example.com`
    });

    return { success: true, user: autoUser };
  }

  // Login - authenticate with custom username/email/role or default presets
  public static login(customUser?: Partial<UserProfile> | { name?: string; email?: string; role?: "patient" | "admin"; city?: string; phone?: string }): UserProfile {
    if (typeof window === "undefined") return INITIAL_USER;
    
    let user: UserProfile;
    if (customUser?.role === "admin") {
      const name = customUser?.name?.trim() || "Hospital Admin";
      user = {
        id: `usr-admin-${Date.now().toString().slice(-4)}`,
        name: name,
        email: customUser?.email?.trim() || `${name.toLowerCase().replace(/\s+/g, "")}@diagnoai.com`,
        phone: customUser?.phone?.trim() || "+91 99887 76655",
        gender: "Male",
        age: 40,
        city: customUser?.city || "Hyderabad",
        avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200",
        role: "admin"
      };
    } else {
      const name = customUser?.name?.trim() || "Dr. Rajesh Sharma";
      user = {
        id: `usr-patient-${Date.now().toString().slice(-4)}`,
        name: name,
        email: customUser?.email?.trim() || `${name.toLowerCase().replace(/[^a-z0-9]/g, "")}@example.com`,
        phone: customUser?.phone?.trim() || "+91 98765 43210",
        gender: (customUser as any)?.gender || "Male",
        age: (customUser as any)?.age || 32,
        city: customUser?.city || "Hyderabad",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
        role: "patient"
      };
    }

    localStorage.setItem(LOGGED_IN_KEY, "true");
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    return user;
  }

  // Update profile
  public static updateUser(updates: Partial<UserProfile>): UserProfile | null {
    const current = this.getUser();
    if (!current) return null;
    const updated: UserProfile = { ...current, ...updates };
    if (typeof window !== "undefined") {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
    }
    return updated;
  }

  // Check login state
  public static isLoggedIn(): boolean {
    if (typeof window === "undefined") return true;
    const status = localStorage.getItem(LOGGED_IN_KEY);
    return status !== "false";
  }

  // User Profile
  public static getUser(): UserProfile | null {
    if (typeof window === "undefined") return INITIAL_USER;
    const status = localStorage.getItem(LOGGED_IN_KEY);
    if (status === "false") return null;
    this.initStorage();
    try {
      const data = localStorage.getItem(USER_STORAGE_KEY);
      return data ? JSON.parse(data) : INITIAL_USER;
    } catch {
      return INITIAL_USER;
    }
  }
}
