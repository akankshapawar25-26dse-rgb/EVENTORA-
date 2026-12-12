import { API_BASE_URL, API_ENDPOINTS } from '../config/api';

// Backward-compatible API config export. Endpoint definitions live centrally in src/config/api.js.
export const EVENTORA_API_CONFIG = { baseUrl: API_BASE_URL, endpoints: API_ENDPOINTS };

export const EVENTORA_HERO_IMAGES = {
  main: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80',
  host: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
  auth: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80'
};

export const EVENTORA_CATEGORIES = [
  { category_id: 1, name: 'Technology', slug: 'technology', icon: 'bi-cpu', description: 'Developer conferences, AI summits, hackathons & product talks' },
  { category_id: 2, name: 'Music', slug: 'music', icon: 'bi-music-note-beamed', description: 'Live concerts, indie festivals, DJ nights & acoustic sessions' },
  { category_id: 3, name: 'Business', slug: 'business', icon: 'bi-briefcase', description: 'Startup pitch nights, CXO summits & leadership forums' },
  { category_id: 4, name: 'Workshops', slug: 'workshops', icon: 'bi-tools', description: 'Hands-on masterclasses, career bootcamps & skill labs' },
  { category_id: 5, name: 'Comedy', slug: 'comedy', icon: 'bi-mic', description: 'Stand-up specials, improv nights & live comedy clubs' },
  { category_id: 6, name: 'Sports', slug: 'sports', icon: 'bi-trophy', description: 'Championships, marathons, esports & stadium tournaments' },
  { category_id: 7, name: 'Art & Culture', slug: 'art-culture', icon: 'bi-palette', description: 'Design expos, photography walks, theatre & exhibitions' }
];

export const EVENTORA_ORGANIZERS = [
  { organizer_id: 1, user_id: 2, organization_name: 'NexaEvents India', bio: 'Curating large-scale technology summits and developer ecosystems across India.', verified: true, email: 'hello@nexaevents.in' },
  { organizer_id: 2, user_id: 5, organization_name: 'Founders Circle Collective', bio: 'Connecting early-stage founders, operators, and angel investors.', verified: true, email: 'team@founderscircle.in' },
  { organizer_id: 3, user_id: 6, organization_name: 'PulseLive Entertainment', bio: 'Producing unforgettable live music festivals, comedy tours, and cultural experiences.', verified: true, email: 'live@pulselive.co' },
  { organizer_id: 4, user_id: 7, organization_name: 'SkillCraft Academy', bio: 'Industry-led masterclasses, creative workshops, and career cohorts.', verified: true, email: 'workshops@skillcraft.edu' }
];

export const EVENTORA_COUPONS = [
  { coupon_id: 1, code: 'EVENTORA10', discount_percent: 10, max_uses: 500, is_active: true },
  { coupon_id: 2, code: 'STUDENT20', discount_percent: 20, max_uses: 300, is_active: true }
];

export const EVENTORA_EVENTS = [
  {
    event_id: 1,
    organizer_id: 1,
    category: 'Technology',
    venue: 'Jio World Convention Centre',
    city: 'Mumbai',
    title: 'Mumbai Tech Summit 2026',
    image_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    start_datetime: '2026-12-18T09:30:00',
    end_datetime: '2026-12-18T18:30:00',
    status: 'published',
    is_featured: true,
    is_trending: true,
    popularity_score: 98,
    short_description: 'Flagship engineering & cloud architecture summit featuring 40+ CTOs, live product demos, and hands-on workshops.',
    description: 'Join 3,000+ software engineers, engineering managers, and cloud architects at Mumbai Tech Summit 2026. Dive deep into distributed systems, AI-native developer workflows, Kubernetes scaling patterns, and real-world fintech infrastructure case studies.',
    highlights: [
      'Keynotes from 15+ engineering leaders and CTOs',
      'Hands-on Cloud & AI Engineering sandbox labs',
      'Curated startup product showcase and hiring lounge',
      'Official Eventora digital certificate & lunch included'
    ],
    ticket_types: [
      { ticket_type_id: 101, name: 'General Pass', price: 1499, total_quantity: 1200, available_quantity: 280, description: 'Access to all keynote tracks and expo floor' },
      { ticket_type_id: 102, name: 'Pro Workshop Pass', price: 2999, total_quantity: 400, available_quantity: 64, description: 'All-access tracks plus hands-on lab workshops & lunch' },
      { ticket_type_id: 103, name: 'VIP Lounge Pass', price: 4999, total_quantity: 100, available_quantity: 18, description: 'Front-row seating, speaker dinner invite & VIP lounge' }
    ]
  },
  {
    event_id: 2,
    organizer_id: 2,
    category: 'Business',
    venue: '91springboard BKC Hub',
    city: 'Mumbai',
    title: 'Startup Connect Mumbai',
    image_url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
    start_datetime: '2026-12-12T16:00:00',
    end_datetime: '2026-12-12T20:30:00',
    status: 'published',
    is_featured: true,
    is_trending: true,
    popularity_score: 92,
    short_description: 'An evening of live seed-stage pitches, investor office hours, and structured founder networking in BKC.',
    description: 'Startup Connect Mumbai brings together early-stage founders, product builders, and active angel syndicates. Watch 8 vetted startups pitch live on stage, followed by curated 1-on-1 investor feedback circles and networking.',
    highlights: [
      'Live 5-minute pitches before 12 active VC & angel investors',
      'Fireside chat on reaching ₹10 Cr ARR profitably',
      'Structured speed networking by industry vertical'
    ],
    ticket_types: [
      { ticket_type_id: 201, name: 'Founder Entry', price: 699, total_quantity: 250, available_quantity: 45, description: 'Full evening access & networking refreshments' },
      { ticket_type_id: 202, name: 'Pitch Slot + Pass', price: 1999, total_quantity: 30, available_quantity: 6, description: 'Includes 5-minute stage pitch application & 2 passes' }
    ]
  },
  {
    event_id: 3,
    organizer_id: 3,
    category: 'Music',
    venue: 'Mahalaxmi Racecourse Grounds',
    city: 'Mumbai',
    title: 'Music Festival Live',
    image_url: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
    start_datetime: '2026-12-20T17:00:00',
    end_datetime: '2026-12-20T23:30:00',
    status: 'published',
    is_featured: true,
    is_trending: true,
    popularity_score: 99,
    short_description: 'Three open-air stages featuring India’s top indie bands, electronic headliners, artisan food trucks, and light art.',
    description: 'Experience an unforgettable winter evening under the stars at Music Festival Live. Featuring 14 acclaimed artists across Indie Rock, Electronic, and Acoustic stages, paired with gourmet food pop-ups and immersive stage visuals.',
    highlights: [
      '14 live acts across 3 curated sound stages',
      'Cashless RFID wristband entry & artisan food village',
      'Dedicated VIP viewing deck & express bar lanes'
    ],
    ticket_types: [
      { ticket_type_id: 301, name: 'Early Bird Lawn', price: 999, total_quantity: 3000, available_quantity: 420, description: 'General festival lawn access to all 3 stages' },
      { ticket_type_id: 302, name: 'Fanpit Front Stage', price: 2499, total_quantity: 800, available_quantity: 95, description: 'Dedicated standing zone right in front of Main Stage' },
      { ticket_type_id: 303, name: 'Backstage VIP Deck', price: 4499, total_quantity: 200, available_quantity: 24, description: 'Elevated VIP deck, complimentary beverages & express entry' }
    ]
  },
  {
    event_id: 4,
    organizer_id: 1,
    category: 'Technology',
    venue: 'Bengaluru International Exhibition Centre',
    city: 'Bengaluru',
    title: 'AI and Data Science Conference',
    image_url: 'https://images.unsplash.com/photo-1591115765373-5207764f72e7?auto=format&fit=crop&w=1200&q=80',
    start_datetime: '2026-12-27T09:00:00',
    end_datetime: '2026-12-27T18:00:00',
    status: 'published',
    is_featured: true,
    is_trending: true,
    popularity_score: 95,
    short_description: 'Deep-dive technical conference on production LLMs, RAG systems, data pipelines, and responsible AI governance.',
    description: 'Built by practitioners for ML engineers and data scientists. Learn how top product teams evaluate language models, reduce inference latency, and govern enterprise data lakes at petabyte scale.',
    highlights: [
      '20+ technical sessions with live code notebooks',
      'Model evaluation & fine-tuning clinic',
      'Dataset & research poster showcase'
    ],
    ticket_types: [
      { ticket_type_id: 401, name: 'Student / Academic', price: 799, total_quantity: 500, available_quantity: 112, description: 'Valid college ID required at check-in' },
      { ticket_type_id: 402, name: 'Professional Pass', price: 2499, total_quantity: 1200, available_quantity: 310, description: 'Full conference access, meals & session recordings' }
    ]
  },
  {
    event_id: 5,
    organizer_id: 2,
    category: 'Business',
    venue: 'Taj Lands End Ballroom',
    city: 'Mumbai',
    title: 'Business Leadership Summit',
    image_url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
    start_datetime: '2027-01-09T10:00:00',
    end_datetime: '2027-01-09T17:30:00',
    status: 'published',
    is_featured: false,
    is_trending: true,
    popularity_score: 86,
    short_description: 'Executive forum exploring resilient operations, global expansion, and modern organizational leadership.',
    description: 'An invite-grade leadership symposium designed for directors, VPs, and business founders. Participate in Chatham House roundtables on AI adoption in enterprise workflows, talent retention, and capital allocation.',
    highlights: [
      'Executive keynotes & closed-door CXO roundtables',
      '5-star gourmet lunch and networking high tea',
      'Quarterly India Market Outlook report copy'
    ],
    ticket_types: [
      { ticket_type_id: 501, name: 'Executive Delegate', price: 3499, total_quantity: 350, available_quantity: 82, description: 'Full-day summit, dining & roundtable access' },
      { ticket_type_id: 502, name: 'Corporate Table (4 Seats)', price: 11999, total_quantity: 40, available_quantity: 9, description: 'Reserved priority table for 4 team leaders' }
    ]
  },
  {
    event_id: 6,
    organizer_id: 3,
    category: 'Sports',
    venue: 'Jawaharlal Nehru Stadium',
    city: 'New Delhi',
    title: 'National Sports Championship',
    image_url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
    start_datetime: '2027-01-16T15:30:00',
    end_datetime: '2027-01-16T21:00:00',
    status: 'published',
    is_featured: true,
    is_trending: false,
    popularity_score: 89,
    short_description: 'High-energy stadium finals featuring national track & field relays, sprints, and live fan zone experiences.',
    description: 'Cheer on India’s finest track and field athletes under stadium floodlights at the National Sports Championship Finals. Includes interactive fan zones, athlete meet-and-greet booths, and live scoreboard commentary.',
    highlights: [
      'Championship finals across 100m, 400m & 4x100m relays',
      'Interactive sports fan zone & merchandise arena',
      'Digital QR turnstile entry for zero-queue stadium access'
    ],
    ticket_types: [
      { ticket_type_id: 601, name: 'East Stand Ticket', price: 399, total_quantity: 5000, available_quantity: 1450, description: 'Reserved seating in East Stand' },
      { ticket_type_id: 602, name: 'Club Pavilion Seat', price: 1299, total_quantity: 1000, available_quantity: 215, description: 'Shaded central pavilion view with refreshment voucher' }
    ]
  },
  {
    event_id: 7,
    organizer_id: 4,
    category: 'Workshops',
    venue: 'Kala Ghoda Art Loft',
    city: 'Mumbai',
    title: 'Photography Workshop',
    image_url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
    start_datetime: '2026-12-13T07:30:00',
    end_datetime: '2026-12-13T12:30:00',
    status: 'published',
    is_featured: false,
    is_trending: false,
    popularity_score: 79,
    short_description: 'Guided heritage street walk and natural-light portrait photography workshop in iconic Kala Ghoda.',
    description: 'Master framing, exposure triangles, and candid street storytelling with award-winning documentary photographers. Starts with a golden-hour photo walk in Fort & Kala Ghoda, followed by live Lightroom editing critiques at the studio.',
    highlights: [
      'Small-group mentorship (capped at 25 participants)',
      'Golden-hour street walk + studio portrait lighting demo',
      'Live photo critique & custom Lightroom preset pack'
    ],
    ticket_types: [
      { ticket_type_id: 701, name: 'Workshop Seat', price: 899, total_quantity: 40, available_quantity: 11, description: 'Includes walk, studio session & coffee' }
    ]
  },
  {
    event_id: 8,
    organizer_id: 4,
    category: 'Workshops',
    venue: 'T-Hub Phase 2 Auditorium',
    city: 'Hyderabad',
    title: 'Digital Marketing Masterclass',
    image_url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80',
    start_datetime: '2026-12-22T10:30:00',
    end_datetime: '2026-12-22T16:30:00',
    status: 'published',
    is_featured: false,
    is_trending: true,
    popularity_score: 84,
    short_description: 'Actionable full-day bootcamp covering performance ads, technical SEO, creator funnels, and retention analytics.',
    description: 'Move beyond vanity metrics. In this practical full-day workshop, growth marketers break down real D2C and SaaS acquisition playbooks, GA4 attribution models, and high-converting landing page copywriting.',
    highlights: [
      'Live ad campaign teardown & budget allocation templates',
      'Hands-on SEO audit checklist & content calendar kit',
      'Completion certificate & post-event Q&A community'
    ],
    ticket_types: [
      { ticket_type_id: 801, name: 'Learner Pass', price: 599, total_quantity: 300, available_quantity: 74, description: 'Full-day bootcamp & digital workbook' },
      { ticket_type_id: 802, name: '1-on-1 Audit Bundle', price: 1499, total_quantity: 50, available_quantity: 14, description: 'Includes 20-min brand/website growth audit' }
    ]
  },
  {
    event_id: 9,
    organizer_id: 1,
    category: 'Technology',
    venue: 'COEP Technological Campus',
    city: 'Pune',
    title: 'College Innovation Fest',
    image_url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    start_datetime: '2027-01-23T09:00:00',
    end_datetime: '2027-01-24T17:00:00',
    status: 'published',
    is_featured: true,
    is_trending: false,
    popularity_score: 91,
    short_description: '48-hour inter-collegiate hackathon, robotics arena, and student software engineering project expo.',
    description: 'Pune’s premier student innovation festival! Compete across Web, IoT, and AI tracks for ₹3,00,000 in prizes, showcase your final-year engineering capstone, and interview with fast-growing tech recruiters.',
    highlights: [
      '24-hour flagship hackathon with industry mentors',
      'Hardware robotics battle & drone obstacle arena',
      'Free entry for registered student visitors'
    ],
    ticket_types: [
      { ticket_type_id: 901, name: 'Visitor Pass (Free)', price: 0, total_quantity: 1500, available_quantity: 620, description: 'Free access to Project Expo & tech talks' },
      { ticket_type_id: 902, name: 'Hackathon Team Ticket', price: 400, total_quantity: 200, available_quantity: 38, description: 'Per-participant hackathon kit, meals & swag' }
    ]
  },
  {
    event_id: 10,
    organizer_id: 2,
    category: 'Business',
    venue: 'WeWork Galaxy Forum',
    city: 'Bengaluru',
    title: 'Entrepreneurship Meetup',
    image_url: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1200&q=80',
    start_datetime: '2026-12-15T18:00:00',
    end_datetime: '2026-12-15T21:00:00',
    status: 'published',
    is_featured: false,
    is_trending: false,
    popularity_score: 77,
    short_description: 'Evening community meetup for aspiring founders, indie hackers, and early product builders in Bengaluru.',
    description: 'Looking for a technical co-founder or feedback on your MVP? Join 180+ builders at WeWork Galaxy for candid founder stories, live product demos, and informal coffee networking.',
    highlights: [
      '3 zero-to-one founder lightning talks',
      'Open-mic 60-second idea & co-founder pitches',
      'Complimentary specialty coffee & snacks'
    ],
    ticket_types: [
      { ticket_type_id: 1001, name: 'Community Pass', price: 299, total_quantity: 200, available_quantity: 52, description: 'General entry & refreshments' }
    ]
  },
  {
    event_id: 11,
    organizer_id: 4,
    category: 'Art & Culture',
    venue: 'Nehru Centre Exhibition Hall',
    city: 'Mumbai',
    title: 'Design and Creative Expo',
    image_url: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1200&q=80',
    start_datetime: '2027-02-06T11:00:00',
    end_datetime: '2027-02-06T19:00:00',
    status: 'published',
    is_featured: false,
    is_trending: true,
    popularity_score: 88,
    short_description: 'Celebration of UI/UX design systems, motion craft, independent illustrators, and studio portfolio reviews.',
    description: 'Design and Creative Expo unites product designers, typographers, 3D motion artists, and design leaders. Explore 60+ indie creator booths, attend design-system workshops, and book live 1-on-1 portfolio reviews.',
    highlights: [
      '60+ curated indie design & print studio stalls',
      'UI/UX portfolio review clinic with design leads',
      'Live typography & Figma component architecture talks'
    ],
    ticket_types: [
      { ticket_type_id: 1101, name: 'Expo Day Pass', price: 499, total_quantity: 900, available_quantity: 270, description: 'Full access to exhibition floor & main stage talks' },
      { ticket_type_id: 1102, name: 'Creator + Portfolio Review', price: 1199, total_quantity: 120, available_quantity: 29, description: 'Includes scheduled 1-on-1 portfolio critique' }
    ]
  },
  {
    event_id: 12,
    organizer_id: 3,
    category: 'Comedy',
    venue: 'The Habitat Comedy Club',
    city: 'Mumbai',
    title: 'Saturday Stand-Up Comedy Night',
    image_url: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=1200&q=80',
    start_datetime: '2026-12-19T20:00:00',
    end_datetime: '2026-12-19T22:15:00',
    status: 'published',
    is_featured: true,
    is_trending: true,
    popularity_score: 93,
    short_description: 'An intimate evening of sharp observational stand-up, crowd work, and surprise headliner sets.',
    description: 'Unwind this Saturday with five of India’s sharpest touring comedians testing brand-new hour material alongside fan-favorite crowd-work bits at The Habitat.',
    highlights: [
      '5 curated comics including 2 surprise headliners',
      'Intimate acoustic club seating with table service',
      'Doors open 30 minutes prior for refreshments'
    ],
    ticket_types: [
      { ticket_type_id: 1201, name: 'Standard Club Seat', price: 499, total_quantity: 140, available_quantity: 32, description: 'Unreserved club seating' },
      { ticket_type_id: 1202, name: 'Front Row Table (2 Seats)', price: 1299, total_quantity: 20, available_quantity: 5, description: 'Priority front-row table for two' }
    ]
  }
];

export const EVENTORA_DEMO_USERS = [
  { user_id: 1, full_name: 'Aarav Sharma', email: 'customer@eventora.com', phone: '+91 98201 44510', role: 'customer', city: 'Mumbai', is_active: true, created_at: '2026-08-14' },
  { user_id: 2, full_name: 'Priya Nair', email: 'organizer@eventora.com', phone: '+91 98450 77231', role: 'organizer', organization_name: 'NexaEvents India', city: 'Mumbai', is_active: true, created_at: '2026-06-03' },
  { user_id: 3, full_name: 'Rohan Deshmukh', email: 'admin@eventora.com', phone: '+91 99001 11209', role: 'admin', city: 'Bengaluru', is_active: true, created_at: '2026-01-10' },
  { user_id: 4, full_name: 'Sneha Kulkarni', email: 'sneha.k@example.in', phone: '+91 97654 22108', role: 'customer', city: 'Pune', is_active: true, created_at: '2026-09-22' },
  { user_id: 5, full_name: 'Vikram Mehta', email: 'vikram@founderscircle.in', phone: '+91 98112 66400', role: 'organizer', organization_name: 'Founders Circle Collective', city: 'Mumbai', is_active: true, created_at: '2026-07-19' },
  { user_id: 6, full_name: 'Ananya Verma', email: 'ananya@pulselive.co', phone: '+91 98220 99314', role: 'organizer', organization_name: 'PulseLive Entertainment', city: 'New Delhi', is_active: true, created_at: '2026-05-11' }
];

export const EVENTORA_INITIAL_BOOKINGS = [
  {
    booking_id: 5001,
    booking_reference: 'EVT-2026-8841',
    user_id: 1,
    customer_name: 'Aarav Sharma',
    customer_email: 'customer@eventora.com',
    event_id: 1,
    event_title: 'Mumbai Tech Summit 2026',
    event_date: '2026-12-18T09:30:00',
    venue: 'Jio World Convention Centre, Mumbai',
    ticket_type_name: 'Pro Workshop Pass',
    quantity: 1,
    unit_price: 2999,
    discount_amount: 0,
    final_amount: 2999,
    status: 'confirmed',
    payment_method: 'UPI',
    checked_in: false,
    booked_at: '2026-11-28T14:22:00'
  },
  {
    booking_id: 5002,
    booking_reference: 'EVT-2026-7912',
    user_id: 1,
    customer_name: 'Aarav Sharma',
    customer_email: 'customer@eventora.com',
    event_id: 3,
    event_title: 'Music Festival Live',
    event_date: '2026-12-20T17:00:00',
    venue: 'Mahalaxmi Racecourse Grounds, Mumbai',
    ticket_type_name: 'Early Bird Lawn',
    quantity: 2,
    unit_price: 999,
    discount_amount: 200,
    final_amount: 1798,
    status: 'confirmed',
    payment_method: 'Card',
    checked_in: false,
    booked_at: '2026-12-01T18:10:00'
  },
  {
    booking_id: 5003,
    booking_reference: 'EVT-2026-6104',
    user_id: 1,
    customer_name: 'Aarav Sharma',
    customer_email: 'customer@eventora.com',
    event_id: 8,
    event_title: 'Digital Marketing Masterclass',
    event_date: '2026-10-14T10:30:00',
    venue: 'T-Hub Phase 2 Auditorium, Hyderabad',
    ticket_type_name: 'Learner Pass',
    quantity: 1,
    unit_price: 599,
    discount_amount: 0,
    final_amount: 599,
    status: 'confirmed',
    payment_method: 'NetBanking',
    checked_in: true,
    booked_at: '2026-10-02T09:15:00'
  },
  {
    booking_id: 5004,
    booking_reference: 'EVT-2026-8905',
    user_id: 4,
    customer_name: 'Sneha Kulkarni',
    customer_email: 'sneha.k@example.in',
    event_id: 4,
    event_title: 'AI and Data Science Conference',
    event_date: '2026-12-27T09:00:00',
    venue: 'Bengaluru International Exhibition Centre, Bengaluru',
    ticket_type_name: 'Professional Pass',
    quantity: 2,
    unit_price: 2499,
    discount_amount: 500,
    final_amount: 4498,
    status: 'confirmed',
    payment_method: 'UPI',
    checked_in: false,
    booked_at: '2026-12-03T11:45:00'
  },
  {
    booking_id: 5005,
    booking_reference: 'EVT-2026-8920',
    user_id: 4,
    customer_name: 'Sneha Kulkarni',
    customer_email: 'sneha.k@example.in',
    event_id: 9,
    event_title: 'College Innovation Fest',
    event_date: '2027-01-23T09:00:00',
    venue: 'COEP Technological Campus, Pune',
    ticket_type_name: 'Hackathon Team Ticket',
    quantity: 3,
    unit_price: 400,
    discount_amount: 0,
    final_amount: 1200,
    status: 'confirmed',
    payment_method: 'UPI',
    checked_in: false,
    booked_at: '2026-12-05T16:30:00'
  }
];

export const EVENTORA_TESTIMONIALS = [
  {
    name: 'Kabir Malhotra',
    role: 'Product Designer, Mumbai',
    quote: 'Finding curated tech and design events used to take hours across multiple sites. Eventora makes discovery and ticket booking effortless.',
    rating: 5
  },
  {
    name: 'Priya Nair',
    role: 'Lead Organizer, NexaEvents India',
    quote: 'Managing ticket tiers, tracking live attendee check-ins, and watching sales analytics in one clean dashboard saved our team days of manual work.',
    rating: 5
  },
  {
    name: 'Meera Iyer',
    role: 'Engineering Student, Pune',
    quote: 'Booked our entire hackathon squad in under two minutes with the student coupon. Instant digital passes and reminders are super helpful.',
    rating: 5
  }
];

export const EVENTORA_ACTIVITY_LOGS = [
  { time: '12 mins ago', actor: 'Priya Nair (Organizer)', action: 'Updated ticket inventory for Mumbai Tech Summit 2026' },
  { time: '48 mins ago', actor: 'Sneha Kulkarni (Customer)', action: 'Booked 3 Hackathon Team Tickets for College Innovation Fest' },
  { time: '2 hours ago', actor: 'Vikram Mehta (Organizer)', action: 'Published Startup Connect Mumbai schedule updates' },
  { time: '5 hours ago', actor: 'Admin System', action: 'Verified organizer profile for PulseLive Entertainment' },
  { time: '1 day ago', actor: 'Aarav Sharma (Customer)', action: 'Saved AI and Data Science Conference to wishlist' }
];
