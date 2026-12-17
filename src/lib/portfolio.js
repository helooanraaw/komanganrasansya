import { useEffect, useState } from 'react'
import { configured, supabase } from './supabase'

import { translate } from './preferences'

export function useCollection(table, en) {
  const [rows, setRows] = useState([])
  useEffect(() => {
    if (!configured) return
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 6000)
    supabase
      .from(table)
      .select('*')
      .order('sort_order')
      .order('created_at')
      .abortSignal(controller.signal)
      .then(({ data, error }) => {
        if (!error && !controller.signal.aborted) setRows(data)
        clearTimeout(timer)
      })
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [table])
  return en ? rows.map((row) => ({ ...translate(row, true), original: row })) : rows
}

export const isVideo = (url) => /\.(mp4|mov|webm|ogg)(\?|$)/i.test(url)
export function projectCover(project) {
  return project?.image_url || ''
}
