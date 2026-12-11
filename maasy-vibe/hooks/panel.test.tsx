// El panel con publicaciones simultáneas: los hooks del test hacen de motor.
// Corre con: claude plugin test maasy-vibe
import { expect, test } from 'claude-code/testing'

type Motor = Parameters<Parameters<typeof test>[1]>[0]
type On = Parameters<Parameters<typeof test>[1]>[1]

const CWD = '/tmp/mi-app'
const URL_APP = 'https://mi-app-abc.apps.believe-global.com'
const ARCHIVOS: Record<string, string> = {
  'package.json': JSON.stringify({ name: 'mi-app', dependencies: { react: '19' } }),
  '.believable/project.json': JSON.stringify({ id: 'mi-app-1', publishId: 'mi-app-abc', modo: 'plantilla', domains: [{ host: 'mi-app.co' }] })
}
const APROBADO = { url: URL_APP, lista: true, items: [{ id: 'robots', grupo: 'web', titulo: 'robots.txt', estado: 'ok', detalle: 'Responde 200.', pedido: null }] }
const TOOL = (x: string) => `mcp__plugin_maasy-vibe_vibe__vibe_${x}`

const hasta = async (cond: () => boolean) => {
  for (let i = 0; i < 100 && !cond(); i++) await new Promise((r) => setTimeout(r, 10))
}
const unRato = () => new Promise((r) => setTimeout(r, 150))

/** El motor de mentira: la carpeta, el MCP del plugin (vibe_check siempre aprueba) y la UI. */
function motor(on: On) {
  const llamadas: string[] = []
  on('session.cwd', () => ({ value: CWD }))
  on('fs.read', (_, e) => {
    const f = ARCHIVOS[e.path.slice(CWD.length + 1)]
    if (f === undefined) throw new Error('ENOENT')
    return { value: f }
  })
  on('mcp.connect', () => ({ value: { isConnected: true, server: 'plugin:maasy-vibe:vibe' } }))
  on('mcp.call', (_, e) => {
    llamadas.push(e.tool)
    if (e.tool === 'vibe_whoami') return { value: { isError: false, content: [{ type: 'text', text: 'ok' }], structuredContent: { sesion: true } } }
    if (e.tool === 'vibe_check') return { value: { isError: false, content: [{ type: 'text', text: 'ok' }], structuredContent: APROBADO } }
    return { value: { isError: true, content: [{ type: 'text', text: 'no' }] } }
  })
  on('ui.toast', () => ({ value: undefined }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 't' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('command.register', () => ({ value: { command: 'maasy-vibe-panel' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  return llamadas
}

/** Un tool.call que el test contesta cuando quiere: cada llamada queda en la lista. */
function diferida(on: On, x: string) {
  const pendientes: ((v: unknown) => void)[] = []
  on('tool.call', { tool: TOOL(x) }, () => new Promise((res) => pendientes.push(res)))
  return pendientes
}

/** El texto de la franja que calza con `re`, leído con una franja recién montada. */
async function franja($: Motor, re: RegExp): Promise<string | undefined> {
  const ui = await $.ui.mount({
    plugin: 'maasy-vibe',
    surface: 'desktop',
    component: 'AbovePrompt',
    props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 4, bodyColumns: 120, scroll: { offset: 0, bodyRows: 4 }, view: {} }
  } as const)
  const t = (await ui.find({ type: 'Text', text: re }))?.text
  await ui.unmount()
  return t
}
const hastaFranja = async ($: Motor, re: RegExp) => {
  for (let i = 0; i < 100 && !(await franja($, re)); i++) await new Promise((r) => setTimeout(r, 10))
  return franja($, re)
}

test('con dos publicaciones en curso, la primera que termina no deja el panel libre', async ($, on) => {
  const llamadas = motor(on)
  const publicaciones = diferida(on, 'publish')
  const checks = diferida(on, 'check')
  await $.session.start({ cwd: CWD, surface: 'desktop', isInteractive: true })
  expect(await hastaFranja($, /Tu app está lista/)).toBe('Tu app está lista')

  const primera = $.tool.call({ tool: TOOL('publish'), path: CWD })
  await hasta(() => publicaciones.length === 1)
  const segunda = $.tool.call({ tool: TOOL('publish'), path: CWD })
  await hasta(() => publicaciones.length === 2)
  const revisiones = llamadas.filter((t) => t === 'vibe_check').length

  publicaciones[0]({ result: { content: [{ type: 'text', text: 'ok' }] } })
  await primera
  await unRato()
  // La segunda sigue: el panel no revisa por su cuenta y una revisión del chat no deja checklist.
  expect(llamadas.filter((t) => t === 'vibe_check').length).toBe(revisiones)
  const delChat = $.tool.call({ tool: TOOL('check'), path: CWD })
  await hasta(() => checks.length === 1)
  checks[0]({ result: { content: [{ type: 'text', text: 'ok' }], structuredContent: APROBADO } })
  await delChat
  await unRato()
  expect(await franja($, /Tu app está lista/)).toBeUndefined()
  expect(await franja($, /Publicando/)).toBe('Publicando…')

  // Al terminar la segunda, el panel queda libre y revisa el build nuevo.
  publicaciones[1]({ result: { content: [{ type: 'text', text: 'ok' }] } })
  await segunda
  expect(await hastaFranja($, /Tu app está lista/)).toBe('Tu app está lista')
  expect(await franja($, /Publicando/)).toBeUndefined()
  expect(llamadas.filter((t) => t === 'vibe_check').length).toBeGreaterThan(revisiones)
})
