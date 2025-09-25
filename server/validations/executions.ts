import z from "zod";

export const listExecutionsSchema = z.object({
  limit: z.coerce.number().min(1).max(100).optional().default(50),
});
