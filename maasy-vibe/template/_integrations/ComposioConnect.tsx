// =============================================================================
// Componente de REFERENCIA: botón "Conectar <toolkit>" para el usuario final.
// =============================================================================
//
// Copia este archivo a src/components/ (y composio-connect.ts a src/lib/)
// cuando una integración la conecta cada usuario final (no el builder).
// Adáptalo a la marca de la app (estilos, textos).
// El usuario debe estar logueado con Supabase (ver AUTH.md); la conexión queda
// atada a su cuenta.
//
// Uso:
//   <ComposioConnect toolkit="gmail" label="Gmail" />
//
// Tres estados distintos, nunca uno disfrazado de otro: conectado, desconectado y "no se
// pudo comprobar" (con su mensaje y un botón para reintentar). Un 401 o un 500 no es
// "desconectado": decirle eso al usuario lo manda a conectar de nuevo algo que quizá ya está.

import { useCallback, useEffect, useState } from 'react'
import { ComposioError, composioStatus, composioConnectUrl } from '@/lib/composio-connect'

export type EstadoConexion =
  | { tipo: 'cargando' }
  | { tipo: 'conectado' }
  | { tipo: 'desconectado' }
  | { tipo: 'error'; mensaje: string }

/** Texto para el usuario a partir de cualquier fallo del helper (o de otra cosa). */
export function mensajeDeError(e: unknown): string {
  if (e instanceof ComposioError) {
    if (e.tipo === 'http' && (e.status === 401 || e.status === 403)) {
      return 'Tu sesión venció o no tiene permiso. Inicia sesión de nuevo.'
    }
    if (e.tipo === 'http' && e.status === 429) {
      return 'Demasiados intentos. Espera un momento y vuelve a intentarlo.'
    }
    return e.message
  }
  return 'No pudimos hablar con la integración. Revisa tu conexión a internet.'
}

/** Consulta el estado. Nunca rechaza: un fallo es el estado 'error', no 'desconectado'. */
export async function consultarEstado(toolkit: string): Promise<EstadoConexion> {
  try {
    const status = await composioStatus([toolkit])
    return status[toolkit.toLowerCase()] ? { tipo: 'conectado' } : { tipo: 'desconectado' }
  } catch (e) {
    return { tipo: 'error', mensaje: mensajeDeError(e) }
  }
}

/** Pide la URL del OAuth y la abre. Nunca rechaza: devuelve el mensaje de error o null.
 *  `ventana` se abre ANTES de la petición, bajo el clic del usuario: abrirla después de
 *  esperar la red pierde el gesto y el navegador puede bloquearla. Si no se pudo abrir
 *  (null), se navega en la misma pestaña. Si la petición falla, la ventana se cierra. */
export async function pedirConexion(
  toolkit: string,
  ventana: Window | null,
  irA: (url: string) => void = (url) => window.location.assign(url)
): Promise<string | null> {
  try {
    const url = await composioConnectUrl(toolkit)
    if (ventana && !ventana.closed) ventana.location.href = url
    else irA(url)
    return null
  } catch (e) {
    ventana?.close()
    return mensajeDeError(e)
  }
}

/** La vista, sin efectos: se prueba con renderToString. */
export function ComposioConnectView({
  name,
  estado,
  busy,
  errorConexion,
  onConnect,
  onRetry
}: {
  name: string
  estado: EstadoConexion
  busy: boolean
  errorConexion: string | null
  onConnect: () => void
  onRetry: () => void
}): React.JSX.Element {
  if (estado.tipo === 'cargando') return <span className="text-sm text-neutral-500">Cargando…</span>
  if (estado.tipo === 'conectado') return <span className="text-sm text-green-600">{name} conectado</span>
  if (estado.tipo === 'error') {
    return (
      <div role="alert" className="flex flex-col items-start gap-2 text-sm">
        <span className="text-red-600">
          No pudimos comprobar la conexión con {name}. {estado.mensaje}
        </span>
        <button onClick={onRetry} className="rounded-md border px-3 py-1.5">
          Reintentar
        </button>
      </div>
    )
  }
  return (
    <div className="flex flex-col items-start gap-2 text-sm">
      <button
        onClick={onConnect}
        disabled={busy}
        className="rounded-md border px-3 py-1.5 disabled:opacity-50"
      >
        {busy ? 'Abriendo…' : `Conectar ${name}`}
      </button>
      {errorConexion && (
        <span role="alert" className="text-red-600">
          No se pudo conectar {name}. {errorConexion}
        </span>
      )}
    </div>
  )
}

export function ComposioConnect({
  toolkit,
  label
}: {
  toolkit: string
  label?: string
}): React.JSX.Element {
  const [estado, setEstado] = useState<EstadoConexion>({ tipo: 'cargando' })
  const [busy, setBusy] = useState(false)
  const [errorConexion, setErrorConexion] = useState<string | null>(null)
  const name = label || toolkit

  const refresh = useCallback(async () => {
    setEstado(await consultarEstado(toolkit))
  }, [toolkit])

  useEffect(() => {
    void refresh()
    // Al volver del OAuth (la pestaña recupera el foco), vuelve a chequear.
    const onFocus = (): void => void refresh()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [refresh])

  const connect = async (): Promise<void> => {
    setBusy(true)
    setErrorConexion(null)
    // Bajo el gesto del clic (ver pedirConexion). Sin 'noopener': con él window.open
    // devuelve null y no habría ventana que redirigir; se corta el opener a mano.
    const ventana = window.open('', '_blank')
    if (ventana) ventana.opener = null
    setErrorConexion(await pedirConexion(toolkit, ventana))
    setBusy(false)
  }

  const retry = (): void => {
    setEstado({ tipo: 'cargando' })
    void refresh()
  }

  return (
    <ComposioConnectView
      name={name}
      estado={estado}
      busy={busy}
      errorConexion={errorConexion}
      onConnect={() => void connect()}
      onRetry={retry}
    />
  )
}
