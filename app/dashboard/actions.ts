'use server';

import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { deleteLink, insertLink, updateLink } from '@/data/links';

// Paths that would collide with app routes if used as a short code.
const RESERVED_CODES = new Set(['api', 'dashboard', 'sign-in', 'sign-up']);

const urlSchema = z
  .string()
  .trim()
  .max(2048, 'URL is too long')
  .pipe(z.url({ protocol: /^https?$/, error: 'Enter a valid http(s) URL' }));

const shortCodeSchema = z
  .string()
  .trim()
  .min(3, 'Use at least 3 characters')
  .max(32, 'Use at most 32 characters')
  .regex(/^[A-Za-z0-9_-]+$/, 'Use letters, numbers, "-" or "_" only')
  .refine((code) => !RESERVED_CODES.has(code.toLowerCase()), 'This code is reserved');

const createLinkSchema = z.object({
  url: urlSchema,
  shortCode: shortCodeSchema.optional(),
});

const updateLinkSchema = z.object({
  id: z.number().int().positive(),
  url: urlSchema,
  shortCode: shortCodeSchema,
});

const deleteLinkSchema = z.object({
  id: z.number().int().positive(),
});

type CreateLinkInput = z.infer<typeof createLinkSchema>;
type UpdateLinkInput = z.infer<typeof updateLinkSchema>;
type DeleteLinkInput = z.infer<typeof deleteLinkSchema>;

type ActionResult = { success: true } | { success: false; error: string };

function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? 'Invalid input';
}

export async function createLinkAction(
  input: CreateLinkInput,
): Promise<ActionResult> {
  const { userId } = await auth.protect();

  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: firstIssue(parsed.error) };
  }

  const link = await insertLink(userId, {
    originalUrl: parsed.data.url,
    shortCode: parsed.data.shortCode,
  });
  if (!link) {
    return {
      success: false,
      error: parsed.data.shortCode
        ? 'This short code is already taken'
        : 'Could not generate a short code, please try again',
    };
  }

  revalidatePath('/dashboard');
  return { success: true };
}

export async function updateLinkAction(
  input: UpdateLinkInput,
): Promise<ActionResult> {
  const { userId } = await auth.protect();

  const parsed = updateLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: firstIssue(parsed.error) };
  }

  const result = await updateLink(userId, parsed.data.id, {
    originalUrl: parsed.data.url,
    shortCode: parsed.data.shortCode,
  });
  if (result.status === 'not-found') {
    return { success: false, error: 'Link not found' };
  }
  if (result.status === 'short-code-taken') {
    return { success: false, error: 'This short code is already taken' };
  }

  revalidatePath('/dashboard');
  return { success: true };
}

export async function deleteLinkAction(
  input: DeleteLinkInput,
): Promise<ActionResult> {
  const { userId } = await auth.protect();

  const parsed = deleteLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: firstIssue(parsed.error) };
  }

  const deleted = await deleteLink(userId, parsed.data.id);
  if (!deleted) {
    return { success: false, error: 'Link not found' };
  }

  revalidatePath('/dashboard');
  return { success: true };
}
