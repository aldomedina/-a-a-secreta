import { listaParticipantes, registrarErrorDeLectura } from '../db'
import { Circulos } from '../circulos'
import { Revelacion } from '../forms'
import { Marco, SinConexion } from '../marco'

export const dynamic = 'force-dynamic'

export default async function Fernanda() {
  const participantes = await listaParticipantes().catch(registrarErrorDeLectura)
  const respuestas = participantes?.filter(p => !p.es_fernanda) ?? []
  const pendientes = respuestas.filter(p => !p.respondio).length
  const disponible = participantes?.some(p => p.es_fernanda) && respuestas.length > 0

  return <Marco fernanda>
    <header>
      <h1>Hola, Fernanda</h1>
      <p>{disponible && pendientes === 0 ? 'Ya respondieron todos. Tu amigo secreto está listo para revelar.' : 'Tu amigo secreto se revelará cuando todos hayan respondido.'}</p>
    </header>
    {disponible && <Circulos participantes={participantes} />}
    {!disponible ? <SinConexion /> : pendientes === 0 ? <Revelacion /> :
      <section className="panel waiting" aria-label="Progreso">
        <h2>{pendientes === 1 ? 'Falta 1 respuesta' : `Faltan ${pendientes} respuestas`}</h2>
        <form action="/fernanda"><button className="refresh">Actualizar estado</button></form>
      </section>}
  </Marco>
}
