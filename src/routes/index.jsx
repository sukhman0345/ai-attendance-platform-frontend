import { lazy, Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { RequireAuth } from '@/components/auth/RequireAuth'
import { Skeleton } from '@/components/ui/misc'
import { AppLayout } from '@/layouts/AppLayout'

const page = (load) => {
  const Component = lazy(load)
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <Component />
    </Suspense>
  )
}

const appRoutes = [
  { index: true, element: page(() => import('@/pages/DashboardPage')), handle: { title: 'Dashboard' } },
  { path: 'students', element: page(() => import('@/pages/StudentsPage')), handle: { title: 'Students' } },
  { path: 'students/:id', element: page(() => import('@/pages/StudentDetailPage')), handle: { title: 'Student profile' } },
  { path: 'teachers', element: page(() => import('@/pages/TeachersPage')), handle: { title: 'Teachers' } },
  { path: 'teachers/:id', element: page(() => import('@/pages/TeacherDetailPage')), handle: { title: 'Teacher profile' } },
  { path: 'classes', element: page(() => import('@/pages/ClassesPage')), handle: { title: 'Classes' } },
  { path: 'classes/:id', element: page(() => import('@/pages/ClassDetailPage')), handle: { title: 'Class' } },
  { path: 'attendance', element: page(() => import('@/pages/AttendancePage')), handle: { title: 'Attendance' } },
  { path: 'attendance/warnings', element: page(() => import('@/pages/ParentWarningsPage')), handle: { title: 'Parent warnings' } },
  { path: 'fees', element: page(() => import('@/pages/FeesPage')), handle: { title: 'Fees & Payments' } },
  { path: 'examinations', element: page(() => import('@/pages/ExaminationsPage')), handle: { title: 'Examinations' } },
  { path: 'results', element: page(() => import('@/pages/ResultsPage')), handle: { title: 'Results' } },
  { path: 'timetable', element: page(() => import('@/pages/TimetablePage')), handle: { title: 'Timetable' } },
  { path: 'reports', element: page(() => import('@/pages/ReportsPage')), handle: { title: 'Reports' } },
  { path: 'feedback', element: page(() => import('@/pages/FeedbackPage')), handle: { title: 'Feedback' } },
  { path: 'settings', element: page(() => import('@/pages/SettingsPage')), handle: { title: 'Settings' } },
  { path: '*', element: page(() => import('@/pages/NotFoundPage')), handle: { title: 'Not found' } },
]

export const router = createBrowserRouter([
  { path: 'login', element: page(() => import('@/pages/LoginPage')) },
  // Everything else needs a signed-in user.
  { element: <RequireAuth />, children: [{ element: <AppLayout />, children: appRoutes }] },
])
