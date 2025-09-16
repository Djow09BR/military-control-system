# 🎖️ Sistema de Controle Militar

Sistema moderno para controle de militares com QR Code.

## 🚀 Instalação:

1. **Instalar dependências:**
```bash
npm install
```

2. **Configurar banco:**
- Instale MySQL/MariaDB
- Configure o arquivo `.env` com suas credenciais

3. **Executar:**
```bash
npm start
```

4. **Acessar:** http://localhost:4000

5. **Login:** admin / password

## 📁 Estrutura:
```
├── backend/
│   ├── config/database.js
│   └── server.js
├── frontend/
│   ├── css/
│   ├── js/
│   ├── pages/
│   └── index.html
├── .env
└── package.json
```

## ✨ Funcionalidades:
- Login seguro
- Cadastro de militares
- Scanner QR Code
- Controle de entrada/saída
- Dashboard com estatísticas
- Relatórios