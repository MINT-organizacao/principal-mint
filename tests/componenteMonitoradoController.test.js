jest.mock("../src/models/componenteMonitorado", () => ({cadastrar: jest.fn(), listar: jest.fn(), deletar: jest.fn()}));

const componenteMonitorado = require("../src/models/componenteMonitorado");
const componenteMonitoradoController = require("../src/controllers/componenteMonitoradoController");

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
    
    function criarReq(nome, tipo_valor, biblioteca, comando, identificador){
        req = {body: {nome: nome, tipo_valor: tipo_valor, biblioteca: biblioteca, comando: comando, identificador: identificador}};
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
        const req = criarReq(undefined, "%", "psutil", "psutil.disk_usage().percent", "identificador-01");
        const res = criarRes();

        await componenteMonitoradoController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu nome de componenteMonitorado está undefined!");
        expect(componenteMonitorado.cadastrar).not.toHaveBeenCalled();
    });

    test('tipo_valor undefined retorna 400', async () => {
        const req = criarReq("disco", undefined, "psutil", "psutil.disk_usage().percent", "identificador-01");
        const res = criarRes();

        await componenteMonitoradoController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu tipo_valor de componenteMonitorado está undefined!");
        expect(componenteMonitorado.cadastrar).not.toHaveBeenCalled();
    });

    test('biblioteca undefined retorna 400', async () => {
        const req = criarReq("disco", "%", undefined, "psutil.disk_usage().percent", "identificador-01");
        const res = criarRes();

        await componenteMonitoradoController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Sua biblioteca de componenteMonitorado está undefined!");
        expect(componenteMonitorado.cadastrar).not.toHaveBeenCalled();
    });

    test('comando undefined retorna 400', async () => {
        const req = criarReq("disco", "%", "psutil", undefined, "identificador-01");
        const res = criarRes();

        await componenteMonitoradoController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu comando de componenteMonitorado está undefined!");
        expect(componenteMonitorado.cadastrar).not.toHaveBeenCalled();
    });

    test('identificador undefined retorna 400', async () => {
        const req = criarReq("disco", "%", "psutil", "psutil.disk_usage().percent", undefined);
        const res = criarRes();

        await componenteMonitoradoController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu identificador de componenteMonitorado está undefined!");
        expect(componenteMonitorado.cadastrar).not.toHaveBeenCalled();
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

        await componenteMonitoradoController.deletar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu id está undefined!");
        expect(componenteMonitorado.deletar).not.toHaveBeenCalled();
    })
})


