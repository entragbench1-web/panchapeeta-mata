export type UserRole = 'super_admin' | 'admin' | 'guru' | 'manager' | 'priest' | 'volunteer' | 'accountant' | 'devotee'

export interface User {
  uid: string
  email: string
  displayName: string
  photoURL?: string
  role: UserRole
  phone?: string
  createdAt: Date
  emailVerified: boolean
}

export interface Devotee {
  id: string
  name: string
  email: string
  mobile: string
  address: string
  dob: string
  gender: 'male' | 'female' | 'other'
  photoURL?: string
  gothra?: string
  nakshatra?: string
  isVolunteer: boolean
  donationTotal: number
  visitCount: number
  createdAt: Date
}

export interface Event {
  id: string
  title: string
  description: string
  date: Date
  endDate?: Date
  location: string
  category: string
  imageURL?: string
  maxParticipants?: number
  registeredCount: number
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
  createdBy: string
  createdAt: Date
}

export interface SevaFamilyMember {
  name: string
  gothra: string
  raashi: string
  nakshatra: string
}

export interface Seva {
  id: string
  name: string
  category: 'archana' | 'abhisheka' | 'rudrabhisheka' | 'homa' | 'annadana' | 'festival' | 'other'
  description: string
  price: number
  duration: string
  availableDays: string[]
  timeSlots: string[]
  maxBookings: number
  imageURL?: string
  isActive: boolean
}

export interface SevaBooking {
  id: string
  sevaId: string
  sevaName: string
  devoteeId: string
  devoteeName: string
  gothra: string
  raashi: string
  nakshatra: string
  familyMembers: SevaFamilyMember[]
  date: string
  slot: string
  purpose: string
  amount: number
  status: 'pending' | 'approved' | 'completed' | 'cancelled'
  paymentStatus: 'pending' | 'paid' | 'refunded'
  createdAt: Date
}

export interface Room {
  id: string
  roomNumber: string
  name: string
  type: 'standard' | 'ac' | 'family' | 'dormitory' | 'vip' | 'guest_house' | 'marriage_hall' | 'cottage'
  description: string
  capacity: number
  beds: number
  roomSize: string
  pricePerNight: number
  securityDeposit: number
  extraPersonCharge: number
  floor: number
  block: string
  status: 'available' | 'occupied' | 'maintenance' | 'cleaning'
  amenities: string[]
  imageURLs: string[]
  checkInTime: string
  checkOutTime: string
  maxStayDays: number
  cancellationPolicy: string
  requiredDocs: string[]
  createdAt?: Date
}

export interface RoomBooking {
  id: string
  roomId: string
  roomNumber: string
  roomName: string
  guestName: string
  guestMobile: string
  guestEmail: string
  idProofType: string
  idProofNumber: string
  numGuests: number
  checkIn: string
  checkOut: string
  purpose: string
  totalAmount: number
  securityDeposit: number
  status: 'pending' | 'approved' | 'checked_in' | 'checked_out' | 'cancelled'
  paymentStatus: 'pending' | 'paid' | 'refunded'
  transactionId: string
  createdAt: Date
}

export interface Donation {
  id: string
  devoteeId?: string
  devoteeName: string
  amount: number
  type: 'general' | 'annadana' | 'construction' | 'goshala' | 'education' | 'medical' | 'festival'
  paymentMethod: 'upi' | 'cash' | 'bank' | 'razorpay'
  receiptNumber: string
  notes?: string
  createdAt: Date
  createdBy: string
}

export interface Announcement {
  id: string
  title: string
  content: string
  type: 'general' | 'festival' | 'emergency'
  publishAt: Date
  expiresAt?: Date
  isPublished: boolean
  sendNotification: boolean
  createdBy: string
  createdAt: Date
}

export interface MediaPost {
  id: string
  title: string
  description: string
  category: 'activity' | 'photo' | 'video' | 'message' | 'festival' | 'announcement'
  mediaURLs: string[]
  videoURL?: string
  likes: number
  isLive?: boolean
  location?: string
  createdBy: string
  createdAt: Date
}

export interface Complaint {
  id: string
  title: string
  description: string
  category: 'accommodation' | 'seva' | 'donation' | 'staff' | 'cleanliness' | 'website' | 'other'
  type: 'complaint' | 'suggestion' | 'feedback'
  status: 'submitted' | 'under_review' | 'assigned' | 'resolved' | 'closed'
  priority: 'low' | 'medium' | 'high'
  submittedBy: string
  assignedTo?: string
  resolvedAt?: Date
  createdAt: Date
}

export interface Volunteer {
  id: string
  devoteeId: string
  name: string
  department: 'temple' | 'kitchen' | 'reception' | 'parking' | 'medical' | 'security' | 'library'
  skills: string[]
  attendanceCount: number
  duties: string[]
  isActive: boolean
  joinedAt: Date
}

export interface InventoryItem {
  id: string
  name: string
  category: string
  quantity: number
  unit: string
  minStock: number
  supplier?: string
  lastPurchaseDate?: Date
  lastPurchaseQty?: number
  pricePerUnit?: number
}

export interface Pooja {
  id: string
  name: string
  time: 'morning' | 'afternoon' | 'evening'
  scheduledTime: string
  assignedPriests: string[]
  status: 'pending' | 'completed' | 'cancelled'
  date: string
  notes?: string
}

export interface DashboardStats {
  totalDevotees: number
  todayVisitors: number
  totalDonations: number
  upcomingEvents: number
  todayPoojas: number
  roomsOccupied: number
  volunteersPresent: number
  pendingComplaints: number
  upcomingFestivals: number
}
