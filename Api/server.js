const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || 'db',
  database: process.env.DB_NAME || 'meubanco',
  user: process.env.DB_USER || 'user',
  password: process.env.DB_PASSWORD || 'senha',
  port: 5432,
});

// Inicializa tabela
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tarefas (
      id SERIAL PRIMARY KEY,
      titulo VARCHAR(100) NOT NULL,
      concluida BOOLEAN DEFAULT FALSE
    )
  `);
}

app.get('/', (req, res) => {
  res.json({ mensagem: 'API de Tarefas - TDE1 DevOps', status: 'ok' });
});

app.get('/tarefas', async (req, res) => {
  const result = await pool.query('SELECT * FROM tarefas');
  res.json(result.rows);
});

app.post('/tarefas', async (req, res) => {
  const { titulo } = req.body;
  if (!titulo || !titulo.trim()) {
    return res.status(400).json({ erro: "Campo 'titulo' é obrigatório" });
  }
  const result = await pool.query(
    'INSERT INTO tarefas (titulo) VALUES ($1) RETURNING *',
    [titulo.trim()]
  );
  res.status(201).json(result.rows[0]);
});

app.delete('/tarefas/:id', async (req, res) => {
  const result = await pool.query(
    'DELETE FROM tarefas WHERE id = $1 RETURNING *',
    [req.params.id]
  );
  if (result.rowCount === 0) {
    return res.status(404).json({ erro: 'Tarefa não encontrada' });
  }
  res.json({ mensagem: 'Tarefa removida com sucesso' });
});

if (require.main === module) {
  initDB().then(() => {
    app.listen(5000, () => console.log('API rodando na porta 5000'));
  });
}

module.exports = app;