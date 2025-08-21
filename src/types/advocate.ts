export interface Advocate {
  id: number;
  firstName: string;
  lastName: string;
  city: string;
  degree: string;
  specialties: string[];
  yearsOfExperience: number;
  phoneNumber: number;
  createdAt?: Date;
  averageRating?: number;
  totalReviews?: number;
  nextAvailable?: {
    date: string;
    time: string;
  };
}

export interface AdvocatesResponse {
  data: Advocate[];
  pagination?: {
    hasMore: boolean;
    lastId: number | null;
    limit: number;
  };
}

export interface User {
  id: number;
  name: string;
  email: string;
  password?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AuthResponse {
  success: boolean;
  user?: Omit<User, 'password'>;
  message?: string;
}