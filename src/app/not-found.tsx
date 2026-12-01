import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { buttonClass } from "@/components/ui/button";

export const metadata = { title: "Page introuvable", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-surface">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" aria-hidden />
      <div className="container-x relative py-6"><Logo variant="light" /></div>
      <div className="container-x relative flex flex-1 flex-col items-center justify-center pb-24 text-center">
        <p className="text-gradient font-display text-[7rem] leading-none font-extrabold sm:text-[10rem]">404</p>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">Cette page est introuvable</h1>
        <p className="mt-4 max-w-md text-lg text-muted">La page que vous recherchez a peut-être été déplacée ou n&apos;existe plus.</p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className={buttonClass("primary", "lg")}><ArrowLeft className="h-4 w-4" aria-hidden /> Retour à l&apos;accueil</Link>
          <Link href="/contact" className={buttonClass("secondary", "lg")}>Nous contacter</Link>
        </div>
      </div>
    </main>
  );
}
