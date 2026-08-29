const { app, BrowserWindow, Tray, Menu, nativeImage, systemPreferences } = require("electron");
const path = require("path");

let win;
let tray;
let size = 250;

function createWindow() {
  win = new BrowserWindow({
    width: size,
    height: size,
    frame: false,
    transparent: true,
    hasShadow: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: { contextIsolation: true },
  });
  win.setAlwaysOnTop(true, "floating");
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.loadFile("index.html");
}

function setSize(s) {
  size = s;
  const [x, y] = win.getPosition();
  const [w] = win.getSize();
  // keep the circle centered on its current spot
  const d = Math.round((w - s) / 2);
  win.setBounds({ x: x + d, y: y + d, width: s, height: s });
  buildTray();
}

function buildTray() {
  const sizes = [150, 200, 250, 300, 400, 500];
  const menu = Menu.buildFromTemplate([
    ...sizes.map((s) => ({
      label: `${s} px`,
      type: "radio",
      checked: s === size,
      click: () => setSize(s),
    })),
    { type: "separator" },
    { label: "Quit", click: () => app.quit() },
  ]);
  tray.setContextMenu(menu);
}

function makeTrayIcon() {
  // "Template" suffix = macOS tints it for light/dark menu bars
  return nativeImage.createFromPath(path.join(__dirname, "iconTemplate@2x.png"));
}

app.whenReady().then(async () => {
  if (process.platform === "darwin") {
    app.dock.hide();
    await systemPreferences.askForMediaAccess("camera");
  }
  tray = new Tray(makeTrayIcon());
  tray.setToolTip("floatycam");
  createWindow();
  buildTray();
});

app.on("window-all-closed", () => app.quit());
