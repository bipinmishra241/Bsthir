export enum UserRole {
  CUSTOMER = 'customer',
  DESIGNER = 'designer',
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name?: string; // Optional for customer, required for designer
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
}

export interface DesignerProfile {
  id: string;
  userId: string;
  name: string;
  experience: number; // Years of experience
  specialization: string[];
  location: {
    city: string;
    state: string;
  };
  education: string;
  certifications: string;
  portfolio: PortfolioItem[];
  rating?: number; // Average rating from customers
  pricePerHour?: number; // Optional pricing model
  bio?: string;
  profileImageUrl?: string;
}

export interface CustomerInquiry {
  id: string;
  customerId: string;
  designerId: string;
  landDetails: LandDetails;
  aiDesignSuggestion: AiInstantDesignResponse;
  status: 'pending' | 'accepted' | 'declined' | 'completed';
  message?: string; // Message from customer to designer
  designerResponse?: string; // Message from designer to customer
  createdAt: string;
  updatedAt: string;
}

export interface LandDetails {
  photoUrl: string;
  length: number; // in feet or meters
  width: number; // in feet or meters
  unit: 'feet' | 'meters';
}

export interface AiInstantDesignResponse {
  suggestedLayout: string;
  approximateFloorPlanIdea: string;
  estimatedConstructionCost: {
    amount: number;
    currency: string;
    regionPricingNote: string;
  };
  recommendedElevationStyles: string[];
  suggestedDesignTypes: string[]; // e.g., '2BHK', '3BHK', 'duplex'
  visualPreviewText: string; // Text description for a visual preview
}

// Interfaces for API service
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RegisterResponse {
  user: User;
}
