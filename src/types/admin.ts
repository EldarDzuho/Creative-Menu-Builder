export type UserRole = 'administrator' | 'manager' | 'worker';

export type AdminView =
  | 'dashboard'
  | 'businesses'
  | 'businessDetail'
  | 'locationDetail'
  | 'users';

export interface Business {
  id: string;
  name: string;
  description: string;
  contactEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessLocation {
  id: string;
  businessId: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  createdAt: string;
  updatedAt: string;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  businessId: string | null;
  locationId: string | null;
  createdAt: string;
}

export interface MenuAssignment {
  id: string;
  locationId: string;
  menuName: string;
  slug: string | null;
  projectId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
