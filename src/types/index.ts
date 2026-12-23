export type DiagnosticCategory =
  | "Blood Tests"
  | "Imaging"
  | "Cardiology"
  | "Pathology"
  | "Dental"
  | "Health Packages";

export interface TestItem {
  id: string;
  name: string;
  category: DiagnosticCategory;
  description: string;
  price: number;
  originalPrice: number;
  reportTimeHours: number; // e.g. 12 hours
  homeCollectionAvailable: boolean;
  fastingRequired: boolean;
  preparationInstructions?: string;
}

export interface DiagnosticCenter {
  id: string;
  name: string;
  logo: string;
  city: "Hyderabad" | "Bangalore" | "Chennai" | "Mumbai" | "Delhi";
  address: string;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  phone: string;
  email: string;
  facilities: string[];
  accreditation: string[]; // e.g., ["NABL", "CAP", "ISO 9001"]
  operatingHours: string;
  homeCollection: boolean;
  availableTests: TestItem[];
  availableSlots: string[]; // e.g., ["08:00 AM", "09:30 AM", "11:00 AM"]
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: "Male" | "Female" | "Other";
  age: number;
  city?: string;
  avatar?: string;
  role: "patient" | "admin";
}

export interface Booking {
  id: string;
  userId: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  patientPhone: string;
  patientEmail: string;
  centerId: string;
  centerName: string;
  testId: string;
  testName: string;
  category: DiagnosticCategory;
  date: string;
  timeSlot: string;
  collectionType: "Visit Center" | "Home Collection";
  totalAmount: number;
  paymentMethod: "UPI" | "Credit Card" | "Debit Card" | "Net Banking";
  paymentStatus: "Paid" | "Pending";
  status?: "Confirmed" | "Completed" | "Cancelled";
  bookingStatus: "Confirmed" | "Completed" | "Cancelled";
  reportStatus: "Processing" | "Ready" | "Downloaded";
  reportUrl?: string;
  createdAt: string;
}

export interface AIRecommendationRequest {
  testQuery: string;
  location: string;
  weights: {
    priceWeight: number; // 0 - 100
    distanceWeight: number;
    ratingWeight: number;
    speedWeight: number;
    homeCollectionWeight: number;
  };
}

export interface ScoredCenter {
  center: DiagnosticCenter;
  matchedTest: TestItem;
  aiScore: number; // 0 - 100
  reasons: string[];
}
