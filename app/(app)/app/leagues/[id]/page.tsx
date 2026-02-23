import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function LeaguePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");

  return (
    <main style={{ padding: 24 }}>
      <h1>Liga</h1>
      <p>ID: {id}</p>
      <p>(Siguiente: tabs de clasificación / añadir / calendario / actividad)</p>
    </main>
  );
}