import { redirect } from "next/navigation";

/** Les étiquettes du lien suivent jusqu'au formulaire : elles disent d'où vient la personne. */
export default async function SignupPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = new URLSearchParams({ mode: "signup" });
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string" && key !== "mode") query.set(key, value);
  }
  redirect(`/login?${query}`);
}
