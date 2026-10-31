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
    let espiaoLog;
    const esperarPromises = () => new Promise((resolve) => setTimeout(resolve, 0));
    
    function criarReq(email, senha){
        req = {body: {emailServer: email, senhaServer: senha}};
        return req;
    }
    

    beforeEach(() => {
        jest.resetAllMocks(); 
        espiaoLog = jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        espiaoLog.mockRestore(); // devolve o console.log original
    });


    test('email undefined retorna 400', async () => {
        const req = criarReq(undefined, '1234');
        const res = criarRes();

        await usuarioController.autenticar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu email está undefined!");
        expect(usuarioModel.autenticar).not.toHaveBeenCalled();
    });

    test('senha undefined retorna 400', async () => {
        const req = criarReq('helena@gmail.com', undefined);
        const res = criarRes();

        await usuarioController.autenticar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Sua senha está indefinida!");
        expect(usuarioModel.autenticar).not.toHaveBeenCalled();
    });

    test('responde 403 se não encontrar usuario', async () => {
        usuarioModel.autenticar.mockResolvedValueOnce([]);
        
        const req = criarReq('helena@gmail.com', '1234');
        const res = criarRes();

        await usuarioController.autenticar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.send).toHaveBeenCalledWith("Email e/ou senha inválido(s)");
    })

    test('responde 403 se encontrar mais de um usuario com mesmo email e senha', async () => {
        usuarioModel.autenticar.mockResolvedValueOnce([{id: 1} , {id: 2}]);
        
        const req = criarReq('helena@gmail.com', '1234');
        const res = criarRes();

        await usuarioController.autenticar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.send).toHaveBeenCalledWith("Mais de um usuário com o mesmo login e senha!");
    })

    test('responde 500 com a mensagem do erro quando o banco falha', async () => {
        usuarioModel.autenticar.mockRejectedValueOnce({ sqlMessage: 'Tabela não existe' });
        
        const req = criarReq('helena@gmail.com', '1234');
        const res = criarRes();

        await usuarioController.autenticar(req, res);
        await esperarPromises();
        
        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith("Tabela não existe");

    })

    test('devolve só os dados públicos do usuário encontrado', async () => {
        usuarioModel.autenticar.mockResolvedValueOnce([{id: 1, nome: 'Helena Costa', email: 'helena@gmail.com', senha: '1234',fk_empresa: 2}]);
        
        const req = criarReq('helena@gmail.com', '1234');
        const res = criarRes();

        await usuarioController.autenticar(req, res);
        await esperarPromises();

        expect(usuarioModel.autenticar).toHaveBeenCalledWith('helena@gmail.com','1234')
        expect(res.json).toHaveBeenCalledWith({id: 1, nome: 'Helena Costa', email: 'helena@gmail.com', fkEmpresa: 2});
    })
});