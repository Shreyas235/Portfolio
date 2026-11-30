"use client";

import dynamic from "next/dynamic";

// 3D code is split out of the main bundle and only loads in the browser.
const Shape = dynamic(() => import("./Shape"), { ssr: false });

export default function ShapeLayer() {
  return <Shape />;
}
