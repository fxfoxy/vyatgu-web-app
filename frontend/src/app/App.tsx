import { useEffect, useRef } from 'react'
import { Route, Routes } from 'react-router'

import { useBoardStore } from '@/entities/board'
import { useCardStore } from '@/entities/card'
import { useColumnStore } from '@/entities/column'
import { BoardPage } from '@/pages/board'
import { LoginPage } from '@/pages/login'
import { MainPage } from '@/pages/main'
import { NotFoundPage } from '@/pages/not-found'
import { RegisterPage } from '@/pages/register'
import { useAuth } from '@/shared/lib/auth'
import { Header } from '@/widgets/header'

import { RequireAuth } from './RequireAuth'

export function App() {
  const { user } = useAuth()
  const userId = user?.user_id ?? null
  const previousUserId = useRef<number | null>(null)

  // Смена пользователя (выход/вход) — сбрасываем общий кеш данных.
  useEffect(() => {
    if (previousUserId.current !== null && previousUserId.current !== userId) {
      useBoardStore.getState().reset()
      useColumnStore.getState().reset()
      useCardStore.getState().reset()
    }
    previousUserId.current = userId
  }, [userId])

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-8">
        <Routes>
          <Route element={<RequireAuth />}>
            <Route index element={<MainPage />} />
            <Route path="boards/:boardId" element={<BoardPage />} />
          </Route>

          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-500">
        © 2026 Учебный проект
      </footer>
    </div>
  )
}
