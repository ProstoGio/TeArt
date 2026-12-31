import { Suspense } from 'react'
import { AdminShell, SetupNotice } from '@/components/admin/AdminShell'
import { AdminsManager } from '@/components/admin/AdminsManager'
import { InfoForm } from '@/components/admin/InfoForm'
import { AdminLoading } from '@/components/admin/Loading'
import { MessagesManager } from '@/components/admin/MessagesManager'
import { WorksManager } from '@/components/admin/WorksManager'
import { readAdmins } from '@/lib/server/admins'
import { demoMode } from '@/lib/server/firebase'
import { readMessages, readSettings, readTopics, readWorks } from '@/lib/server/records'
import { adminContext } from '@/lib/server/session'

/** The whole admin is this one page; the tabs switch in the browser (see AdminTabs). */
export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Admin />
    </Suspense>
  )
}

async function Admin() {
  const ctx = await adminContext()
  if (ctx.state === 'setup') return <SetupNotice lang={ctx.lang} />
  const [works, topics, messages, settings, admins] = await Promise.all([readWorks(), readTopics(), readMessages(), readSettings(), readAdmins()])
  return (
    <AdminShell
      lang={ctx.lang}
      admin={ctx.admin}
      demo={demoMode()}
      unread={messages.filter((m) => m.status === 'new').length}
      panels={{
        works: <WorksManager works={works} topics={topics} />,
        messages: <MessagesManager messages={messages} works={works} />,
        info: <InfoForm settings={settings} />,
        admins: <AdminsManager admins={admins} myUid={ctx.admin.uid} />,
      }}
    />
  )
}
