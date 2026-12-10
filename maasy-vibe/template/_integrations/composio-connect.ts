// =============================================================================
// Cliente (NAVEGADOR) para las integraciones per-usuario vía Composio.
// =============================================================================
//
// Cada usuario final conecta SU propia cuenta (Gmail, Stripe, Slack…). Este
// helper habla con la Edge Function proxy que Believable despliega en el box de
// Supabase; la Composio key vive en esa function (server-side), nunca acá.
//
// Requiere:
//   - El usuario logueado con Supabase (ver AUTH.md): la conexión se ata a su id.
//   - VITE_SUPABASE_URL y VITE_SUPABASE_FN: Believable las inyecta al deployar
//     cuando el proyecto tiene integraciones.

import { supabase } from '@/lib/supabase'

const FN_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${import.meta.env.VITE_SUPABASE_FN}`

/** Fallo explícito del proxy (auditoría 2026-12-09, H5). Antes un 401/500 o una respuesta
 *  que no era JSON se volvían `{}`: un status vacío, una ejecución "resuelta" o un tenant
 *  "asignado" que nunca pasaron. Ahora cada caso lanza esto, con su tipo:
 *  - 'sin_sesion': no hay usuario logueado (no se llama a la function).
 *  - 'http': la function respondió fuera de 2xx (`status` dice cuál: 401, 403, 429, 500…).
 *  - 'respuesta_invalida': respondió 2xx pero no con el JSON esperado. */
export class ComposioError extends Error {
  readonly tipo: 'sin_sesion' | 'http' | 'respuesta_invalida'
  readonly status?: number

  constructor(message: string, tipo: ComposioError['tipo'], status?: number) {
    super(message)
    this.name = 'ComposioError'
    this.tipo = tipo
    this.status = status
  }
}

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
  return obj
}

async function currentUserId(): Promise<string | undefined> {
  const { data } = await supabase.auth.getUser()
  return data.user?.id
}

// ¿El usuario logueado ya conectó estos toolkits? Devuelve { slug: boolean }.
export async function composioStatus(toolkits: string[]): Promise<Record<string, boolean>> {
  const userId = await currentUserId()
  const out = await callProxy({ action: 'status', toolkits, userId })
  const connected = out.connected
  if (!connected || typeof connected !== 'object') {
    throw new ComposioError('La integración no devolvió el estado de conexión.', 'respuesta_invalida')
  }
  return connected as Record<string, boolean>
}

// Inicia el OAuth del toolkit para el usuario logueado; devuelve la URL a abrir.
// Ábrela (window.open o redirect); al volver, vuelve a consultar el status.
export async function composioConnectUrl(toolkit: string): Promise<string> {
  const userId = await currentUserId()
  const out = await callProxy({ action: 'connect', toolkit, userId })
  const url = out.redirect_url as string | undefined
  if (!url) throw new Error((out.error as string) || 'No pude iniciar la conexión')
  return url
}

// Ejecuta un tool de Composio (server-side, la key vive en la function).
export async function executeComposioTool(
  toolSlug: string,
  args: Record<string, unknown>,
  opts?: { userId?: string }
): Promise<unknown> {
  return callProxy({ action: 'execute', toolSlug, arguments: args, userId: opts?.userId })
}

// Asigna el tenant del usuario logueado del lado servidor (llamar UNA vez tras
// signUp / retorno del OAuth). El tenant está horneado en la function: el cliente
// no puede elegir otro. Idempotente.
export async function claimTenant(): Promise<void> {
  await callProxy({ action: 'assign_tenant' })
}
