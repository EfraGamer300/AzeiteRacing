import { redirect } from "next/navigation";

export default function LegacyNewSavePage() {
  redirect("/saves/new");
}
