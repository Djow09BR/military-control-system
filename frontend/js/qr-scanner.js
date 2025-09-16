let video, canvas, context;
let scanning = false;

document.addEventListener('DOMContentLoaded', () => {
    video = document.getElementById('qrVideo');
    canvas = document.getElementById('qrCanvas');
    context = canvas.getContext('2d');
    
    document.getElementById('toggleCamera').addEventListener('click', toggleCamera);
    document.getElementById('qrInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') processQRCode();
    });
});

async function toggleCamera() {
    const button = document.getElementById('toggleCamera');
    const placeholder = document.getElementById('scannerPlaceholder');
    
    if (!scanning) {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: true
            });
            
            video.srcObject = stream;
            video.play();
            video.style.display = 'block';
            placeholder.style.display = 'none';
            
            video.addEventListener('loadedmetadata', () => {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                scanning = true;
                button.innerHTML = '<i class="bi bi-stop"></i> Parar Câmera';
                document.getElementById('scanningIndicator').style.display = 'block';
                scanQRCode();
            });
            
        } catch (error) {
            Notifications.error('Erro ao acessar câmera: ' + error.message);
        }
    } else {
        stopCamera();
    }
}

function stopCamera() {
    if (video.srcObject) {
        video.srcObject.getTracks().forEach(track => track.stop());
    }
    video.style.display = 'none';
    document.getElementById('scannerPlaceholder').style.display = 'block';
    document.getElementById('scanningIndicator').style.display = 'none';
    scanning = false;
    document.getElementById('toggleCamera').innerHTML = '<i class="bi bi-camera"></i> Ativar Câmera';
}

function scanQRCode() {
    if (!scanning) return;
    
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
        // Usar resolução menor para scan mais rápido
        const scanWidth = 320;
        const scanHeight = 240;
        
        canvas.width = scanWidth;
        canvas.height = scanHeight;
        
        // Otimizar canvas para leitura frequente
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(video, 0, 0, scanWidth, scanHeight);
        
        const imageData = context.getImageData(0, 0, scanWidth, scanHeight);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        
        if (code) {
            document.getElementById('qrInput').value = code.data;
            Notifications.success('QR Code detectado!');
            processQRCode();
            stopCamera();
            return;
        }
    }
    
    // Scan mais frequente
    setTimeout(scanQRCode, 100);
}

async function processQRCode() {
    const qrCode = document.getElementById('qrInput').value.trim();
    if (!qrCode) {
        Notifications.warning('Digite ou escaneie um código primeiro!');
        return;
    }
    
    try {
        const response = await fetch('http://127.0.0.1:4000/api/movements', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            },
            credentials: 'same-origin',
            body: JSON.stringify({ qrCode })
        });
        
        if (response.ok) {
            const result = await response.json();
            const tipoMovimento = result.tipo_movimento || 'entrada';
            const icone = tipoMovimento === 'entrada' ? 'bi-arrow-right-circle' : 'bi-arrow-left-circle';
            const cor = tipoMovimento === 'entrada' ? 'success' : 'warning';
            
            document.getElementById('scanResult').innerHTML = `
                <div class="alert alert-${cor}">
                    <i class="bi ${icone}"></i>
                    ${tipoMovimento.toUpperCase()} registrada com sucesso!
                </div>
            `;
            document.getElementById('qrInput').value = '';
            Notifications.success(`${tipoMovimento.toUpperCase()} registrada!`);
        } else {
            throw new Error('Militar não encontrado');
        }
    } catch (error) {
        document.getElementById('scanResult').innerHTML = `
            <div class="alert alert-danger">
                <i class="bi bi-x-circle"></i>
                ${error.message}
            </div>
        `;
        Notifications.error('Erro: ' + error.message);
    }
}