const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const fs = require('fs');
const path = require('path');

const dev = false;
const hostname = '0.0.0.0';
const port = process.env.PORT || 3000;

// Paths
const nextDir = path.join(__dirname, '.next');
const maintenancePage = path.join(__dirname, 'public', 'maintenance.html');
const maintenanceFlagFile = path.join(__dirname, '.maintenance');
const buildManifest = path.join(nextDir, 'build-manifest.json');

// Check if Next.js build is ready
function isNextReady() {
  try {
    return fs.existsSync(buildManifest);
  } catch (err) {
    return false;
  }
}

// Check manual maintenance mode
function isMaintenanceMode() {
  return fs.existsSync(maintenanceFlagFile);
}

// Read maintenance HTML
function getMaintenanceHtml() {
  try {
    if (fs.existsSync(maintenancePage)) {
      return fs.readFileSync(maintenancePage, 'utf-8');
    }
  } catch (err) {
    console.error('Error reading maintenance page:', err);
  }

  return `<!DOCTYPE html>
<html>
<head>
  <title>Maída | Updating...</title>
  <meta http-equiv="refresh" content="10">
  <style>
    body {
      font-family: 'Cormorant Garamond', Georgia, serif;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      background: #2C2C2C;
      color: #F5F1EB;
      text-align: center;
    }
    h1 { font-size: 3rem; margin-bottom: 0.5rem; color: #C4A484; }
    p { color: #9CA3AF; font-size: 1.1rem; }
    .loader {
      display: flex;
      gap: 8px;
      justify-content: center;
      margin: 2rem 0;
    }
    .dot {
      width: 10px;
      height: 10px;
      background: #C4A484;
      border-radius: 50%;
      animation: pulse 1.5s ease-in-out infinite;
    }
    .dot:nth-child(2) { animation-delay: 0.2s; }
    .dot:nth-child(3) { animation-delay: 0.4s; }
    @keyframes pulse {
      0%, 100% { opacity: 0.4; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.2); }
    }
  </style>
</head>
<body>
  <div>
    <h1>maída</h1>
    <div class="loader">
      <div class="dot"></div>
      <div class="dot"></div>
      <div class="dot"></div>
    </div>
    <p>We're refreshing our table.<br>This only takes a moment.</p>
  </div>
</body>
</html>`;
}

// Serve maintenance page
function serveMaintenancePage(req, res) {
  const parsedUrl = parse(req.url, true);
  const pathname = parsedUrl.pathname || '/';

  // Allow static files from public folder during maintenance
  if (pathname.match(/\.(ico|png|jpg|jpeg|gif|webp|svg|css|js|woff|woff2)$/)) {
    const publicFile = path.join(__dirname, 'public', pathname);
    if (fs.existsSync(publicFile)) {
      const ext = path.extname(publicFile).toLowerCase();
      const mimeTypes = {
        '.ico': 'image/x-icon',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
        '.svg': 'image/svg+xml',
        '.css': 'text/css',
        '.js': 'application/javascript',
        '.woff': 'font/woff',
        '.woff2': 'font/woff2',
      };
      res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
      fs.createReadStream(publicFile).pipe(res);
      return;
    }
  }

  res.statusCode = 503;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Retry-After', '30');
  res.setHeader('Cache-Control', 'no-store');
  res.end(getMaintenanceHtml());
}

// Main server — lazy initialization
let nextApp = null;
let nextHandler = null;
let isStartingNext = false;
let nextFailed = false;
let initPromise = null;

// ---------------------------------------------------------------------------
// One Next.js per process, and always on the finished build.
//
// When a new build is uploaded, a process that started before the upload was
// complete (or that starts Next.js a second time after .next was swapped) ends
// up half old, half new: the public pages work, but every admin request that
// checks the sign-in answers 500 until the app is stopped and started by hand
// (seen twice on 11 Dec 2026).
//
// So this process starts Next.js once and remembers a fingerprint of the build
// it loaded. When the build on disk is no longer that one, it waits until the
// new build has stopped changing (same fingerprint for two checks in a row:
// upload, unzip and rename are finished) and then exits. The host starts a
// clean process on the next visit, exactly as it does after the site has been
// quiet for a while.
//
// The fingerprint only uses files that Next.js never writes while running
// (page caches under .next/server/app and .next/cache are not part of it).
// ---------------------------------------------------------------------------
const FINGERPRINT_FILES = [
  'BUILD_ID',
  'build-manifest.json',
  'routes-manifest.json',
  'required-server-files.json',
  path.join('server', 'app-paths-manifest.json'),
  path.join('server', 'pages-manifest.json'),
];
const processStartedAt = Date.now();
const MIN_UPTIME_BEFORE_EXIT_MS = 20000; // never exit in a tight loop
let nextWasStarted = false;      // Next.js has been created in this process (even if it failed)
let loadedFingerprint = null;    // the build this process loaded
let loadedDirId = null;          // the .next folder this process loaded (changes when a new folder is renamed in)
let buildWentAway = false;       // .next disappeared at some point after we loaded it
let candidateFingerprint = null; // what was on disk at the previous check
let exiting = false;

function nextDirId() {
  try {
    return fs.statSync(nextDir).ino;
  } catch (err) {
    return null;
  }
}

// Identity of the build on disk: the .next folder itself (a renamed-in folder is a
// different one) plus size and time of the manifests above. null if there is no build.
function buildFingerprint() {
  try {
    const parts = [String(fs.statSync(nextDir).ino)];
    for (const file of FINGERPRINT_FILES) {
      try {
        const st = fs.statSync(path.join(nextDir, file));
        parts.push(`${file}:${st.size}:${Math.round(st.mtimeMs)}`);
      } catch (err) {
        parts.push(`${file}:missing`);
      }
    }
    try {
      parts.push(fs.readFileSync(path.join(nextDir, 'BUILD_ID'), 'utf-8').trim());
    } catch (err) {
      parts.push('no-build-id');
    }
    return parts.join('|');
  } catch (err) {
    return null;
  }
}

function exitForCleanStart(reason) {
  if (exiting) return;
  exiting = true;
  console.log(`New build on disk (${reason}). Exiting so the host starts a clean process...`);
  // Visitors in these last moments get the "updating" page, which reloads by itself.
  nextApp = null;
  nextHandler = null;
  try {
    server.close(() => process.exit(0));
    if (typeof server.closeIdleConnections === 'function') server.closeIdleConnections();
  } catch (err) {
    // fall through to the timer below
  }
  setTimeout(() => process.exit(0), 3000).unref();
}

// How long a request waits for Next.js to finish starting before it gets the
// maintenance page. The host stops the app when the site is quiet and starts it
// again on the next visit; without this wait, that visitor (or Googlebot, or a
// paid ad click) got a 503 "We're refreshing our table" page for a few seconds.
const COLD_START_WAIT_MS = 25000;

// Starts Next.js once. Every caller gets the same promise, so requests that arrive
// while it is starting can wait for it instead of being answered with a 503.
function initNext() {
  if (nextHandler) return Promise.resolve();
  if (initPromise) return initPromise;
  // One Next.js per process (see above): after the first start, a missing handler
  // means a new build is being put in place; the watcher restarts the process.
  if (nextWasStarted) return Promise.resolve();
  nextWasStarted = true;
  loadedFingerprint = buildFingerprint();
  loadedDirId = nextDirId();
  isStartingNext = true;

  initPromise = (async () => {
    try {
      console.log('Initializing Next.js...');
      nextApp = next({ dev, hostname, port });
      await nextApp.prepare();
      // IMPORTANT: only set handler AFTER prepare succeeds
      nextHandler = nextApp.getRequestHandler();
      console.log('Next.js ready');
      nextFailed = false;
    } catch (err) {
      console.error('Failed to initialize Next.js:', err);
      nextApp = null;
      nextHandler = null;
      nextFailed = true;
    } finally {
      isStartingNext = false;
      initPromise = null;
    }
  })();

  return initPromise;
}

// Create HTTP server
const server = createServer(async (req, res) => {
  try {
    // Manual maintenance mode
    if (isMaintenanceMode()) {
      const parsedUrl = parse(req.url, true);
      // Allow admin rebuild endpoint through
      if (parsedUrl.pathname === '/api/admin/rebuild' && nextHandler) {
        await nextHandler(req, res, parsedUrl);
        return;
      }
      serveMaintenancePage(req, res);
      return;
    }

    // Check if .next exists
    if (!isNextReady()) {
      serveMaintenancePage(req, res);
      return;
    }

    // A new build folder was renamed into place: stop answering with the old version
    // at once, so it cannot save pages of the old version into the new build's cache.
    // The watcher restarts the process a few seconds later.
    if (nextHandler && nextDirId() !== loadedDirId) {
      console.log('.next folder was replaced, switching to maintenance...');
      nextApp = null;
      nextHandler = null;
      buildWentAway = true;
    }

    // Cold start: wait for Next.js (already starting or not) instead of answering
    // with the maintenance page straight away. Gives up after COLD_START_WAIT_MS.
    if (!nextHandler) {
      await Promise.race([
        initNext(),
        new Promise((resolve) => setTimeout(resolve, COLD_START_WAIT_MS)),
      ]);
    }

    // If Next.js is ready, use it
    if (nextHandler) {
      const parsedUrl = parse(req.url, true);
      await nextHandler(req, res, parsedUrl);
    } else {
      // Failed to start, or still not ready after the wait: serve maintenance
      serveMaintenancePage(req, res);
    }
  } catch (err) {
    console.error('Error handling request:', req.url, err);
    if (!res.headersSent) {
      serveMaintenancePage(req, res);
    }
  }
});

// Watch for .next directory changes
function watchNextDir() {
  setInterval(() => {
    if (exiting) return;
    const ready = isNextReady();

    // Nothing loaded yet in this process: start as soon as a build is there.
    if (!nextWasStarted) {
      if (ready && !isStartingNext) {
        console.log('.next directory detected, initializing...');
        initNext();
      }
      return;
    }

    // Still starting: leave it alone.
    if (isStartingNext) return;

    // The build folder is away (being replaced): show the "updating" page.
    if (!ready) {
      if (nextHandler) {
        console.log('.next directory removed, switching to maintenance...');
        nextApp = null;
        nextHandler = null;
      }
      buildWentAway = true;
      candidateFingerprint = null;
      return;
    }

    // A build is on disk. Is it still exactly the one this process loaded?
    const onDisk = buildFingerprint();
    const startFailed = !nextHandler; // first start failed, or the handler was dropped above
    const changed = buildWentAway || startFailed || onDisk !== loadedFingerprint;
    if (!changed) {
      candidateFingerprint = null;
      return;
    }

    // Wait until the build has been the same for two checks in a row, and never exit
    // right after starting (protects against a loop while files are still arriving).
    if (!onDisk || onDisk !== candidateFingerprint) {
      candidateFingerprint = onDisk;
      return;
    }
    if (Date.now() - processStartedAt < MIN_UPTIME_BEFORE_EXIT_MS) return;

    exitForCleanStart(
      buildWentAway ? 'build folder was replaced' : startFailed ? 'previous start failed' : 'build files changed'
    );
  }, 5000);
}

// Start server
server.listen(port, hostname, (err) => {
  if (err) throw err;
  console.log(`> Server listening on http://${hostname}:${port}`);

  if (isNextReady()) {
    initNext();
  } else {
    console.log('.next not found, serving maintenance page');
  }

  watchNextDir();
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down...');
  server.close(() => {
    process.exit(0);
  });
  // server.close() waits for open keep-alive connections, which can keep an old
  // process alive after a restart. Close idle ones and never wait more than 5 s.
  if (typeof server.closeIdleConnections === 'function') server.closeIdleConnections();
  setTimeout(() => process.exit(0), 5000).unref();
});
