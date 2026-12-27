import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

// Dashboard antigo desativado temporariamente: as páginas continuam preservadas
// no projeto para serem reconstruídas no novo sistema de saves.
export default function AppLayout() {
  redirect("/hub");
}
