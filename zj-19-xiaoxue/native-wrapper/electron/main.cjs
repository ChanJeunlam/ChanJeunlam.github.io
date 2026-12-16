const { app, BrowserWindow, shell } = require("electron");
const path = require("node:path");

function createWindow() {
  const window = new BrowserWindow({
    width: 1380,
    height: 900,
    minWidth: 360,
    minHeight: 480,
    autoHideMenuBar: true,
    backgroundColor: "#dceae4",
    webPreferences: {
      // The campus page is a self-contained HTML file. It does not need Node APIs.
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  // Keep the desktop app local. Only open the attribution link in the system browser.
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
    if (!url.startsWith("file://")) event.preventDefault();
  });

  window.loadFile(path.join(__dirname, "..", "www", "index.html"));
}

app.whenReady().then(() => {
  app.setAppUserModelId("io.github.chanjeunlam.zj19");
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
