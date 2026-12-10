import type { ReactNode } from 'react'
import { createBrowserRouter } from 'react-router'
import Admin from '../pages/Admin/Admin'
import Home from '../pages/Home/Home'
import ImportDb from '../pages/ImportDb/ImportDb'
import Log from '../pages/Log/Log'
import Login from '../pages/Login/Login'
import Permissions from '../pages/Permissions/Permissions'
import Register from '../pages/Register/Register'
import Report from '../pages/Report/Report'
import RunningReports from '../pages/RunningReports/RunningReports'
import Versions from '../pages/Versions/Versions'
import ProtectedRoute from './ProtectedRoute'

const protectedElement = (element: ReactNode) => (
  <ProtectedRoute>{element}</ProtectedRoute>
)

export const router = createBrowserRouter([
  {
    path: '/',
    element: protectedElement(<Home />),
  },
  {
    path: '/import-bdd',
    element: protectedElement(<ImportDb />),
  },
  {
    path: '/log',
    element: protectedElement(<Log />),
  },
  {
    path: '/droits',
    element: protectedElement(<Permissions />),
  },
  {
    path: '/rapport',
    element: protectedElement(<Report />),
  },
  {
    path: '/rapports-en-cours',
    element: protectedElement(<RunningReports />),
  },
  {
    path: '/versions',
    element: protectedElement(<Versions />),
  },
  {
    path: '/admin',
    element: protectedElement(<Admin />),
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
])
