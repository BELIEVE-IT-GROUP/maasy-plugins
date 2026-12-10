// Cliente Redis de la app. Believable inyecta VITE_REDIS_PROXY_URL al deployar como
// full-stack. Es un proxy compartido que aísla tus keys con un prefijo server-side, así que
// nunca chocas con otra app.
//
// Copia este archivo a src/ (ej. src/lib/redis.ts); necesita `src/lib/supabase.ts`
// (copiado de `_backend/supabase.ts`).
//
// Quién puede qué (lo decide el proxy, no este archivo):
//   - Sin sesión, con VITE_SUPABASE_TENANT_KEY: solo `get` y `lpush`. Esa llave viaja en el
//     bundle: es PÚBLICA, la tiene cualquier visitante. Todo lo que guardes en Redis lo puede
//     leer cualquiera, y cualquiera puede encolar.
//   - Con un usuario logueado (su access token): además set, del, incr, expire, rpop y
//     publish. Sin sesión, esas responden 403.
//
// Úsalo para cache, colas simples (lpush/rpop) y contadores de producto (likes, vistas).
// NUNCA para rate limiting, cuotas ni nada que proteja algo: cualquier usuario logueado
// puede borrar o resetear esas keys desde su navegador. Los límites de seguridad van del
// lado servidor (RLS o una Edge Function). Tampoco para datos privados ni para datos que
// deban sobrevivir un reinicio del box: para eso, Supabase con RLS.

import { supabase } from '@/lib/supabase'

const url = import.meta.env.VITE_REDIS_PROXY_URL as string
const tenantKey = import.meta.env.VITE_SUPABASE_TENANT_KEY as string

type RedisAction = 'get' | 'set' | 'del' | 'incr' | 'expire' | 'lpush' | 'rpop' | 'publish'

async function call(
  action: RedisAction,
  body: Record<string, unknown> = {}
): Promise<unknown> {
  // La sesión del usuario si hay; si no, la llave pública del tenant (solo get/lpush).
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token || tenantKey
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...body })
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error || `redis ${action} falló (HTTP ${res.status})`)
  return json.result
}

export const redis = {
  get: (key: string): Promise<string | null> => call('get', { key }) as Promise<string | null>,
  // ttl en segundos (opcional). Requiere sesión.
  set: (key: string, value: string, ttl?: number): Promise<unknown> => call('set', { key, value, ttl }),
  del: (key: string): Promise<number> => call('del', { key }) as Promise<number>,
  incr: (key: string): Promise<number> => call('incr', { key }) as Promise<number>,
  expire: (key: string, ttl: number): Promise<number> => call('expire', { key, ttl }) as Promise<number>,
  // Cola simple: lpush para encolar (público), rpop para desencolar (requiere sesión). FIFO.
  lpush: (key: string, value: string): Promise<number> => call('lpush', { key, value }) as Promise<number>,
  rpop: (key: string): Promise<string | null> => call('rpop', { key }) as Promise<string | null>,
  publish: (channel: string, message: string): Promise<number> =>
    call('publish', { channel, message }) as Promise<number>
}
