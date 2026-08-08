import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type Row = Record<string, unknown>;

function toCsv(rows: Row[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]!);
  const escape = (v: unknown) => {
    const s = v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(",")),
  ].join("\n");
}

const REPORTS = ["projects", "tasks", "invoices", "expenses", "deals", "time_entries"] as const;

/** Builds a CSV export of an organization dataset and stores it in the exports bucket. */
export const exportReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        organizationId: z.string().uuid(),
        report: z.enum(REPORTS),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from(data.report)
      .select("*")
      .eq("organization_id", data.organizationId)
      .limit(5000);
    if (error) throw new Error(error.message);

    const csv = toCsv((rows ?? []) as Row[]);
    const path = `${context.userId}/${data.report}-${Date.now()}.csv`;
    const { error: uploadError } = await context.supabase.storage
      .from("exports")
      .upload(path, new Blob([csv], { type: "text/csv" }), { upsert: true });
    if (uploadError) throw new Error(uploadError.message);

    const { data: signed } = await context.supabase.storage
      .from("exports")
      .createSignedUrl(path, 3600);

    return { path, rows: rows?.length ?? 0, url: signed?.signedUrl ?? null };
  });
