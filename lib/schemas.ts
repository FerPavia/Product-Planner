import { z } from "zod";

export const projectSchema = z.object({
  name: z.string().min(1, "El nombre del proyecto es obligatorio"),
  clientName: z.string().min(1, "El nombre del cliente es obligatorio"),
  description: z.string().optional(),
  status: z.enum(["ACTIVE", "ARCHIVED"]).default("ACTIVE"),
});

export const aspectSchema = z.object({
  name: z.string().min(1, "El nombre del aspecto es obligatorio"),
  description: z.string().optional(),
  weight: z.coerce.number().int().min(1, "El peso debe ser al menos 1"),
  estimatedHours: z.coerce.number().int().min(0, "Las horas estimadas no pueden ser negativas"),
  orderIndex: z.coerce.number().int().min(0),
});

export const taskSchema = z.object({
  title: z.string().min(1, "El título de la tarea es obligatorio"),
  description: z.string().optional(),
  weight: z.coerce.number().int().min(1, "El peso debe ser al menos 1"),
  estimatedHours: z.coerce.number().int().min(0),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE", "IN_REWORK"]).default("TODO"),
  dueDate: z.string().optional(),
  assigneeId: z.string().optional(),
});

export const taskStatusSchema = z.enum(["TODO", "IN_PROGRESS", "DONE", "IN_REWORK"]);

export const commentSchema = z.object({
  content: z.string().min(1, "El comentario no puede estar vacío"),
  type: z.enum(["OBSERVATION", "REWORK", "PROGRESS"]).default("OBSERVATION"),
});

export const userSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  email: z.string().email("Correo inválido"),
  password: z.string().min(4, "La contraseña debe tener al menos 4 caracteres"),
  role: z.enum(["PM", "TEAM_MEMBER"]).default("TEAM_MEMBER"),
});

export type ProjectFormData = z.infer<typeof projectSchema>;
export type AspectFormData = z.infer<typeof aspectSchema>;
export type TaskFormData = z.infer<typeof taskSchema>;
export type CommentFormData = z.infer<typeof commentSchema>;
export type UserFormData = z.infer<typeof userSchema>;
