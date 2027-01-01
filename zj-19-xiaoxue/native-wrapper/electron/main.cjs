const { app, BrowserWindow, net, protocol, shell } = require("electron");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

// Register a secure local scheme so the original page can fetch guide.glb
// from the packaged application, rather than from the public Internet.
protocol.registerSchemesAsPrivileged([
  {
    scheme: "campus",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);

function createWindow() {
  const window = new BrowserWindow({
    width: 1380,
    height: 900,
    minWidth: 360,
    minHeight: 480,
    autoHideMenuBar: true,
    backgroundColor: "#dceae4",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://www.openstreetmap.org/")) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });

  window.webContents.on("will-navigate", (event, url) => {
    if (url.startsWith("https://www.openstreetmap.org/")) {
      event.preventDefault();
      shell.openExternal(url);
      return;
    }
    if (!url.startsWith("campus://guide/")) event.preventDefault();
  });

  // Original multi-file Three.js page is always attempted first.
  // Its inline watchdog redirects to ./offline.html if an asset/model fails.
  window.loadURL("campus://guide/index.html");
}

app.whenReady().then(() => {
  protocol.handle("campus", async (request) => {
    const { hostname, pathname } = new URL(request.url);
    const relative = decodeURIComponent(pathname.slice(1));
    const allowed =
      hostname === "guide" &&
      /^(?:index\.html|offline\.html|guide\.glb|diagnose\.html|[a-z]+\.webp|assets\/[\w.-]+\.(?:js|css))$/.test(
        relative,
      );

    if (!allowed) return new Response(null, { status: 404 });

    const file = pathToFileURL(
      path.join(__dirname, "..", "www", relative),
    );
    return net.fetch(file.href);
  });

  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
