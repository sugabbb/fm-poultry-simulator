import { z } from 'zod';
import type { CharacterProfile } from './character.js';

export const emailSchema = z
  .string()
  .trim()
  .email()
  .max(320)
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(12)
  .max(128)
  .refine((value) => /[A-Za-z]/.test(value) && /\d/.test(value), {
    message: 'Password must contain at least one letter and one number.',
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
});

export const accountUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: emailSchema,
    currentPassword: z.string().max(128).optional(),
  })
  .strict();

export const passwordUpdateSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    password: passwordSchema,
    passwordConfirmation: z.string(),
  })
  .refine((body) => body.password === body.passwordConfirmation, {
    message: 'Passwords do not match.',
    path: ['passwordConfirmation'],
  });

export type Account = {
  id: string;
  name: string;
  email: string;
};

export type FarmSummary = {
  id: string;
  name: string;
  code: string;
  timezone: string;
};

export type SessionContext = {
  user: Account;
  farm: FarmSummary;
  character: CharacterProfile;
};

export type ApiSuccess<T> = { data: T };
export type ApiError = {
  code: string;
  detail: string;
  errors?: Record<string, string[]>;
};
