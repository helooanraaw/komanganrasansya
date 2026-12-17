import { useState, useEffect } from 'react'

export function usePreferences() {
  const [en, setEnglish] = useState(() => localStorage.getItem('language') === 'en')
  const [dark, setDark] = useState(
    () =>
      (localStorage.getItem('theme') ??
        (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark',
  )
  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'id'
    localStorage.setItem('language', document.documentElement.lang)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
    document.title = en ? 'Komang Anrasansya — Portfolio' : 'Komang Anrasansya — Portofolio'
  }, [en, dark])
  return {
    dark,
    en,
    t: (id, english) => (en ? english : id),
    toggleLanguage: () => setEnglish(!en),
    toggleTheme: () => setDark(!dark),
  }
}

export function translate(row, en) {
  if (!en || !row?.en) return row
  const result = { ...row }
  for (const field of [
    'title',
    'role',
    'description',
    'long_description',
    'organization',
    'period',
    'intro',
    'bio',
  ]) {
    if (typeof row.en[field] === 'string' && row.en[field].trim()) result[field] = row.en[field]
  }
  return result
}
