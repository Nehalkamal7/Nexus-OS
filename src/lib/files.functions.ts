import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const BUCKETS = [
  "avatars",
  "documents",
  "attachments",
  "logos",
  "project-files",
  "chat-files",
  "exports",
] as const;

const uploadSchema = z.object({
  bucket: z.enum(BUCKETS),
  path: z.string().min(1),
});

/** Signed upload URL so the browser can PUT a file directly to storage. */
export const createUploadUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => uploadSchema.parse(input))
  .handler(async ({ data, context }) => {
    const scoped = `${context.userId}/${data.path.replace(/^\/+/, "")}`;
    const { data: signed, error } = await context.supabase.storage
      .from(data.bucket)
      .createSignedUploadUrl(scoped);
    if (error) throw new Error(error.message);
    return { ...signed, path: scoped };
  });

/** Time-limited download URL for a private object. */
export const createDownloadUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        bucket: z.enum(BUCKETS),
        path: z.string().min(1),
        expiresIn: z.number().int().min(30).max(60 * 60 * 24).default(3600),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: signed, error } = await context.supabase.storage
      .from(data.bucket)
      .createSignedUrl(data.path, data.expiresIn);
    if (error) throw new Error(error.message);
    return signed;
  });

export const deleteFile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => uploadSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.storage.from(data.bucket).remove([data.path]);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
