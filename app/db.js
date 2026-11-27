import pg from 'pg'

let pool

export function db() {
  if (!process.env.DATABASE_URL) {
    throw Object.assign(new Error('Falta DATABASE_URL.'), { code: 'DATABASE_URL_MISSING' })
  }
  pool ??= new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max: 3,
    connectionTimeoutMillis: 5000,
  })
  return pool
}

export function registrarErrorDeLectura(error) {
  console.error('No se pudo consultar PostgreSQL.', error.code ?? error.name)
  return null
}

export async function listaParticipantes() {
  const { rows } = await db().query(`
    SELECT p.nombre, p.es_fernanda, r.quien IS NOT NULL AS respondio
    FROM participantes p LEFT JOIN respuestas r ON r.quien = p.nombre
    ORDER BY p.nombre
  `)
  return rows
}
