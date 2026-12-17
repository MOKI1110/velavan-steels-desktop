const { BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { IPC_CHANNELS, PDF_OUTPUT_DIR } = require('../shared/constants');

function ensurePdfDir() {
    if (!fs.existsSync(PDF_OUTPUT_DIR)) {
        fs.mkdirSync(PDF_OUTPUT_DIR);
    }
}

function registerPdfHandlers() {
    ipcMain.handle(IPC_CHANNELS.SAVE_PDF, async (_event, buffer) => {
        ensurePdfDir();
        const fileName = `QT-${Date.now()}.pdf`;
        const filePath = path.join(PDF_OUTPUT_DIR, fileName);
        fs.writeFileSync(filePath, Buffer.from(buffer));
        return filePath;
    });

    ipcMain.handle(IPC_CHANNELS.PRINT_TO_PDF, async (_event, brandName) => {
        ensurePdfDir();

        const safeBrand = (brandName || 'Unknown').replace(/[^a-zA-Z0-9 _-]/g, '').trim();
        const fileName = `Quotation-${safeBrand}.pdf`;
        const filePath = path.join(PDF_OUTPUT_DIR, fileName);

        const win = BrowserWindow.getFocusedWindow();
        const pdfData = await win.webContents.printToPDF({
            printBackground: false,
            pageSize: 'A4',
            landscape: false,
            marginsType: 0,
        });

        fs.writeFileSync(filePath, pdfData);
        return filePath;
    });

    ipcMain.handle(IPC_CHANNELS.OPEN_FOLDER, async (_event, filePath) => {
        setTimeout(() => {
            shell.showItemInFolder(filePath);
        }, 300);
    });
}

module.exports = { registerPdfHandlers };
