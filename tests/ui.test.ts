import assert from 'node:assert/strict'
import { test } from 'node:test'
import { brands } from '../packages/ui/brands.ts'
import { buttonClass, chipClass } from '../packages/ui/button.ts'
import { icons } from '../packages/ui/icons.ts'
import { playSound } from '../packages/ui/sound.ts'
import { toast } from '../packages/ui/toast.ts'
import { stripBase, withBase } from '../packages/ui/url.ts'

test('withBase and stripBase handle default base, custom base, and external URLs', () => {
  const b = '/repo/'
  assert.equal(withBase('/blog/', b), '/repo/blog/')
  assert.equal(withBase('/', b), '/repo/')
  assert.equal(withBase(withBase('/blog/', b), b), '/repo/blog/')
  for (const href of ['https://x.dev/', '//cdn.dev/a', '#top', 'mailto:a@b.c']) {
    assert.equal(withBase(href, b), href)
  }
  assert.equal(withBase('/blog/'), '/blog/')
  assert.equal(stripBase('/repo/blog/x/', b), '/blog/x/')
  assert.equal(stripBase('/other/', b), '/other/')
  assert.equal(stripBase('/blog/'), '/blog/')
})

test('buttonClass supports all variants and sizes and chipClass is defined', () => {
  assert.ok(buttonClass().includes('bg-primary'))
  assert.ok(buttonClass().includes('h-10'))
  for (const variant of ['default', 'outline', 'secondary', 'ghost', 'link'] as const) {
    assert.ok(buttonClass({ variant }).length > 0)
  }
  for (const size of ['default', 'sm', 'lg', 'icon', 'icon-sm', 'nav'] as const) {
    assert.ok(buttonClass({ size }).length > 0)
  }
  assert.ok(chipClass.includes('aria-pressed:bg-primary'))
})

test('brands and icons contain valid SVG metadata', () => {
  assert.ok(Object.keys(brands).length > 0)
  for (const [name, brand] of Object.entries(brands)) {
    assert.match(brand.hex, /^#[0-9A-Fa-f]{6}$/, `${name} hex`)
    assert.ok(brand.path.length > 10, `${name} path`)
  }
  assert.ok(Object.keys(icons).length > 0)
  for (const [name, body] of Object.entries(icons)) {
    assert.ok(body.includes('<'), `${name} svg body`)
  }
})

test('toast creates region once, appends items, and removes them after timeout', () => {
  type FakeEl = {
    id: string
    className: string
    textContent: string
    attrs: Map<string, string>
    children: FakeEl[]
    removed: boolean
    setAttribute: (k: string, v: string) => void
    append: (el: FakeEl) => void
    remove: () => void
  }
  const makeEl = (): FakeEl => ({
    id: '',
    className: '',
    textContent: '',
    attrs: new Map(),
    children: [],
    removed: false,
    setAttribute(k, v) {
      this.attrs.set(k, v)
    },
    append(el) {
      this.children.push(el)
    },
    remove() {
      this.removed = true
    },
  })

  const byId = new Map<string, FakeEl>()
  const body = makeEl()
  const scheduled: Array<{ fn: () => void; ms: number }> = []

  const prevDoc = (globalThis as Record<string, unknown>).document
  const prevWin = (globalThis as Record<string, unknown>).window

  ;(globalThis as Record<string, unknown>).document = {
    body,
    getElementById: (id: string) => byId.get(id) ?? null,
    createElement: () => {
      const el = makeEl()
      return new Proxy(el, {
        set(target, prop, value) {
          ;(target as Record<string | symbol, unknown>)[prop] = value
          if (prop === 'id' && typeof value === 'string') byId.set(value, target)
          return true
        },
      })
    },
  }
  ;(globalThis as Record<string, unknown>).window = {
    setTimeout: (fn: () => void, ms: number) => {
      scheduled.push({ fn, ms })
      return scheduled.length
    },
  }

  try {
    toast('Copied!')
    toast('Saved!', 500)
    assert.equal(body.children.length, 1)
    const region = byId.get('toast-region')!
    assert.equal(region.className, 'toast-region')
    assert.equal(region.attrs.get('role'), 'status')
    assert.equal(region.children.length, 2)
    assert.equal(region.children[0].textContent, 'Copied!')
    assert.equal(region.children[1].textContent, 'Saved!')
    assert.deepEqual(
      scheduled.map((s) => s.ms),
      [2000, 500],
    )
    scheduled[0].fn()
    assert.equal(region.children[0].removed, true)
    assert.equal(region.children[1].removed, false)
  } finally {
    if (prevDoc === undefined) delete (globalThis as Record<string, unknown>).document
    else (globalThis as Record<string, unknown>).document = prevDoc
    if (prevWin === undefined) delete (globalThis as Record<string, unknown>).window
    else (globalThis as Record<string, unknown>).window = prevWin
  }
})

test('playSound resumes suspended context, caches decoded buffers, and swallows errors', async () => {
  let state: 'running' | 'suspended' = 'suspended'
  let resumeCalls = 0
  let decodeCalls = 0
  const started: number[] = []
  const gains: number[] = []

  class FakeAudioContext {
    destination = {}
    get state() {
      return state
    }
    async resume() {
      resumeCalls++
      state = 'running'
    }
    async decodeAudioData(buf: ArrayBuffer) {
      decodeCalls++
      if (buf.byteLength === 0) throw new Error('empty buffer')
      return { length: buf.byteLength }
    }
    createBufferSource() {
      return {
        buffer: null as unknown,
        connect(node: unknown) {
          return node
        },
        start(when: number) {
          started.push(when)
        },
      }
    }
    createGain() {
      const gainObj = {
        value: 0,
      }
      return {
        gain: {
          set value(v: number) {
            gainObj.value = v
            gains.push(v)
          },
          get value() {
            return gainObj.value
          },
        },
        connect() {
          return {}
        },
      }
    }
  }

  const prevAudio = (globalThis as Record<string, unknown>).AudioContext
  ;(globalThis as Record<string, unknown>).AudioContext = FakeAudioContext

  try {
    const uri = `data:audio/mpeg;base64,${btoa('hello')}`
    await playSound(uri)
    assert.equal(resumeCalls, 1)
    assert.equal(decodeCalls, 1)
    assert.deepEqual(started, [0])
    assert.deepEqual(gains, [1])

    // Second play reuses cached buffer and skips resume (state is running).
    await playSound(uri, 0.4)
    assert.equal(resumeCalls, 1)
    assert.equal(decodeCalls, 1)
    assert.deepEqual(gains, [1, 0.4])

    // URI without comma decodes empty buffer, triggers catch silently.
    await assert.doesNotReject(() => playSound('no-comma-uri'))
  } finally {
    if (prevAudio === undefined) delete (globalThis as Record<string, unknown>).AudioContext
    else (globalThis as Record<string, unknown>).AudioContext = prevAudio
  }
})
