jest.mock("../src/models/financeiroModel", () => ({ buscarDashboard: jest.fn() }));

const financeiroModel = require('../src/models/financeiroModel');
const financeiroController = require('../src/controllers/financeiroController');

function criarRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
}

describe('buscarDashboard', () => {
    let espiaoLog;
    const esperarPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

    function criarReq(idEmpresa) {
        return { params: { idEmpresa: idEmpresa } };
    }

    beforeEach(() => {
        jest.resetAllMocks();
        espiaoLog = jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        espiaoLog.mockRestore();
    });

    test('devolve 200 com o JSON da gold', async () => {
        const dados = { kpis: { terminais: 6 } };
        financeiroModel.buscarDashboard.mockResolvedValue(dados);
        const res = criarRes();

        await financeiroController.buscarDashboard(criarReq("1"), res);
        await esperarPromises();

        expect(financeiroModel.buscarDashboard).toHaveBeenCalledWith("1");
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(dados);
    });

    test('devolve 404 quando o JSON ainda não existe no S3', async () => {
        financeiroModel.buscarDashboard.mockRejectedValue({ name: "NoSuchKey" });
        const res = criarRes();

        await financeiroController.buscarDashboard(criarReq("1"), res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(404);
    });

    test('devolve 400 quando o id da empresa é inválido', async () => {
        financeiroModel.buscarDashboard.mockRejectedValue(new Error("ID da empresa inválido"));
        const res = criarRes();

        await financeiroController.buscarDashboard(criarReq("abc"), res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(400);
    });

    test('devolve 500 nos outros erros', async () => {
        financeiroModel.buscarDashboard.mockRejectedValue(new Error("sem conexão"));
        const res = criarRes();

        await financeiroController.buscarDashboard(criarReq("1"), res);
        await esperarPromises();

        expect(res.status).toHaveBeenCalledWith(500);
    });
});
