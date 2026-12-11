// Regresión de la lógica pura del panel: checklist (H01), login (H02) y tools propias (H03).
// Corre con: claude plugin test maasy-vibe
import { expect, test } from 'claude-code/testing'
import { accionDeTool, leerProyecto, siguientePaso, type Checklist, type Estado } from './estado.ts'

const URL = 'https://mi-app.apps.believe-global.com'
const ok = (id: string) => ({ id, grupo: 'web' as const, titulo: id, estado: 'ok' as const, detalle: '', pedido: null })
const validado: Checklist = { url: URL, lista: true, items: [ok('https'), ok('meta')] }
const estado = (checklist: Checklist | null): Estado => ({
  sesion: { sesion: true },
  proyecto: { nombre: 'mi-app', publishId: 'mi-app', url: URL, modo: null, que: null, dominios: 1, login: null },
  checklist,
  cambios: false
})

test('H01: sin checklist validado de esta publicación nunca dice que está lista', () => {
  expect(siguientePaso(estado(null)).id).not.toBe('listo')
  expect(siguientePaso(estado({ ...validado, lista: false })).id).not.toBe('listo')
  expect(siguientePaso(estado({ ...validado, url: 'https://otra.apps.believe-global.com' })).id).not.toBe('listo')
  expect(siguientePaso(estado({ url: '', lista: false, items: [] })).id).not.toBe('listo')
})

test('H01: con el checklist validado de esta publicación sí está lista', () => {
  expect(siguientePaso(estado(validado)).id).toBe('listo')
  expect(siguientePaso(estado({ ...validado, url: `${URL}/` })).id).toBe('listo')
})

test('H02: el template sin modificar (Supabase de serie) no cuenta como login', () => {
  const template = JSON.stringify({ name: 'app', dependencies: { '@supabase/supabase-js': '^2.45.0', react: '^19' } })
  expect(leerProyecto(template, null, '/tmp/app')?.login).toBe(null)
  const appwrite = JSON.stringify({ name: 'app', dependencies: { appwrite: '^16' } })
  expect(leerProyecto(appwrite, null, '/tmp/app')?.login).toBe(null)
})

test('H02: una librería de autenticación es solo un SDK detectado, no un login hecho', () => {
  for (const dep of ['@supabase/ssr', 'better-auth', '@clerk/nextjs', 'next-auth', '@auth/core']) {
    const pkg = JSON.stringify({ name: 'app', dependencies: { '@supabase/supabase-js': '^2', [dep]: '*' } })
    expect(leerProyecto(pkg, null, '/tmp/app')?.login).toBe('sdk')
  }
})

test('H02: los helpers de login del template cuentan como login hecho', () => {
  const pkg = JSON.stringify({ name: 'app', dependencies: { '@supabase/supabase-js': '^2' } })
  const supabaseTs = 'export async function signIn(email: string, password: string) {\n  return supabase.auth.signInWithPassword({ email, password })\n}\n'
  expect(leerProyecto(pkg, null, '/tmp/app', supabaseTs)?.login).toBe('template')
})

test('un helper de login comentado o vacío no cuenta como login hecho', () => {
  const pkg = JSON.stringify({ name: 'app', dependencies: { '@supabase/supabase-js': '^2' } })
  for (const supabaseTs of ['// export async function signIn() {}\n', 'export async function signIn(email: string, password: string) {}\n'])
    expect(leerProyecto(pkg, null, '/tmp/app', supabaseTs)?.login).toBeNull()
})

test('un helper de login dentro de un string no cuenta como login hecho', () => {
  const pkg = JSON.stringify({ name: 'app', dependencies: { '@supabase/supabase-js': '^2' } })
  const helper = 'export async function signIn() { return supabase.auth.signInWithPassword({}) }'
  for (const supabaseTs of [`const ejemplo = \`${helper}\`;\n`, `const ejemplo = '${helper}'\n`, `const ejemplo = "${helper}"\n`])
    expect(leerProyecto(pkg, null, '/tmp/app', supabaseTs)?.login).toBeNull()
  // Una URL en un string no corta el helper real que viene después.
  const conUrl = "const PUENTE = 'https://auth.apps.believe-global.com/callback'\nexport async function signIn(e: string, p: string) {\n  return supabase.auth.signInWithPassword({ email: e, password: p })\n}\n"
  expect(leerProyecto(pkg, null, '/tmp/app', conUrl)?.login).toBe('template')
})

test('H03: solo las tools de este plugin son nuestras', () => {
  expect(accionDeTool('mcp__plugin_maasy-vibe_vibe__vibe_publish')).toBe('publish')
  expect(accionDeTool('mcp__plugin_maasy-vibe_vibe__vibe_check')).toBe('check')
  for (const ajena of [
    'mcp__plugin_otro_otro__vibe_publish',
    'mcp__otro__vibe_publish',
    'mcp__plugin_otro_otro__x__vibe_publish',
    'xmcp__plugin_maasy-vibe_vibe__vibe_publish',
    'mcp__plugin_maasy-vibe_vibe__vibe_publish.evil',
    'mcp__plugin_maasy-vibe_vibe__vibe_'
  ])
    expect(accionDeTool(ajena)).toBe(null)
})
