import { WhatsAppIcon } from "@/components/ui/icon";

export function WhatsAppFloat({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Discuter avec KlyroIA sur WhatsApp"
      className="group fixed right-4 bottom-4 z-40 flex h-14 items-center gap-2 rounded-full bg-[#0e7a3f] px-4 text-white shadow-[0_12px_30px_-8px_rgb(37_211_102/0.6)] transition hover:-translate-y-0.5 sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon className="h-6 w-6" />
      <span className="hidden text-sm font-semibold sm:inline">WhatsApp</span>
    </a>
  );
}
