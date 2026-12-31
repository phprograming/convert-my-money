const convert = require('./convert');

test('convert cotacao 4 and quantidade 4', () => {
  expect(convert.convert(4, 4)).toBe(16);
});

test('toMoney converts float', () => {
  expect(convert.toMoney(2)).toBe('2.00');
});

test('parseValor aceita ponto ou virgula', () => {
  expect(convert.parseValor('5.25')).toBe(5.25);
  expect(convert.parseValor('5,25')).toBe(5.25);
});

test('parseValor rejeita valores invalidos', () => {
  ['', 'abc', '-1', '0', undefined].forEach(valor => {
    expect(convert.parseValor(valor)).toBeNull();
  });
});

test('toMoney converts string', () => {
  expect(convert.toMoney('2')).toBe('2.00');
});