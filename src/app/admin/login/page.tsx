import { redirect } from "next/navigation";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata = { title: "Connexion" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getCurrentUser()) redirect("/admin");
  const { next } = await searchParams;
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-night px-4 py-16">
      <div className="bg-grid-night absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" aria-hidden />
      <div className="absolute top-0 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-brand-500/30 blur-3xl" aria-hidden />
      <div className="relative w-full max-w-md">
        <Image src="/brand/klyroia-logo-white.png" alt="KlyroIA" width={519} height={160} className="mx-auto h-11 w-auto" priority />
        <div className="mt-8 rounded-3xl bg-white p-8 shadow-2xl sm:p-10">
          <h1 className="text-2xl font-bold">Espace d&apos;administration</h1>
          <p className="mt-2 text-sm text-muted">Connectez-vous pour gérer les contenus du site.</p>
          <LoginForm next={next} />
        </div>
        <p className="mt-6 text-center text-sm text-white/50">Accès réservé à l&apos;équipe KlyroIA.</p>
      </div>
    </main>
  );
}
