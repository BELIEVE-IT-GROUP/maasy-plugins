// Panel de Believable en Claude Code y Claude Desktop (T-136, BLUEPRINT-V2 Step 4). Lo aprendido en el spike
// (docs/specs/plugin-claude-code/spike-ui-desktop.md) manda aquí:
// - Nunca $.ui.ask desde un botón, la franja o un hook fuera de un turno: deja a Desktop en "Pensando". Las
//   preguntas del panel se dibujan en el panel (el "¿publicar?" de abajo).
// - Ningún botón envía por la persona: deja el texto en el prompt con $.prompt.fill y ella aprieta Enter.
//   La única acción directa es Publicar, que la persona confirma en el mismo panel.
// - Nada de await largo en un onPress (el motor corta a los 10 s): lo largo corre con void.
// - Wordmark en texto: "Believable" en un color y el punto en cian (BOS-25).
// - Tema solo si otro mod no puso el suyo: dos $.theme.set compiten y el último gana.
// - Fuera de un proyecto de Believable (esProyectoBelievable) el mod no se mete (T-136c): sin tema, sin paneles,
//   sin franja y sin llamar al MCP; solo queda /maasy-vibe-panel para abrirlo a mano. Con el plugin a nivel de
//   usuario, cada sesión de la máquina (BeDev, `claude -p`) pasa por aquí.
// - session.start no espera nada: devuelve apenas corre next y todo lo demás va en void con catch, para que una
//   sesión sin UI arranque igual que sin el plugin.
import { atom, read, update } from 'claude-code'
import type { EngineInterface as Engine, McpToolResult, Register, ThemeSetArgs } from 'claude-code'

import type { Panel } from '../types'
import {
  enlaces,
  esProyectoBelievable,
  faltan,
  accionDeTool,
  checklistDeResultado,
  leerProyecto,
  leerSesion,
  mensajeDeCheck,
  modoLegible,
  pedidoDeArreglo,
  SEÑAL,
  siguientePaso,
  type Paso
} from './estado'
import { makeColors } from './make-colors.js'

const PROYECTO = { id: 'maasy-vibe-proyecto', title: 'Maasy Vibe' } as const
const CHECKLIST = { id: 'maasy-vibe-checklist', title: 'Checklist' } as const
const TEXTO_2 = '#9aa6c0'
const TEXTO_MUDO = '#8590ab'
const FONDO = '#161f36'
// Lo que cambia la app en disco: después de esto el sitio publicado queda atrás.
const EDITAN = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit'])

const INICIAL: Panel = { sesion: null, proyecto: null, checklist: null, cambios: false, ocupado: null, confirmar: false, mensaje: null, solicitud: 0, publicando: 0 }
const panel = atom({ plugin: 'maasy-vibe', key: 'panel' } as const, INICIAL, { shape: 'panel-3' })
const franjaOculta = atom({ plugin: 'maasy-vibe', key: 'franjaOculta' } as const, false)
const otroTema = atom({ plugin: 'maasy-vibe', key: 'otroTema' } as const, false)
// La carpeta es un proyecto de Believable: solo entonces hay tema, paneles al abrir y franja.
const activo = atom({ plugin: 'maasy-vibe', key: 'activo' } as const, false)

// Chrome navy de la UI de Believable (theme.css); primario #2b6bff en las acciones, la señal cian en el texto.
const { theme } = makeColors({
  label: 'Maasy Vibe',
  only: 'dark',
  roles: { accent: '#2b6bff', danger: '#f8717a', success: '#34d399', warning: '#f5c542', pro: SEÑAL },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0f1527',
        'surface-1': '#161f36',
        'surface-2': '#1e2845',
        'surface-3': '#1e2845',
        'text-primary': '#f4f6fb',
        'text-secondary': TEXTO_2,
        'text-muted': TEXTO_MUDO
      }
    }
  }
})
export const LOOK: ThemeSetArgs = { colors: theme }

const cambiar = ($: Engine, f: (p: Panel) => Partial<Panel>) => update($, panel, (p) => ({ ...p, ...f(p) }))

/**
 * R01 · Lo que deja de valer al publicar, al empezar otra comprobación o al cambiar de publicación: el checklist y la
 * comprobación en curso, cuya respuesta ya no se aplica (sube `solicitud`). Una republicación conserva la URL, así que
 * la URL sola no distingue el checklist de un build del de otro.
 */
const invalidar = (p: Panel): Partial<Panel> => ({ checklist: null, solicitud: p.solicitud + 1, ocupado: p.ocupado === 'check' ? null : p.ocupado })

/**
 * Cada publicación (del panel o del chat) se cuenta al empezar y se descuenta al terminar, dentro de cambiar: con dos
 * en curso, la primera que termina no deja el panel libre mientras la otra sigue (ni se acepta una comprobación).
 */
const empezarPublicacion = (p: Panel): Partial<Panel> => ({ ...invalidar(p), publicando: p.publicando + 1, ocupado: 'publicar' })
const terminarPublicacion = (p: Panel): Partial<Panel> => {
  const publicando = Math.max(0, p.publicando - 1)
  return { publicando, ocupado: publicando > 0 ? 'publicar' : p.ocupado === 'publicar' ? null : p.ocupado }
}

const textoDe = (r: McpToolResult): string =>
  r.content
    .map((b) => (b.type === 'text' && 'text' in b ? String(b.text) : ''))
    .filter(Boolean)
    .join('\n')

/** Una tool del MCP del plugin; null si el servidor no está. El key de .mcp.json se resuelve al nombre de /mcp. */
async function llamar($: Engine, tool: string, args?: Record<string, unknown>): Promise<McpToolResult | null> {
  const c = await $.mcp.connect('vibe')
  if (!c.isConnected) return null
  return $.mcp.call(c.server, tool, args)
}

/** Relee la carpeta: el proyecto del panel y si es de Believable. Devuelve esto último. */
async function refrescarProyecto($: Engine): Promise<boolean> {
  const cwd = await $.session.cwd()
  const leer = (f: string): Promise<string | null> => $.fs.read(`${cwd}/${f}`).then((t: unknown) => (typeof t === 'string' ? t : null), () => null)
  const archivos = ['package.json', '.believable/project.json', 'CLAUDE.md', 'src/lib/supabase.ts'].map(leer)
  const [pkg, proj, claudeMd, supabaseTs] = await Promise.all(archivos)
  const proyecto = leerProyecto(pkg, proj, cwd, supabaseTs)
  const es = esProyectoBelievable(proj, claudeMd)
  // Otra publicación (u otro proyecto): el checklist y la comprobación en curso eran de la anterior.
  await cambiar($, (p) => (proyecto?.publishId && proyecto.publishId === p.proyecto?.publishId ? { proyecto } : { proyecto, ...invalidar(p) }))
  if (es !== (await read($, activo))) await update($, activo, () => es)
  return es
}

/** Al arrancar, solo dentro de un proyecto de Believable: tema (si nadie puso otro), paneles y datos. */
async function arrancar($: Engine): Promise<void> {
  if (!(await refrescarProyecto($))) return
  if (!(await read($, otroTema))) void $.theme.set(LOOK).catch(() => {})
  void $.ui.open(PROYECTO).catch(() => {})
  void $.ui.open(CHECKLIST).catch(() => {})
  await refrescarSesion($)
  await correrCheck($)
}

async function refrescarSesion($: Engine): Promise<void> {
  const r = await llamar($, 'vibe_whoami').catch(() => null)
  const sesion = r ? leerSesion(r.structuredContent) : null
  if (sesion) await cambiar($, () => ({ sesion }))
}

/** Una comprobación en curso: el número de solicitud y la publicación que tenía el panel al empezarla. */
type Pedido = { solicitud: number; publishId: string }

/**
 * R01 · Toda comprobación, la pida el panel o el modelo desde el chat, toma su número AL EMPEZAR: invalida el checklist
 * anterior (y otra comprobación en curso) y deja el panel en "comprobando". null si no hay publicación o se está
 * publicando: lo que revise ahora describe el build que se está reemplazando.
 */
async function empezarCheck($: Engine): Promise<Pedido | null> {
  let pedido: Pedido | null = null
  await cambiar($, (p) => {
    if (!p.proyecto?.publishId || p.ocupado === 'publicar') return {}
    const nuevo = invalidar(p)
    pedido = { solicitud: nuevo.solicitud ?? 0, publishId: p.proyecto.publishId }
    return { ...nuevo, ocupado: 'check', mensaje: null }
  })
  return pedido
}

/** La respuesta vale solo si sigue siendo la última solicitud para la misma publicación; si no, se descarta. */
const aplicarCheck = ($: Engine, pedido: Pedido, resultado: Partial<Panel>) =>
  cambiar($, (p) => (p.solicitud === pedido.solicitud && p.proyecto?.publishId === pedido.publishId ? { ...resultado, ocupado: null } : {}))

async function correrCheck($: Engine): Promise<void> {
  const pedido = await empezarCheck($)
  if (!pedido) return
  let resultado: Partial<Panel>
  try {
    const r = await llamar($, 'vibe_check', { path: await $.session.cwd() })
    const checklist = r && !r.isError ? checklistDeResultado(r) : null
    // Si la revisión falla, el checklist queda vacío: con el anterior la franja diría que la app está lista (H01).
    resultado = checklist ? { checklist, mensaje: null } : { checklist: null, mensaje: r ? mensajeDeCheck(textoDe(r)) : 'No encontré el servidor del plugin de Maasy Vibe.' }
  } catch (err) {
    resultado = { checklist: null, mensaje: `No pude correr el checklist: ${String(err)}` }
  }
  await aplicarCheck($, pedido, resultado)
}

/** Después de publicar (desde el panel o porque el modelo llamó la tool): todo de nuevo. */
async function despuesDePublicar($: Engine): Promise<void> {
  // R01: en el mismo cambio que `cambios: false`, para que nunca haya un instante "al día" con la aprobación de otro build.
  await cambiar($, (p) => ({ ...invalidar(p), cambios: false }))
  await refrescarProyecto($)
  await Promise.all([refrescarSesion($), correrCheck($)])
}

export async function publicar($: Engine): Promise<void> {
  await cambiar($, (p) => ({ ...empezarPublicacion(p), confirmar: false, mensaje: null }))
  $.ui.toast('Maasy Vibe: publicando. Compila si hace falta, sube el build y lo verifica; puede tardar unos minutos.')
  let ok = false
  try {
    const r = await llamar($, 'vibe_publish', { path: await $.session.cwd() })
    const t = r ? textoDe(r) : 'No encontré el servidor del plugin de Maasy Vibe.'
    ok = !!r && !r.isError
    const lineas = t.split('\n').filter(Boolean)
    const resumen = (ok ? lineas.find((l) => l.startsWith('Subidos')) : lineas[lineas.length - 1]) ?? t
    $.ui.toast(ok ? `Maasy Vibe: publicado. ${resumen}` : `Maasy Vibe: no se publicó. ${resumen}`)
    await cambiar($, () => ({ mensaje: resumen }))
  } catch (err) {
    $.ui.toast(`Maasy Vibe: no se publicó. ${String(err)}`)
  } finally {
    await cambiar($, terminarPublicacion)
  }
  if (ok) await despuesDePublicar($)
}

async function refrescarTodo($: Engine): Promise<void> {
  await refrescarProyecto($)
  await refrescarSesion($)
  await correrCheck($)
}

type Elementos = ReturnType<Engine['ui']['resolve']>

const wordmark = ({ Text }: Elementos) => (
  <Text bold>
    Maasy Vibe<Text color={SEÑAL}>.</Text>
  </Text>
)

export const register: Register = (on) => {
  on('session.start', async ($, e, next) => {
    const ran = await next(e)
    void $.command.register({ name: 'maasy-vibe-panel', description: 'Abre el panel de Maasy Vibe' }).catch(() => {})
    void arrancar($).catch(() => {})
    return ran
  })

  // Si otro mod pone su tema, se queda el suyo: el de Believable no se vuelve a poner encima.
  on('theme.set', async ($, e, next) => {
    if (next.origin.plugin !== $.plugin.name) await update($, otroTema, () => true)
    return next(e)
  }).catch(($, e, next) => (next.called ? next(e) : next(e)))

  on('command.run', { command: 'maasy-vibe-panel' }, async ($) => {
    await $.ui.open({ ...PROYECTO, focus: true })
    void refrescarTodo($).catch(() => {})
    return { text: 'Panel de Maasy Vibe abierto.' }
  })

  // El panel se actualiza solo: tras una edición, y tras publicar, revisar o crear desde el chat.
  on('tool.call', async ($, e, next) => {
    const tool = accionDeTool(e.tool)
    const publica = tool === 'publish' || tool === 'unpublish'
    // R01: el número se toma antes de llamar la tool, como en correrCheck. Mientras el modelo publica, el checklist de
    // antes ya no describe lo que queda en línea, y una revisión empezada antes de publicar ya no se aplica.
    const pedido = tool === 'check' ? await empezarCheck($).catch(() => null) : null
    if (publica) await cambiar($, empezarPublicacion).catch(() => {})
    let ran: Awaited<ReturnType<typeof next>> | undefined
    try {
      ran = await next(e)
    } finally {
      // Si la tool no corrió o falló, la revisión del modelo no deja checklist y el panel deja de decir "publicando".
      const fallo = !ran || ran.deny !== undefined || !!ran.isError
      if (pedido && fallo) void aplicarCheck($, pedido, { checklist: null }).catch(() => {})
      if (publica) await cambiar($, terminarPublicacion).catch(() => {})
    }
    if (ran.deny !== undefined || ran.isError) return ran
    if (EDITAN.has(e.tool)) {
      void cambiar($, (p) => ({ cambios: p.cambios || !!p.proyecto?.publishId }))
    } else if (publica) {
      void despuesDePublicar($).catch(() => {})
    } else if (pedido) {
      // Sin checklist legible en la respuesta, el panel lo pide él mismo (y esa solicitud supera a esta).
      const checklist = checklistDeResultado(ran.result)
      const vigente = async () => (await read($, panel)).solicitud === pedido.solicitud && correrCheck($)
      void (checklist ? aplicarCheck($, pedido, { checklist, mensaje: null }) : vigente()).catch(() => {})
    } else if (tool === 'new' || tool === 'login' || tool === 'logout') {
      void refrescarProyecto($)
        .then(() => refrescarSesion($))
        .catch(() => {})
    }
    return ran
  }).catch(($, e, next) => next(e))

  // package.json o .believable/ pudieron cambiar por otro camino (Bash, git): se releen al cerrar el turno.
  on('turn.complete', async ($, e, next) => {
    const ran = await next(e)
    void refrescarProyecto($).catch(() => {})
    return ran
  })

  on('ui.render', { component: 'Pane', requestId: PROYECTO.id }, async ($, e) => {
    const ui = $.ui.resolve(e)
    const { Box, Text, Button, Link } = ui
    const p = await read($, panel)
    const paso = siguientePaso(p)
    const fila = e.props.bodyColumns < 50 ? 'column' : 'row'
    const pr = p.proyecto
    const s = p.sesion
    if (!pr) {
      return (
        <Box flexDirection="column" gap={1} padding={1} backgroundColor={FONDO}>
          {wordmark(ui)}
          <Text color={TEXTO_2}>No hay una app de Believable en esta carpeta.</Text>
          <Text color={TEXTO_MUDO}>Empezar deja /maasy-vibe:start en el prompt: apriétalo con Enter.</Text>
          <Button key="empezar" variant="primary" hotkey="1" onPress={() => $.prompt.fill({ text: '/maasy-vibe:start', mode: 'replace' })}>
            Empezar
          </Button>
          {s && !s.sesion && <Text color={TEXTO_MUDO}>Sin sesión: Maasy Vibe te pide entrar al empezar.</Text>}
        </Box>
      )
    }
    return (
      <Box flexDirection="column" gap={1} padding={1} backgroundColor={FONDO}>
        {wordmark(ui)}
        <Box flexDirection="column">
          <Text bold>{pr.nombre}</Text>
          <Text color={TEXTO_2}>Modo: {modoLegible(pr.modo)}</Text>
          {pr.url ? <Link key="url" href={pr.url} label={pr.url.replace('https://', '')} /> : <Text color={TEXTO_2}>Sin publicar</Text>}
          {s?.sesion ? (
            <Text color={TEXTO_2}>
              Plan {s.plan ?? '—'} · {s.cupo ?? 'cupo sin dato'}
            </Text>
          ) : s ? (
            <Button key="entrar" plain onPress={() => $.prompt.fill({ text: '/maasy-vibe:login', mode: 'replace' })}>
              Sin sesión: entrar
            </Button>
          ) : (
            <Text color={TEXTO_MUDO}>Revisando la cuenta…</Text>
          )}
        </Box>

        <Box flexDirection="column">
          <Text bold>Siguiente paso</Text>
          <Text color={TEXTO_2}>{paso.titulo}</Text>
          {botonDePaso($, ui, paso, 'paso')}
        </Box>

        <Box flexDirection="column">
          <Text bold>Publicar</Text>
          {p.ocupado === 'publicar' ? (
            <Text color={SEÑAL}>Publicando…</Text>
          ) : p.confirmar ? (
            <Box flexDirection="column">
              <Text>¿Publicar {pr.nombre}{pr.url ? ` en ${pr.url.replace('https://', '')}` : ' en un subdominio nuevo'}?</Text>
              <Box flexDirection={fila} gap={1}>
                <Button key="publicar-si" variant="primary" hotkey="y" onPress={() => void publicar($)}>
                  Sí, publicar
                </Button>
                <Button key="publicar-no" role="dismiss" onPress={() => cambiar($, () => ({ confirmar: false }))}>
                  Cancelar
                </Button>
              </Box>
            </Box>
          ) : (
            <Button key="publicar" variant="primary" hotkey="p" onPress={() => cambiar($, () => ({ confirmar: true, mensaje: null }))}>
              {pr.publishId ? 'Publicar de nuevo' : 'Publicar'}
            </Button>
          )}
          {p.mensaje && <Text color={TEXTO_MUDO}>{p.mensaje}</Text>}
        </Box>

        <Box flexDirection="column">
          <Text bold>Integraciones y Cloud</Text>
          {enlaces(pr.publishId).map((l) => (
            <Link key={`cp-${l.label}`} href={l.href} label={l.label} />
          ))}
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'Pane', requestId: CHECKLIST.id }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const p = await read($, panel)
    const c = p.checklist
    const f = faltan(c)
    return (
      <Box flexDirection="column" gap={1} padding={1} backgroundColor={FONDO}>
        <Text bold>Listo para producción</Text>
        {!p.proyecto?.publishId ? (
          <Text color={TEXTO_2}>El checklist revisa el sitio publicado: publica primero.</Text>
        ) : (
          <Box flexDirection="column" gap={1}>
            {p.ocupado === 'check' ? (
              <Text color={SEÑAL}>Revisando el sitio…</Text>
            ) : (
              <Button key="revisar" hotkey="r" onPress={() => void correrCheck($).catch(() => {})}>
                Revisar ahora
              </Button>
            )}
            {c && <Text color={c.lista ? '#34d399' : TEXTO_2}>{c.lista ? 'Lista para producción.' : `Faltan ${f.length}.`}</Text>}
            {f.map((i) => (
              <Box key={`falta-${i.id}`} flexDirection="column">
                <Text>✗ {i.titulo}</Text>
                <Text color={TEXTO_MUDO}>{i.detalle}</Text>
                <Button key={`pedir-${i.id}`} plain onPress={() => $.prompt.fill({ text: pedidoDeArreglo(i), mode: 'replace' })}>
                  Pídeselo a Believable
                </Button>
              </Box>
            ))}
            {c?.items
              .filter((i) => i.estado !== 'falta')
              .map((i) => (
                <Text color={i.estado === 'ok' ? TEXTO_2 : TEXTO_MUDO}>
                  {i.estado === 'ok' ? '✓' : '·'} {i.titulo}
                </Text>
              ))}
            {p.mensaje && !c && <Text color={TEXTO_MUDO}>{p.mensaje}</Text>}
          </Box>
        )}
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || !(await read($, activo)) || (await read($, franjaOculta))) return next(e)
    const ui = $.ui.resolve(e)
    const { Box, Text, Button, Link } = ui
    const paso = siguientePaso(await read($, panel))
    return (
      <Box flexDirection="row" gap={1} backgroundColor="#1e2845" paddingX={1}>
        {wordmark(ui)}
        <Text color={TEXTO_2}>{paso.titulo}</Text>
        {botonDePaso($, ui, paso, 'franja-paso')}
        <Button key="franja-panel" plain onPress={() => $.ui.open({ ...PROYECTO, focus: true })}>
          Panel
        </Button>
        <Button key="franja-ocultar" role="dismiss" dimColor onPress={() => update($, franjaOculta, () => true)}>
          Ocultar
        </Button>
      </Box>
    )
  })
}

/** El botón del siguiente paso: deja el texto en el prompt, abre el checklist o enlaza al control plane. */
function botonDePaso($: Engine, { Button, Link }: Elementos, paso: Paso, key: string) {
  const a = paso.accion
  if (!a || !paso.boton) return null
  if (a.tipo === 'link') return <Link key={key} href={a.href} label={paso.boton} />
  if (a.tipo === 'checklist') return <Button key={key} plain onPress={() => $.ui.open({ ...CHECKLIST, focus: true })}>{paso.boton}</Button>
  return <Button key={key} plain onPress={() => $.prompt.fill({ text: a.texto, mode: 'replace' })}>{paso.boton}</Button>
}
