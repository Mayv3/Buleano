import { ROLE, isAdmin, type Actor } from "../auth";
import type { Project } from "./types";

export function canViewProject(
  actor: Actor,
  project: Pick<Project, "dev">,
): boolean {
  return (
    isAdmin(actor) ||
    (actor.role === ROLE.developer && project.dev === actor.uid)
  );
}
