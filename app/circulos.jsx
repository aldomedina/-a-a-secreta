"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const colores = [
  "#ffeb00", "#ea429e", "#8132aa", "#004bc2", "#f4293a", "#00bd4c",
  "#ffab73", "#efd1da", "#00abc9", "#e90068", "#ff961c", "#593391",
];

const posiciones = [
  [-0.29, 0.21], [0.27, 0.18], [-0.38, 0.46], [0.35, 0.51],
  [-0.12, 0.34], [0.13, 0.44], [-0.31, 0.66], [0.21, 0.64],
  [-0.06, 0.77], [0.37, 0.79], [0.06, 0.13], [-0.22, 0.88],
];

export function Circulos({ participantes }) {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 10000);
    return () => window.clearInterval(timer);
  }, [router]);

  const personas = participantes.filter((p) => !p.es_fernanda);
  const columnas = Math.ceil(Math.sqrt(personas.length));
  const usarComposicion = personas.length <= posiciones.length;
  const radio = usarComposicion ? 0.047 : 0.16 / columnas;

  return (
    <section aria-label="Estado de los participantes">
      <ul className="solo-lectores">
        {personas.map((p) => (
          <li key={p.nombre}>
            {p.nombre}: {p.respondio ? "respuesta guardada" : "pendiente"}
          </li>
        ))}
      </ul>
      <svg className="circulos" aria-hidden="true">
        {personas.map((p, i) => {
          if (!p.respondio) return null;
          const [x, y] = usarComposicion
            ? posiciones[i]
            : [
                (((i % columnas) + 0.5) / columnas - 0.5) * 0.9,
                (Math.floor(i / columnas) + 0.5) / columnas,
              ];

          return (
            <circle
              key={p.nombre}
              fill={colores[i % colores.length]}
              style={{
                cx: `calc(50% + min(100vw - 2rem, 32rem) * ${x})`,
                cy: `calc(var(--espacio-superior) + 10rem * ${y})`,
                r: `calc(min(100vw, 32rem) * ${radio})`,
                animationDelay: `-${i * 1.3}s`,
              }}
            />
          );
        })}
      </svg>
    </section>
  );
}
