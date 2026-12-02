var dashConsumoService = require("../service/dashConsumoHelenaService");

function getJson(req, res) {
    var idEmpresa = req.params.idEmpresa;
    var mac = (req.params.mac || '').replace(/:/g, '-');
    var idHospital = req.query.idHospital;
    var componente = req.query.componente;
    var data = (req.query.data || new Date().toISOString().slice(0, 10)).replace(/-/g, '/')

    if(!idEmpresa || !mac || !idHospital || !componente){
        return res.status(400).json({
            error: "Parâmetros obrigatórios: " +
            "idEmpresa: " + idEmpresa + " mac: " + mac + " idHospital: " + idHospital + " componente: " +
            componente
        });
    }

    // Criar um novo prefixo dentro de gold, depois
    var nomeDoArquivo = `bucket-gold/empresa_${idEmpresa}/hospital_${idHospital}/${mac}/${data}/${componente}.json`;

    console.log("Buscando no s3 o arquivo: ", nomeDoArquivo)

    dashConsumoService.getJson(nomeDoArquivo)  
        .then(function (resultado){
            res.json(resultado);
        })
        .catch(function (erro){
            console.log('[getJson] Erro: ', erro.name, erro.message) 
            
            if(erro.name === 'NoSuchKey'){
                return res.status(404).json({ error: 'Sem dados para este terminal/componente/data' });
                
            }

            if(erro.name === "AccessDenied" || erro.name === "InvalidAccessKeyId"){
                return res.status(500).json({
                    error: "Erro de credenciais AWS"
                });
            }

            if(erro.name === "NetworkingError") {
                return res.status(503).json({
                    error: "Falha de rede ao acessar o s3"
                });
            }
            
            return res.status(500).json({
                error: "Erro interno ao ler dados do Gold"
            });
        });
}

module.exports = {
    getJson
}