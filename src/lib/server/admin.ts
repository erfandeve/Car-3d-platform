import "server-only";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getSession } from "./session";
import { users } from "./store";

/**
 * Admin-Prüfung gegen die Datenbank (die Rolle steht bewusst nicht im JWT, damit ein
 * Rollenentzug sofort wirkt). Nicht-Admins erhalten 404, um den Bereich nicht zu verraten.
 */
export async function requireAdmin() {
  await connection(); // immer zur Anfragezeit (Sitzungsprüfung nutzt die aktuelle Uhrzeit)
  const s = await getSession();
  const user = s && (await users.byId(s.sub));
  if (!user || user.role !== "ADMIN") notFound();
  return user;
}
