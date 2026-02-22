import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "./logout-button";

export default async function LeaguesPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");

  await supabase.rpc("ensure_profile");

  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("id", data.user.id)
    .single();

  if (!profile?.nickname) redirect("/app/profile");

  return (
    <main style={{ padding: 24 }}>
      <h1>Mis ligas</h1>
      <p>Hola, {profile.nickname} 👋</p>
      <LogoutButton />
    </main>
  );
}