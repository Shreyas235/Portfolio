import type { SceneKey } from "@/data/content";
import type { Draw } from "./utils";
import { crm } from "./crm";
import { bks } from "./bks";
import { team } from "./team";

export const scenes: Record<SceneKey, Draw> = { crm, bks, team };
