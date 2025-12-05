'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

function getCookie(name: string) {
  const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]+)'))
  return m ? decodeURIComponent(m[1]) : ''
}

export default function Home() {
  const router = useRouter()
  useEffect(() => {
    const token = getCookie('token')
    const role = getCookie('role')
    if (!token || !role) {
      router.replace('/login')
      return
    }
    router.replace(`/${role.toLowerCase()}`)
  }, [router])
  return null
}
