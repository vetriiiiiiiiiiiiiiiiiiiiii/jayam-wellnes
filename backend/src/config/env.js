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

module.exports = { loaded };
