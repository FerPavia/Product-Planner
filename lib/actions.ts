"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  projectSchema,
  aspectSchema,
  taskSchema,
  commentSchema,
  userSchema,
  type ProjectFormData,
  type AspectFormData,
  type TaskFormData,
  type CommentFormData,
  type UserFormData,
} from "@/lib/schemas";

async function requireAuth() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("No autorizado");
  }
  return session;
}

async function requirePM() {
  const session = await requireAuth();
  if (session.user.role !== "PM") {
    throw new Error("Solo los PM pueden realizar esta acción");
  }
  return session;
}

// Projects
export async function getProjects() {
  await requireAuth();
  return prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      aspects: {
        include: { tasks: true },
      },
    },
  });
}

export async function getProjectById(id: string) {
  await requireAuth();
  return prisma.project.findUnique({
    where: { id },
    include: {
      aspects: {
        include: { tasks: { include: { assignee: { select: { id: true, name: true, email: true } } } } },
        orderBy: { orderIndex: "asc" },
      },
      owner: { select: { id: true, name: true, email: true } },
    },
  });
}

export async function createProject(data: ProjectFormData) {
  const session = await requirePM();
  const parsed = projectSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten().fieldErrors };
  }

  const project = await prisma.project.create({
    data: {
      ...parsed.data,
      description: parsed.data.description || null,
      ownerId: session.user.id,
    },
  });

  revalidatePath("/");
  redirect(`/projects/${project.id}`);
}

export async function updateProject(id: string, data: ProjectFormData) {
  await requirePM();
  const parsed = projectSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten().fieldErrors };
  }

  await prisma.project.update({
    where: { id },
    data: {
      ...parsed.data,
      description: parsed.data.description || null,
    },
  });

  revalidatePath("/");
  revalidatePath(`/projects/${id}`);
  return { success: true };
}

export async function deleteProject(id: string) {
  await requirePM();
  await prisma.project.delete({ where: { id } });
  revalidatePath("/");
  redirect("/");
}

// Aspects
export async function getAspectById(id: string) {
  await requireAuth();
  return prisma.aspect.findUnique({
    where: { id },
    include: {
      project: true,
      tasks: {
        include: {
          assignee: { select: { id: true, name: true, email: true } },
          comments: { include: { author: { select: { id: true, name: true } } }, orderBy: { createdAt: "desc" } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

export async function createAspect(projectId: string, data: AspectFormData) {
  await requirePM();
  const parsed = aspectSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten().fieldErrors };
  }

  const aspect = await prisma.aspect.create({
    data: { ...parsed.data, projectId },
  });

  revalidatePath(`/projects/${projectId}`);
  redirect(`/aspects/${aspect.id}`);
}

export async function updateAspect(id: string, data: AspectFormData) {
  await requirePM();
  const parsed = aspectSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten().fieldErrors };
  }

  const aspect = await prisma.aspect.update({
    where: { id },
    data: parsed.data,
  });

  revalidatePath(`/projects/${aspect.projectId}`);
  revalidatePath(`/aspects/${id}`);
  return { success: true };
}

export async function deleteAspect(id: string) {
  await requirePM();
  const aspect = await prisma.aspect.delete({ where: { id } });
  revalidatePath(`/projects/${aspect.projectId}`);
  redirect(`/projects/${aspect.projectId}`);
}

// Tasks
export async function getTaskById(id: string) {
  await requireAuth();
  return prisma.task.findUnique({
    where: { id },
    include: {
      aspect: { include: { project: true } },
      assignee: { select: { id: true, name: true, email: true } },
      comments: {
        include: { author: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

export async function createTask(aspectId: string, data: TaskFormData) {
  await requirePM();
  const parsed = taskSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten().fieldErrors };
  }

  const task = await prisma.task.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description || null,
      weight: parsed.data.weight,
      estimatedHours: parsed.data.estimatedHours,
      status: parsed.data.status,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
      assigneeId: parsed.data.assigneeId || null,
      aspectId,
    },
  });

  revalidatePath(`/aspects/${aspectId}`);
  redirect(`/tasks/${task.id}`);
}

export async function updateTask(id: string, data: TaskFormData) {
  await requirePM();
  const parsed = taskSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten().fieldErrors };
  }

  const task = await prisma.task.update({
    where: { id },
    data: {
      title: parsed.data.title,
      description: parsed.data.description || null,
      weight: parsed.data.weight,
      estimatedHours: parsed.data.estimatedHours,
      status: parsed.data.status,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
      assigneeId: parsed.data.assigneeId || null,
    },
  });

  revalidatePath(`/aspects/${task.aspectId}`);
  revalidatePath(`/tasks/${id}`);
  return { success: true };
}

export async function deleteTask(id: string) {
  await requirePM();
  const task = await prisma.task.delete({ where: { id } });
  revalidatePath(`/aspects/${task.aspectId}`);
  redirect(`/aspects/${task.aspectId}`);
}

export async function updateTaskStatus(id: string, status: string) {
  const session = await requireAuth();
  const task = await prisma.task.findUnique({ where: { id }, include: { aspect: true } });
  if (!task) throw new Error("Tarea no encontrada");

  if (session.user.role !== "PM" && task.assigneeId !== session.user.id) {
    throw new Error("No puedes actualizar esta tarea");
  }

  await prisma.task.update({ where: { id }, data: { status } });
  revalidatePath(`/tasks/${id}`);
  revalidatePath(`/aspects/${task.aspectId}`);
  revalidatePath(`/projects/${task.aspect.projectId}`);
  revalidatePath("/my-tasks");
  return { success: true };
}

// Comments
export async function addComment(taskId: string, data: CommentFormData) {
  const session = await requireAuth();
  const parsed = commentSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten().fieldErrors };
  }

  await prisma.taskComment.create({
    data: {
      content: parsed.data.content,
      type: parsed.data.type,
      taskId,
      authorId: session.user.id,
    },
  });

  revalidatePath(`/tasks/${taskId}`);
  return { success: true };
}

// Users
export async function getUsers() {
  await requireAuth();
  return prisma.user.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true, role: true },
  });
}

export async function createUser(data: UserFormData) {
  await requirePM();
  const parsed = userSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten().fieldErrors };
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return { success: false, error: { email: ["Ya existe un usuario con este correo"] } };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: parsed.data.role,
    },
  });

  revalidatePath("/users");
  return { success: true };
}

// Team view
export async function getMyTasks() {
  const session = await requireAuth();
  return prisma.task.findMany({
    where: { assigneeId: session.user.id },
    include: {
      aspect: { include: { project: true } },
      comments: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { dueDate: "asc" },
  });
}
