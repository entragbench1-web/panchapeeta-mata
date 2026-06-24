import type { Devotee, Event, Seva, Room, Donation, Announcement, MediaPost, Complaint, Volunteer, InventoryItem, Pooja, DashboardStats } from '@/types'

export const mockStats: DashboardStats = {
  totalDevotees: 3842,
  todayVisitors: 247,
  totalDonations: 1285000,
  upcomingEvents: 8,
  todayPoojas: 6,
  roomsOccupied: 18,
  volunteersPresent: 34,
  pendingComplaints: 12,
  upcomingFestivals: 3,
}

export const mockDevotees: Devotee[] = [
  { id: '1', name: 'Ramesh Kumar', email: 'ramesh@example.com', mobile: '9876543210', address: 'Bengaluru', dob: '1985-03-15', gender: 'male', gothra: 'Kashyapa', nakshatra: 'Rohini', isVolunteer: true, donationTotal: 25000, visitCount: 48, createdAt: new Date('2020-01-15') },
  { id: '2', name: 'Lakshmi Devi', email: 'lakshmi@example.com', mobile: '9876543211', address: 'Mysuru', dob: '1972-07-22', gender: 'female', gothra: 'Bharadwaja', nakshatra: 'Punarvasu', isVolunteer: false, donationTotal: 50000, visitCount: 120, createdAt: new Date('2018-06-10') },
  { id: '3', name: 'Suresh Rao', email: 'suresh@example.com', mobile: '9876543212', address: 'Hubli', dob: '1990-11-08', gender: 'male', gothra: 'Atri', nakshatra: 'Hasta', isVolunteer: true, donationTotal: 10000, visitCount: 22, createdAt: new Date('2022-03-20') },
  { id: '4', name: 'Priya Sharma', email: 'priya@example.com', mobile: '9876543213', address: 'Chennai', dob: '1988-05-30', gender: 'female', gothra: 'Vasishtha', nakshatra: 'Ashwini', isVolunteer: false, donationTotal: 75000, visitCount: 85, createdAt: new Date('2019-09-05') },
  { id: '5', name: 'Venkatesh Murthy', email: 'venkatesh@example.com', mobile: '9876543214', address: 'Shivamogga', dob: '1965-12-01', gender: 'male', gothra: 'Gautama', nakshatra: 'Mrigashira', isVolunteer: true, donationTotal: 150000, visitCount: 200, createdAt: new Date('2015-01-01') },
  { id: '6', name: 'Meera Patel', email: 'meera@example.com', mobile: '9876543215', address: 'Ahmedabad', dob: '1995-08-14', gender: 'female', gothra: 'Sandilya', nakshatra: 'Uttara', isVolunteer: false, donationTotal: 5000, visitCount: 10, createdAt: new Date('2023-11-20') },
]

export const mockEvents: Event[] = [
  { id: '1', title: 'Guru Jayanti Mahotsava', description: 'Annual celebration of Guru birth anniversary with special poojas and pravachanas.', date: new Date('2026-07-15'), location: 'Main Temple Hall', category: 'Festival', imageURL: '', maxParticipants: 2000, registeredCount: 1450, status: 'upcoming', createdBy: 'admin', createdAt: new Date('2026-06-01') },
  { id: '2', title: 'Navaratri Celebrations', description: 'Nine nights of devotion with special decorations and Devi puja.', date: new Date('2026-10-02'), location: 'Temple Premises', category: 'Festival', imageURL: '', maxParticipants: 5000, registeredCount: 3200, status: 'upcoming', createdBy: 'admin', createdAt: new Date('2026-06-15') },
  { id: '3', title: 'Meditation Retreat', description: '3-day residential meditation camp led by senior monks.', date: new Date('2026-07-25'), location: 'Retreat Center', category: 'Camp', imageURL: '', maxParticipants: 100, registeredCount: 78, status: 'upcoming', createdBy: 'manager', createdAt: new Date('2026-06-10') },
  { id: '4', title: 'Shivaratri Mahotsava', description: 'All-night celebration with continuous abhisheka and devotional singing.', date: new Date('2026-02-26'), location: 'Main Temple', category: 'Festival', imageURL: '', maxParticipants: 10000, registeredCount: 8500, status: 'completed', createdBy: 'admin', createdAt: new Date('2026-01-01') },
]

const DEFAULT_SLOTS = ['6:00 AM', '9:00 AM', '5:00 PM']
export const mockSevas: Seva[] = [
  { id: '1', name: 'Archana', category: 'archana', description: 'Personal archana with your name and nakshatra', price: 51, duration: '15 min', availableDays: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], timeSlots: DEFAULT_SLOTS, maxBookings: 50, isActive: true },
  { id: '2', name: 'Abhisheka', category: 'abhisheka', description: 'Sacred bathing of the deity with milk, honey, and holy water', price: 501, duration: '45 min', availableDays: ['Mon','Wed','Fri','Sun'], timeSlots: DEFAULT_SLOTS, maxBookings: 10, isActive: true },
  { id: '3', name: 'Rudrabhisheka', category: 'rudrabhisheka', description: 'Complete Rudrabhisheka with Vedic chanting', price: 1100, duration: '2 hrs', availableDays: ['Mon','Thu'], timeSlots: DEFAULT_SLOTS, maxBookings: 5, isActive: true },
  { id: '4', name: 'Sahasranama Archana', category: 'archana', description: 'Archana with 1008 names of the deity', price: 251, duration: '1 hr', availableDays: ['Tue','Sat'], timeSlots: DEFAULT_SLOTS, maxBookings: 20, isActive: true },
  { id: '5', name: 'Annadana Seva', category: 'annadana', description: 'Sponsor a meal for pilgrims and devotees', price: 5001, duration: 'Full day', availableDays: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], timeSlots: DEFAULT_SLOTS, maxBookings: 3, isActive: true },
  { id: '6', name: 'Griha Pravesh Homa', category: 'homa', description: 'Special homa for housewarming and new beginnings', price: 3100, duration: '3 hrs', availableDays: ['Tue','Thu','Sat'], timeSlots: DEFAULT_SLOTS, maxBookings: 2, isActive: true },
]

const mkRoom = (r: Partial<Room> & { id: string; roomNumber: string }): Room => ({
  name: '', description: '', beds: 1, roomSize: '', securityDeposit: 0, extraPersonCharge: 0,
  block: '', imageURLs: [], checkInTime: '10:00', checkOutTime: '09:00', maxStayDays: 7,
  cancellationPolicy: '', requiredDocs: [], type: 'standard', capacity: 2, pricePerNight: 300,
  floor: 1, status: 'available', amenities: [],
  ...r,
})
export const mockRooms: Room[] = [
  mkRoom({ id: '1', roomNumber: '101', type: 'standard', capacity: 2, pricePerNight: 300, floor: 1, status: 'available', amenities: ['Fan', 'Attached Bathroom'] }),
  mkRoom({ id: '2', roomNumber: '102', type: 'ac', capacity: 2, pricePerNight: 600, floor: 1, status: 'occupied', amenities: ['AC', 'Attached Bathroom', 'TV'] }),
  mkRoom({ id: '3', roomNumber: '201', type: 'family', capacity: 5, pricePerNight: 900, floor: 2, status: 'available', amenities: ['AC', 'Attached Bathroom', 'TV'] }),
  mkRoom({ id: '4', roomNumber: '301', type: 'vip', capacity: 3, pricePerNight: 2000, floor: 3, status: 'available', amenities: ['AC', 'Attached Bathroom', 'TV', 'WiFi'] }),
  mkRoom({ id: '5', roomNumber: 'D01', type: 'dormitory', capacity: 10, pricePerNight: 150, floor: 0, status: 'available', amenities: ['Drinking Water'] }),
  mkRoom({ id: '6', roomNumber: '103', type: 'standard', capacity: 2, pricePerNight: 300, floor: 1, status: 'maintenance', amenities: ['Fan'] }),
]

export const mockDonations: Donation[] = [
  { id: '1', devoteeId: '1', devoteeName: 'Ramesh Kumar', amount: 10000, type: 'general', paymentMethod: 'upi', receiptNumber: 'RCP001', createdAt: new Date('2026-06-20'), createdBy: 'admin' },
  { id: '2', devoteeId: '2', devoteeName: 'Lakshmi Devi', amount: 25000, type: 'annadana', paymentMethod: 'bank', receiptNumber: 'RCP002', notes: 'For Guru Jayanti annadana', createdAt: new Date('2026-06-19'), createdBy: 'accountant' },
  { id: '3', devoteeName: 'Anonymous', amount: 500, type: 'general', paymentMethod: 'cash', receiptNumber: 'RCP003', createdAt: new Date('2026-06-22'), createdBy: 'priest' },
  { id: '4', devoteeId: '5', devoteeName: 'Venkatesh Murthy', amount: 100000, type: 'construction', paymentMethod: 'bank', receiptNumber: 'RCP004', notes: 'Temple hall construction fund', createdAt: new Date('2026-06-18'), createdBy: 'admin' },
]

export const mockAnnouncements: Announcement[] = [
  { id: '1', title: 'Guru Jayanti Programme Schedule', content: 'The detailed programme schedule for Guru Jayanti Mahotsava (July 15-17) is now available. Registration for prasadam is open.', type: 'festival', publishAt: new Date('2026-06-20'), isPublished: true, sendNotification: true, createdBy: 'admin', createdAt: new Date('2026-06-20') },
  { id: '2', title: 'Library Timing Change', content: 'The spiritual library will now be open from 7 AM to 8 PM on all days. New books on Vedanta and Yoga have been added.', type: 'general', publishAt: new Date('2026-06-15'), isPublished: true, sendNotification: false, createdBy: 'manager', createdAt: new Date('2026-06-15') },
  { id: '3', title: 'Emergency: Water Supply Disruption', content: 'Due to maintenance work, water supply to guest rooms 101-110 will be disrupted on June 25 from 10 AM to 2 PM.', type: 'emergency', publishAt: new Date('2026-06-22'), isPublished: true, sendNotification: true, createdBy: 'manager', createdAt: new Date('2026-06-22') },
]

export const mockMediaPosts: MediaPost[] = [
  { id: '1', title: 'Morning Puja Highlights', description: 'Beautiful morning Rudrabhisheka performed by our head priest with full Vedic rituals.', category: 'activity', mediaURLs: [], likes: 245, createdBy: 'admin', createdAt: new Date('2026-06-22') },
  { id: '2', title: 'Guru Daily Message', description: 'Peace comes from within. Do not seek it without. Today message from our beloved Guru on the importance of inner stillness.', category: 'message', mediaURLs: [], likes: 567, createdBy: 'guru', createdAt: new Date('2026-06-22') },
  { id: '3', title: 'Navaratri Decorations Preview', description: 'A sneak peek at the stunning floral decorations being prepared for the upcoming Navaratri festival.', category: 'festival', mediaURLs: [], likes: 312, createdBy: 'admin', createdAt: new Date('2026-06-21') },
]

export const mockComplaints: Complaint[] = [
  { id: '1', title: 'Room cleanliness issue', description: 'Room 102 was not properly cleaned when we checked in.', category: 'accommodation', type: 'complaint', status: 'under_review', priority: 'medium', submittedBy: 'devotee1', createdAt: new Date('2026-06-21') },
  { id: '2', title: 'Suggestion: Add more seva slots', description: 'Abhisheka seva slots fill up very quickly. Please consider adding more slots on weekends.', category: 'seva', type: 'suggestion', status: 'submitted', priority: 'low', submittedBy: 'devotee2', createdAt: new Date('2026-06-20') },
  { id: '3', title: 'Staff was very helpful', description: 'The reception staff went out of their way to help our elderly parents. Truly grateful.', category: 'staff', type: 'feedback', status: 'closed', priority: 'low', submittedBy: 'devotee3', createdAt: new Date('2026-06-18') },
]

export const mockVolunteers: Volunteer[] = [
  { id: '1', devoteeId: '1', name: 'Ramesh Kumar', department: 'temple', skills: ['Flower arrangement', 'Vedic chanting'], attendanceCount: 45, duties: ['Morning cleanup', 'Flower decoration'], isActive: true, joinedAt: new Date('2021-01-01') },
  { id: '2', devoteeId: '3', name: 'Suresh Rao', department: 'kitchen', skills: ['Cooking', 'Food management'], attendanceCount: 32, duties: ['Prasadam preparation', 'Annadana service'], isActive: true, joinedAt: new Date('2022-06-01') },
  { id: '3', devoteeId: '5', name: 'Venkatesh Murthy', department: 'security', skills: ['Crowd management', 'First aid'], attendanceCount: 80, duties: ['Festival security', 'Parking management'], isActive: true, joinedAt: new Date('2016-01-01') },
]

export const mockInventory: InventoryItem[] = [
  { id: '1', name: 'Jasmine Flowers', category: 'Flowers', quantity: 25, unit: 'kg', minStock: 10, lastPurchaseDate: new Date('2026-06-20'), lastPurchaseQty: 30, pricePerUnit: 200 },
  { id: '2', name: 'Sesame Oil', category: 'Oil', quantity: 45, unit: 'litres', minStock: 20, lastPurchaseDate: new Date('2026-06-18'), lastPurchaseQty: 50, pricePerUnit: 180 },
  { id: '3', name: 'Rice (Basmati)', category: 'Provisions', quantity: 200, unit: 'kg', minStock: 100, lastPurchaseDate: new Date('2026-06-15'), lastPurchaseQty: 250, pricePerUnit: 80 },
  { id: '4', name: 'Camphor', category: 'Pooja Items', quantity: 8, unit: 'kg', minStock: 5, lastPurchaseDate: new Date('2026-06-10'), lastPurchaseQty: 10, pricePerUnit: 600 },
  { id: '5', name: 'Agarbatti', category: 'Pooja Items', quantity: 3, unit: 'boxes', minStock: 5, lastPurchaseDate: new Date('2026-06-01'), lastPurchaseQty: 10, pricePerUnit: 150 },
]

export const mockPoojas: Pooja[] = [
  { id: '1', name: 'Pratah Pooja', time: 'morning', scheduledTime: '06:00 AM', assignedPriests: ['Pt. Shastri'], status: 'completed', date: '2026-06-22' },
  { id: '2', name: 'Madhyahna Pooja', time: 'afternoon', scheduledTime: '12:00 PM', assignedPriests: ['Pt. Iyengar'], status: 'completed', date: '2026-06-22' },
  { id: '3', name: 'Sayam Pooja', time: 'evening', scheduledTime: '06:30 PM', assignedPriests: ['Pt. Shastri', 'Pt. Iyengar'], status: 'pending', date: '2026-06-22' },
  { id: '4', name: 'Nitya Abhisheka', time: 'morning', scheduledTime: '07:30 AM', assignedPriests: ['Pt. Bhat'], status: 'completed', date: '2026-06-22' },
]

export const mockMonthlyDonations = [
  { month: 'Jan', amount: 95000 }, { month: 'Feb', amount: 128000 }, { month: 'Mar', amount: 110000 },
  { month: 'Apr', amount: 95000 }, { month: 'May', amount: 145000 }, { month: 'Jun', amount: 285000 },
]

export const mockVisitorTrends = [
  { month: 'Jan', visitors: 1850 }, { month: 'Feb', visitors: 2100 }, { month: 'Mar', visitors: 2800 },
  { month: 'Apr', visitors: 2200 }, { month: 'May', visitors: 3100 }, { month: 'Jun', visitors: 2750 },
]

export const mockSevaStats = [
  { name: 'Archana', value: 480 }, { name: 'Abhisheka', value: 120 }, { name: 'Rudrabhisheka', value: 45 },
  { name: 'Homa', value: 30 }, { name: 'Annadana', value: 25 }, { name: 'Other', value: 95 },
]
