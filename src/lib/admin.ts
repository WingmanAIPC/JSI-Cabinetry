import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/supabase/server";

export async function requireAdmin() {
  if (!(await isAdmin())) {
    redirect("/admin/login");
  }
}
