import type { Block } from "@/lib/projects";
import { CallMomentsDemo } from "./CallMomentsDemo";
import { DealRiskDemo } from "./DealRiskDemo";
import { DubCostDemo } from "./DubCostDemo";

export type DemoName = Extract<Block, { kind: "demo" }>["name"];

/** The playable pieces a case study can hold, by name. */
export function WorkDemo({ name }: { name: DemoName }) {
  if (name === "deal-risk") return <DealRiskDemo />;
  if (name === "dub-cost") return <DubCostDemo />;
  return <CallMomentsDemo />;
}
