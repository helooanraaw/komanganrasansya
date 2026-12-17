import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import {
  createBrowserRouter,
  createRoutesFromElements,
  RouterProvider,
  Outlet,
  Route,
  useLocation,
  useNavigationType,
} from 'react-router-dom'

import Gallery from './pages/Gallery'
import Home from './pages/Home'
import ProjectDetail from './pages/ProjectDetail'
import Login from './pages/Login'
import ProtectedRoute from './components/layout/ProtectedRoute'
import AdminLayout from './components/layout/AdminLayout'
const MusicManager = lazy(() => import('./pages/admin/MusicManager'))
const TextManager = lazy(() => import('./pages/admin/TextManager'))
const CollectionManager = lazy(() => import('./pages/admin/CollectionManager'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const ProjectsManager = lazy(() => import('./pages/admin/ProjectsManager'))
const ExperiencesManager = lazy(() => import('./pages/admin/ExperiencesManager'))
const SkillsManager = lazy(() => import('./pages/admin/SkillsManager'))
const ProfileImagesManager = lazy(() => import('./pages/admin/ProfileImagesManager'))

// Utility component to handle scroll behavior
function ScrollToTop() {
  const { key, hash, pathname } = useLocation()
  const navType = useNavigationType()

  useEffect(() => {
    const existing = document.querySelector('link[rel="canonical"]')
    if (pathname.startsWith('/admin')) {
      existing?.remove()
      return
    }
    const link = existing || document.createElement('link')
    link.rel = 'canonical'
    link.href = 'https://anrasansya.my.id' + pathname
    if (!existing) document.head.appendChild(link)
  }, [pathname])

  useLayoutEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
      return
    }
    if (navType === 'POP') return

    // Untuk navigasi baru (PUSH atau REPLACE), reset ke paling atas.
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [key, navType, hash])

  return null
}

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route
      element={
        <>
          <ScrollToTop />
          <Suspense fallback={<p role="status">Memuat…</p>}>
            <Outlet />
          </Suspense>
        </>
      }
    >
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/project/:id" element={<ProjectDetail />} />

      {/* Auth */}
      <Route path="/admin/login" element={<Login />} />

      {/* Admin (Protected) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="profile" element={<TextManager />} />
        <Route path="music" element={<MusicManager />} />
        <Route path="gallery" element={<CollectionManager key="gallery" table="gallery" />} />
        <Route
          path="achievements"
          element={<CollectionManager key="achievements" table="achievements" />}
        />
        <Route path="projects" element={<ProjectsManager />} />
        <Route path="experience" element={<ExperiencesManager />} />
        <Route path="skills" element={<SkillsManager />} />
        <Route path="profile-images" element={<ProfileImagesManager />} />
      </Route>
    </Route>,
  ),
)

export default function App() {
  return <RouterProvider router={router} />
}
