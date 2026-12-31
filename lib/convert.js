const convert = (cotacao, quantidade) => {
  return cotacao * quantidade;
}

const toMoney = valor => {
  return parseFloat(valor).toFixed(2);
}

const parseValor = valor => {
  const numero = Number(String(valor || '').trim().replace(',', '.'));
  return numero > 0 ? numero : null;
}

module.exports = {
  parseValor,
  convert,
  toMoney
}