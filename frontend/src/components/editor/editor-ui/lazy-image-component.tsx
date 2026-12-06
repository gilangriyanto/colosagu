import { lazy } from "react";

/** Komponen gambar editor, dimuat hanya saat dibutuhkan. */
const LazyImageComponent = lazy(() => import("./image-component"));

export default LazyImageComponent;
