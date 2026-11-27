import Link from "next/link";

export function Marco({ fernanda = false, children }) {
  return (
    <main>
      {children}
      <footer>
        <Link href={fernanda ? "/" : "/fernanda"}>
          {fernanda ? "Volver al formulario" : "Soy Ñaña"}{" "}
          <span aria-hidden="true">↗</span>
        </Link>
      </footer>
    </main>
  );
}

export function SinConexion() {
  return (
    <p className="panel" role="status">
      El formulario aún no está disponible. Vuelve a intentar más tarde.
    </p>
  );
}
