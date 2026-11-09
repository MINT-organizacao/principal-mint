const request = require('supertest');

jest.mock('../src/database/config', () => (
    { 
        executar: jest.fn() 
    }
));

const app = require('../app');

test('rota inexistente responde 404', async () => {
  const resposta = await request(app).get('/rota-que-nao-existe');
  expect(resposta.status).toBe(404);
});