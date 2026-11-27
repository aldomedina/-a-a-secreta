"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef } from "react";
import fernanda from "./assets/fernanda.png";

const posiciones = [
  [-0.29, 0.21], [0.27, 0.18], [-0.38, 0.46], [0.35, 0.51],
  [-0.12, 0.34], [0.13, 0.44], [-0.31, 0.66], [0.21, 0.64],
  [-0.06, 0.77], [0.37, 0.79], [0.06, 0.13], [-0.22, 0.88],
];

function animarCirculos(svg) {
  const preferencia = window.matchMedia("(prefers-reduced-motion: reduce)");
  const posiciones = new WeakMap();
  let cursor = null;
  let frame;
  let ultimoTiempo;

  function actualizarCursor(event) {
    if (event.pointerType !== "touch") {
      cursor = { x: event.clientX, y: event.clientY };
    }
  }

  function limpiarCursor() {
    cursor = null;
  }

  function animar(tiempo) {
    const dt = Math.min((tiempo - (ultimoTiempo ?? tiempo)) / 1000, 0.035);
    ultimoTiempo = tiempo;
    const ancho = svg.clientWidth;
    const alto = svg.clientHeight;

    for (const circulo of svg.querySelectorAll("circle")) {
      const xInicial = Number(circulo.dataset.x);
      const yInicial = Number(circulo.dataset.y);
      const radio = Math.min(ancho, alto, 512) * Number(circulo.dataset.radio);

      if (preferencia.matches) {
        circulo.setAttribute("cx", xInicial * ancho);
        circulo.setAttribute("cy", yInicial * alto);
        posiciones.delete(circulo);
        continue;
      }

      let punto = posiciones.get(circulo);
      if (!punto) {
        const angulo = Number(circulo.dataset.indice) * 2.399 + 0.4;
        punto = {
          x: xInicial * ancho,
          y: yInicial * alto,
          vx: Math.cos(angulo) * 45,
          vy: Math.sin(angulo) * 45,
        };
        posiciones.set(circulo, punto);
      }

      if (cursor) {
        const dx = punto.x - cursor.x;
        const dy = punto.y - cursor.y;
        const distancia = Math.hypot(dx, dy);
        const alcance = radio + 115;
        if (distancia < alcance) {
          const fuerza = (1 - distancia / alcance) * 1600 * dt;
          punto.vx += distancia ? (dx / distancia) * fuerza : fuerza;
          punto.vy += distancia ? (dy / distancia) * fuerza : 0;
        }
      }

      const velocidad = Math.hypot(punto.vx, punto.vy);
      if (velocidad > 45) {
        const ajuste = Math.min(260, 45 + (velocidad - 45) * Math.exp(-2.5 * dt));
        punto.vx *= ajuste / velocidad;
        punto.vy *= ajuste / velocidad;
      }

      punto.x += punto.vx * dt;
      punto.y += punto.vy * dt;
      if (punto.x < radio || punto.x > ancho - radio) {
        punto.x = Math.min(ancho - radio, Math.max(radio, punto.x));
        punto.vx = punto.x === radio ? Math.abs(punto.vx) : -Math.abs(punto.vx);
      }
      if (punto.y < radio || punto.y > alto - radio) {
        punto.y = Math.min(alto - radio, Math.max(radio, punto.y));
        punto.vy = punto.y === radio ? Math.abs(punto.vy) : -Math.abs(punto.vy);
      }

      circulo.setAttribute("cx", punto.x);
      circulo.setAttribute("cy", punto.y);
    }

    frame = window.requestAnimationFrame(animar);
  }

  window.addEventListener("pointermove", actualizarCursor);
  document.documentElement.addEventListener("pointerleave", limpiarCursor);
  window.addEventListener("blur", limpiarCursor);
  frame = window.requestAnimationFrame(animar);

  return () => {
    window.cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", actualizarCursor);
    document.documentElement.removeEventListener("pointerleave", limpiarCursor);
    window.removeEventListener("blur", limpiarCursor);
  };
}

export function Circulos({ participantes }) {
  const router = useRouter();
  const fotoId = useId();
  const svg = useRef(null);
  useEffect(() => animarCirculos(svg.current), []);
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 10000);
    return () => window.clearInterval(timer);
  }, [router]);

  const personas = participantes.filter((p) => !p.es_fernanda);
  const columnas = Math.ceil(Math.sqrt(personas.length));
  const usarComposicion = personas.length <= posiciones.length;
  const radio = usarComposicion ? 0.094 : 0.32 / columnas;

  return (
    <section aria-label="Estado de los participantes">
      <ul className="solo-lectores">
        {personas.map((p) => (
          <li key={p.nombre}>
            {p.nombre}: {p.respondio ? "respuesta guardada" : "pendiente"}
          </li>
        ))}
      </ul>
      <svg ref={svg} className="circulos" aria-hidden="true">
        <defs>
          <pattern id={fotoId} width="1" height="1" viewBox="0 0 1 1">
            <image
              href={fernanda.src}
              width="1"
              height="1"
              preserveAspectRatio="xMidYMid slice"
            />
          </pattern>
        </defs>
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
              fill={`url(#${fotoId})`}
              cx={`${(0.5 + x) * 100}%`}
              cy={`${(0.14 + y * 0.68) * 100}%`}
              data-x={0.5 + x}
              data-y={0.14 + y * 0.68}
              data-indice={i}
              data-radio={radio}
              style={{ r: `calc(min(100vmin, 512px) * ${radio})` }}
            />
          );
        })}
      </svg>
    </section>
  );
}
