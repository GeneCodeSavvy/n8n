import z from "zod";

const nodeSchema = z.object({
  id: z.string(),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  type: z.string(),
  draggable: z.boolean(),
  data: z.record(z.string(), z.any()),
});

const edgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
});

export const saveSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  nodes: z.array(nodeSchema),
  edges: z.array(edgeSchema),
});

export const renameWorkflowSchema = z.object({
  name: z.string().min(1).max(100),
});
