import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import { GoogleOAuthVerifier } from './google-oauth-verifier';

const verifier = (clientId?: string) =>
  new GoogleOAuthVerifier({ get: () => clientId } as unknown as ConfigService);

const payloadOf = (payload: object | undefined) =>
  jest
    .spyOn(OAuth2Client.prototype, 'verifyIdToken')
    .mockImplementation(async () => ({ getPayload: () => payload }) as never);

describe('GoogleOAuthVerifier', () => {
  afterEach(() => jest.restoreAllMocks());

  it('sin GOOGLE_OAUTH_CLIENT_ID responde 401', async () => {
    const sinGoogle = verifier();
    expect(sinGoogle.enabled).toBe(false);
    await expect(sinGoogle.verify('x')).rejects.toThrow(UnauthorizedException);
  });

  it('un token que no es de Google responde 401, no 500', async () => {
    await expect(verifier('cliente').verify('no-es-un-token')).rejects.toThrow(
      new UnauthorizedException('Token de Google inválido'),
    );
  });

  it('un token sin correo responde 401', async () => {
    payloadOf({ sub: '1' });
    await expect(verifier('cliente').verify('x')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('un token válido entrega la identidad con el correo en minúsculas', async () => {
    payloadOf({ sub: '1', email: 'Ana@Ejemplo.com', name: 'Ana' });
    await expect(verifier('cliente').verify('x')).resolves.toEqual({
      provider: 'google',
      subject: '1',
      email: 'ana@ejemplo.com',
      name: 'Ana',
    });
  });
});
