// var ambiente_processo = 'producao';
var ambiente_processo = 'desenvolvimento';

var caminho_env = ambiente_processo === 'producao' ? '.env' : '.env.dev';
// Acima, temos o uso do operador ternário para definir o caminho do arquivo .env
// A sintaxe do operador ternário é: condição ? valor_se_verdadeiro : valor_se_falso

require("dotenv").config({ path: caminho_env });

var express = require("express");
var cors = require("cors");
var path = require("path");
var PORTA_APP = process.env.APP_PORT;
var HOST_APP = process.env.APP_HOST;

var app = express();

var usuarioRouter = require("./src/routes/usuarios");
var dashConsumoRouter = require("./src/routes/dashConsumo");
var dashConsumoHelenaRouter = require("./src/routes/dashConsumoHelena")
var empresaRouter = require("./src/routes/empresas");
var equipamentoRouter = require("./src/routes/equipamento");
var hospitaloRouter = require("./src/routes/hospitais");
var equipCompRouter = require("./src/routes/equipComps");
var enderecoRouter = require("./src/routes/enderecos");
var componenteMonitoradoRouter = require("./src/routes/componentesMonitorados");
var financeiroRouter = require("./src/routes/financeiro");
var slaRouter = require("./src/routes/sla");
var dashboardRouter = require("./src/routes/dashboard");

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

app.use(cors());

app.use("/usuarios", usuarioRouter);
app.use("/dashConsumo", dashConsumoRouter);
app.use("/dashConsumoHelena", dashConsumoHelenaRouter)
app.use("/empresas", empresaRouter);
app.use("/equipamento", equipamentoRouter);
app.use("/hospitais", hospitaloRouter);
app.use("/equipComps", equipCompRouter);
app.use("/enderecos", enderecoRouter);
app.use("/componentesMonitorados", componenteMonitoradoRouter);
app.use("/financeiro", financeiroRouter);
app.use("/sla", slaRouter);
app.use("/dashboard", dashboardRouter);

if (require.main === module){
      app.listen(PORTA_APP, function () {
    console.log(`
 /$$      /$$ /$$$$$$ /$$   /$$ /$$$$$$$$
| $$$    /$$$|_  $$_/| $$$ | $$|__  $$__/
| $$$$  /$$$$  | $$  | $$$$| $$   | $$   
| $$ $$/$$ $$  | $$  | $$ $$ $$   | $$   
| $$  $$$| $$  | $$  | $$  $$$$   | $$   
| $$   $ | $$  | $$  | $$\   $$$   | $$   
| $$   / | $$ /$$$$$$| $$ \   $$   | $$   
|__/     |__/|______/|__/  \ __/   |__/                                               
\n                                                                            
      .: http://${HOST_APP}:${PORTA_APP} :.
`)});
}

module.exports = app;
