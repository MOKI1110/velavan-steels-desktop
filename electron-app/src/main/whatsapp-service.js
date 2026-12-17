const { ipcMain, shell } = require('electron');
const { IPC_CHANNELS } = require('../shared/constants');
const { copyFileToClipboard } = require('./clipboard');

function registerWhatsappHandlers() {
    ipcMain.handle(IPC_CHANNELS.OPEN_WHATSAPP, async (_event, filePath) => {
        await copyFileToClipboard(filePath, 'copy_clip.ps1');
        shell.openExternal('whatsapp://');
    });
}

module.exports = { registerWhatsappHandlers };
