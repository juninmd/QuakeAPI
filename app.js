var express = require("express");
var app = express();
var morgan = require('morgan');
var webconfig = require('./webconfig.js');

app.use(morgan(':method | :status | HTTP :http-version | Resposta: :response-time ms | Data: :date[web] | URL: :url'));
app.use(require('./cors.js'));

require('./controller/quakeController')(app);

app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada.', statusCode: 404 }));

// Erros do proprio Express (ex.: URI malformada) tambem viram JSON, sem stack trace nem caminhos internos.
app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const rawStatus = err && (err.status || err.statusCode);
    const status = Number.isInteger(rawStatus) && rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;
    if (status >= 500) {
        console.error('[Quake API] - Erro nao tratado:', err);
        return res.status(500).json({ erro: 'Erro interno do servidor.', statusCode: 500 });
    }
    return res.status(status).json({ erro: 'Requisição inválida.', statusCode: status });
});

// O listen so acontece quando o arquivo e o entrypoint; nos testes o app e
// importado direto pelo supertest e um servidor aberto seguraria o mocha.
if (require.main === module) {
    app.listen(webconfig.portApi, () => {
        console.log(`[Quake API] - Ativo :D | ${webconfig.urlApi}:${webconfig.portApi}`);
    });
}

module.exports = app;
