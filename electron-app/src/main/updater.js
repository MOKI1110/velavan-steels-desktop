const { BrowserWindow, dialog, ipcMain } = require('electron');
const { autoUpdater } = require('electron-updater');
const { IPC_CHANNELS } = require('../shared/constants');

autoUpdater.forceDevUpdateConfig = true;

let isManualUpdateCheck = false;

function initUpdater() {
    autoUpdater.on('checking-for-update', () => {
        console.log('Checking for update...');
    });

    autoUpdater.on('update-available', (info) => {
        console.log('Update available:', info.version);
        if (isManualUpdateCheck) {
            dialog.showMessageBox({
                type: 'info',
                title: 'Update Available',
                message: `Version ${info.version} is available. It is being downloaded in the background.`,
            });
            isManualUpdateCheck = false;
        }
    });

    autoUpdater.on('update-not-available', () => {
        console.log('No update available.');
        if (isManualUpdateCheck) {
            dialog.showMessageBox({
                type: 'info',
                title: 'Up to Date',
                message: 'Your application is already up to date.',
            });
            isManualUpdateCheck = false;
        }
    });

    autoUpdater.on('error', (err) => {
        console.error('Error while checking for updates:', err);
        if (isManualUpdateCheck) {
            dialog.showMessageBox({
                type: 'error',
                title: 'Update Error',
                message: 'Error while checking for updates: ' + err.message,
            });
            isManualUpdateCheck = false;
        }
    });

    autoUpdater.on('download-progress', (progressObj) => {
        console.log(`Download speed: ${progressObj.bytesPerSecond} - Downloaded ${progressObj.percent}%`);
        const win = BrowserWindow.getAllWindows()[0];
        if (win) {
            win.webContents.send(IPC_CHANNELS.UPDATE_PROGRESS, progressObj);
        }
    });

    autoUpdater.on('update-downloaded', () => {
        dialog
            .showMessageBox({
                type: 'info',
                title: 'Update Ready',
                message: 'A new version has been downloaded. Restart the app to apply the update?',
                buttons: ['Restart Now', 'Later'],
            })
            .then((result) => {
                if (result.response === 0) {
                    autoUpdater.quitAndInstall();
                }
            });
    });

    ipcMain.handle(IPC_CHANNELS.CHECK_UPDATES, async () => {
        isManualUpdateCheck = true;
        try {
            await autoUpdater.checkForUpdatesAndNotify();
        } catch (err) {
            console.error(err);
        }
        return true;
    });

    // Check for updates as soon as the app starts
    autoUpdater.checkForUpdatesAndNotify();
}

module.exports = { initUpdater };
