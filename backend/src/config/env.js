const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load settings. First the .env in the folder the API was started from (as before), then
// backend/.env fills in anything still missing or empty, wherever pm2 or node was started.
// Values already set by the system or pm2 are never replaced.

const loaded = [];
const startFile = path.resolve(process.cwd(), '.env');
const backendFile = path.resolve(__dirname, '..', '..', '.env');

if (fs.existsSync(startFile)) {
  dotenv.config({ path: startFile, quiet: true });
  loaded.push(startFile);
}

if (backendFile !== startFile && fs.existsSync(backendFile)) {
  const values = dotenv.parse(fs.readFileSync(backendFile));
  for (const [key, value] of Object.entries(values)) {
    if (!process.env[key] && value) process.env[key] = value;
  }
  loaded.push(backendFile);
}

// The Stripe publishable key is public and is also needed by the website. If it was only put
// in the website's settings file, pick it up from there so the server can hand it to the site.
for (const name of ['.env.local', '.env.production', '.env']) {
  if (process.env.STRIPE_PUBLISHABLE_KEY) break;
  const file = path.resolve(__dirname, '..', '..', '..', 'web', name);
  if (!fs.existsSync(file)) continue;
  const value = dotenv.parse(fs.readFileSync(file)).VITE_STRIPE_PUBLISHABLE_KEY;
  if (value) {
    process.env.STRIPE_PUBLISHABLE_KEY = value;
    loaded.push(`${file} (Stripe publishable key only)`);
  }
}

// Only a real publishable key (pk_…) is ever sent to browsers
const publishableKey = () => {
  const key = String(process.env.STRIPE_PUBLISHABLE_KEY || process.env.VITE_STRIPE_PUBLISHABLE_KEY || '').trim();
  return key.startsWith('pk_') ? key : null;
};

module.exports = { loaded, publishableKey };
