document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('personnelForm');
    form.addEventListener('submit', handleSubmit);
});

async function handleSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        name: formData.get('name'),
        rank: formData.get('rank'),
        registration: formData.get('registration'),
        unit: formData.get('unit'),
        cpf: formData.get('cpf'),
        birthDate: formData.get('birthDate')
    };
    
    try {
        const response = await fetch('http://127.0.0.1:4000/api/personnel', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            const result = await response.json();
            Notifications.success('Militar cadastrado com sucesso!');
            e.target.reset();
        } else {
            throw new Error('Erro ao cadastrar militar');
        }
    } catch (error) {
        Notifications.error('Erro: ' + error.message);
    }
}