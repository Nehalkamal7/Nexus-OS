import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const installPlugin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        organizationId: z.string().uuid(),
        pluginId: z.string().uuid(),
        config: z.record(z.string(), z.unknown()).default({}),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("installed_plugins")
      .upsert(
        {
          organization_id: data.organizationId,
          plugin_id: data.pluginId,
          installed_by: context.userId,
          config: data.config as never,
          is_enabled: true,
        },
        { onConflict: "organization_id,plugin_id" },
      )
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const setPluginEnabled = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ id: z.string().uuid(), enabled: z.boolean() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("installed_plugins")
      .update({ is_enabled: data.enabled })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const uninstallPlugin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("installed_plugins").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
