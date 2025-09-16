function showQRCode(personnelId, name, qrCode) {
    const modalHtml = `
        <div class="modal fade" id="qrModal" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="bi bi-qr-code me-2"></i>QR Code - ${escapeHtml(name)}
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body text-center">
                        <div id="qrcode" class="mb-3"></div>
                        <p class="text-muted">Código: ${escapeHtml(qrCode)}</p>
                        <button class="btn btn-military" onclick="downloadQR('${escapeHtml(qrCode)}', '${escapeHtml(name)}')">
                            <i class="bi bi-download"></i> Baixar QR
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    const existingModal = document.getElementById('qrModal');
    if (existingModal) existingModal.remove();
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const qr = qrcode(0, 'M');
    qr.addData(qrCode);
    qr.make();
    
    const qrElement = document.getElementById('qrcode');
    qrElement.innerHTML = qr.createImgTag(4, 8);
    
    const img = qrElement.querySelector('img');
    if (img) {
        img.style.border = '2px solid #1a472a';
        img.style.borderRadius = '8px';
    }
    
    const modal = new bootstrap.Modal(document.getElementById('qrModal'));
    modal.show();
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

function downloadQR(qrCode, name) {
    try {
        // Pegar a imagem do QR Code já gerada
        const qrImg = document.querySelector('#qrcode img');
        if (!qrImg) {
            Notifications.error('QR Code não encontrado');
            return;
        }
        
        // Verificar se a imagem está carregada
        if (!qrImg.complete) {
            qrImg.onload = () => drawAndDownload(qrImg, name);
            return;
        }
        
        drawAndDownload(qrImg, name);
        
    } catch (error) {
        console.error('Erro:', error);
        Notifications.error('Erro ao baixar QR Code');
    }
}

function drawAndDownload(qrImg, name) {
    try {
        // Criar canvas para download
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Definir tamanho
        canvas.width = qrImg.width;
        canvas.height = qrImg.height;
        
        // Desenhar a imagem no canvas
        ctx.drawImage(qrImg, 0, 0);
        
        // Fazer download
        canvas.toBlob(blob => {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.download = `QR_${name.replace(/\s+/g, '_')}.png`;
            link.href = url;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            Notifications.success('QR Code baixado com sucesso!');
        }, 'image/png');
        
    } catch (error) {
        console.error('Erro:', error);
        Notifications.error('Erro ao baixar QR Code');
    }
}