const { BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { IPC_CHANNELS, PDF_OUTPUT_DIR } = require('../shared/constants');

function ensurePdfDir() {
    if (!fs.existsSync(PDF_OUTPUT_DIR)) {
        fs.mkdirSync(PDF_OUTPUT_DIR);
    }
}

function getDateTimeString() {
    const now = new Date();

    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();

    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    hours = String(hours).padStart(2, '0');

    return `${day}-${month}-${year}-${hours}-${minutes}-${seconds}-${ampm}`;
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
        const dateTime = getDateTimeString();
        const fileName = `Quotation-${safeBrand}-${dateTime}.pdf`;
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