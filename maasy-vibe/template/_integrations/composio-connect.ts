// =============================================================================
// Cliente (NAVEGADOR) para las integraciones per-usuario vía Composio.
// =============================================================================
//
// Cada usuario final conecta SU propia cuenta (Gmail, Stripe, Slack…). Este
// helper habla con la Edge Function proxy que Believable despliega en el box de
// Supabase; la Composio key vive en esa function (server-side), nunca acá.
//
// Requiere:
//   - El usuario logueado con Supabase (ver AUTH.md): la conexión se ata a su id,
//     que la function saca de la sesión (el cliente no lo manda).
//   - VITE_SUPABASE_URL y VITE_SUPABASE_FN: Believable las inyecta al deployar
//     cuando el proyecto tiene integraciones.
//
// Contrato por acción (lo que la function responde con 2xx; cualquier otra forma es error,
// aunque llegue con 200):
//   assign_tenant → { ok: true, tenant: string }
//   status        → { connected: { [toolkit]: boolean } }, con cada toolkit pedido
//   connect       → { redirect_url: 'https://…' }
//   execute       → el envoltorio de Composio { successful: boolean, data, error }. `data` es
//                   el resultado de la herramienta: arbitrario, no se valida y es lo que se
//                   devuelve. `successful: false` es un fallo de la herramienta, no un resultado.

import { supabase } from '@/lib/supabase'

const FN_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${import.meta.env.VITE_SUPABASE_FN}`

/** Fallo explícito del proxy. Nunca se devuelve un resultado vacío en su lugar:
 *  - 'sin_sesion': no hay usuario logueado (no se llama a la function).
 *  - 'http': la function respondió fuera de 2xx (`status` dice cuál: 401, 403, 429, 500…).
 *  - 'error_funcional': respondió 2xx pero con un error (`error`, `ok: false`,
 *    `success: false` o `successful: false`): la operación no se hizo.
 *  - 'respuesta_invalida': respondió 2xx pero sin la forma que el contrato de la acción pide. */
export class ComposioError extends Error {
  readonly tipo: 'sin_sesion' | 'http' | 'error_funcional' | 'respuesta_invalida'
  readonly status?: number

  constructor(message: string, tipo: ComposioError['tipo'], status?: number) {
    super(message)
    this.name = 'ComposioError'
    this.tipo = tipo
    this.status = status
  }
}

const invalida = (que: string): ComposioError =>
  new ComposioError(`La integración respondió sin ${que}.`, 'respuesta_invalida')

async function callProxy(payload: Record<string, unknown>): Promise<Record<string, unknown>> {
  // Manda el access token del usuario logueado: la function lo usa para atar la
  // conexión (y para asignar el tenant server-side en assign_tenant). Sin sesión no hay
  // a quién atarla: se corta acá.
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new ComposioError('Inicia sesión para usar las integraciones.', 'sin_sesion')
  const res = await fetch(FN_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload)
  })
  let body: unknown
  try {
    body = await res.json()
  } catch {
    body = undefined
  }
  const obj =
    body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : null
  if (!res.ok) {
    const detalle = typeof obj?.error === 'string' ? obj.error : `HTTP ${res.status}`
    throw new ComposioError(`La integración falló: ${detalle}`, 'http', res.status)
  }
  if (!obj) {
    throw new ComposioError('La integración respondió algo que no es JSON.', 'respuesta_invalida', res.status)
  }
  const conError = obj.error !== undefined && obj.error !== null && obj.error !== ''
  if (conError || obj.ok === false || obj.success === false || obj.successful === false) {
    const detalle = typeof obj.error === 'string' && obj.error ? obj.error : 'la operación no se completó'
    throw new ComposioError(`La integración falló: ${detalle}`, 'error_funcional', res.status)
  }
  return obj
}

// ¿El usuario logueado ya conectó estos toolkits? Devuelve { slug: boolean } (slug en
// minúsculas, uno por toolkit pedido).
export async function composioStatus(toolkits: string[]): Promise<Record<string, boolean>> {
  const out = await callProxy({ action: 'status', toolkits })
  const c = out.connected
  if (!c || typeof c !== 'object' || Array.isArray(c)) throw invalida('el estado de conexión')
  const connected = c as Record<string, unknown>
  for (const t of toolkits) {
    if (typeof connected[t.toLowerCase()] !== 'boolean') throw invalida(`el estado de ${t}`)
  }
  if (!Object.values(connected).every((v) => typeof v === 'boolean')) throw invalida('un estado válido')
  return connected as Record<string, boolean>
}

// Inicia el OAuth del toolkit para el usuario logueado; devuelve la URL a abrir.
// Ábrela (window.open o redirect); al volver, vuelve a consultar el status.
export async function composioConnectUrl(toolkit: string): Promise<string> {
  const out = await callProxy({ action: 'connect', toolkit })
  const url = out.redirect_url
  if (typeof url !== 'string' || !/^https:\/\//i.test(url)) throw invalida('la URL de conexión')
  return url
}

// Ejecuta un tool de Composio (server-side, la key vive en la function). Devuelve el
// resultado de la herramienta en `data`; si la herramienta falló, lanza ComposioError.
export async function executeComposioTool(
  toolSlug: string,
  args: Record<string, unknown>
): Promise<{ data: unknown }> {
  const out = await callProxy({ action: 'execute', toolSlug, arguments: args })
  if (out.successful !== true || !('data' in out)) throw invalida('el resultado de la herramienta')
  return { data: out.data }
}

// Asigna el tenant del usuario logueado del lado servidor (llamar UNA vez tras
// signUp / retorno del OAuth). El tenant está horneado en la function: el cliente
// no puede elegir otro. Idempotente. Resuelve solo si el servidor confirma la asignación.
export async function claimTenant(): Promise<void> {
  const out = await callProxy({ action: 'assign_tenant' })
  if (out.ok !== true || typeof out.tenant !== 'string' || !out.tenant) {
    throw invalida('la confirmación de la asignación')
  }
}
