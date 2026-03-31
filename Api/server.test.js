const request = require('supertest');
const app = require('./server');

// Mock do banco de dados
jest.mock('pg', () => {
  const mPool = {
    query: jest.fn(),
  };
  return { Pool: jest.fn(() => mPool) };
});

const { Pool } = require('pg');
const pool = new Pool();

describe('GET /', () => {
  it('deve retornar status ok', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('GET /tarefas', () => {
  it('deve retornar lista de tarefas', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1, titulo: 'Estudar Docker', concluida: false }] });
    const res = await request(app).get('/tarefas');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('deve retornar lista vazia', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });
    const res = await request(app).get('/tarefas');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('POST /tarefas', () => {
  it('deve criar tarefa com sucesso', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1, titulo: 'Nova tarefa', concluida: false }] });
    const res = await request(app).post('/tarefas').send({ titulo: 'Nova tarefa' });
    expect(res.status).toBe(201);
    expect(res.body.titulo).toBe('Nova tarefa');
  });

  it('deve retornar erro 400 sem título', async () => {
    const res = await request(app).post('/tarefas').send({});
    expect(res.status).toBe(400);
  });

  it('deve retornar erro 400 com título vazio', async () => {
    const res = await request(app).post('/tarefas').send({ titulo: '   ' });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /tarefas/:id', () => {
  it('deve deletar tarefa existente', async () => {
    pool.query.mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 1 }] });
    const res = await request(app).delete('/tarefas/1');
    expect(res.status).toBe(200);
  });

  it('deve retornar 404 para tarefa inexistente', async () => {
    pool.query.mockResolvedValueOnce({ rowCount: 0, rows: [] });
    const res = await request(app).delete('/tarefas/999');
    expect(res.status).toBe(404);
  });
});