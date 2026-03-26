import { useState, useCallback } from 'react'

let nid = 0

export function useNotify() {
  const [notifs, setNotifs] = useState([])

  const notify = useCallback((msg, type = 'info', ms = 3500) => {
    const id = ++nid
    setNotifs(n => [...n, { id, msg, type }])
    setTimeout(() => setNotifs(n => n.filter(x => x.id !== id)), ms)
  }, [])

  return { notifs, notify }
}
