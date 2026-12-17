import { BadGatewayException } from '@nestjs/common';
import { AiResponseError } from '../domain/ai-response.error';

export function readAiResponse<T>(read: () => T): T {
  try {
    return read();
  } catch (error) {
    if (error instanceof AiResponseError) {
      throw new BadGatewayException(error.message);
    }
    throw error;
  }
}
