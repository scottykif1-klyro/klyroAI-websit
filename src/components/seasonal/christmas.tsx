"use client";

/**
 * Décoration de Noël (temporaire, page d'accueil uniquement).
 * Activée par CHRISTMAS_DECOR dans src/config/seasonal.ts.
 * Purement décorative : invisible pour les lecteurs d'écran, ne capte aucun clic.
 */
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./christmas.css";

/** Bonnet de Père Noël posé sur le sommet du pictogramme du logo. */
export function SantaHat() {
  return (
    <svg className="xmas-hat" viewBox="0 0 64 52" aria-hidden="true" focusable="false">
      <path d="M8 40 C 14 18, 30 4, 50 8 C 46 16, 46 26, 52 38 Z" fill="#d62828" />
      <path d="M30 10 C 38 8, 46 9, 50 8 C 46 16, 46 24, 50 33 C 44 22, 38 14, 30 10 Z" fill="#a4161a" opacity="0.55" />
      <circle cx="52" cy="10" r="7" fill="#fff" />
      <rect x="4" y="36" width="52" height="12" rx="6" fill="#fff" />
      <rect x="4" y="36" width="52" height="12" rx="6" fill="none" stroke="#e6e1d8" strokeWidth="1" />
    </svg>
  );
}

const MESSAGES = ["Joyeux Noël !", "Merry Christmas!"];

/** Flocons : positions fixes (pas d'aléatoire, pour un rendu identique serveur / navigateur). */
const FLAKES = Array.from({ length: 22 }, (_, i) => {
  const r = (n: number) => ((i * 9301 + n * 49297) % 233280) / 233280;
  return {
    left: `${(i * 4.6 + r(1) * 4) % 100}%`,
    size: 3 + Math.round(r(2) * 4),
    duration: 11 + Math.round(r(3) * 9),
    delay: -Math.round(r(4) * 18),
    drift: `${Math.round(r(5) * 50) - 25}px`,
    mobile: i % 2 === 0,
  };
});

export function ChristmasScene() {
  const [i, setI] = useState(0);
  const [small, setSmall] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % MESSAGES.length), 3500);
    const mq = window.matchMedia("(max-width: 639px)");
    const onMq = () => setSmall(mq.matches);
    onMq();
    setMounted(true);
    mq.addEventListener("change", onMq);
    return () => {
      clearInterval(t);
      mq.removeEventListener("change", onMq);
    };
  }, []);

  // Affiché au niveau de la page entière (coin de l'écran), après le chargement : n'alourdit pas l'affichage initial.
  if (!mounted) return null;
  return createPortal(
    <div aria-hidden="true" translate="no">
      {/* Neige légère (moins de flocons sur téléphone) */}
      <div className="xmas-snow">
        {FLAKES.filter((f) => !small || f.mobile).map((f, k) => (
          <span
            key={k}
            className="xmas-flake"
            style={{
              left: f.left,
              width: f.size,
              height: f.size,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              ["--drift" as string]: f.drift,
            }}
          />
        ))}
      </div>

      {/* Petit Père Noël qui danse, avec un message festif qui alterne français / anglais */}
      <div className="xmas-corner">
        <svg className="xmas-santa" viewBox="0 0 100 140" focusable="false">
          <g className="dance">
            {/* Jambes et bottes */}
            <g className="leg-l">
              <rect x="34" y="108" width="12" height="18" rx="4" fill="#c1121f" />
              <rect x="30" y="122" width="18" height="10" rx="5" fill="#1d1d1d" />
            </g>
            <g className="leg-r">
              <rect x="54" y="108" width="12" height="18" rx="4" fill="#c1121f" />
              <rect x="52" y="122" width="18" height="10" rx="5" fill="#1d1d1d" />
            </g>
            {/* Bras */}
            <g className="arm-l">
              <rect x="12" y="68" width="22" height="11" rx="5.5" fill="#d62828" />
              <rect x="10" y="67" width="6" height="13" rx="3" fill="#fff" />
              <circle cx="8" cy="73.5" r="5" fill="#1d1d1d" />
            </g>
            <g className="arm-r">
              <rect x="66" y="68" width="22" height="11" rx="5.5" fill="#d62828" />
              <rect x="84" y="67" width="6" height="13" rx="3" fill="#fff" />
              <circle cx="92" cy="73.5" r="5" fill="#1d1d1d" />
            </g>
            {/* Corps, ceinture */}
            <ellipse cx="50" cy="86" rx="22" ry="26" fill="#d62828" />
            <rect x="47" y="62" width="6" height="48" fill="#fff" opacity="0.9" />
            <rect x="28" y="92" width="44" height="7" fill="#1d1d1d" />
            <rect x="45" y="91" width="10" height="9" rx="1.5" fill="none" stroke="#f4c542" strokeWidth="2.2" />
            {/* Tête, barbe */}
            <circle cx="50" cy="44" r="14" fill="#f5c9a6" />
            <path d="M34 46 C 34 66, 66 66, 66 46 C 60 52, 40 52, 34 46 Z" fill="#fff" />
            <path d="M41 50 C 45 47, 49 49, 50 50 C 51 49, 55 47, 59 50 C 55 53, 51 52, 50 51 C 49 52, 45 53, 41 50 Z" fill="#fff" stroke="#e8e2d8" strokeWidth="0.8" />
            <circle cx="44.5" cy="42" r="1.8" fill="#1d1d1d" />
            <circle cx="55.5" cy="42" r="1.8" fill="#1d1d1d" />
            <circle cx="50" cy="46.5" r="2.4" fill="#e07a5f" />
            <circle cx="40" cy="47" r="2.4" fill="#f4a38c" opacity="0.7" />
            <circle cx="60" cy="47" r="2.4" fill="#f4a38c" opacity="0.7" />
            {/* Bonnet */}
            <path d="M36 36 C 40 20, 56 12, 66 16 C 62 22, 62 28, 64 34 Z" fill="#d62828" />
            <g className="pompom"><circle cx="67" cy="15" r="5" fill="#fff" /></g>
            <rect x="34" y="32" width="32" height="8" rx="4" fill="#fff" />
          </g>
        </svg>
        <p className="xmas-bubble">
          <span key={i}>{MESSAGES[i]}</span>
        </p>
      </div>
    </div>,
    document.body,
  );
}
