export function setPrintButtonState(isBusy, btnEl) {
    if (!btnEl) return;
    const isMini = btnEl.classList.contains('btn-send-mini');

    if (isBusy) {
        btnEl.disabled = true;
        btnEl.style.opacity = '0.7';
        btnEl.style.cursor = 'progress';
        btnEl.setAttribute('data-original-html', btnEl.innerHTML);

        if (isMini) {
            btnEl.innerHTML = '<div class="spinner-mini"></div>';
        } else {
            btnEl.innerText = 'Generating PDF...';
        }
    } else {
        btnEl.disabled = false;
        btnEl.style.opacity = '';
        btnEl.style.cursor = '';
        btnEl.innerHTML = btnEl.getAttribute('data-original-html') || 'Done';
        btnEl.removeAttribute('data-original-html');
    }
}

function showGuidePopup({ borderColor, titleColor, title, actionColor, actionText, instructionHtml, durationMs }) {
    const popup = document.createElement('div');
    popup.innerHTML = `
        <div style="
            position: fixed;
            top: 20px; right: 20px;
            background: #1a1a2e;
            color: white;
            padding: 16px 18px;
            border-radius: 12px;
            z-index: 9999;
            max-width: 320px;
            border: 1px solid ${borderColor};
            font-size: 13px;
            line-height: 1.8;
        ">
            <div style="font-size:15px; font-weight:bold; margin-bottom:8px; color:${titleColor};">
                ${title}
            </div>
            <div style="margin-bottom:4px;">📋 PDF <b>copied to clipboard</b></div>
            <div style="color:${actionColor}; font-weight:600;">
                ${actionText}
            </div>
            <div>
                ${instructionHtml}
            </div>
        </div>
    `;
    document.body.appendChild(popup);
    setTimeout(() => popup.remove(), durationMs);
}

export function showWhatsAppGuide() {
    showGuidePopup({
        borderColor: '#25D366',
        titleColor: '#25D366',
        title: '✅ PDF Ready to Send!',
        actionColor: '#25D366',
        actionText: '👉 Go to WhatsApp → Choose contact',
        instructionHtml: '→ Press <b>Ctrl + V</b> → Send',
        durationMs: 8000,
    });
}

export function showEmailGuide() {
    showGuidePopup({
        borderColor: '#0078d4',
        titleColor: '#0078d4',
        title: '📧 Email Ready to Send!',
        actionColor: '#0078d4',
        actionText: '👉 Your Email app will open...',
        instructionHtml: '→ Press <b>Ctrl + V</b> to attach PDF',
        durationMs: 10000,
    });
}

export async function handleUpdateClick(btn) {
    const textSpan = btn.querySelector('.update-text');
    const spinnerSpan = btn.querySelector('.update-spinner');

    textSpan.innerText = 'Checking...';
    spinnerSpan.style.display = 'inline';
    btn.disabled = true;
    btn.style.opacity = '0.7';
    btn.style.cursor = 'wait';

    try {
        await window.electronAPI.checkUpdates();
        // small delay for dialogs to render
        await new Promise(r => setTimeout(r, 1000));
    } finally {
        textSpan.innerText = 'Check for Updates';
        spinnerSpan.style.display = 'none';
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.style.cursor = 'pointer';
    }
}

export function initUpdateControls() {
    const updateBtn = document.querySelector('.btn-update');
    if (updateBtn) {
        updateBtn.addEventListener('click', () => handleUpdateClick(updateBtn));
    }

    if (window.electronAPI && window.electronAPI.onUpdateProgress) {
        window.electronAPI.onUpdateProgress((progressObj) => {
            const container = document.getElementById('update-progress-container');
            const bar = document.getElementById('update-progress-bar');
            const percentText = document.getElementById('update-percent');

            if (container.style.display === 'none') {
                container.style.display = 'block';
            }

            const percent = Math.round(progressObj.percent);
            bar.style.width = percent + '%';
            percentText.innerText = percent;
        });
    }
}
