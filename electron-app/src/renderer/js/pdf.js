import { setPrintButtonState, showWhatsAppGuide } from './ui.js';
import { validateForm } from './validation.js';
import { getBrandName } from './quotation.js';

export function triggerPrint() {
    if (!validateForm()) return;
    window.print();
}

export async function printQuotationPDF(btnEl) {
    if (!validateForm()) return;
    setPrintButtonState(true, btnEl);
    try {
        const filePath = await window.electronAPI.printToPDF(getBrandName());
        await window.electronAPI.openFolder(filePath);
    } catch (err) {
        alert('Could not generate PDF: ' + err.message);
    } finally {
        setPrintButtonState(false, btnEl);
    }
}

export function printQuotation() {
    // On mobile WebView, `window.print()` often hangs instead of letting users choose "Save as PDF".
    const ua = navigator.userAgent || '';
    if (/Android|iPhone|iPad|iPod|wv/i.test(ua)) {
        generateQuotationPdf();
    } else {
        window.print();
    }
}

export async function generateQuotationPdf() {
    setPrintButtonState(true);

    try {
        const area = document.getElementById('print-area') || document.querySelector('.glass-panel');
        if (!area) throw new Error('Invoice container not found');

        await new Promise(resolve => setTimeout(resolve, 200));

        // Hide no-print elements
        const hidden = [];
        document.querySelectorAll('.no-print').forEach(el => {
            hidden.push({ el, prev: el.style.display });
            el.style.display = 'none';
        });

        const btn = document.querySelector('.btn-print');
        const prevBtnDisplay = btn ? btn.style.display : '';
        if (btn) btn.style.display = 'none';

        if (!window.html2canvas) throw new Error('html2canvas failed to load');
        const jsPDFCtor = window.jspdf?.jsPDF;
        if (!jsPDFCtor) throw new Error('jsPDF failed to load');

        const canvas = await window.html2canvas(area, {
            scale: 2,
            backgroundColor: '#ffffff',
            useCORS: true,
            scrollY: -window.scrollY
        });

        // Restore UI
        if (btn) btn.style.display = prevBtnDisplay;
        hidden.forEach(({ el, prev }) => { el.style.display = prev; });

        const pdf = new jsPDFCtor({ orientation: 'p', unit: 'mm', format: 'a4' });
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();

        const imgWidth = pdfWidth;
        const pageHeightPx = Math.floor((pdfHeight * canvas.width) / imgWidth);
        const totalPages = Math.max(1, Math.ceil(canvas.height / pageHeightPx));

        for (let page = 0; page < totalPages; page++) {
            if (page > 0) pdf.addPage();

            const startY = page * pageHeightPx;
            const pageHeight = Math.min(pageHeightPx, canvas.height - startY);

            const pageCanvas = document.createElement('canvas');
            pageCanvas.width = canvas.width;
            pageCanvas.height = pageHeight;

            const ctx = pageCanvas.getContext('2d');
            ctx.drawImage(canvas, 0, startY, canvas.width, pageHeight, 0, 0, canvas.width, pageHeight);

            const imgData = pageCanvas.toDataURL('image/png');
            const imgHeight = pageCanvas.height * imgWidth / canvas.width;

            pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
        }

        const pdfBlob = pdf.output('blob');
        const arrayBuffer = await pdfBlob.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);

        // Save PDF via Electron
        const filePath = await window.electronAPI.savePDF(uint8Array);

        // Open WhatsApp + folder
        await window.electronAPI.openWhatsApp(filePath);

        // Show popup
        showWhatsAppGuide(filePath);
    } catch (err) {
        console.error('PDF generation failed:', err);
        alert('Could not generate PDF: ' + err.message);
    } finally {
        setPrintButtonState(false);
    }
}
