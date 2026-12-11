const request = require('supertest');
const app = require('../src/app');

describe('Pruebas de Seguridad - CORS, Helmet y Rate Limiting', () => {
  test('CORS permite un origen autorizado (Vercel)', async () => {
    const res = await request(app)
      .get('/api')
      .set('Origin', 'https://computacion-en-la-nube-ten.vercel.app');

    expect(res.headers['access-control-allow-origin']).toBe(
      'https://computacion-en-la-nube-ten.vercel.app'
    );
  });

  test('CORS bloquea un origen no autorizado', async () => {
    const res = await request(app)
      .get('/api')
      .set('Origin', 'https://sitio-malicioso-no-autorizado.com');

    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  test('Cabeceras de seguridad Helmet están presentes', async () => {
    const res = await request(app).get('/api');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  test('Limitador de inicio de sesión bloquea con HTTP 429 tras 10 intentos', async () => {
    let lastRes;
    for (let i = 0; i < 11; i++) {
      lastRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'prueba@ucab.edu.ve', contraseña: 'clave_incorrecta' });
    }

    expect(lastRes.status).toBe(429);
    expect(lastRes.body.error).toMatch(/Demasiados intentos/i);
  });

  test('Rate limiter general bloquea con HTTP 429 tras superar 100 peticiones por minuto', async () => {
    let lastRes;
    for (let i = 0; i < 95; i++) {
      lastRes = await request(app).get('/api');
    }

    expect(lastRes.status).toBe(429);
    expect(lastRes.body.error).toMatch(/Demasiadas solicitudes/i);
  });
});