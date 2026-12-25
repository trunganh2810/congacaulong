export const CONTACT_TOPICS = [
  'Job Opportunity',
  'Consulting',
  'General',
] as const

export type ContactTopic = (typeof CONTACT_TOPICS)[number]

export const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit'
export const MIN_CONTACT_FILL_MS = 2000

export type ContactFormInput = {
  name?: string
  email?: string
  topic?: string
  message?: string
}

export type ContactNormalizedData = {
  name: string
  email: string
  topic: ContactTopic
  message: string
}

export type ContactValidationResult =
  | { ok: true; data: ContactNormalizedData }
  | { ok: false; field: 'name' | 'email' | 'message'; error: string }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateContactInput(
  input: ContactFormInput,
): ContactValidationResult {
  const name = (input.name ?? '').trim()
  const email = (input.email ?? '').trim()
  const message = (input.message ?? '').trim()
  const rawTopic = (input.topic ?? '').trim()
  const topic: ContactTopic = (CONTACT_TOPICS as readonly string[]).includes(
    rawTopic,
  )
    ? (rawTopic as ContactTopic)
    : 'Job Opportunity'

  if (name.length < 2) {
    return { ok: false, field: 'name', error: 'Please enter your name.' }
  }
  if (name.length > 120) {
    return {
      ok: false,
      field: 'name',
      error: 'Name must be 120 characters or fewer.',
    }
  }
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return {
      ok: false,
      field: 'email',
      error: 'Please enter a valid email address.',
    }
  }
  if (message.length < 10) {
    return {
      ok: false,
      field: 'message',
      error: 'Please write at least 10 characters in your message.',
    }
  }
  if (message.length > 4000) {
    return {
      ok: false,
      field: 'message',
      error: 'Message must be 4,000 characters or fewer.',
    }
  }

  return { ok: true, data: { name, email, topic, message } }
}

/** Detect automated submissions using a honeypot field and minimum fill time. */
export function isLikelySpam(
  botcheck: string | undefined,
  openedAtMs: number,
  submittedAtMs: number,
  minFillMs = MIN_CONTACT_FILL_MS,
): boolean {
  if (Boolean(botcheck?.trim())) return true
  if (openedAtMs > 0 && submittedAtMs - openedAtMs < minFillMs) return true
  return false
}

export function buildWeb3FormsPayload(
  accessKey: string,
  data: ContactNormalizedData,
  siteName: string,
) {
  return {
    access_key: accessKey,
    subject: `[${siteName}] ${data.topic} — ${data.name}`,
    from_name: data.name,
    replyto: data.email,
    name: data.name,
    email: data.email,
    topic: data.topic,
    message: data.message,
    botcheck: false,
  }
}
