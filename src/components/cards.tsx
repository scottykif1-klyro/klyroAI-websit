import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Calendar, Layers } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import type { Post, Product, Project, Service } from "@/db/schema";
import { formatDate } from "@/lib/utils";

export function ServiceCard({ service, index = 0 }: { service: Pick<Service, "slug" | "title" | "icon" | "summary">; index?: number }) {
  return (
    <Link
      href={`/services/${service.slug}`}
      className="card card-hover group flex h-full flex-col p-7"
      data-reveal
      style={{ ["--reveal-delay" as string]: `${(index % 3) * 80}ms` }}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-200/10 to-brand-500/15 text-brand-300 ring-1 ring-gold-200/30 transition duration-300 group-hover:scale-110 group-hover:from-brand-500 group-hover:to-brand-700 group-hover:text-white">
        <Icon name={service.icon} className="h-6 w-6" />
      </span>
      <h3 className="mt-6 text-xl font-bold">{service.title}</h3>
      <p className="mt-3 flex-1 leading-relaxed text-muted">{service.summary}</p>
      <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300">
        En savoir plus <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
      </span>
    </Link>
  );
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/solutions/${product.slug}`} className="card card-hover group flex h-full flex-col overflow-hidden" data-reveal>
      <div className="relative aspect-[16/9] bg-gradient-to-br from-brand-500/15 to-surface-2">
        {product.screenshots[0] ? (
          <Image src={product.screenshots[0]} alt={`Aperçu de ${product.name}`} fill className="object-cover" sizes="(min-width:1024px) 33vw, 100vw" />
        ) : (
          <div className="bg-grid absolute inset-0" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-3">
          {product.logoUrl ? (
            <Image src={product.logoUrl} alt="" width={40} height={40} className="h-10 w-10 rounded-xl object-contain" />
          ) : (
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white"><Layers className="h-5 w-5" aria-hidden /></span>
          )}
          <div>
            <h3 className="text-lg font-bold">{product.name}</h3>
            {product.status && <p className="text-xs font-semibold text-brand-300">{product.status}</p>}
          </div>
        </div>
        <p className="mt-4 flex-1 text-muted">{product.tagline || product.summary}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300">
          Découvrir le produit <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </Link>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/realisations/${project.slug}`} className="group block" data-reveal>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-surface-2">
        {project.coverUrl ? (
          <Image src={project.coverUrl} alt={project.title} fill className="object-cover transition duration-500 group-hover:scale-[1.03]" sizes="(min-width:1024px) 50vw, 100vw" />
        ) : (
          <div className="bg-grid absolute inset-0" />
        )}
        <span className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-gold-200 text-gold-900 opacity-0 shadow transition group-hover:opacity-100">
          <ArrowUpRight className="h-5 w-5" aria-hidden />
        </span>
      </div>
      <div className="mt-5">
        <p className="text-sm font-semibold text-brand-300">{[project.category, project.year].filter(Boolean).join(" · ")}</p>
        <h3 className="mt-1.5 text-xl font-bold group-hover:text-gold-200">{project.title}</h3>
        {project.summary && <p className="mt-2 line-clamp-2 text-muted">{project.summary}</p>}
      </div>
    </Link>
  );
}

export function PostCard({ post }: { post: Post }) {
  return (
    <Link href={`/blog/${post.slug}`} className="card card-hover group flex h-full flex-col overflow-hidden" data-reveal>
      <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-night via-brand-800 to-gold-700">
        {post.coverUrl ? (
          <Image src={post.coverUrl} alt="" fill className="object-cover" sizes="(min-width:1024px) 33vw, 100vw" />
        ) : (
          <>
            <div className="bg-grid-night absolute inset-0" />
            <p className="absolute bottom-4 left-5 text-xs font-semibold tracking-wide text-gold-200 uppercase">{post.category}</p>
          </>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="flex items-center gap-2 text-sm text-muted">
          <Calendar className="h-4 w-4" aria-hidden />
          <time dateTime={post.publishedAt?.toISOString()}>{formatDate(post.publishedAt)}</time>
        </p>
        <h3 className="mt-3 text-lg leading-snug font-bold group-hover:text-gold-200">{post.title}</h3>
        <p className="mt-3 line-clamp-3 flex-1 text-[15px] text-muted">{post.excerpt}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300">
          Lire l&apos;article <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
