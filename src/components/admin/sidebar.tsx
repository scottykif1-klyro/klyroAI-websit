"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bot, Briefcase, ExternalLink, FileText, Image as ImageIcon, Inbox, LayoutDashboard, Layers, LogOut, Menu, Settings, Shapes, UserCog, Users, Wrench, X, Languages, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/app/admin/actions";

const NAV = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/admin/statistiques", label: "Statistiques de visites", icon: BarChart3 },
  { href: "/admin/demandes", label: "Demandes de contact", icon: Inbox, badge: true },
  { href: "/admin/assistant", label: "Assistant IA", icon: Bot, admin: true },
  { href: "/admin/traductions", label: "Traductions", icon: Languages, admin: true },
  { section: "Contenus" },
  { href: "/admin/contenus/services", label: "Services", icon: Wrench },
  { href: "/admin/contenus/solutions", label: "Solutions technologiques", icon: Layers },
  { href: "/admin/contenus/realisations", label: "Réalisations", icon: Briefcase },
  { href: "/admin/contenus/blog", label: "Blog", icon: FileText },
  { href: "/admin/contenus/secteurs", label: "Secteurs", icon: Shapes },
  { href: "/admin/medias", label: "Médiathèque", icon: ImageIcon },
  { section: "Configuration" },
  { href: "/admin/parametres", label: "Textes et coordonnées", icon: Settings, admin: true },
  { href: "/admin/utilisateurs", label: "Utilisateurs", icon: Users, admin: true },
  { href: "/admin/compte", label: "Mon compte", icon: UserCog },
] as const;

export function AdminSidebar({ user, newRequests }: { user: { name: string; email: string; role: string }; newRequests: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const nav = (
    <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4" aria-label="Administration">
      {NAV.map((item, i) => {
        if ("section" in item) return <p key={i} className="mt-5 mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-white/40 uppercase">{item.section}</p>;
        if ("admin" in item && item.admin && user.role !== "ADMIN") return null;
        const active = "exact" in item && item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition",
              active ? "bg-gradient-to-r from-brand-500 to-brand-700 text-white shadow-glow" : "text-white/70 hover:bg-white/5 hover:text-white",
            )}
          >
            <item.icon className="h-4 w-4" aria-hidden />
            <span className="flex-1">{item.label}</span>
            {"badge" in item && item.badge && newRequests > 0 && (
              <span className="rounded-full bg-gold-200 px-2 py-0.5 text-[11px] font-bold text-gold-900">{newRequests}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-night px-4 lg:hidden">
        <Image src="/brand/klyroia-logo-white.png" alt="KlyroIA" width={519} height={160} className="h-7 w-auto" />
        <button onClick={() => setOpen((v) => !v)} className="text-white" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-night transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center border-b border-line-night px-6">
          <Link href="/admin"><Image src="/brand/klyroia-logo-white.png" alt="KlyroIA" width={519} height={160} className="h-8 w-auto" /></Link>
        </div>
        {nav}
        <div className="border-t border-line-night p-4">
          <p className="truncate text-sm font-semibold text-white">{user.name}</p>
          <p className="truncate text-xs text-white/50">{user.email} · {user.role === "ADMIN" ? "Administrateur" : "Éditeur"}</p>
          <div className="mt-3 flex gap-2">
            <a href="/" target="_blank" className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line-night py-2 text-xs text-white/70 hover:text-white">
              <ExternalLink className="h-3.5 w-3.5" aria-hidden /> Voir le site
            </a>
            <form action={logout} className="flex-1">
              <button className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-line-night py-2 text-xs text-white/70 hover:text-white">
                <LogOut className="h-3.5 w-3.5" aria-hidden /> Déconnexion
              </button>
            </form>
          </div>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-night/50 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}
    </>
  );
}
