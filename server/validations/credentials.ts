import z from "zod";

export const createCredentialSchema = z.object({
  name: z.string().min(1).max(100),
  workflowId: z.string(),
  service: z.string(),
  credentials: z.array(z.object({
    name: z.string(),
    value: z.string(),
  })),
});

export const updateCredentialSchema = z.object({
  name: z.string().min(1).max(100).optional(),
});

export const saveCredentialSchema = updateCredentialSchema;

export const listExecutionsSchema = z.object({
  limit: z.coerce.number().min(1).max(100).optional().default(50),
});
