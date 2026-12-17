import { BadGatewayException } from '@nestjs/common';
import { AiResponseError } from '../domain/ai-response.error';
import { readAiResponse } from './ai-response';

describe('readAiResponse', () => {
  it('devuelve lo que se leyó', () => {
    expect(readAiResponse(() => 7)).toBe(7);
  });

  it('una respuesta ilegible de la IA sale como 502', () => {
    expect(() =>
      readAiResponse(() => {
        throw new AiResponseError('AI response was not valid JSON');
      }),
    ).toThrow(new BadGatewayException('AI response was not valid JSON'));
  });

  it('otro error no se disfraza de 502', () => {
    expect(() =>
      readAiResponse(() => {
        throw new TypeError('otro');
      }),
    ).toThrow(TypeError);
  });
});
