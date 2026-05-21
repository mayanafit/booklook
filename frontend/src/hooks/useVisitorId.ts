import { useEffect, useState } from 'react'

const VISITOR_ID_KEY = 'booklook_visitor_id'

const generateVisitorId = () => {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
        return `visitor_${crypto.randomUUID()}`
    }

    return `visitor_${Math.random().toString(36).slice(2)}_${Date.now()}`
}

const useVisitorId = () => {
    const [visitorId, setVisitorId] = useState('')

    useEffect(() => {
        if (typeof window === 'undefined') {
            return
        }

        const existingId = window.localStorage.getItem(VISITOR_ID_KEY)
        if (existingId) {
            setVisitorId(existingId)
            return
        }

        const newId = generateVisitorId()
        window.localStorage.setItem(VISITOR_ID_KEY, newId)
        setVisitorId(newId)
    }, [])

    return visitorId
}

export default useVisitorId
