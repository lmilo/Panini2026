import { updateSticker } from '../utils/sheets'

interface UpdateBody {
  id: string
  tengo: boolean
  repetidas: number
}

export default defineEventHandler(async (event) => {
  const body = await readBody<UpdateBody>(event)

  if (!body.id || typeof body.tengo !== 'boolean' || typeof body.repetidas !== 'number') {
    throw createError({ statusCode: 400, message: 'Missing or invalid fields: id, tengo, repetidas' })
  }

  if (body.repetidas < 0) {
    throw createError({ statusCode: 400, message: 'repetidas cannot be negative' })
  }

  await updateSticker(body.id, body.tengo, body.repetidas)
  return { ok: true }
})
