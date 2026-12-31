const express = require('express');
const app = express();

const path = require('path');
const convert = require('./lib/convert');
const apiBCB = require('./lib/api.bcb');

app.engine('ejs', require('ejs').renderFile);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', async (req, res) => {
  const cotacao = await apiBCB.getCotacao();

  res.render('home', {
    cotacao
  });
});

app.get('/cotacao', (req, res) => {
  const cotacao = convert.parseValor(req.query.cotacao);
  const quantidade = convert.parseValor(req.query.quantidade);

  if (cotacao && quantidade) {
    const conversao = convert.convert(cotacao, quantidade);
    res.render('cotacao', {
      error: false,
      cotacao: convert.toMoney(cotacao),
      quantidade: convert.toMoney(quantidade),
      conversao: convert.toMoney(conversao)
    });
  } else {
    res.render('cotacao', {
      error: 'Valores inválidos!'
    });
  }
});

const port = process.env.PORT || 5000;

// Na Vercel, o arquivo é importado como função e não abre porta.
if (require.main === module) {
  app.listen(port, () => console.log(`Servidor online na porta ${port}`));
}

module.exports = app;