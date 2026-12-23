import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from '@/store'
import Layout from '@/pages/_layout'
import Login from '@/pages/Login'
import Signup from '@/pages/Signup'
import Lobby from '@/pages/Lobby'
import Game from '@/pages/Game'

function AuthInit() {
  const { loadFromStorage } = useAuthStore()
  useEffect(() => {
    loadFromStorage()
  }, [loadFromStorage])
  return null
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Login /> },
      { path: 'login', element: <Login /> },
      { path: 'signup', element: <Signup /> },
      { path: 'lobby', element: <Lobby /> },
      { path: 'game/:id', element: <Game /> },
    ],
  },
  { path: '/auth-callback', element: <AuthInit /> },
])

export default function App() {
  return <RouterProvider router={router} />
}
