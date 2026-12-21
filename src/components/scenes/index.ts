import type { SceneKey } from "@/data/content";
import type { Draw } from "./utils";
import { crm } from "./crm";
import { bks } from "./bks";
import { music } from "./music";
import { health } from "./health";
import { hotel } from "./hotel";
import { realestate } from "./realestate";
import { agro } from "./agro";
import { construction } from "./construction";
import { team } from "./team";

export const scenes: Record<SceneKey, Draw> = { crm, bks, music, health, hotel, realestate, agro, construction, team };
