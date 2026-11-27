"use client";

import { useActionState } from "react";
import { guardar, revelar } from "./actions";

function Opciones({ nombres }) {
  return (
    <>
      <option value="" disabled>
        Selecciona un nombre
      </option>
      {nombres.map((nombre) => (
        <option key={nombre}>{nombre}</option>
      ))}
    </>
  );
}

export function Registro({ participantes }) {
  const [state, action, pending] = useActionState(guardar, null);
  if (state?.ok)
    return (
      <div className="panel confirmation" role="status">
        <h2>¡Respuesta guardada!</h2>
        <p>Gracias por ayudar a Ñaña a resolver el misterio.</p>
      </div>
    );

  return (
    <form className="panel" action={action}>
      <label>
        ¿Quién eres?
        <select name="quien" defaultValue="" required>
          <Opciones
            nombres={participantes
              .filter((p) => !p.es_fernanda)
              .map((p) => p.nombre)}
          />
        </select>
      </label>
      <label>
        ¿Quién te tocó?
        <select name="destinatario" defaultValue="" required>
          <Opciones nombres={participantes.map((p) => p.nombre)} />
        </select>
      </label>
      {state?.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      <button disabled={pending}>
        {pending ? "Guardando…" : "Guardar respuesta"}
      </button>
    </form>
  );
}

export function Revelacion() {
  const [state, action, pending] = useActionState(revelar, null);
  if (state?.nombre)
    return (
      <div className="panel confirmation" role="status">
        <p>Ñaña, te toca regalarle a</p>
        <h2>{state.nombre}</h2>
      </div>
    );

  return (
    <form className="panel" action={action}>
      <label>
        Clave de Ñaña
        <input name="clave" type="password" required />
      </label>
      {state?.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      <button disabled={pending}>{pending ? "Revelando…" : "Revelar"}</button>
    </form>
  );
}
