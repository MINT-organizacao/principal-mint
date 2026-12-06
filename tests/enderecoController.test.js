jest.mock("../src/models/enderecoModel", ()=> ({cadastrar: jest.fn(), listar: jest.fn(),
    atualizar: jest.fn(), deletar: jest.fn()}));

const enderecoModel = require("../src/models/enderecoModel");
const enderecoController = require("../src/controllers/enderecoController");


function criarRes() {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    res.send = jest.fn().mockReturnValue(res);
    return res;
}

describe("cadastrar", () => {
    let espiaoLog;
    const esperarPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

    function criarReq(cep, logradouro, numero, complemento, estado, municipio){
        req = {body: {cep:cep, logradouro:logradouro, numero:numero, complemento:complemento, estado:estado, municipio:municipio}};
        return req;
    }
    

    beforeEach(() => {
        jest.resetAllMocks(); 
        espiaoLog = jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        espiaoLog.mockRestore();
    });

    test('cep undefined retorna 400', async () => {
        const req = criarReq(undefined, "Praça da Sé", 100, "Bloco A", "SP", "São Paulo");
        const res = criarRes();
        await enderecoController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu cep está undefined!");
        expect(enderecoModel.cadastrar).not.toHaveBeenCalled();
    });
    test('logradouro undefined retorna 400', async () => {
        const req = criarReq('01001000',undefined, 100, "Bloco A", "SP", "São Paulo");
        const res = criarRes();
        await enderecoController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu logradouro está undefined!");
        expect(enderecoModel.cadastrar).not.toHaveBeenCalled();
    });
    test('número undefined retorna 400', async () => {
        const req = criarReq('01001000', "Praça da Sé", undefined, "Bloco A", "SP", "São Paulo");
        const res = criarRes();
        await enderecoController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu numero está undefined!");
        expect(enderecoModel.cadastrar).not.toHaveBeenCalled();
    });
    test('complemento undefined retorna 400', async () => {
        const req = criarReq('01001000', "Praça da Sé", 100, undefined, "SP", "São Paulo");
        const res = criarRes();
        await enderecoController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu complemento está undefined!");
        expect(enderecoModel.cadastrar).not.toHaveBeenCalled();
    });
    test('estado undefined retorna 400', async () => {
        const req = criarReq('01001000', "Praça da Sé", 100, "Bloco A", undefined, "São Paulo");
        const res = criarRes();
        await enderecoController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu estado está undefined!");
        expect(enderecoModel.cadastrar).not.toHaveBeenCalled();
    });
    test('município undefined retorna 400', async () => {
        const req = criarReq('01001000', "Praça da Sé", 100, "Bloco A", "SP", undefined);
        const res = criarRes();
        await enderecoController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu municipio está undefined!");
        expect(enderecoModel.cadastrar).not.toHaveBeenCalled();
    });
    

})

// describe("listar", () => {
//     let espiaoLog;
//     const esperarPromises = () => new Promise((resolve) => setTimeout(resolve, 0));
    
//     function criarReq(nome, fk_endereco){
//         req = {body: {nome: nome, fk_endereco: fk_endereco}};
//         return req;
//     }
    

//     beforeEach(() => {
//         jest.resetAllMocks(); 
//         espiaoLog = jest.spyOn(console, 'log').mockImplementation(() => {});
//     });

//     afterEach(() => {
//         espiaoLog.mockRestore();
//     });

// })
describe("deletar", () => {
    let espiaoLog;
    const esperarPromises = () => new Promise((resolve) => setTimeout(resolve, 0));
    
    function criarReq(id){
        req = {params: {id}};
        return req;
    }
    

    beforeEach(() => {
        jest.resetAllMocks(); 
        espiaoLog = jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        espiaoLog.mockRestore();
    });

    test("id undefined retorna 400", async () =>{
        const req = criarReq(undefined);
        const res = criarRes();

        await enderecoController.deletar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu id está undefined!");
        expect(enderecoModel.deletar).not.toHaveBeenCalled();
    })
})

describe("atualizar", () => {
    let espiaoLog;
    const esperarPromises = () => new Promise((resolve) => setTimeout(resolve, 0));
    
    function criarReq(cep, logradouro, numero, complemento, estado, municipio, id){
        req = {body: {cep:cep, logradouro:logradouro, numero:numero, complemento:complemento, estado:estado, municipio:municipio, id: id}};
        return req;
    }
    

    beforeEach(() => {
        jest.resetAllMocks(); 
        espiaoLog = jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        espiaoLog.mockRestore();
    });

    test('cep undefined retorna 400', async () => {
        const req = criarReq(undefined, "Praça da Sé", 100, "Bloco A", "SP", "São Paulo", 1);
        const res = criarRes();
        await enderecoController.atualizar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu cep está undefined!");
        expect(enderecoModel.atualizar).not.toHaveBeenCalled();
    });
    test('logradouro undefined retorna 400', async () => {
        const req = criarReq('01001000',undefined, 100, "Bloco A", "SP", "São Paulo", 1);
        const res = criarRes();
        await enderecoController.atualizar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu logradouro está undefined!");
        expect(enderecoModel.atualizar).not.toHaveBeenCalled();
    });
    test('número undefined retorna 400', async () => {
        const req = criarReq('01001000', "Praça da Sé", undefined, "Bloco A", "SP", "São Paulo", 1);
        const res = criarRes();
        await enderecoController.atualizar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu numero está undefined!");
        expect(enderecoModel.atualizar).not.toHaveBeenCalled();
    });
    test('complemento undefined retorna 400', async () => {
        const req = criarReq('01001000', "Praça da Sé", 100, undefined, "SP", "São Paulo", 1);
        const res = criarRes();
        await enderecoController.atualizar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu complemento está undefined!");
        expect(enderecoModel.atualizar).not.toHaveBeenCalled();
    });
    test('estado undefined retorna 400', async () => {
        const req = criarReq('01001000', "Praça da Sé", 100, "Bloco A", undefined, "São Paulo", 1);
        const res = criarRes();
        await enderecoController.atualizar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu estado está undefined!");
        expect(enderecoModel.atualizar).not.toHaveBeenCalled();
    });
    test('município undefined retorna 400', async () => {
        const req = criarReq('01001000', "Praça da Sé", 100, "Bloco A", "SP", undefined, 1);
        const res = criarRes();
        await enderecoController.atualizar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu municipio está undefined!");
        expect(enderecoModel.atualizar).not.toHaveBeenCalled();
    });
    test('id undefined retorna 400', async () => {
        const req = criarReq('01001000', "Praça da Sé", 100, "Bloco A", "SP", "São Paulo", undefined);
        const res = criarRes();
        await enderecoController.atualizar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu id está undefined!");
        expect(enderecoModel.atualizar).not.toHaveBeenCalled();
    });
})

