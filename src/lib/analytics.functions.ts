import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Aggregated executive metrics for one organization. */
export const getOrgAnalytics = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ organizationId: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const org = data.organizationId;
    const sb = context.supabase;

    const [projects, tasks, invoices, expenses, deals, members] = await Promise.all([
      sb.from("projects").select("status, budget, spent, progress").eq("organization_id", org),
      sb.from("tasks").select("status, priority").eq("organization_id", org),
      sb.from("invoices").select("status, total_amount, amount_paid").eq("organization_id", org),
      sb.from("expenses").select("status, amount").eq("organization_id", org),
      sb.from("deals").select("stage, value").eq("organization_id", org),
      sb.from("organization_members").select("id", { count: "exact", head: true }).eq("organization_id", org),
    ]);

    const sum = (xs: (number | null)[]) => xs.reduce<number>((a, b) => a + (b ?? 0), 0);
    const countBy = <T extends string>(rows: { [k: string]: unknown }[], key: string) =>
      rows.reduce<Record<string, number>>((acc, r) => {
        const k = String(r[key] ?? "unknown") as T;
        acc[k] = (acc[k] ?? 0) + 1;
        return acc;
      }, {});

    const projectRows = projects.data ?? [];
    const invoiceRows = invoices.data ?? [];
    const dealRows = deals.data ?? [];

    return {
      projects: {
        total: projectRows.length,
        byStatus: countBy(projectRows, "status"),
        budget: sum(projectRows.map((p) => p.budget)),
        spent: sum(projectRows.map((p) => p.spent)),
      },
      tasks: {
        total: tasks.data?.length ?? 0,
        byStatus: countBy(tasks.data ?? [], "status"),
        byPriority: countBy(tasks.data ?? [], "priority"),
      },
      finance: {
        invoiced: sum(invoiceRows.map((i) => i.total_amount)),
        collected: sum(invoiceRows.map((i) => i.amount_paid)),
        outstanding:
          sum(invoiceRows.map((i) => i.total_amount)) - sum(invoiceRows.map((i) => i.amount_paid)),
        expenses: sum((expenses.data ?? []).map((e) => e.amount)),
      },
      crm: {
        pipelineValue: sum(dealRows.map((d) => d.value)),
        byStage: countBy(dealRows, "stage"),
      },
      headcount: members.count ?? 0,
    };
  });
