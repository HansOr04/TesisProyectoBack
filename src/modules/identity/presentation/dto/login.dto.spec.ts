import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { OAuthLoginDto } from './login.dto';

const validar = (idToken: unknown) =>
  validateSync(plainToInstance(OAuthLoginDto, { idToken }));

describe('OAuthLoginDto', () => {
  it('acepta un token del tamaño de los que emite Google', () => {
    expect(validar('a'.repeat(1300))).toHaveLength(0);
  });

  it('acepta hasta 4096 caracteres', () => {
    expect(validar('a'.repeat(4096))).toHaveLength(0);
    expect(validar('a'.repeat(4097))).toHaveLength(1);
  });

  it.each([[''], [undefined], [42]])('rechaza %p', (valor) => {
    expect(validar(valor)).toHaveLength(1);
  });
});
