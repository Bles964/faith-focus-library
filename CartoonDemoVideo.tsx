"use client";
import AutoVideoExporter from "./AutoVideoExporter";
import CartoonStageSvg from "./CartoonStageSvg";
import { COMPARTMENT_DEMO } from "./ctData";

// Test video in the cartoon-teacher style. The heading below becomes the video's title in the library.
export default function CartoonDemoVideo() {
  return (
    <div style={{ maxWidth: 480, margin: "40px auto 0", paddingTop: 32, borderTop: "1px solid #2A3E5C" }}>
      <p style={{ color: "#D4AF37", fontSize: ".8rem", textTransform: "uppercase", marginBottom: 12 }}>
        Cartoon teacher: compartment syndrome
      </p>
      <AutoVideoExporter
        stages={COMPARTMENT_DEMO}
        StageComponent={CartoonStageSvg}
        buttonLabel="Make the cartoon video"
        fileName="cartoon-compartment-demo.mp4"
      />
    </div>
  );
}
