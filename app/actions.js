'use server'

import { createHash, timingSafeEqual } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { db } from './db.js'

export async function guardar(_, form) {
  const quien = form.get('quien')
  const destinatario = form.get('destinatario')
  if (typeof quien !== 'string' || typeof destinatario !== 'string' || !quien || !destinatario) {
    return { error: 'Elige un nombre en cada campo.' }
  }
  if (quien === destinatario) return { error: 'Elige a otra persona como destinataria.' }

  try {
    const { rowCount } = await db().query(`
      INSERT INTO respuestas (quien, destinatario)
      SELECT q.nombre, d.nombre FROM participantes q CROSS JOIN participantes d
      WHERE q.nombre = $1 AND d.nombre = $2 AND NOT q.es_fernanda
      ON CONFLICT DO NOTHING
    `, [quien, destinatario])
    if (!rowCount) return { error: 'No se pudo registrar esta combinación. Revisa los nombres y, si el problema sigue, avísale a quien organiza.' }
    revalidatePath('/')
    revalidatePath('/fernanda')
    return { ok: true }
  } catch {
    return { error: 'No pudimos guardar tu respuesta. Intenta de nuevo.' }
  }
}

export async function revelar(_, form) {
  const secret = process.env.FERNANDA_SECRET
  const input = form.get('clave')
  const digest = value => createHash('sha256').update(value).digest()
  if (!secret || typeof input !== 'string' || !timingSafeEqual(digest(secret), digest(input))) {
    return { error: 'La clave es incorrecta.' }
  }

  try {
    const { rows } = await db().query(`
      SELECT p.nombre, p.es_fernanda FROM participantes p
      WHERE NOT EXISTS (SELECT 1 FROM respuestas r WHERE r.destinatario = p.nombre)
      AND EXISTS (SELECT 1 FROM participantes WHERE es_fernanda)
      AND NOT EXISTS (
        SELECT 1 FROM participantes q
        WHERE NOT q.es_fernanda AND NOT EXISTS (SELECT 1 FROM respuestas r WHERE r.quien = q.nombre)
      )
    `)
    if (rows.length === 1 && !rows[0].es_fernanda) return { nombre: rows[0].nombre }
    return { error: 'Las respuestas todavía no permiten revelar un nombre. Avísale a quien organiza.' }
  } catch {
    return { error: 'No pudimos consultar el resultado. Intenta de nuevo.' }
  }
}
