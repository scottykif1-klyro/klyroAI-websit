import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ variant = "dark", className, priority }: { variant?: "dark" | "light"; className?: string; priority?: boolean }) {
  return (
    <Link href="/" className={cn("inline-flex shrink-0 items-center", className)} aria-label="KlyroIA — accueil">
      <Image
        src={variant === "light" ? "/brand/klyroia-logo-white.png" : "/brand/klyroia-logo.png"}
        alt="KlyroIA"
        width={519}
        height={160}
        priority={priority}
        className="h-9 w-auto sm:h-10"
      />
    </Link>
  );
}
