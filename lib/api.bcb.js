const axios = require('axios');

const getUrl = data => `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarDia(dataCotacao=@dataCotacao)?@dataCotacao=%27${data}%27&$top=100&$skip=0&$format=json&$select=cotacaoCompra,cotacaoVenda,dataHoraCotacao`;

const getCotacaoAPI = url => axios.get(url);
const extractCotacao = res => res.data.value[0].cotacaoVenda;

const MAX_DIAS_ANTERIORES = 7;

const getToday = (diasAnteriores = 0) => {
  const today = new Date();
  today.setDate(today.getDate() - diasAnteriores);
  return (today.getMonth() + 1) + '-' + today.getDate() + '-' + today.getFullYear();
}

const getCotacao = ({ getToday, getUrl, getCotacaoAPI, extractCotacao }) => async () => {
  try {
    // O BCB não publica cotação em fins de semana e feriados: busca o último dia útil.
    for (let dias = 0; dias <= MAX_DIAS_ANTERIORES; dias++) {
      const res = await getCotacaoAPI(getUrl(getToday(dias)));

      if (res.data.value.length > 0) {
        return extractCotacao(res);
      }
    }
  } catch (err) {
    console.error('Erro ao buscar cotação:', err.message);
  }

  return '';
}


module.exports = {
  getCotacaoAPI,
  getCotacao: getCotacao({ getToday, getUrl, getCotacaoAPI, extractCotacao }),
  extractCotacao,
  getUrl,
  getToday,
  pure: {
    getCotacao
  }
}