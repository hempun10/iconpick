import { Composition } from "remotion";
import { DURATION, Film } from "./Film";

export function Root() {
  return (
    <Composition id="IconpickX" component={Film} durationInFrames={DURATION} fps={30} width={1920} height={1080} />
  );
}
