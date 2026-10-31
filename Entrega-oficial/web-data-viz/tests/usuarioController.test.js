jest.mock("../src/models/usuarioModel", () => ({ autenticar: jest.fn() }));

const usuarioModel = require('../src/models/usuarioModel');
const usuarioController = require('../src/controllers/usuarioController');

function criarRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
}

describe('autenticar', () => {
    test('email undefined retorna 400', async () => {
        const req = {body: {emailServer: undefined, senhaServer: '1234'}}
        const res = criarRes();

        await usuarioController.autenticar(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu email está undefined!");
        expect(usuarioModel.autenticar).not.toHaveBeenCalled();
    });
});