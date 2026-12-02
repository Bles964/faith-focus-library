import { buildCartoonSvg } from "./ctSvg";
import type { CartoonStage } from "./ctSvg";

export type { CartoonStage };

// Draws one cartoon-teacher scene (the drawing itself lives in ctSvg.ts)
export default function CartoonStageSvg({ stage }: { stage: CartoonStage }) {
  return <div dangerouslySetInnerHTML={{ __html: buildCartoonSvg(stage) }} />;
}
