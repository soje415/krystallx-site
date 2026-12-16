/**
 * Telegram webhook — approval buttons and bot commands.
 *
 * SECURITY: this endpoint can cause a public post, so it is locked down three
 * ways. (1) Telegram's secret-token header must match, proving the call came
 * from Telegram and not from anyone who guessed the URL. (2) The chat id must
 * be the owner's — a bot is reachable by any Telegram user, so without this
 * check a stranger who found the bot could approve posts. (3) The post content
 * is re-fetched from the repo by slug; nothing that round-trips through
 * callback_data is trusted as content.
 */

interface Env {
  TELEGRAM_BOT_TOKEN: string
  TELEGRAM_SECRET_TOKEN: string
  TELEGRAM_OWNER_CHAT_ID: string
  GITHUB_TOKEN?: string
  GITHUB_REPO?: string // "soje415/krystallx-site"
  ZERNIO_API_KEY?: string
  META_ACCESS_TOKEN?: string
  META_PAGE_ID?: string
  META_IG_USER_ID?: string
  CARD_BASE_URL?: string
}

const GRAPH = 'https://graph.facebook.com/v21.0'

async function tg(env: Env, method: string, body: unknown) {
  const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  return res.json()
}

/** Read a file from the (private) repo through the contents API. */
async function repoFile(env: Env, path: string): Promise<ArrayBuffer | null> {
  if (!env.GITHUB_TOKEN || !env.GITHUB_REPO) return null
  const res = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}`, {
    headers: {
      authorization: `token ${env.GITHUB_TOKEN}`,
      accept: 'application/vnd.github.raw',
      'user-agent': 'krystallx-social',
    },
  })
  if (!res.ok) return null
  return res.arrayBuffer()
}

async function publishToMeta(env: Env, slug: string, caption: string) {
  const token = env.META_ACCESS_TOKEN
  const pageId = env.META_PAGE_ID
  if (!token || !pageId) return { ok: false, detail: 'Meta credentials not configured' }

  const results: string[] = []

  // Facebook — upload the bytes directly.
  const card = await repoFile(env, `public/cards/${slug}.png`)
  if (card) {
    const form = new FormData()
    form.set('message', caption)
    form.set('access_token', token)
    form.set('source', new Blob([card], { type: 'image/png' }), 'card.png')
    const r = await fetch(`${GRAPH}/${pageId}/photos`, { method: 'POST', body: form })
    const j = (await r.json()) as { error?: { message: string } }
    results.push(j.error ? `facebook failed: ${j.error.message}` : 'facebook ✓')
  } else {
    results.push('facebook failed: card not found in repo')
  }

  // Instagram — needs a public URL; it fetches the image itself.
  if (env.META_IG_USER_ID && env.CARD_BASE_URL) {
    const imageUrl = `${env.CARD_BASE_URL.replace(/\/$/, '')}/${slug}.png`
    const c = await fetch(`${GRAPH}/${env.META_IG_USER_ID}/media`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ image_url: imageUrl, caption: caption.slice(0, 2190), access_token: token }),
    })
    const cj = (await c.json()) as { id?: string; error?: { message: string } }
    if (cj.id) {
      const p = await fetch(`${GRAPH}/${env.META_IG_USER_ID}/media_publish`, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ creation_id: cj.id, access_token: token }),
      })
      const pj = (await p.json()) as { id?: string; error?: { message: string } }
      results.push(pj.id ? 'instagram ✓' : `instagram failed: ${pj.error?.message}`)
    } else {
      results.push(`instagram failed: ${cj.error?.message}`)
    }
  }

  return { ok: results.some((r) => r.endsWith('✓')), detail: results.join(' · ') }
}

/**
 * Zernio publish — mirrors social/publish-zernio.mjs (keep the two in step).
 * Used when ZERNIO_API_KEY is set; Meta direct remains the fallback.
 */
async function publishToZernio(env: Env, slug: string, post: { caption: string; thread?: string[] }) {
  const key = env.ZERNIO_API_KEY!
  const z = async (path: string, init: RequestInit = {}) => {
    const r = await fetch(`https://zernio.com/api/v1${path}`, {
      ...init,
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    })
    const j = (await r.json().catch(() => ({}))) as any
    if (!r.ok) throw new Error(`${path}: ${j.error ?? j.message ?? r.statusText}`)
    return j
  }
  try {
    const { accounts = [] } = await z('/accounts')
    if (!accounts.length) return { ok: false, detail: 'No accounts connected in Zernio' }
    const card = await repoFile(env, `public/cards/${slug}.png`)
    if (!card) return { ok: false, detail: 'Card not found in repo' }

    const { uploadUrl, publicUrl } = await z('/media/presign', {
      method: 'POST',
      body: JSON.stringify({ filename: `${slug}.png`, contentType: 'image/png', size: card.byteLength }),
    })
    const put = await fetch(uploadUrl, { method: 'PUT', headers: { 'content-type': 'image/png' }, body: card })
    if (!put.ok) return { ok: false, detail: `Media upload failed (${put.status})` }

    const platforms = accounts.map((a: any) => {
      const entry: any = { platform: a.platform, accountId: a._id ?? a.id }
      if (a.platform === 'twitter' || a.platform === 'x') {
        const [first, ...rest] = post.thread ?? [post.caption.slice(0, 275)]
        entry.platformSpecificData = { content: first, threadItems: rest.map((content) => ({ content })) }
      } else if (a.platform === 'tiktok') {
        entry.platformSpecificData = {
          tiktokSettings: {
            media_type: 'photo', privacy_level: 'PUBLIC_TO_EVERYONE', allow_comment: true,
            content_preview_confirmed: true, express_consent_given: true, auto_add_music: false,
            description: post.caption.slice(0, 3990),
          },
        }
      }
      return entry
    })
    const res = await z('/posts', {
      method: 'POST',
      body: JSON.stringify({
        content: post.caption.slice(0, 2190),
        mediaItems: [{ type: 'image', url: publicUrl }],
        platforms,
        publishNow: true,
      }),
    })
    const out = ((res.post ?? res).platforms ?? []) as any[]
    const ok = out.filter((x) => x.status !== 'failed' && !x.error)
    const bad = out.filter((x) => !ok.includes(x)).map((x) => `${x.platform} failed: ${x.error ?? x.errorMessage ?? '?'}`)
    return { ok: ok.length > 0, detail: [...ok.map((x) => `${x.platform} ✓`), ...bad].join(' · ') || 'submitted' }
  } catch (e: any) {
    return { ok: false, detail: e.message }
  }
}

/** Kick off a generation run in GitHub Actions. */
async function dispatchRun(env: Env, pillar: string | null, practice: string | null, days: string) {
  if (!env.GITHUB_TOKEN || !env.GITHUB_REPO) return 'GitHub not configured'
  const inputs: Record<string, string> = { days }
  if (pillar) inputs.pillar = pillar.toUpperCase()
  if (practice) inputs.practice = practice
  const res = await fetch(
    `https://api.github.com/repos/${env.GITHUB_REPO}/actions/workflows/social.yml/dispatches`,
    {
      method: 'POST',
      headers: {
        authorization: `token ${env.GITHUB_TOKEN}`,
        accept: 'application/vnd.github+json',
        'user-agent': 'krystallx-social',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ ref: 'main', inputs }),
    },
  )
  return res.status === 204 ? 'Run started — post lands here in a couple of minutes.' : `Dispatch failed (${res.status})`
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context

  // (1) Prove the caller is Telegram.
  if (request.headers.get('x-telegram-bot-api-secret-token') !== env.TELEGRAM_SECRET_TOKEN) {
    return new Response('forbidden', { status: 403 })
  }

  const update = (await request.json()) as any

  // ---- Approve / Reject ----
  const cb = update.callback_query
  if (cb) {
    // (2) Only the owner may approve. Anyone can message a bot.
    if (String(cb.message?.chat?.id) !== env.TELEGRAM_OWNER_CHAT_ID) {
      await tg(env, 'answerCallbackQuery', { callback_query_id: cb.id, text: 'Not authorised.' })
      return new Response('ok')
    }

    const [action, slug] = String(cb.data ?? '').split(':')
    let note: string

    if (action === 'no') {
      note = '🗑 Rejected — not posted.'
    } else if (action === 'ok') {
      // (3) Re-fetch content from the repo rather than trusting the callback.
      const raw = await repoFile(env, `social/out/${slug}.json`)
      if (!raw) {
        note = '⚠️ Could not load that post from the repo.'
      } else {
        const post = JSON.parse(new TextDecoder().decode(raw))
        const r = env.ZERNIO_API_KEY
          ? await publishToZernio(env, slug, post)
          : await publishToMeta(env, slug, post.caption)
        note = r.ok ? `✅ Posted — ${r.detail}` : `⚠️ ${r.detail}`
      }
    } else {
      note = 'Unknown action.'
    }

    await tg(env, 'answerCallbackQuery', { callback_query_id: cb.id, text: note.slice(0, 190) })
    // Clear the buttons so the same post can't be published twice.
    await tg(env, 'editMessageCaption', {
      chat_id: cb.message.chat.id,
      message_id: cb.message.message_id,
      caption: `${(cb.message.caption ?? '').split('\n')[0]}\n\n${note}`,
      reply_markup: { inline_keyboard: [] },
    })
    return new Response('ok')
  }

  // ---- Commands ----
  const msg = update.message
  if (msg?.text && String(msg.chat?.id) === env.TELEGRAM_OWNER_CHAT_ID) {
    const [cmd, ...args] = msg.text.trim().split(/\s+/)
    let reply: string

    if (cmd === '/post') {
      // Arguments in any order: a content type, a practice, a day count.
      //   /post                        → today's slot, 1 day
      //   /post cyber                  → today's type, Cybersecurity
      //   /post explainer security 3   → forced type + practice, 3 days
      const TYPES = ['explainer', 'capability', 'context', 'mission', 'proof', 'activity']
      const PRACTICES: Record<string, string> = {
        ai: 'ai', intelligence: 'ai', security: 'security', sec: 'security',
        cyber: 'cyber', cybersecurity: 'cyber', firm: 'firm',
      }
      let pillar: string | null = null
      let practice: string | null = null
      let days = '1'
      let bad: string | null = null
      for (const raw of args) {
        const t = raw.toLowerCase()
        if (/^\d+$/.test(t)) days = String(Math.min(7, Math.max(1, Number(t))))
        else if (TYPES.includes(t)) pillar = t
        else if (PRACTICES[t]) practice = PRACTICES[t]
        else bad = raw
      }
      reply = bad
        ? `Didn't recognise "${bad}". /help for options.`
        : await dispatchRun(env, pillar, practice, days)
    } else if (cmd === '/start' || cmd === '/help') {
      reply =
        'KrystallX social.\n\n' +
        '/post — generate today\'s post\n' +
        '/post cyber — today\'s type, for one practice\n' +
        '/post explainer security — force type and practice\n' +
        '/post explainer 3 — several days (max 7)\n\n' +
        'Types: explainer, capability, context, mission, proof, activity\n' +
        'Practices: ai, security, cyber, firm\n' +
        'Queued posts arrive here with Approve / Reject buttons.'
    } else {
      reply = 'Unknown command. /help for options.'
    }

    await tg(env, 'sendMessage', { chat_id: msg.chat.id, text: reply })
  }

  return new Response('ok')
}
