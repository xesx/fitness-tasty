import './AccountNavigation.css'

const home = import.meta.env.BASE_URL
const sections = [
  { path: 'profile', label: 'Профайл' },
  { path: 'diary', label: 'Дневник' },
] as const

type Section = (typeof sections)[number]['path']
type AccountLinksProps = { current?: Section; onNavigate?: () => void }

export function AccountLinks({ current, onNavigate }: AccountLinksProps) {
  return (
    <>
      {sections.map(({ path, label }) => (
        <li key={path}>
          <a
            href={`${home}${path}/`}
            aria-current={current === path ? 'page' : undefined}
            onClick={onNavigate}
          >
            {label}
          </a>
        </li>
      ))}
      <li>
        <button type="button" disabled>
          Прогресс
        </button>
      </li>
    </>
  )
}

export function AccountHeader({ current }: { current: Section }) {
  return (
    <header className={`account-header account-header--${current}`}>
      <div className="container">
        <a className="account-header__brand" href={home}>
          Анна Алехина
        </a>
        <nav aria-label="Личный кабинет">
          <ul>
            <AccountLinks current={current} />
          </ul>
        </nav>
        <a href={home}>На главную</a>
      </div>
    </header>
  )
}
