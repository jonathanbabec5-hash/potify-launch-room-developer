import { redirect } from "next/navigation";

export default async function ShortRoutePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(slug === "drop001" ? "/signal/001" : "/");
}
