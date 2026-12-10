// Regresión de la auditoría 2026-12-09 (H01, H02, H03) sobre la lógica pura del panel.
// Corre con: node --test maasy-vibe/hooks/estado.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { accionDeTool, leerProyecto, siguientePaso, type Checklist, type Estado } from './estado.ts'

const URL = 'https://mi-app.apps.believe-global.com'
const ok = (id: string) => ({ id, grupo: 'web' as const, titulo: id, estado: 'ok' as const, detalle: '', pedido: null })
const validado: Checklist = { url: URL, lista: true, items: [ok('https'), ok('meta')] }
const estado = (checklist: Checklist | null): Estado => ({
  sesion: { sesion: true },
  proyecto: { nombre: 'mi-app', publishId: 'mi-app', url: URL, modo: null, que: null, dominios: 1, tieneLogin: false },
  checklist,
  cambios: false
})

test('H01: sin checklist validado de esta publicación nunca dice que está lista', () => {
  assert.notEqual(siguientePaso(estado(null)).id, 'listo')
  assert.notEqual(siguientePaso(estado({ ...validado, lista: false })).id, 'listo')
  assert.notEqual(siguientePaso(estado({ ...validado, url: 'https://otra.apps.believe-global.com' })).id, 'listo')
  assert.notEqual(siguientePaso(estado({ url: '', lista: false, items: [] })).id, 'listo')
})

test('H01: con el checklist validado de esta publicación sí está lista', () => {
  assert.equal(siguientePaso(estado(validado)).id, 'listo')
  assert.equal(siguientePaso(estado({ ...validado, url: `${URL}/` })).id, 'listo')
})

test('H02: el template sin modificar (Supabase de serie) no cuenta como login', () => {
  const template = JSON.stringify({ name: 'app', dependencies: { '@supabase/supabase-js': '^2.45.0', react: '^19' } })
  assert.equal(leerProyecto(template, null, '/tmp/app')?.tieneLogin, false)
  const appwrite = JSON.stringify({ name: 'app', dependencies: { appwrite: '^16' } })
  assert.equal(leerProyecto(appwrite, null, '/tmp/app')?.tieneLogin, false)
})

test('H02: una librería de autenticación sí cuenta como login', () => {
  for (const dep of ['@supabase/ssr', 'better-auth', '@clerk/nextjs', 'next-auth', '@auth/core']) {
    const pkg = JSON.stringify({ name: 'app', dependencies: { '@supabase/supabase-js': '^2', [dep]: '*' } })
    assert.equal(leerProyecto(pkg, null, '/tmp/app')?.tieneLogin, true, dep)
  }
})

test('H03: solo las tools de este plugin son nuestras', () => {
  assert.equal(accionDeTool('mcp__plugin_maasy-vibe_vibe__vibe_publish'), 'publish')
  assert.equal(accionDeTool('mcp__plugin_maasy-vibe_vibe__vibe_check'), 'check')
  for (const ajena of [
    'mcp__plugin_otro_otro__vibe_publish',
    'mcp__otro__vibe_publish',
    'mcp__plugin_otro_otro__x__vibe_publish',
    'xmcp__plugin_maasy-vibe_vibe__vibe_publish',
    'mcp__plugin_maasy-vibe_vibe__vibe_publish.evil',
    'mcp__plugin_maasy-vibe_vibe__vibe_'
  ])
    assert.equal(accionDeTool(ajena), null, ajena)
})
