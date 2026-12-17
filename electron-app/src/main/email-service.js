const { ipcMain, shell } = require('electron');
const { IPC_CHANNELS } = require('../shared/constants');
const { copyFileToClipboard } = require('./clipboard');

function registerEmailHandlers() {
    ipcMain.handle(IPC_CHANNELS.OPEN_EMAIL, async (_event, filePath, recipient) => {
        await copyFileToClipboard(filePath, 'copy_clip_email.ps1');
        const subject = 'Quotation';
        shell.openExternal(`mailto:${recipient || ''}?subject=${subject}`);
    });
}

module.exports = { registerEmailHandlers };
