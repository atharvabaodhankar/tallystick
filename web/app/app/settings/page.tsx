import { Appearance, PasswordForm, ProfileForm, Sharing, Shortcuts } from '@/components/settings-forms'
import { api, getMe } from '@/lib/api'

export const metadata = { title: 'Settings' }

const sections = [
  ['profile', 'Profile'],
  ['password', 'Password'],
  ['appearance', 'Appearance'],
  ['sharing', 'Sharing'],
  ['keyboard', 'Keyboard'],
] as const

export default async function SettingsPage() {
  const [me, settings] = await Promise.all([getMe(), api<{ shareByDefault: boolean }>('/v1/settings')])
  return (
    <>
      <header className="page-head">
        <h1>Settings</h1>
      </header>
      <div className="settings">
        <nav className="settings-nav" aria-label="Settings sections">
          {sections.map(([id, title]) => (
            <a key={id} href={`#${id}`}>
              {title}
            </a>
          ))}
        </nav>
        <div className="settings-body">
          <section id="profile">
            <h2>Profile</h2>
            <ProfileForm name={me.name ?? ''} email={me.email ?? ''} />
          </section>
          <section id="password">
            <h2>Password</h2>
            <PasswordForm />
          </section>
          <section id="appearance">
            <h2>Appearance</h2>
            <p>Saved on this device.</p>
            <Appearance />
          </section>
          <section id="sharing">
            <h2>Sharing</h2>
            <Sharing initial={settings.shareByDefault} />
          </section>
          <section id="keyboard">
            <h2>Keyboard</h2>
            <Shortcuts />
          </section>
        </div>
      </div>
    </>
  )
}
