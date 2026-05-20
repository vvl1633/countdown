const { app, BrowserWindow, Menu } = require("electron");
const path = require("path");
const fs = require("fs");

const stateFile = path.join(app.getPath("userData"), "window-state.json");

function loadWindowState() {
  try {
    if (fs.existsSync(stateFile)) {
      const data = JSON.parse(fs.readFileSync(stateFile, "utf-8"));
      if (data.width && data.height) return data;
    }
  } catch { /* ignore corrupt file */ }
  return { width: 1200, height: 800 };
}

function saveWindowState(win) {
  const bounds = win.getBounds();
  try {
    fs.writeFileSync(stateFile, JSON.stringify(bounds), "utf-8");
  } catch { /* ignore write error */ }
}

function createWindow() {
  const { width, height, x, y } = loadWindowState();

  const win = new BrowserWindow({
    width,
    height,
    x,
    y,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  ["resize", "move"].forEach((event) => {
    win.on(event, () => saveWindowState(win));
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  }
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
