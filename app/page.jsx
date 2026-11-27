import { listaParticipantes, registrarErrorDeLectura } from "./db";
import { Circulos } from "./circulos";
import { Registro } from "./forms";
import { Marco, SinConexion } from "./marco";

export const dynamic = "force-dynamic";

export default async function Home() {
  const participantes = await listaParticipantes().catch(
    registrarErrorDeLectura,
  );

  return (
    <Marco>
      <header>
        <h1>Amerme secreto</h1>
        <p>
          Cuéntanos a quién te tocó regalar para que la Ñaña pueda descubrir su
          amerme secreto.
        </p>
      </header>
      {participantes?.some((p) => p.es_fernanda) && participantes.length > 1 ? (
        <>
          <Circulos participantes={participantes} />
          <Registro participantes={participantes} />
        </>
      ) : (
        <SinConexion />
      )}
    </Marco>
  );
}
