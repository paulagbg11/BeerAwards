"use client";

import { createClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const onLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return <button onClick={onLogout}>Cerrar sesión</button>;
}