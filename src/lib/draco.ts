import { useGLTF } from "@react-three/drei";

/** Local Draco decoder — avoid gstatic.com (often blocked in CN). */
export const DRACO_DECODER_PATH = "/draco/";

useGLTF.setDecoderPath(DRACO_DECODER_PATH);
