document.addEventListener('DOMContentLoaded', () => {
    loadPersonnelList();
});

async function loadPersonnelList() {
    try {
        const response = await fetch('http://127.0.0.1:4000/api/personnel');
        const personnel = await response.json();
        
        const tableHtml = personnel.length > 0 ? `
            <div class="table-responsive">
                <table class="table table-striped">
                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>Posto</th>
                            <th>Matrícula</th>
                            <th>Unidade</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${personnel.map(p => `
                            <tr>
                                <td>${p.name}</td>
                                <td>${p.rank}</td>
                                <td>${p.registration}</td>
                                <td>${p.unit}</td>
                                <td>
                                    <button class="btn btn-sm btn-outline-primary" onclick="showQRCode('${p.id}', '${p.name}', '${p.qrCode}')">
                                        <i class="bi bi-qr-code"></i> QR
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        ` : '<p class="text-muted">Nenhum militar cadastrado.</p>';
        
        document.getElementById('personnelTable').innerHTML = tableHtml;
    } catch (error) {
        document.getElementById('personnelTable').innerHTML = '<p class="text-danger">Erro ao carregar dados.</p>';
    }
}