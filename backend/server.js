const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
require('dotenv').config();
const { connectDB, getConnection } = require('./config/database');

const PORT = 4000;

// Servidor HTTP básico
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const method = req.method;
  const pathname = parsedUrl.pathname;

  // Headers CORS e Segurança
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Set-Cookie', 'sessionId=abc123; SameSite=Strict; Secure; HttpOnly');

  if (method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Servir arquivos estáticos
  if (pathname === '/') {
    const filePath = path.join(__dirname, '../frontend/index.html');
    res.setHeader('Content-Type', 'text/html');
    fs.createReadStream(filePath).pipe(res);
    return;
  }
  
  if (pathname.startsWith('/pages/') || pathname.startsWith('/js/') || pathname.startsWith('/css/') || pathname.startsWith('/assets/')) {
    const filePath = path.join(__dirname, '../frontend', pathname);
    
    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath);
      const contentType = {
        '.html': 'text/html',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.png': 'image/png',
        '.ico': 'image/x-icon'
      }[ext] || 'text/plain';

      res.setHeader('Content-Type', contentType);
      fs.createReadStream(filePath).pipe(res);
      return;
    }
  }

  // API Routes
  if (pathname.startsWith('/api')) {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const data = body ? JSON.parse(body) : {};
        handleAPI(pathname, method, data, res);
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
    return;
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

// Handler da API
async function handleAPI(pathname, method, data, res) {
  res.setHeader('Content-Type', 'application/json');
  const db = getConnection();

  try {
    // Validação de entrada
    function sanitizeInput(input) {
      if (typeof input !== 'string') return '';
      return input.replace(/[<>"'&]/g, '').trim();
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

    function validateRequired(fields, data) {
      for (const field of fields) {
        if (!data[field] || typeof data[field] !== 'string' || data[field].trim() === '') {
          return false;
        }
      }
      return true;
    }

    // Auth
    if (pathname === '/api/auth/login' && method === 'POST') {
      if (!validateRequired(['username', 'password'], data)) {
        res.writeHead(400);
        res.end(JSON.stringify({ success: false, message: 'Username e password são obrigatórios' }));
        return;
      }

      const username = sanitizeInput(data.username);
      const password = sanitizeInput(data.password);

      const [rows] = await db.execute(
        'SELECT * FROM usuarios WHERE username = ? AND password_hash = ?',
        [username, password]
      );
      
      if (rows.length > 0) {
        const user = rows[0];
        await db.execute(
          'UPDATE usuarios SET ultimo_login = NOW() WHERE id = ?',
          [user.id]
        );
        
        res.writeHead(200);
        res.end(JSON.stringify({ 
          success: true, 
          user: { id: user.id, username: escapeHtml(user.username), role: escapeHtml(user.nivel_acesso) },
          token: 'fake-jwt-token'
        }));
      } else {
        res.writeHead(401);
        res.end(JSON.stringify({ success: false, message: 'Credenciais inválidas' }));
      }
      return;
    }

    // Personnel
    if (pathname === '/api/personnel' && method === 'GET') {
      const [rows] = await db.execute('SELECT * FROM militares WHERE status = "ativo"');
      res.writeHead(200);
      res.end(JSON.stringify(rows.map(row => ({
        id: row.id,
        name: escapeHtml(row.nome_completo),
        rank: escapeHtml(row.patente),
        registration: escapeHtml(row.identificacao_militar),
        unit: escapeHtml(row.unidade),
        qrCode: escapeHtml(row.qr_code_data)
      }))));
      return;
    }

    if (pathname === '/api/personnel' && method === 'POST') {
      if (!validateRequired(['name', 'registration', 'rank', 'unit'], data)) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Todos os campos são obrigatórios' }));
        return;
      }

      const name = sanitizeInput(data.name);
      const registration = sanitizeInput(data.registration);
      const rank = sanitizeInput(data.rank);
      const unit = sanitizeInput(data.unit);
      const qrCode = `MIL_${Date.now()}`;

      const [result] = await db.execute(
        'INSERT INTO militares (nome_completo, identificacao_militar, patente, unidade, qr_code_data) VALUES (?, ?, ?, ?, ?)',
        [name, registration, rank, unit, qrCode]
      );
      
      res.writeHead(201);
      res.end(JSON.stringify({ 
        id: result.insertId, 
        ...data, 
        qrCode,
        created_at: new Date().toISOString() 
      }));
      return;
    }

    // Movements
    if (pathname === '/api/movements' && method === 'GET') {
      const [rows] = await db.execute(`
        SELECT 
          r.id,
          r.tipo_movimento,
          r.data_hora,
          m.nome_completo,
          m.unidade,
          m.identificacao_militar
        FROM registros r 
        JOIN militares m ON r.militar_id = m.id 
        ORDER BY r.data_hora DESC LIMIT 50
      `);
      
      res.writeHead(200);
      res.end(JSON.stringify(rows.map(row => ({
        id: row.id,
        name: escapeHtml(row.nome_completo),
        unit: escapeHtml(row.unidade),
        personnelId: escapeHtml(row.identificacao_militar),
        type: escapeHtml(row.tipo_movimento),
        timestamp: row.data_hora
      }))));
      return;
    }

    if (pathname === '/api/movements' && method === 'POST') {
      if (!data.qrCode || typeof data.qrCode !== 'string') {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'QR Code é obrigatório' }));
        return;
      }

      const qrCode = sanitizeInput(data.qrCode);
      const [militar] = await db.execute(
        'SELECT id FROM militares WHERE qr_code_data = ?',
        [qrCode]
      );
      
      if (militar.length > 0) {
        // Verificar último movimento do militar
        const [lastMovement] = await db.execute(
          'SELECT tipo_movimento FROM registros WHERE militar_id = ? ORDER BY data_hora DESC LIMIT 1',
          [militar[0].id]
        );
        
        // Determinar próximo tipo de movimento
        let tipoMovimento = 'entrada';
        if (lastMovement.length > 0 && lastMovement[0].tipo_movimento === 'entrada') {
          tipoMovimento = 'saida';
        }
        
        const [result] = await db.execute(
          'INSERT INTO registros (militar_id, tipo_movimento, operador_id, dispositivo_utilizado) VALUES (?, ?, ?, ?)',
          [militar[0].id, tipoMovimento, 1, 'Scanner Web']
        );
        
        res.writeHead(201);
        res.end(JSON.stringify({ 
          success: true, 
          id: result.insertId,
          tipo_movimento: tipoMovimento
        }));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Militar não encontrado' }));
      }
      return;
    }

    if (pathname === '/api/movements' && method === 'DELETE') {
      await db.execute('DELETE FROM registros');
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, message: 'Movimentos limpos' }));
      return;
    }

    // Reports
    if (pathname === '/api/reports/dashboard' && method === 'GET') {
      const [personnel] = await db.execute('SELECT COUNT(*) as count FROM militares WHERE status = "ativo"');
      const [movements] = await db.execute('SELECT COUNT(*) as count FROM registros WHERE DATE(data_hora) = CURDATE()');
      
      // Calcular militares no quartel (último movimento foi entrada)
      const [noQuartel] = await db.execute(`
        SELECT COUNT(DISTINCT m.id) as count
        FROM militares m
        JOIN registros r1 ON m.id = r1.militar_id
        WHERE m.status = 'ativo'
        AND r1.data_hora = (
          SELECT MAX(r2.data_hora) 
          FROM registros r2 
          WHERE r2.militar_id = m.id
        )
        AND r1.tipo_movimento = 'entrada'
      `);
      
      // Calcular militares fora do quartel (último movimento foi saída)
      const [foraQuartel] = await db.execute(`
        SELECT COUNT(DISTINCT m.id) as count
        FROM militares m
        JOIN registros r1 ON m.id = r1.militar_id
        WHERE m.status = 'ativo'
        AND r1.data_hora = (
          SELECT MAX(r2.data_hora) 
          FROM registros r2 
          WHERE r2.militar_id = m.id
        )
        AND r1.tipo_movimento = 'saida'
      `);
      
      res.writeHead(200);
      res.end(JSON.stringify({
        activePersonnel: personnel[0].count,
        militaresNoQuartel: noQuartel[0].count,
        militaresForaQuartel: foraQuartel[0].count,
        movementsToday: movements[0].count
      }));
      return;
    }

    // 404 API
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'API endpoint not found' }));
    
  } catch (error) {
    console.error('Erro na API:', error);
    res.writeHead(500);
    res.end(JSON.stringify({ error: 'Erro interno do servidor' }));
  }
}

// Inicializar servidor
async function startServer() {
  try {
    await connectDB();
    
    server.listen(PORT, () => {
      console.log(`🎖️ Sistema de Controle Militar`);
      console.log(`🚀 Servidor rodando na porta ${PORT}`);
      console.log(`📱 Acesse: http://localhost:${PORT}`);
      console.log(`👤 Login: admin / password`);
    });
  } catch (error) {
    console.error('❌ Erro ao inicializar servidor:', error.message);
    process.exit(1);
  }
}

startServer();