import { Prisma } from "@prisma/client";

export type ProjectWithAspectsAndTasks = Prisma.ProjectGetPayload<{
  include: {
    aspects: {
      include: {
        tasks: true;
      };
    };
  };
}>;

export type AspectWithTasks = Prisma.AspectGetPayload<{
  include: { tasks: true };
}>;

export function calculateAspectProgress(aspect: AspectWithTasks): number {
  const tasks = aspect.tasks;
  if (tasks.length === 0) return 0;
  const totalWeight = tasks.reduce((sum, t) => sum + (t.weight || 1), 0);
  if (totalWeight === 0) return 0;
  const completedWeight = tasks
    .filter((t) => t.status === "DONE")
    .reduce((sum, t) => sum + (t.weight || 1), 0);
  return completedWeight / totalWeight;
}

export function calculateProjectProgress(project: ProjectWithAspectsAndTasks): number {
  const aspects = project.aspects;
  if (aspects.length === 0) return 0;
  const totalWeight = aspects.reduce((sum, a) => sum + (a.weight || 1), 0);
  if (totalWeight === 0) return 0;
  const weightedCompleted = aspects.reduce((sum, a) => {
    return sum + (a.weight || 1) * calculateAspectProgress(a);
  }, 0);
  return weightedCompleted / totalWeight;
}

export function formatProgress(progress: number): string {
  return `${Math.round(progress * 100)}%`;
}
