import type {
  Announcement,
  BloodDonor,
  BloodRequest,
  BusRoute,
  CommunityIssue,
  DemoAccount,
  JobApplication,
  JobVacancy,
  NotificationItem,
  ServiceBooking,
  Shop,
  ShopCategoryRecord,
  Village,
  VillageRequest,
  VillageSettings,
  Worker
} from '../types';

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'u-platform-1',
    email: 'admin@village.gov.in',
    password: 'admin123',
    full_name: 'Platform Administrator',
    role: 'platform_admin',
    village_id: null,
    is_suspended: false,
    created_at: '2026-10-01T08:00:00Z'
  },
  {
    id: 'u-vadmin-1',
    email: 'village@greenvalley.in',
    password: 'village123',
    full_name: 'Meenakshi Pillai (Green Valley)',
    role: 'village_admin',
    village_id: 'v1',
    is_suspended: false,
    created_at: '2026-10-02T08:00:00Z'
  },
  {
    id: 'u-vadmin-2',
    email: 'village@hillside.in',
    password: 'village123',
    full_name: 'Thomas Mathew (Hillside)',
    role: 'village_admin',
    village_id: 'v2',
    is_suspended: false,
    created_at: '2026-10-02T09:00:00Z'
  },
  {
    id: 'u-resident-1',
    email: 'resident@greenvalley.in',
    password: 'resident123',
    full_name: 'Ravi Kumar',
    role: 'resident',
    village_id: 'v1',
    is_suspended: false,
    created_at: '2026-10-03T08:00:00Z'
  },
  {
    id: 'u-provider-1',
    email: 'provider@greenvalley.in',
    password: 'provider123',
    full_name: 'Suresh Electrician',
    role: 'service_provider',
    village_id: 'v1',
    is_suspended: false,
    created_at: '2026-10-04T08:00:00Z'
  }
];

export const SEED_VILLAGES: Village[] = [
  {
    id: 'v1',
    name: 'Green Valley',
    slug: 'green-valley',
    district: 'Ernakulam',
    description: 'Agricultural panchayat known for paddy cultivation, coir workshops, and solar-lit ward roads.',
    created_by: 'u-platform-1',
    created_at: '2026-10-01T09:00:00Z'
  },
  {
    id: 'v2',
    name: 'Hillside',
    slug: 'hillside',
    district: 'Idukki',
    description: 'High-range spice farming community featuring eco-trails, cooperative dairies, and highland schools.',
    created_by: 'u-platform-1',
    created_at: '2026-10-02T09:00:00Z'
  },
  {
    id: 'v3',
    name: 'Riverbank',
    slug: 'riverbank',
    district: 'Thrissur',
    description: 'Riverside settlement celebrated for artisan pottery, backwater ferries, and community libraries.',
    created_by: 'u-platform-1',
    created_at: '2026-10-03T09:00:00Z'
  }
];

export const SEED_VILLAGE_REQUESTS: VillageRequest[] = [
  {
    id: 'vr1',
    village_name: 'Coconut Grove',
    district: 'Alappuzha',
    requester_name: 'Harish Nair',
    requester_contact: '+91 94471 88210',
    reason: 'Ward panchayat committee would like a unified portal for ferry timings, local traders, and citizen issue reporting.',
    status: 'Pending',
    created_at: '2026-12-10T10:15:00Z'
  }
];

export const SEED_VILLAGE_SETTINGS: VillageSettings[] = [
  {
    village_id: 'v1',
    template_id: 'civic-heritage',
    primary_color: '#14532D',
    logo_url: '',
    is_published: true,
    homepage_sections: {
      showHero: true,
      showAnnouncements: true,
      showQuickContacts: true,
      heroTagline: 'Transparent local governance, transit timetables, and civic support for all 12 wards.',
      quickContacts: [
        { label: 'Panchayat Office', value: '+91 484 264 1120' },
        { label: 'Primary Health Centre', value: '+91 484 264 1199' },
        { label: 'Water Supply Desk', value: '+91 484 264 1144' }
      ]
    }
  },
  {
    village_id: 'v2',
    template_id: 'modern-panchayat',
    primary_color: '#1E3A5F',
    logo_url: '',
    is_published: true,
    homepage_sections: {
      showHero: true,
      showAnnouncements: true,
      showQuickContacts: true,
      heroTagline: 'Connected hillside wards with verified tradespeople, highland bus schedules, and emergency support.',
      quickContacts: [
        { label: 'Gram Panchayat Desk', value: '+91 486 223 4410' },
        { label: 'Community Ambulance', value: '+91 486 223 4408' }
      ]
    }
  },
  {
    village_id: 'v3',
    template_id: 'community-hub',
    primary_color: '#A16207',
    logo_url: '',
    is_published: false,
    homepage_sections: {
      showHero: true,
      showAnnouncements: true,
      showQuickContacts: true,
      heroTagline: 'Riverbank civic portal currently in preparation ahead of ward council approval.',
      quickContacts: [
        { label: 'Ferry & Ward Office', value: '+91 487 240 8820' }
      ]
    }
  }
];

export const SEED_SHOP_CATEGORIES: ShopCategoryRecord[] = [
  {
    id: 'sc-hotel',
    slug: 'hotel',
    name: 'Hotel',
    detail_label: 'Dining Hours & Meal Specialties',
    created_at: '2026-10-01T08:00:00Z'
  },
  {
    id: 'sc-chicken',
    slug: 'chicken_stall',
    name: 'Chicken Stall',
    detail_label: 'Fresh Cut Timings & Offerings',
    created_at: '2026-10-01T08:05:00Z'
  },
  {
    id: 'sc-grocery',
    slug: 'grocery_store',
    name: 'Grocery Store',
    detail_label: 'Staples, Produce & Delivery Hours',
    created_at: '2026-10-01T08:10:00Z'
  },
  {
    id: 'sc-medical',
    slug: 'medical_shop',
    name: 'Medical Shop',
    detail_label: 'Pharmacy Hours & Emergency Stock',
    created_at: '2026-10-01T08:15:00Z'
  }
];

export const SEED_SHOPS: Shop[] = [
  {
    id: 'sh1',
    village_id: 'v1',
    shop_name: 'Kaveri Mess & Hotel',
    category: 'hotel',
    contacts: '+91 98470 51001',
    location: 'Temple Junction, Ward 2',
    subcategory_details: '07:00 AM – 09:30 PM · Traditional sadya & breakfast',
    status: 'approved'
  },
  {
    id: 'sh2',
    village_id: 'v1',
    shop_name: 'Green Farm Chicken Stall',
    category: 'chicken_stall',
    contacts: '+91 98470 51002',
    location: 'Market Road, Ward 5',
    subcategory_details: '06:30 AM – 07:00 PM · Fresh farm poultry & cleaned cuts',
    status: 'approved'
  },
  {
    id: 'sh3',
    village_id: 'v1',
    shop_name: 'Kudumbashree Fair Price Grocery',
    category: 'grocery_store',
    contacts: '+91 98470 51003',
    location: 'Panchayat Square, Ward 1',
    subcategory_details: '07:30 AM – 08:30 PM · Local rice, spices & ward home delivery',
    status: 'approved'
  },
  {
    id: 'sh4',
    village_id: 'v1',
    shop_name: 'Janaseva Medicals',
    category: 'medical_shop',
    contacts: '+91 98470 51004',
    location: 'Near Primary Health Centre, Ward 3',
    subcategory_details: '07:00 AM – 11:00 PM · Essential prescriptions & insulin storage',
    status: 'approved'
  },
  {
    id: 'sh5',
    village_id: 'v2',
    shop_name: 'Highrange Provision & Grocery',
    category: 'grocery_store',
    contacts: '+91 94470 61001',
    location: 'Spice Depot Road, Ward 1',
    subcategory_details: '08:00 AM – 08:00 PM · Daily essentials & hill produce',
    status: 'approved'
  },
  {
    id: 'sh6',
    village_id: 'v2',
    shop_name: 'Munnar Hill Care Pharmacy',
    category: 'medical_shop',
    contacts: '+91 94470 61002',
    location: 'Ridge Stand, Ward 2',
    subcategory_details: '24-Hour On-Call · First aid & prescription refills',
    status: 'approved'
  }
];

export const SEED_BUS_ROUTES: BusRoute[] = [
  { id: 'br1', village_id: 'v1', route: 'GV-01 Town Circular', stop: 'Temple Junction -> Market Square', schedule: '06:30 · 08:15 · 12:45 · 17:30', status: 'approved' },
  { id: 'br2', village_id: 'v1', route: 'GV-04 District Express', stop: 'Panchayat Gate -> Ernakulam South', schedule: '07:00 · 10:30 · 15:00 · 19:00', status: 'approved' },
  { id: 'br3', village_id: 'v1', route: 'GV-09 Night Feeder', stop: 'Coir Cooperative -> Railway Halt', schedule: '20:15 · 21:45', status: 'pending' },
  { id: 'br4', village_id: 'v2', route: 'HS-02 Ridge Shuttle', stop: 'Spice Depot -> Idukki Stand', schedule: '06:45 · 11:15 · 16:30', status: 'approved' }
];

export const SEED_WORKERS: Worker[] = [
  { id: 'w1', village_id: 'v1', user_id: 'u-provider-1', name: 'Suresh Electrician', service: 'Electrical & Solar Repair', contact: '+91 98470 11223', publication_status: 'approved' },
  { id: 'w2', village_id: 'v1', user_id: null, name: 'Lakshmi Plumbing Works', service: 'Plumbing & Pump Maintenance', contact: '+91 98470 22334', publication_status: 'approved' },
  { id: 'w3', village_id: 'v1', user_id: null, name: 'Kiran Carpentry', service: 'Timber & Roof Repair', contact: '+91 98470 33445', publication_status: 'pending' },
  { id: 'w4', village_id: 'v2', user_id: null, name: 'Babu Agri-Machinery', service: 'Sprayer & Generator Service', contact: '+91 94470 55667', publication_status: 'approved' }
];

export const SEED_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'a1',
    village_id: 'v1',
    title: 'Ward 4 Solar Streetlight Commissioning',
    content: 'New LED solar streetlights along Canal Road will be tested on Thursday evening between 18:00 and 20:00.',
    published_at: '2026-12-06T10:00:00Z',
    status: 'approved'
  },
  {
    id: 'a2',
    village_id: 'v1',
    title: 'Annual Grama Sabha Meeting Notice',
    content: 'All Green Valley residents are invited to the quarterly review at the Community Hall on December 18 at 10:30 AM.',
    published_at: '2026-12-05T09:00:00Z',
    status: 'approved'
  },
  {
    id: 'a3',
    village_id: 'v2',
    title: 'Cardamom Drying Subsidy Applications Open',
    content: 'Eligible farmers in Hillside wards can submit applications at the Agricultural Office before December 22.',
    published_at: '2026-12-04T11:30:00Z',
    status: 'approved'
  }
];

export const SEED_JOBS: JobVacancy[] = [
  {
    id: 'j1',
    village_id: 'v1',
    title: 'Junior Maintenance Electrician',
    employer: 'Green Valley Panchayat',
    description: 'Maintain ward streetlights, public pump stations, and community hall wiring.',
    closing_date: '2026-12-28',
    status: 'approved'
  },
  {
    id: 'j2',
    village_id: 'v1',
    title: 'Digital Literacy Lab Assistant',
    employer: 'Public Library Trust',
    description: 'Assist residents and students with online civic services and computer basics.',
    closing_date: '2026-12-30',
    status: 'approved'
  },
  {
    id: 'j3',
    village_id: 'v2',
    title: 'Teaching Assistant',
    employer: 'Government LP School Hillside',
    description: 'Support primary classroom instruction and bilingual reading sessions.',
    closing_date: '2026-12-24',
    status: 'approved'
  }
];

export const SEED_DONORS: BloodDonor[] = [
  { id: 'd1', village_id: 'v1', user_id: null, name: 'Anjali Menon', blood_group: 'O+', location: 'Ward 2, Temple Road', phone: '9876543210', availability: true, consent_settings: true, status: 'approved' },
  { id: 'd2', village_id: 'v1', user_id: 'u-resident-1', name: 'Ravi Kumar', blood_group: 'A+', location: 'Ward 5, Market Lane', phone: '9123456789', availability: true, consent_settings: true, status: 'approved' },
  { id: 'd3', village_id: 'v2', user_id: null, name: 'Meera Nair', blood_group: 'B-', location: 'Hillside East', phone: '9988776655', availability: true, consent_settings: true, status: 'approved' },
  { id: 'd4', village_id: 'v2', user_id: null, name: 'Joseph Varghese', blood_group: 'O+', location: 'Spice Depot Ward 3', phone: '9447712345', availability: true, consent_settings: true, status: 'approved' }
];

export const SEED_ISSUES: CommunityIssue[] = [
  {
    id: 'i1',
    village_id: 'v1',
    resident_id: 'u-resident-1',
    resident_name: 'Ravi Kumar',
    title: 'Pothole near Main Temple Junction',
    category: 'Road',
    description: 'Deep pothole forming near the bus bay causing waterlogging during rains.',
    status: 'Submitted',
    created_at: '2026-12-06T08:30:00Z',
    updated_at: '2026-12-06T08:30:00Z'
  },
  {
    id: 'i2',
    village_id: 'v1',
    resident_id: 'u-resident-1',
    resident_name: 'Ravi Kumar',
    title: 'Streetlight flicker on Canal Walk',
    category: 'Light',
    description: 'Pole #14 turns off intermittently after 9 PM.',
    status: 'In Progress',
    created_at: '2026-12-04T14:00:00Z',
    updated_at: '2026-12-05T11:20:00Z'
  },
  {
    id: 'i3',
    village_id: 'v2',
    resident_id: 'u-vadmin-2',
    resident_name: 'Suma George',
    title: 'Ward 3 Water Pipeline Valve Leak',
    category: 'Water',
    description: 'Pressure drop reported near the cooperative dairy.',
    status: 'Resolved',
    created_at: '2026-12-02T09:00:00Z',
    updated_at: '2026-12-04T16:15:00Z'
  }
];

export const SEED_BLOOD_REQUESTS: BloodRequest[] = [
  {
    id: 'req1',
    village_id: 'v1',
    requester_id: 'u-resident-1',
    requester_name: 'Ravi Kumar',
    blood_group: 'O+',
    urgency: 'Urgent',
    notes: 'Needed at District General Hospital tomorrow morning.',
    status: 'Open',
    is_emergency: true,
    emergency_status: 'Pending Review',
    shared_donor_ids: [],
    donor_responses: [],
    created_at: '2026-12-07T07:45:00Z'
  }
];

export const SEED_JOB_APPLICATIONS: JobApplication[] = [
  {
    id: 'ja1',
    vacancy_id: 'j2',
    village_id: 'v1',
    applicant_id: 'u-resident-1',
    applicant_name: 'Ravi Kumar',
    resume_url: 'https://example.com/ravi-kumar-resume.pdf',
    cover_note: 'Three years assisting community computer workshops in Green Valley.',
    status: 'Shortlisted',
    applied_at: '2026-12-05T12:15:00Z'
  }
];

export const SEED_SERVICE_BOOKINGS: ServiceBooking[] = [
  {
    id: 'sb1',
    village_id: 'v1',
    resident_id: 'u-resident-1',
    resident_name: 'Ravi Kumar',
    provider_id: 'w1',
    provider_name: 'Suresh Electrician',
    service: 'Electrical & Solar Repair',
    requested_time: '2026-12-10 10:30 AM',
    notes: 'Inverter battery wiring check at House No. 14, Ward 5.',
    status: 'Confirmed'
  }
];

export const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    recipient_id: 'u-resident-1',
    village_id: 'v1',
    event_type: 'job',
    message: 'Your application for Digital Literacy Lab Assistant was updated to Shortlisted.',
    read_status: false,
    timestamp: '2026-12-07T09:10:00Z'
  },
  {
    id: 'n2',
    recipient_id: 'u-resident-1',
    village_id: 'v1',
    event_type: 'booking',
    message: 'Suresh Electrician confirmed your service booking for 2026-12-10 10:30 AM.',
    read_status: false,
    timestamp: '2026-12-07T10:00:00Z'
  },
  {
    id: 'n3',
    recipient_id: 'u-provider-1',
    village_id: 'v1',
    event_type: 'booking',
    message: 'New booking request from Ravi Kumar for Electrical & Solar Repair.',
    read_status: true,
    timestamp: '2026-12-06T16:20:00Z'
  }
];
