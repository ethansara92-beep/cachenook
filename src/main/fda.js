'use strict';

const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

// Reading a TCC database is only possible with Full Disk Access, and the
// failed attempt does not raise a permission prompt. The per-user database is
// missing on recent macOS releases, so the system one is probed too.
const PROBES = [
  path.join(os.homedir(), 'Library', 'Application Support', 'com.apple.TCC', 'TCC.db'),
  '/Library/Application Support/com.apple.TCC/TCC.db',
];

async function canRead(file) {
  let handle = null;
  try {
    handle = await fs.open(file, 'r');
    await handle.read(Buffer.alloc(16), 0, 16, 0);
    return true;
  } catch {
    return false;
  } finally {
    if (handle) await handle.close().catch(() => {});
  }
}

async function hasFullDiskAccess() {
  for (const file of PROBES) {
    if (await canRead(file)) return true;
  }
  return false;
}

module.exports = { hasFullDiskAccess };
