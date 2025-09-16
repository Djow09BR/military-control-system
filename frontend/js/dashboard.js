document.addEventListener('DOMContentLoaded', async () => {
    await loadDashboardStats();
});

async function loadDashboardStats() {
    try {
        const response = await fetch(`${API_BASE}/reports/dashboard`);
        const stats = await response.json();
        
        document.getElementById('activePersonnel').textContent = stats.activePersonnel;
        document.getElementById('militaresNoQuartel').textContent = stats.militaresNoQuartel;
        document.getElementById('militaresForaQuartel').textContent = stats.militaresForaQuartel;
        document.getElementById('movementsToday').textContent = stats.movementsToday;
    } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
    }
}