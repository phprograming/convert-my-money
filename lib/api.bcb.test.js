const api = require('./api.bcb');
const axios = require('axios');

jest.mock('axios');

test('getCotacaoAPI', async () => {
  const res = {
    data: {
      value: [
        { cotacaoVenda: 3.90 }
      ]
    }
  }
  axios.get.mockResolvedValue(res);
  await api.getCotacaoAPI('url').then(resp => {
    expect(resp).toEqual(res);
    expect(axios.get.mock.calls[0][0]).toBe('url');
  });
});

test('extractCotacao', () => {
  const cotacao = api.extractCotacao({
    data: {
      value: [
        { cotacaoVenda: 3.90 }
      ]
    }
  });
  expect(cotacao).toBe(3.90);
});

describe('getToday', () => {
  const RealDate = Date;

  function mockDate(date) {
    global.Date = class extends RealDate {
      constructor() {
        return new RealDate(date);
      }
    }
  }

  afterEach(() => {
    global.Date = RealDate;
  });

  test('getToday', () => {
    mockDate('2019-01-01T12:00:00z');
    const today = api.getToday();
    expect(today).toBe('1-1-2019');
  });
});

test('getURL', () => {
  const url = api.getUrl('MINHA-DATA');
  expect(url).toBe('https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarDia(dataCotacao=@dataCotacao)?@dataCotacao=%27MINHA-DATA%27&$top=100&$skip=0&$format=json&$select=cotacaoCompra,cotacaoVenda,dataHoraCotacao');
});

test('getCotacao', async () => {
  const res = {
    data: {
      value: [
        { cotacaoVenda: 3.90 }
      ]
    }
  }

  const getToday = jest.fn();
  getToday.mockReturnValue('01-01-2019');

  const getUrl = jest.fn();
  getUrl.mockReturnValue('url');

  const getCotacaoAPI = jest.fn();
  getCotacaoAPI.mockResolvedValue(res);

  const extractCotacao = jest.fn();
  extractCotacao.mockReturnValue(3.9);

  await api.pure
    .getCotacao({ getToday, getUrl, getCotacaoAPI, extractCotacao })()
    .then(res => {
      expect(res).toBe(3.9)
    });
});


test('getCotacao retorna vazio quando a API falha', async () => {
  const getToday = jest.fn();
  getToday.mockReturnValue('01-01-2019');

  const getUrl = jest.fn();
  getUrl.mockReturnValue('url');

  const getCotacaoAPI = jest.fn();
  getCotacaoAPI.mockReturnValue(Promise.reject('err'));

  const extractCotacao = jest.fn();
  extractCotacao.mockReturnValue(3.9);

  await api.pure
    .getCotacao({ getToday, getUrl, getCotacaoAPI, extractCotacao })()
    .then(res => {
      expect(res).toBe('');
    });
});

test('getCotacao busca o último dia útil quando não há cotação no dia', async () => {
  const getToday = jest.fn(dias => `dia-${dias}`);
  const getCotacaoAPI = jest.fn(async url => ({
    data: { value: url === 'dia-2' ? [{ cotacaoVenda: 5.1 }] : [] }
  }));

  const cotacao = await api.pure.getCotacao({
    getToday,
    getUrl: data => data,
    getCotacaoAPI,
    extractCotacao: api.extractCotacao
  })();

  expect(cotacao).toBe(5.1);
  expect(getCotacaoAPI).toHaveBeenCalledTimes(3);
});
