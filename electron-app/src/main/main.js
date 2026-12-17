const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const { initUpdater } = require('./updater');
const { registerPdfHandlers } = require('./pdf-service');
const { registerWhatsappHandlers } = require('./whatsapp-service');
const { registerEmailHandlers } = require('./email-service');

app.setName('Velavan-Steels-Quotation');

function createWindow() {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        title: 'Velavan Steels Quotation',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    const startUrl = path.join(__dirname, '..', 'renderer', 'index.html');
    win.loadFile(startUrl);

    Menu.setApplicationMenu(null);
}

app.whenReady().then(() => {
    registerPdfHandlers();
    registerWhatsappHandlers();
    registerEmailHandlers();

    createWindow();
    initUpdater();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
