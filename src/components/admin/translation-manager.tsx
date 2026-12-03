"use client";

import { useRef, useState } from "react";
import { Loader2, Play, RefreshCw, ScanText, Square, Trash2 } from "lucide-react";
import { clearTranslations, registerSources, translateNext } from "@/app/admin/i18n-actions";
import { extractTexts } from "@/i18n/extract";
import { splitLocale } from "@/i18n/locales";
import { cn } from "@/lib/utils";

type Row = { code: string; native: string; french: string; dir: "ltr" | "rtl"; translated: number };
type Status = { state: "idle" | "running" | "done" | "error"; message?: string };

async function fetchPage(url: string) {
  // Sans cookies d'abord (page telle que la voit un nouveau visiteur, bandeau cookies compris).
  let res = await fetch(url, { credentials: "omit", cache: "no-store" });
  if (!res.ok && res.status !== 404) res = await fetch(url, { credentials: "include", cache: "no-store" });
  return res.text();
}

export function TranslationManager({ rows: initialRows, total: initialTotal, lastScan, uiStrings }: { rows: Row[]; total: number; lastScan: string | null; uiStrings: string[] }) {
  const [rows, setRows] = useState(initialRows);
  const [total, setTotal] = useState(initialTotal);
  const [scan, setScan] = useState<Status>({ state: "idle" });
  const [status, setStatus] = useState<Record<string, Status>>({});
  const stopRef = useRef(false);
  const [running, setRunning] = useState(false);

  const scanSite = async () => {
    setScan({ state: "running", message: "Lecture du plan du site…" });
    try {
      const xml = await (await fetch("/sitemap.xml", { cache: "no-store" })).text();
      const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
        .map((m) => new URL(m[1]).pathname)
        .filter((p) => splitLocale(p).locale === "fr");
      const pages = [...new Set(urls), "/page-introuvable-klyroia"];
      const texts = new Set<string>();
      const parser = new DOMParser();
      for (const [i, path] of pages.entries()) {
        setScan({ state: "running", message: `Analyse des pages… ${i + 1} / ${pages.length}` });
        const html = await fetchPage(path);
        extractTexts(parser.parseFromString(html, "text/html")).forEach((t) => texts.add(t));
      }
      const list = [...texts];
      let res = await registerSources(list.slice(0, 1500), true);
      for (let i = 1500; res.ok && i < list.length; i += 1500) res = await registerSources(list.slice(i, i + 1500));
      if (!res.ok) throw new Error(res.error);
      setTotal(res.total);
      setScan({ state: "done", message: `${pages.length} pages analysées · ${res.total} textes à traduire (dont ${uiStrings.length} textes d'interface).` });
    } catch (err) {
      setScan({ state: "error", message: err instanceof Error ? err.message : "Analyse impossible." });
    }
  };

  const runLocale = async (code: string) => {
    setStatus((s) => ({ ...s, [code]: { state: "running", message: "Traduction en cours…" } }));
    let errors = 0;
    for (;;) {
      if (stopRef.current) {
        setStatus((s) => ({ ...s, [code]: { state: "idle", message: "Interrompu." } }));
        return;
      }
      const res = await translateNext(code).catch((e) => ({ ok: false as const, error: e instanceof Error ? e.message : "Erreur réseau." }));
      if (!res.ok) {
        errors++;
        if (errors >= 3 || /ANTHROPIC_API_KEY|Crédit|invalide/.test(res.error)) {
          setStatus((s) => ({ ...s, [code]: { state: "error", message: res.error } }));
          return;
        }
        continue;
      }
      errors = 0;
      setRows((rs) => rs.map((r) => (r.code === code ? { ...r, translated: Math.min(total || Infinity, r.translated + res.translated) } : r)));
      if (res.remaining === 0) {
        setStatus((s) => ({ ...s, [code]: { state: "done", message: "Terminé." } }));
        return;
      }
      setStatus((s) => ({ ...s, [code]: { state: "running", message: `${res.remaining} textes restants…` } }));
    }
  };

  const runAll = async (codes: string[]) => {
    stopRef.current = false;
    setRunning(true);
    const queue = [...codes];
    const worker = async () => {
      while (queue.length && !stopRef.current) await runLocale(queue.shift()!);
    };
    await Promise.all([worker(), worker(), worker()]);
    setRunning(false);
  };

  const incomplete = rows.filter((r) => r.translated < total).map((r) => r.code);

  return (
    <div className="space-y-6">
      <div className="card p-5">
        <h2 className="font-display text-lg font-bold">1. Analyser les textes du site</h2>
        <p className="mt-1 text-sm text-muted">
          Parcourt toutes les pages publiques (plan du site) et les textes d&apos;interface pour lister ce qui doit être traduit. À relancer après
          l&apos;ajout ou la modification de contenus. {lastScan && <>Dernière analyse : {new Date(lastScan).toLocaleString("fr-FR")}.</>}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={scanSite} disabled={scan.state === "running" || running} className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            {scan.state === "running" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ScanText className="h-4 w-4" aria-hidden />} Analyser le site
          </button>
          {scan.message && <span className={cn("text-sm", scan.state === "error" ? "text-danger" : "text-muted")} role="status">{scan.message}</span>}
        </div>
      </div>

      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">2. Générer les traductions</h2>
            <p className="mt-1 text-sm text-muted">{total} textes sources · seuls les textes manquants sont traduits (les traductions existantes sont conservées).</p>
          </div>
          {running ? (
            <button type="button" onClick={() => (stopRef.current = true)} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold">
              <Square className="h-4 w-4" aria-hidden /> Arrêter
            </button>
          ) : (
            <button type="button" disabled={!total || !incomplete.length} onClick={() => runAll(incomplete)} className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              <Play className="h-4 w-4" aria-hidden /> Compléter toutes les langues ({incomplete.length})
            </button>
          )}
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted">
              <tr className="border-b border-line">
                <th className="py-2 pr-3 font-medium">Langue</th>
                <th className="py-2 pr-3 font-medium">Avancement</th>
                <th className="py-2 pr-3 font-medium">État</th>
                <th className="py-2 font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const pct = total ? Math.round((r.translated / total) * 100) : 0;
                const st = status[r.code];
                return (
                  <tr key={r.code} className="border-b border-line">
                    <td className="py-2.5 pr-3">
                      <span className="font-semibold" lang={r.code} dir={r.dir}>{r.native}</span> <span className="text-muted">· {r.french} · /{r.code}</span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-28 overflow-hidden rounded-full bg-line"><div className={cn("h-full", pct >= 80 ? "bg-success" : "bg-brand-500")} style={{ width: `${pct}%` }} /></div>
                        <span className="tabular-nums">{pct} %</span>
                      </div>
                    </td>
                    <td className={cn("py-2.5 pr-3", st?.state === "error" ? "text-danger" : "text-muted")}>
                      {st?.state === "running" && <Loader2 className="mr-1 inline h-3.5 w-3.5 animate-spin" aria-hidden />}
                      {st?.message ?? (pct >= 90 ? "Disponible sur le site" : "Incomplète (masquée sur le site)")}
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <button type="button" disabled={running} onClick={() => runAll([r.code])} className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-ink disabled:opacity-40" title="Compléter cette langue" aria-label={`Compléter : ${r.french}`}>
                        <RefreshCw className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={running}
                        onClick={async () => {
                          if (!confirm(`Supprimer les traductions générées en ${r.french} ? Elles pourront être régénérées.`)) return;
                          await clearTranslations(r.code);
                          setRows((rs) => rs.map((x) => (x.code === r.code ? { ...x, translated: 0 } : x)));
                        }}
                        className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-danger disabled:opacity-40"
                        title="Supprimer les traductions générées"
                        aria-label={`Supprimer les traductions : ${r.french}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">
          Une langue apparaît dans le sélecteur du site, la détection automatique et les moteurs de recherche dès que 90 % de ses textes sont traduits. Les traductions manquantes sont aussi générées automatiquement à chaque déploiement de production ; une langue incomplète reste masquée.
        </p>
      </div>
    </div>
  );
}
