const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const url = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY must be set for deployment.');
}

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const entry of fs.readdirSync(root)) {
  if (['.git', '.vercel', 'dist', 'node_modules', 'scripts'].includes(entry)) continue;
  fs.cpSync(path.join(root, entry), path.join(output, entry), { recursive: true });
}

const configFile = path.join(output, 'supabase.js');
const source = fs.readFileSync(configFile, 'utf8');
const configured = source
  .replace('PASTE_SUPABASE_URL_HERE', url)
  .replace('PASTE_SUPABASE_ANON_KEY_HERE', anonKey);

fs.writeFileSync(configFile, configured);
