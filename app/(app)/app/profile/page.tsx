import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function ProfilePage() {
  const supabase = await createClient();

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) redirect("/login");

  await supabase.rpc("ensure_profile");

  return (
    <main style={{ padding: 24, maxWidth: 520 }}>
      <h1>Tu perfil</h1>
      <p>Elige un nickname (obligatorio).</p>

      <form action={saveNickname}>
        <input
          name="nickname"
          placeholder="tu_nick"
          minLength={3}
          maxLength={20}
          required
          style={{ width: "100%", padding: 10, marginTop: 12 }}
        />
        <button style={{ marginTop: 12, padding: 10 }} type="submit">
          Guardar
        </button>
      </form>
    </main>
  );
}

async function saveNickname(formData: FormData) {
  "use server";

  const nickname = String(formData.get("nickname") ?? "").trim();
  if (nickname.length < 3) return;

  const supabase = await createClient();

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("profiles")
    .update({ nickname })
    .eq("id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  redirect("/app/leagues");
}