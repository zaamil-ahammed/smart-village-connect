export type UserRole = 'platform_admin' | 'village_admin' | 'resident' | 'service_provider';

export type ApprovalStatus = 'pending' | 'approved' | 'unpublished';

export type IssueStatus = 'Submitted' | 'In Progress' | 'Resolved';

export type BloodRequestStatus = 'Open' | 'Matched' | 'Fulfilled';

export type ApplicationStatus = 'Applied' | 'Shortlisted' | 'Selected' | 'Rejected';

export type BookingStatus = 'Requested' | 'Confirmed' | 'Completed' | 'Cancelled';

export type TemplateId = 'civic-heritage' | 'modern-panchayat' | 'community-hub';

export type EmergencyBloodStatus = 'None' | 'Pending Review' | 'Approved' | 'Rejected';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  village_id: string | null;
  is_suspended?: boolean;
  created_at: string;
}

export interface DemoAccount extends Profile {
  password: string;
}

export interface Village {
  id: string;
  name: string;
  slug: string;
  district: string;
  description: string;
  settings?: Record<string, unknown>;
  created_by: string;
  created_at: string;
}

export interface VillageRequest {
  id: string;
  village_name: string;
  district: string;
  requester_name: string;
  requester_contact: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Declined';
  created_at: string;
}

export interface HomepageSections {
  showHero: boolean;
  showAnnouncements: boolean;
  showQuickContacts: boolean;
  heroTagline: string;
  quickContacts: { label: string; value: string }[];
}

export interface VillageSettings {
  village_id: string;
  template_id: TemplateId;
  primary_color: string;
  logo_url: string;
  homepage_sections: HomepageSections;
  is_published: boolean;
}

export interface BusRoute {
  id: string;
  village_id: string;
  route: string;
  stop: string;
  schedule: string;
  status: ApprovalStatus;
}

export interface Worker {
  id: string;
  village_id: string;
  user_id?: string | null;
  name: string;
  service: string;
  contact: string;
  publication_status: ApprovalStatus;
}

export interface Announcement {
  id: string;
  village_id: string;
  title: string;
  content: string;
  image_url?: string;
  published_at: string;
  status: ApprovalStatus;
}

export interface JobVacancy {
  id: string;
  village_id: string;
  title: string;
  employer: string;
  description: string;
  closing_date: string;
  status: ApprovalStatus;
}

export interface BloodDonor {
  id: string;
  village_id: string;
  user_id?: string | null;
  name: string;
  blood_group: string;
  location: string;
  phone: string;
  availability: boolean;
  consent_settings: boolean;
  status: ApprovalStatus;
}

export interface ShopCategoryRecord {
  id: string;
  slug: string;
  name: string;
  detail_label: string;
  created_at: string;
}

export interface Shop {
  id: string;
  village_id: string;
  shop_name: string;
  category: string;
  contacts: string;
  location: string;
  subcategory_details?: string;
  status: ApprovalStatus;
}

export interface CommunityIssue {
  id: string;
  village_id: string;
  resident_id: string;
  resident_name: string;
  title: string;
  category: string;
  description: string;
  status: IssueStatus;
  created_at: string;
  updated_at: string;
}

export interface DonorResponseItem {
  donor_id: string;
  donor_name: string;
  blood_group: string;
  decision: 'Accepted' | 'Declined';
  responded_at: string;
}

export interface BloodRequest {
  id: string;
  village_id: string;
  requester_id: string;
  requester_name: string;
  blood_group: string;
  urgency: 'Normal' | 'Urgent' | 'Critical';
  notes: string;
  status: BloodRequestStatus;
  is_emergency?: boolean;
  emergency_status?: EmergencyBloodStatus;
  shared_donor_ids?: string[];
  donor_responses?: DonorResponseItem[];
  created_at: string;
}

export interface JobApplication {
  id: string;
  vacancy_id: string;
  village_id: string;
  applicant_id: string;
  applicant_name: string;
  resume_url: string;
  cover_note: string;
  status: ApplicationStatus;
  applied_at: string;
}

export interface ServiceBooking {
  id: string;
  village_id: string;
  resident_id: string;
  resident_name: string;
  provider_id: string;
  provider_name: string;
  service: string;
  requested_time: string;
  notes: string;
  status: BookingStatus;
}

export interface NotificationItem {
  id: string;
  recipient_id: string;
  village_id: string;
  event_type: 'issue' | 'blood' | 'job' | 'booking' | 'system';
  message: string;
  read_status: boolean;
  timestamp: string;
}
