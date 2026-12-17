import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import { OAuthIdentity, OAuthVerifierPort } from '../domain/ports';

@Injectable()
export class GoogleOAuthVerifier implements OAuthVerifierPort {
  readonly provider = 'google';
  private readonly clientId: string | undefined;
  private readonly client: OAuth2Client;

  constructor(config: ConfigService) {
    this.clientId = config.get<string>('GOOGLE_OAUTH_CLIENT_ID') || undefined;
    this.client = new OAuth2Client(this.clientId);
  }

  get enabled(): boolean {
    return Boolean(this.clientId);
  }

  async verify(idToken: string): Promise<OAuthIdentity> {
    if (!this.enabled) {
      throw new UnauthorizedException(
        'Login con Google no está configurado (GOOGLE_OAUTH_CLIENT_ID)',
      );
    }
    const payload = await this.client
      .verifyIdToken({ idToken, audience: this.clientId })
      .then((ticket) => ticket.getPayload())
      .catch(() => undefined);
    if (!payload?.sub || !payload.email) {
      throw new UnauthorizedException('Token de Google inválido');
    }
    return {
      provider: this.provider,
      subject: payload.sub,
      email: payload.email.toLowerCase(),
      name: payload.name,
    };
  }
}
