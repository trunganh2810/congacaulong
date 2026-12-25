/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Google Analytics measurement ID; analytics stay off when unset. */
  readonly PUBLIC_GOOGLE_ANALYTICS_ID?: string
  /** Web3Forms access key for the private contact modal (https://web3forms.com). */
  readonly PUBLIC_WEB3FORMS_KEY?: string
}
