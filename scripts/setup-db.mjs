import pg from 'pg'

const raw = JSON.parse(process.env.PARTICIPANTES ?? 'null')
const fernanda = (process.env.FERNANDA_NOMBRE ?? 'Fernanda').trim()
if (!Array.isArray(raw) || raw.length < 2 || raw.some(name => typeof name !== 'string' || !name.trim())) {
  throw new Error('PARTICIPANTES debe ser una lista JSON con al menos dos nombres.')
}

const names = raw.map(name => name.trim())
if (new Set(names.map(name => name.toLocaleLowerCase('es'))).size !== names.length || !names.includes(fernanda)) {
  throw new Error('Usa nombres distintos e incluye el nombre exacto de Fernanda.')
}
if (!process.env.DATABASE_URL) throw new Error('Falta DATABASE_URL.')

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()
try {
  await client.query('BEGIN')
  await client.query(`
    CREATE TABLE IF NOT EXISTS participantes (
      nombre text PRIMARY KEY,
      es_fernanda boolean NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS una_fernanda ON participantes (es_fernanda) WHERE es_fernanda;
    CREATE TABLE IF NOT EXISTS respuestas (
      quien text PRIMARY KEY REFERENCES participantes (nombre),
      destinatario text NOT NULL UNIQUE REFERENCES participantes (nombre),
      CHECK (quien <> destinatario)
    );
    LOCK TABLE participantes IN SHARE ROW EXCLUSIVE MODE;
  `)
  const { rows } = await client.query('SELECT nombre, es_fernanda FROM participantes')
  if (rows.length && (rows.length !== names.length ||
    rows.some(row => !names.includes(row.nombre) || row.es_fernanda !== (row.nombre === fernanda)))) {
    throw new Error('Esta base ya está inicializada con otra lista. Usa una base nueva para otra fiesta.')
  }
  if (!rows.length) {
    for (const name of names) {
      await client.query('INSERT INTO participantes VALUES ($1, $2)', [name, name === fernanda])
    }
  }
  await client.query('COMMIT')
  console.log('Lista inicializada.')
} catch (error) {
  await client.query('ROLLBACK')
  throw error
} finally {
  await client.end()
}
