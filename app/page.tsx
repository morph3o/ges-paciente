'use client'

import { useState } from 'react'
import { NOTIFICATIONS } from '@/lib/ges/notifications'
import { CURRENT_CASE } from '@/lib/ges/cases'
import { PATHOLOGIES } from '@/lib/ges/pathologies'
import { TopBar } from '@/components/ges/top-bar'
import { BottomNav, type Tab } from '@/components/ges/bottom-nav'
import { HomeView } from '@/components/ges/home-view'
import { NotificationsView } from '@/components/ges/notifications-view'
import { ScheduleView } from '@/components/ges/schedule-view'
import { CenterView } from '@/components/ges/center-view'
import { MileChat } from '@/components/ges/mile-chat'
import type { MileMessage } from '@/lib/mile/types'

function buildWelcomeMessage(): MileMessage {
  const pathology = PATHOLOGIES[CURRENT_CASE.pathologyId]
  return {
    id: 'welcome',
    from: 'mile',
    text: `¡Hola! Soy Mile, tu compañero en tu proceso de ${pathology.name}. Estoy aquí para acompañarte y resolver tus dudas. ¿En qué te ayudo hoy?`,
  }
}

export default function Page() {
  const [tab, setTab] = useState<Tab>('inicio')
  const [notifications, setNotifications] = useState(
    NOTIFICATIONS.filter((n) => n.caseId === CURRENT_CASE.id),
  )
  const [mileMessages, setMileMessages] = useState<MileMessage[]>([buildWelcomeMessage()])

  const unread = notifications.filter((n) => !n.read).length

  const markAllRead = () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))

  const goToTab = (t: Tab) => {
    setTab(t)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-background">
      <TopBar unread={unread} onBell={() => goToTab('alertas')} />

      <main className="flex-1 px-5 pb-6">
        {tab === 'inicio' && <HomeView onGoToSchedule={() => goToTab('agenda')} />}
        {tab === 'agenda' && <ScheduleView />}
        {tab === 'mile' && <MileChat messages={mileMessages} onMessagesChange={setMileMessages} />}
        {tab === 'alertas' && (
          <NotificationsView notifications={notifications} onMarkAllRead={markAllRead} />
        )}
        {tab === 'centro' && <CenterView />}
      </main>

      <BottomNav active={tab} unread={unread} onChange={goToTab} />
    </div>
  )
}
