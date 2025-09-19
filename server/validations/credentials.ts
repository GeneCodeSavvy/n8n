import z from "zod";

export const createCredentialSchema = z.object({
  workflowid: z.string().min(1),
  credentials: z.array(
    z.object({
      service: z.string(),
      info: z.array(z.object({ name: z.string(), value: z.string() })),
    })
  ),
});
