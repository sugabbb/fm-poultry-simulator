import type { FastifyReply, FastifyRequest } from 'fastify';
import { Prisma } from '@/generated/prisma/client.js';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    public detail: string,
    public errors?: Record<string, string[]>,
  ) {
    super(detail);
  }
}

export function validationError(error: ZodError): AppError {
  const errors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'request';
    (errors[key] ??= []).push(issue.message);
  }
  return new AppError(422, 'VALIDATION_ERROR', 'The request is invalid.', errors);
}

export function errorHandler(error: Error, request: FastifyRequest, reply: FastifyReply): void {
  if (error instanceof AppError) {
    void reply.status(error.statusCode).send({
      code: error.code,
      detail: error.detail,
      ...(error.errors ? { errors: error.errors } : {}),
    });
    return;
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    void reply
      .status(409)
      .send({ code: 'DATABASE_CONFLICT', detail: 'The value is already in use.' });
    return;
  }
  request.log.error({ err: error }, 'Unhandled request error');
  void reply.status(500).send({ code: 'INTERNAL_ERROR', detail: 'An unexpected error occurred.' });
}
