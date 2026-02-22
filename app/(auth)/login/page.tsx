'use client'

import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const signInWithGoogle = async () => {
    const supabase = createClient()

    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'

    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${origin}/auth/callback?next=/app/leagues`,
      },
    })
  }

  return (
    <main style={{ padding: 24 }}>
      <h1>Beer Awards</h1>
      <button onClick={signInWithGoogle}>Continuar con Google</button>
    </main>
  )
}