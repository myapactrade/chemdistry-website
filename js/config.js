/* Chemdistry site settings: fill these in to switch the features on.
   Both stay off while empty, and the site works exactly as before.

   turnstileSiteKey: Cloudflare Turnstile site key (Cloudflare dashboard > Turnstile > Add widget,
                     hostname www.chemdistry.com). The matching SECRET key goes into Formspree:
                     form settings > CAPTCHA > Cloudflare Turnstile. Switch both on together,
                     otherwise Formspree rejects the forms.
   gaMeasurementId:  Google Analytics 4 measurement ID, e.g. "G-XXXXXXXXXX". Analytics loads only
                     after a visitor accepts the cookie notice. Update the privacy policy (section 2)
                     before switching it on. */
window.CHEMDISTRY_CONFIG = {
  turnstileSiteKey: '0x4AAAAAAGtVH8j-sh7RSZFp',
  gaMeasurementId: ''
};
