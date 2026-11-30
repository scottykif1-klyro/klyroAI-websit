"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell, BookOpen, Bot, Briefcase, ExternalLink, FileText, Image as ImageIcon, Inbox, LayoutDashboard, Layers, LogOut, Menu, MessagesSquare, Plug, Settings, Shapes, Target, UserCog, Users, Wrench, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/app/admin/actions";
import { can, ROLE_LABELS, type Permission, type Role } from "@/lib/auth/permissions";
import { EnableBrowserNotifications, useLive } from "./live";

type Item = { href: string; label: string; icon: typeof Inbox; exact?: boolean; perm?: Permission; badge?: "awaiting" | "notifications" | "requests" };
const NAV: ({ section: string } | Item)[] = [
  { href: "/admin", label: "Vue générale", icon: LayoutDashboard, exact: true },
  { section: "Agent IA WhatsApp" },
  { href: "/admin/conversations", label: "Conversations", icon: MessagesSquare, perm: "conversations.view", badge: "awaiting" },
  { href: "/admin/notifications", label: "Notifications", icon: Bell, perm: "conversations.view", badge: "notifications" },
  { href: "/admin/crm", label: "Prospects (CRM)", icon: Target, perm: "crm.manage" },
  { href: "/admin/supervision", label: "Supervision de l'IA", icon: Bot, perm: "supervision.view" },
  { href: "/admin/connaissances", label: "Base de connaissances", icon: BookOpen, perm: "knowledge.view" },
  { section: "Site web" },
  { href: "/admin/demandes", label: "Demandes de contact", icon: Inbox, perm: "requests.view", badge: "requests" },
  { href: "/admin/contenus/services", label: "Services", icon: Wrench, perm: "content.manage" },
  { href: "/admin/contenus/solutions", label: "Solutions technologiques", icon: Layers, perm: "content.manage" },
  { href: "/admin/contenus/realisations", label: "Réalisations", icon: Briefcase, perm: "content.manage" },
  { href: "/admin/contenus/blog", label: "Blog", icon: FileText, perm: "content.manage" },
  { href: "/admin/contenus/secteurs", label: "Secteurs", icon: Shapes, perm: "content.manage" },
  { href: "/admin/medias", label: "Médiathèque", icon: ImageIcon, perm: "content.manage" },
  { section: "Configuration" },
  { href: "/admin/configuration", label: "WhatsApp et IA", icon: Plug, perm: "settings.manage" },
  { href: "/admin/parametres", label: "Textes et coordonnées", icon: Settings, perm: "settings.manage" },
  { href: "/admin/utilisateurs", label: "Équipe", icon: Users, perm: "team.view" },
  { href: "/admin/compte", label: "Mon compte", icon: UserCog },
];

export function AdminSidebar({ user, newRequests }: { user: { name: string; email: string; role: Role }; newRequests: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const live = useLive();
  useEffect(() => setOpen(false), [pathname]);
  const badges = { awaiting: live.awaiting, notifications: live.unreadNotifications, requests: newRequests };

  const visible = NAV.filter((item, i) => {
    if ("section" in item) {
      const next = NAV.slice(i + 1);
      const end = next.findIndex((n) => "section" in n);
      return (end === -1 ? next : next.slice(0, end)).some((n) => !("section" in n) && (!n.perm || can(user, n.perm)));
    }
    return !item.perm || can(user, item.perm);
  });

  const nav = (
    <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4" aria-label="Administration">
      {visible.map((item, i) => {
        if ("section" in item) return <p key={i} className="mt-5 mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-white/40 uppercase">{item.section}</p>;
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        const count = item.badge ? badges[item.badge] : 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition",
              active ? "bg-brand-500 text-white" : "text-white/70 hover:bg-white/5 hover:text-white",
            )}
          >
            <item.icon className="h-4 w-4" aria-hidden />
            <span className="flex-1">{item.label}</span>
            {count > 0 && (
              <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold text-white", item.badge === "awaiting" ? "bg-danger" : "bg-sky-500")}>{count}</span>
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
        <div className="flex items-center gap-4">
          {live.awaiting > 0 && (
            <Link href="/admin/conversations?statut=HANDOFF" className="rounded-full bg-danger px-2.5 py-0.5 text-xs font-bold text-white">
              {live.awaiting} à reprendre
            </Link>
          )}
          <button onClick={() => setOpen((v) => !v)} className="text-white" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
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
        <div className="space-y-2 border-t border-line-night p-4">
          <p className="truncate text-sm font-semibold text-white">{user.name}</p>
          <p className="truncate text-xs text-white/50">{user.email} · {ROLE_LABELS[user.role]}</p>
          <EnableBrowserNotifications />
          <div className="flex gap-2">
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
