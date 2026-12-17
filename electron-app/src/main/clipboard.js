const { app } = require('electron');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');

/**
 * Copies a file path to the Windows clipboard as a file drop list using PowerShell.
 * Always resolves even if clipboard access fails so external apps still open.
 */
function copyFileToClipboard(filePath, scriptName = 'copy_clip.ps1') {
    const psScript = `
Add-Type -AssemblyName System.Windows.Forms
$files = New-Object System.Collections.Specialized.StringCollection
$files.Add("${filePath.replace(/\\/g, '\\\\')}")
[System.Windows.Forms.Clipboard]::SetFileDropList($files)
`;

    const tempScript = path.join(app.getPath('temp'), scriptName);
    fs.writeFileSync(tempScript, psScript, 'utf8');

    return new Promise((resolve) => {
        exec(
            `powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "${tempScript}"`,
            (err, _stdout, stderr) => {
                if (err) console.error('Clipboard error:', stderr);
                else console.log('✅ File copied to clipboard:', filePath);
                resolve();
            }
        );
    });
}

module.exports = { copyFileToClipboard };
