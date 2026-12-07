// The Stripe publishable key: the one built into the site (VITE_STRIPE_PUBLISHABLE_KEY), or
// else the one the server hands out, so a new key works without rebuilding the site.
const built = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';
const API = (import.meta.env.VITE_API_URL || '').replace(/\/api\/?$/, '').replace(/\/$/, '');

let pending;
export const getPublishableKey = () => {
  if (built) return Promise.resolve(built);
  if (!pending) {
    pending = fetch(`${API}/api/auth/providers`, { credentials: 'include' })
      .then((response) => (response.ok ? response.json() : {}))
      .then((data) => data.stripePublishableKey || '')
      .catch(() => {
        pending = null;
        return '';
      });
  }
  return pending;
};
