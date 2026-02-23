import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createLeagueAction, joinLeagueAction } from "./actions";

export default async function LeaguesPage() {
  const supabase = await createClient();

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) redirect("/login");

  await supabase.rpc("ensure_profile");

  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("id", user.id)
    .single();

  if (!profile?.nickname) redirect("/app/profile");

  // 1) memberships del usuario (sin recursión RLS)
  const { data: memberships, error: mErr } = await supabase
    .from("league_members")
    .select("league_id, role, joined_at")
    .eq("user_id", user.id)
    .order("joined_at", { ascending: false });

  if (mErr) {
    return (
      <main style={{ padding: 24 }}>
        <h1>Error</h1>
        <pre>{JSON.stringify(mErr, null, 2)}</pre>
      </main>
    );
  }

  const leagueIds = (memberships ?? []).map((m) => m.league_id);

  // 2) ligas por ids
  const { data: leagues, error: lErr } = leagueIds.length
    ? await supabase
        .from("leagues")
        .select("id, name, join_code, weekly_goal_liters, created_at")
        .in("id", leagueIds)
        .order("created_at", { ascending: false })
    : { data: [], error: null };

  if (lErr) {
    return (
      <main style={{ padding: 24 }}>
        <h1>Error</h1>
        <pre>{JSON.stringify(lErr, null, 2)}</pre>
      </main>
    );
  }

  return (
    <main style={{ padding: 24, display: "grid", gap: 24, maxWidth: 720 }}>
      <header>
        <h1>Mis ligas</h1>
        <p>Hola, {profile.nickname} 👋</p>
      </header>

      <section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 12 }}>
        <h2>Crear liga</h2>
        <form action={createLeagueAction} style={{ display: "grid", gap: 10 }}>
          <input name="name" placeholder="Nombre de la liga" required />
          <input
            name="weekly_goal_liters"
            placeholder="Objetivo semanal (L)"
            defaultValue="8"
            inputMode="decimal"
          />
          <button type="submit">Crear</button>
        </form>
      </section>

      <section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 12 }}>
        <h2>Unirse a liga</h2>
        <form action={joinLeagueAction} style={{ display: "grid", gap: 10 }}>
          <input name="code" placeholder="Código (ej. AB12CD)" required />
          <button type="submit">Unirme</button>
        </form>
      </section>

      <section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 12 }}>
        <h2>Tus ligas</h2>
        {leagues && leagues.length ? (
          <ul style={{ display: "grid", gap: 10, paddingLeft: 16 }}>
            {leagues.map((l) => (
              <li key={l.id}>
                <a href={`/app/league/${l.id}`}>{l.name}</a>{" "}
                <small style={{ opacity: 0.7 }}>({l.join_code})</small>
              </li>
            ))}
          </ul>
        ) : (
          <p>No estás en ninguna liga todavía.</p>
        )}
      </section>
    </main>
  );
}