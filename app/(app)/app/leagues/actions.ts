"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createLeagueAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const goalStr = String(formData.get("weekly_goal_liters") ?? "8").trim();
  const weeklyGoal = Number(goalStr);

  if (!name) throw new Error("El nombre de la liga es obligatorio.");
  if (!Number.isFinite(weeklyGoal) || weeklyGoal <= 0) {
    throw new Error("El objetivo semanal debe ser un número > 0.");
  }

  const supabase = await createClient();

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) redirect("/login");

  // Asegura profile
  await supabase.rpc("ensure_profile");

  const { data, error } = await supabase.rpc("create_league", {
    p_name: name,
    p_weekly_goal: weeklyGoal,
  });

  if (error) throw new Error(error.message);

  // data es el uuid de la liga
  redirect(`/app/league/${data}`);
}

export async function joinLeagueAction(formData: FormData) {
  const code = String(formData.get("code") ?? "").trim();

  if (!code) throw new Error("El código es obligatorio.");

  const supabase = await createClient();

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) redirect("/login");

  await supabase.rpc("ensure_profile");

  const { data, error } = await supabase.rpc("join_league", {
    p_code: code,
  });

  if (error) throw new Error(error.message);

  redirect(`/app/league/${data}`);
}