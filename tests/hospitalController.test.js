jest.mock("../src/models/hospitalModel", () => ({cadastrar: jest.fn(), listar: jest.fn(), buscarPorId: jest.fn(),
    atualizar: jest.fn(), deletar: jest.fn()
}));


const hospitalModel = require("../src/models/hospitalModel");
const hospitalController = require("../src/controllers/hospitalController");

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
    
    function criarReq(nome, fk_endereco){
        req = {body: {nome: nome, fk_endereco: fk_endereco}};
        return req;
    }
    

    beforeEach(() => {
        jest.resetAllMocks(); 
        espiaoLog = jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        espiaoLog.mockRestore();
    });

    test('nome undefined retorna 400', async () => {
        const req = criarReq(undefined, 1);
        const res = criarRes();

        await hospitalController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu nome de hospital está undefined!");
        expect(hospitalModel.cadastrar).not.toHaveBeenCalled();
    });

    test('fk_endereco undefined retorna 400', async () => {
        const req = criarReq('Hospital Santa Marcelina', undefined);
        const res = criarRes();

        await hospitalController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu fk_endereco de hospital está undefined!");
        expect(hospitalModel.cadastrar).not.toHaveBeenCalled();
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
describe("buscarPorId", () => {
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

        await hospitalController.buscarPorId(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu id está undefined!");
        expect(hospitalModel.buscarPorId).not.toHaveBeenCalled();
    })
})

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

        await hospitalController.deletar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu id está undefined!");
        expect(hospitalModel.deletar).not.toHaveBeenCalled();
    })
})

describe("atualizar", () => {
    let espiaoLog;
    const esperarPromises = () => new Promise((resolve) => setTimeout(resolve, 0));
    
    function criarReq(id, nome){
        req = {body: {id: id, nome:nome}};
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
        const req = criarReq(undefined, "Hospital Santa Marcelina");
        const res = criarRes();

        await hospitalController.atualizar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu id está undefined!");
        expect(hospitalModel.atualizar).not.toHaveBeenCalled();
    })

    test("nome de hospital undefined retorna 400", async () =>{
        const req = criarReq(1, undefined);
        const res = criarRes();

        await hospitalController.atualizar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu nome de hospital está undefined!");
        expect(hospitalModel.atualizar).not.toHaveBeenCalled();
    })
})

