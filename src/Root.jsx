import { Composition } from "remotion";
import { BluePage } from "./BluePage";

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="BluePageLandscape"
        component={BluePage}
        durationInFrames={660}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BluePagePortrait"
        component={BluePage}
        durationInFrames={660}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BluePageSquare"
        component={BluePage}
        durationInFrames={660}
        fps={30}
        width={1080}
        height={1080}
      />
    </>
  );
};
