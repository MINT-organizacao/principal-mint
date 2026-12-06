jest.mock("../src/models/equipCompModel", () => ({cadastrar: jest.fn(), listar: jest.fn(), deletar: jest.fn(), salvar: jest.fn()}))
const equipCompController = require("../src/controllers/equipCompController")
const equipCompModel = require("../src/models/equipCompModel")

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

        function criarReq(fk_equipamento, fk_componente, limite_minimo, limite_maximo){
            const req ={body: {fk_equipamento: fk_equipamento, fk_componente:fk_componente, limite_minimo:limite_minimo, limite_maximo:limite_maximo}}
            return req;
        }

    beforeEach(() => {
        jest.resetAllMocks();
        espiaoLog = jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        espiaoLog.mockRestore();
    });

    test("fk_equipamento undefined retorna 400", async () => {
        const req = criarReq(undefined, 1, 80, 85);
        const res = criarRes();

        await equipCompController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Preencha todos os campos!");
        expect(equipCompModel.cadastrar).not.toHaveBeenCalledWith();
    })

    test("fk_componente undefined retorna 400", async () => {
        const req = criarReq(1, undefined, 80, 85);
        const res = criarRes();

        await equipCompController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Preencha todos os campos!");
        expect(equipCompModel.cadastrar).not.toHaveBeenCalledWith();
    })

    test("limite_minimo undefined retorna 400", async () => {
        const req = criarReq(1, 1, undefined, 85);
        const res = criarRes();

        await equipCompController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Preencha todos os campos!");
        expect(equipCompModel.cadastrar).not.toHaveBeenCalledWith();
    })


    test("limite_maximo undefined retorna 400", async () => {
        const req = criarReq(1, 1, 80, undefined);
        const res = criarRes();

        await equipCompController.cadastrar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Preencha todos os campos!");
        expect(equipCompModel.cadastrar).not.toHaveBeenCalledWith();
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

        await equipCompController.deletar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Seu id está undefined!");
        expect(equipCompModel.deletar).not.toHaveBeenCalled();
    })

})

describe("salvar", () => {
    let espiaoLog;
    const esperarPromises = () => new Promise((resolve) => setTimeout(resolve, 0));
    
    function criarReq(idTerminal, componentes){
        req = {body: {componentes: componentes}, params: {id: idTerminal}};
        return req;
    }
    
    beforeEach(() => {
        jest.resetAllMocks(); 
        espiaoLog = jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        espiaoLog.mockRestore();
    });

    test("idTerminal não é integer retorna 400", async () => {
        const req = criarReq("dois", [1, 2]);
        const res = criarRes();

        await equipCompController.salvar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Terminal inválido!");
        expect(equipCompModel.salvar).not.toHaveBeenCalledWith();
    })

    test("idTerminal é menor que 0 retorna 400", async () => {
        const req = criarReq(-1, [1, 2]);
        const res = criarRes();

        await equipCompController.salvar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Terminal inválido!");
        expect(equipCompModel.salvar).not.toHaveBeenCalledWith();
    })
    test("componentes não é array retorna 400", async () => {
        const req = criarReq(1, 1);
        const res = criarRes();

        await equipCompController.salvar(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("Lista de componentes inválida!");
        expect(equipCompModel.salvar).not.toHaveBeenCalledWith();
    })


})
