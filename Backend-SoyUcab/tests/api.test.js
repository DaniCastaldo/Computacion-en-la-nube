const request = require('supertest');
const app = require('../src/app');
const { pool } = require('../src/config/database');

describe('Pruebas Unitarias y Health Check - API SoyUCAB', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('GET /api/health responde 200 y status ok cuando la BD está disponible', async () => {
    jest.spyOn(pool, 'query').mockResolvedValueOnce({ rows: [{ '?column?': 1 }] });

    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database.status).toBe('ok');
    expect(res.body.service).toBe('SoyUCAB API');
  });

  test('GET /api/health responde 503 y status degraded cuando la BD falla', async () => {
    jest.spyOn(pool, 'query').mockRejectedValueOnce(new Error('Connection refused'));

    const res = await request(app).get('/api/health');
    expect(res.status).toBe(503);
    expect(res.body.status).toBe('degraded');
    expect(res.body.database.status).toBe('unavailable');
  });

  test('GET /api devuelve la documentación de endpoints', async () => {
    const res = await request(app).get('/api');
    expect(res.status).toBe(200);
    expect(res.body.documentation).toBeDefined();
    expect(res.body.documentation.auth).toBeDefined();
  });

  test('Una ruta inexistente devuelve 404 con success: false', async () => {
    const res = await request(app).get('/api/ruta-que-no-existe');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('La búsqueda con menos de 2 caracteres devuelve lista vacía sin consultar BD', async () => {
    const res = await request(app).get('/api/members/search?q=a');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual([]);
  });
});