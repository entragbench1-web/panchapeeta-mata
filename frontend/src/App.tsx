import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '@/features/auth/AuthContext'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { AppLayout } from '@/layouts/AppLayout'

const HomePage = lazy(() => import('@/features/home/HomePage'))
const PanchapeetasPage = lazy(() => import('@/features/home/PanchapeetasPage'))
const VeerashaivePage = lazy(() => import('@/features/home/VeerashaivePage'))
const LoginPage = lazy(() => import('@/features/auth/LoginPage'))
const RegisterPage = lazy(() => import('@/features/auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('@/features/auth/ForgotPasswordPage'))

const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'))
const DevoteesPage = lazy(() => import('@/features/devotees/DevoteesPage'))
const GuruPage = lazy(() => import('@/features/guru/GuruPage'))
const SevaPage = lazy(() => import('@/features/seva/SevaPage'))
const AccommodationPage = lazy(() => import('@/features/accommodation/AccommodationPage'))
const DonationsPage = lazy(() => import('@/features/donations/DonationsPage'))
const EventsPage = lazy(() => import('@/features/events/EventsPage'))
const PoojasPage = lazy(() => import('@/features/poojas/PoojasPage'))
const MediaPage = lazy(() => import('@/features/media/MediaPage'))
const AnnouncementsPage = lazy(() => import('@/features/announcements/AnnouncementsPage'))
const VolunteersPage = lazy(() => import('@/features/volunteers/VolunteersPage'))
const InventoryPage = lazy(() => import('@/features/inventory/InventoryPage'))
const LibraryPage = lazy(() => import('@/features/library/LibraryPage'))
const CoursesPage = lazy(() => import('@/features/courses/CoursesPage'))
const ComplaintsPage = lazy(() => import('@/features/complaints/ComplaintsPage'))
const ReportsPage = lazy(() => import('@/features/reports/ReportsPage'))
const NotificationsPage = lazy(() => import('@/features/notifications/NotificationsPage'))
const AIPage = lazy(() => import('@/features/ai/AIPage'))
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'))
const ProfilePage = lazy(() => import('@/features/profile/ProfilePage'))

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 60 * 5, retry: 1 } },
})

function PageLoader() {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/devotees" element={<DevoteesPage />} />
                  <Route path="/guru/*" element={<GuruPage />} />
                  <Route path="/seva" element={<SevaPage />} />
                  <Route path="/accommodation" element={<AccommodationPage />} />
                  <Route path="/donations" element={<DonationsPage />} />
                  <Route path="/events" element={<EventsPage />} />
                  <Route path="/poojas" element={<PoojasPage />} />
                  <Route path="/media" element={<MediaPage />} />
                  <Route path="/announcements" element={<AnnouncementsPage />} />
                  <Route path="/volunteers" element={<VolunteersPage />} />
                  <Route path="/inventory" element={<InventoryPage />} />
                  <Route path="/library" element={<LibraryPage />} />
                  <Route path="/courses" element={<CoursesPage />} />
                  <Route path="/complaints" element={<ComplaintsPage />} />
                  <Route path="/reports" element={<ReportsPage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/ai" element={<AIPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Route>
              </Route>

              <Route path="/" element={<HomePage />} />
              <Route path="/panchapeetas" element={<PanchapeetasPage />} />
              <Route path="/veerashaiva" element={<VeerashaivePage />} />
            </Routes>
          </Suspense>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'hsl(var(--card))',
                color: 'hsl(var(--card-foreground))',
                border: '1px solid hsl(var(--border))',
                fontSize: '14px',
              },
            }}
          />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
