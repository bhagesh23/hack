export type UserRole = 'student' | 'hod' | 'admin';

export type BookingStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  department?: string;
  profile_picture?: string;
  created_at: string;
  updated_at: string;
}

export interface Facility {
  id: string;
  name: string;
  description: string;
  capacity: number;
  amenities: string[];
  model_url?: string;
  thumbnail_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  facility_id: string;
  user_id: string;
  start_time: string;
  end_time: string;
  purpose: string;
  expected_attendees: number;
  seating_arrangement?: string;
  av_requirements: {
    projector?: boolean;
    microphone?: boolean;
    speakers?: boolean;
    whiteboard?: boolean;
  };
  catering_requirements?: {
    required: boolean;
    details?: string;
  };
  status: BookingStatus;
  hod_approval: boolean;
  admin_approval: boolean;
  rejection_reason?: string;
  total_cost?: number;
  created_at: string;
  updated_at: string;
  facility?: Facility;
  user?: Profile;
}

export interface Notification {
  id: string;
  user_id: string;
  booking_id?: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  details: Record<string, unknown>;
  ip_address?: string;
  created_at: string;
}

export type Theme = 'light' | 'dark' | 'impact-pride';
