jest.mock("../src/models/equipamentoModel", () => ({cadastrar: jest.fn(), listar: jest.fn(), deletar: jest.fn(), atualizarStatus: jest.fn()}))

const equipamentoModel = require("../src/models/equipamentoModel")
const equipamentoController = require("../src/controllers/equipamentoController")

function criarRes(){
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    res.send = jest.fn().mockReturnValue(res);
    return res;
}


describe('cadastrar', () =>{
    let espiaoLog;
    const esperarPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

        function criarReq(mac_address, fk_empresa, fk_hospital){
            const req ={body: {mac_address: mac_address, fk_empresa: fk_empresa, fk_hospital:fk_hospital}}
            return req;
        }

    beforeEach(() => {
        jest.resetAllMocks();
        espiaoLog = jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        espiaoLog.mockRestore();
    });

    test("mac_address undefined retorna 400", async () => {
        const req = criarReq(undefined, 1, 1);
        const res = criarRes();

        await equipamentoController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu endereço está undefined!");
        expect(equipamentoModel.cadastrar).not.toHaveBeenCalledWith();
    })

    test("fk_empresa undefined retorna 400", async () => {
        const req = criarReq("68:17:29:82:ae:5b", undefined, 1);
        const res = criarRes();

        await equipamentoController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu id de empresa está undefined!");
        expect(equipamentoModel.cadastrar).not.toHaveBeenCalledWith();
    })

        test("fk_hospital undefined retorna 400", async () => {
        const req = criarReq("68:17:29:82:ae:5b", 1, undefined);
        const res = criarRes();

        await equipamentoController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu id de hospital está undefined!");
        expect(equipamentoModel.cadastrar).not.toHaveBeenCalledWith();
    })


})

describe('deletar', () => {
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

        await equipamentoController.deletar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu id está undefined!");
        expect(equipamentoModel.deletar).not.toHaveBeenCalled();
    })

})

describe("atualizarStatus", () => {
    let espiaoLog;
    const esperarPromises = () => new Promise((resolve) => setTimeout(resolve, 0));
    
    function criarReq(id, status_conexao){
        req = {body: {status_conexao: status_conexao}, params: {id: id}};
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
        const req = criarReq(undefined, "Offline");
        const res = criarRes();

        await equipamentoController.atualizarStatus(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Dados não informados!");
        expect(equipamentoModel.atualizarStatus).not.toHaveBeenCalled();
    })

    test("status_conexao undefined retorna 400", async () =>{
        const req = criarReq(1, undefined);
        const res = criarRes();

        await equipamentoController.atualizarStatus(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Dados não informados!");
        expect(equipamentoModel.atualizarStatus).not.toHaveBeenCalled();
    })

    test("status_conexao for diferente de 'Online' ou 'Offline' retorna 400", async () =>{
        const req = criarReq(1, 'Standby');
        const res = criarRes();

        await equipamentoController.atualizarStatus(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Status inválido!");
        expect(equipamentoModel.atualizarStatus).not.toHaveBeenCalled();
    })
})
