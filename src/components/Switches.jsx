import { Moon, Sun } from 'lucide-react'
export default function Switches({ prefs }) {
  const { dark, en, t, toggleLanguage, toggleTheme } = prefs
  return (
    <div className="switches">
      <button onClick={toggleLanguage} aria-label={t('Switch to English', 'Ganti ke Bahasa Indonesia')}>
        <span className={!en ? 'chosen' : ''}>ID</span> / <span className={en ? 'chosen' : ''}>EN</span>
      </button>
      <button
        onClick={toggleTheme}
        aria-label={dark ? t('Tema terang', 'Light mode') : t('Tema gelap', 'Dark mode')}
      >
        {dark ? <Sun size={21} /> : <Moon size={20} />}
      </button>
    </div>
  )
}
