jest.mock("../src/models/empresaModel", ()=> ({buscarEmpresaPorCodigo: jest.fn()}));
const empresaModel = require("../src/models/empresaModel");
const empresaController = require("../src/controllers/empresaController");
function criarRes() {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    res.send = jest.fn().mockReturnValue(res);
    return res;
}

describe('buscarEmpresaPorCodigo', () => {
    let espiaoLog;
    const esperarPromises = () => new Promise ((resolve) => setTimeout(resolve, 0));

    function criarReq(codigo){
        const req = {params:{codigo}};
        return req;
    }

    beforeEach(() => {
        jest.resetAllMocks();
        espiaoLog = jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        espiaoLog.mockRestore();
    });

    test('código undefined', async () => {
        const req = criarReq(undefined);
        const res = criarRes();
        
        await empresaController.buscarEmpresaPorCodigo(req, res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith("O código está undefined!");
        expect(empresaModel.buscarEmpresaPorCodigo).not.toHaveBeenCalledWith();


    })

        test('responde 204 se não encontrar empresa', async () => {
            empresaModel.buscarEmpresaPorCodigo.mockResolvedValueOnce([]);
            
            const req = criarReq(10);
            const res = criarRes();
    
            await empresaController.buscarEmpresaPorCodigo(req, res);
            await esperarPromises();
    
            expect(res.status).toHaveBeenCalledWith(204);
            expect(res.send).toHaveBeenCalledWith("Nenhum resultado encontrado!");
        })


})
