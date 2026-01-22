import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import type { ApiErrorResponse } from '@flicke/shared-types';
import { ZodError } from 'zod';

export function errorHandler(
  error: FastifyError,
  _request: FastifyRequest,
  reply: FastifyReply
): void {
  console.error('Error:', error);

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    const response: ApiErrorResponse = {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request data',
        details: error.flatten().fieldErrors as Record<string, string[]>,
      },
    };
    void reply.status(400).send(response);
    return;
  }

  // Handle known HTTP errors
  if (error.statusCode) {
    const response: ApiErrorResponse = {
      success: false,
      error: {
        code: error.code ?? 'HTTP_ERROR',
        message: error.message,
      },
    };
    void reply.status(error.statusCode).send(response);
    return;
  }

  // Handle unknown errors
  const response: ApiErrorResponse = {
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    },
  };
  void reply.status(500).send(response);
}
