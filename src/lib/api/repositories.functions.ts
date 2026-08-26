import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listRepositories = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("repositories")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  });

export const createRepository = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        url: z.string().trim().min(4).max(300),
        project_id: z.string().uuid().nullable().optional(),
        default_branch: z.string().max(120).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const match = data.url.match(/(?:github\.com[/:])?([\w.-]+)\/([\w.-]+?)(?:\.git)?$/);
    if (!match) throw new Error("Enter a repository URL like https://github.com/org/repo");
    const [, owner, name] = match as unknown as [string, string, string];

    const { data: row, error } = await context.supabase
      .from("repositories")
      .insert({
        user_id: context.userId,
        project_id: data.project_id ?? null,
        provider: "github",
        owner,
        name,
        default_branch: data.default_branch ?? "main",
        clone_url: `https://github.com/${owner}/${name}.git`,
        index_status: "indexing",
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);

    await context.supabase.from("activity_logs").insert({
      user_id: context.userId,
      project_id: row.project_id,
      action: `Repository ${owner}/${name} imported`,
      entity_type: "repository",
      entity_id: row.id,
    });
    return row;
  });

export const updateRepository = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        index_status: z.enum(["pending", "indexing", "indexed", "failed"]).optional(),
        file_count: z.number().int().min(0).optional(),
        default_branch: z.string().max(120).optional(),
        last_indexed_at: z.string().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { id, ...rest } = data;
    const patch = Object.fromEntries(
      Object.entries(rest).filter(([, v]) => v !== undefined),
    ) as TablesUpdate<"repositories">;
    const { data: row, error } = await context.supabase
      .from("repositories")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteRepository = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("repositories").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { id: data.id };
  });

export const getRepository = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("repositories")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return row;
  });
