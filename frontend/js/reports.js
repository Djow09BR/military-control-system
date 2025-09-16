document.addEventListener('DOMContentLoaded', () => {
    loadReports();
});

async function loadReports() {
    try {
        const [statsResponse, movementsResponse] = await Promise.all([
            fetch('http://127.0.0.1:4000/api/reports/dashboard'),
            fetch('http://127.0.0.1:4000/api/movements')
        ]);
        
        const stats = await statsResponse.json();
        const movements = await movementsResponse.json();
        
        document.getElementById('reportActivePersonnel').textContent = stats.activePersonnel;
        document.getElementById('reportPresentToday').textContent = stats.presentToday;
        document.getElementById('reportMovementsToday').textContent = stats.movementsToday;
        
        // Agrupar movimentos por militar
        const groupedMovements = {};
        movements.forEach(m => {
            const key = `${m.name}_${m.unit}`;
            if (!groupedMovements[key]) {
                groupedMovements[key] = {
                    name: m.name || 'N/A',
                    unit: m.unit || 'N/A',
                    entrada: null,
                    saida: null
                };
            }
            
            if (m.type === 'entrada') {
                groupedMovements[key].entrada = new Date(m.timestamp).toLocaleString();
            } else {
                groupedMovements[key].saida = new Date(m.timestamp).toLocaleString();
            }
        });
        
        const groupedArray = Object.values(groupedMovements);
        
        const movementsHtml = groupedArray.length > 0 ? `
            <div class="table-responsive">
                <table class="table table-sm">
                    <thead>
                        <tr>
                            <th>Nome do Militar</th>
                            <th>Unidade</th>
                            <th>Data/Hora Entrada</th>
                            <th>Data/Hora Saída</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${groupedArray.slice(-10).map(m => `
                            <tr>
                                <td>${m.name}</td>
                                <td>${m.unit}</td>
                                <td>${m.entrada ? `<span class="badge bg-success">ENTRADA</span><br><small>${m.entrada}</small>` : '-'}</td>
                                <td>${m.saida ? `<span class="badge bg-warning">SAÍDA</span><br><small>${m.saida}</small>` : '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        ` : '<p class="text-muted">Nenhum movimento registrado.</p>';
        
        document.getElementById('movementsList').innerHTML = movementsHtml;
    } catch (error) {
        document.getElementById('movementsList').innerHTML = '<p class="text-danger">Erro ao carregar dados.</p>';
    }
}

async function clearMovements() {
    if (confirm('Tem certeza que deseja limpar todos os movimentos?')) {
        try {
            const response = await fetch('http://127.0.0.1:4000/api/movements', {
                method: 'DELETE'
            });
            
            if (response.ok) {
                Notifications.success('Movimentos limpos com sucesso!');
                loadReports();
            } else {
                throw new Error('Erro ao limpar movimentos');
            }
        } catch (error) {
            Notifications.error('Erro: ' + error.message);
        }
    }
}