雾港守灯人 · 本机视觉模块

本版本在浏览器内运行。前端源码与视觉资源均为当前站点内的静态文件，完整可读源文件包含在源码包。无需连接外部推理服务。

本版本游戏代码按 GNU Affero General Public License v3.0 提供，详见 AGPL-3.0.txt。第三方组件和素材保留各自许可。应用的网页源码在当前站点根目录的 index.html、game.css、game.js、graphics.js、sensor.js、engine.js、manifest.js、vision.js、vault.js、watch.js 和 assets/ 中。所有文件和分段模型均为相对路径。离线单文件版包含相同逻辑、素材、提示文本、第三方许可和模型数据。

1. 目标检测与身体姿态
Ultralytics YOLO11n 及 YOLO11n-Pose（AGPL-3.0）
https://github.com/ultralytics/ultralytics
https://github.com/ultralytics/ultralytics/tree/main/ultralytics/cfg/models/11
未改动的 ONNX 导出由 Universidad de León 机器人团队提供。
https://huggingface.co/unileon-robotics/YOLO11-ONNX/blob/main/yolo11n.onnx
https://huggingface.co/unileon-robotics/YOLO11-ONNX/blob/main/yolo11n-pose.onnx
detect  SHA-256  baeb4c1d6f3bb460689823cc2d40daa31e6156f2517fcd48aab0db9490d9f4e5
pose    SHA-256  84159992482a6011cea95f352180cdef6088808c11872a823e2f2a868a31d0b9

2. ONNX 推理
Microsoft ONNX Runtime Web 1.22.0
https://github.com/microsoft/onnxruntime/tree/v1.22.0
https://www.npmjs.com/package/onnxruntime-web/v/1.22.0
运行文件来自 dist/ 目录，分别为 ort.wasm.min.js、ort-wasm-simd-threaded.mjs 和 ort-wasm-simd-threaded.wasm。许可见 ORT-LICENSE.txt 和 ORT-NOTICES.txt。

3. 面部关键点
MediaPipe Tasks Vision 0.10.22-rc.20250304 与 Face Landmarker float16 第 1 版
https://github.com/google-ai-edge/mediapipe
https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.22-rc.20250304
https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task
face    SHA-256  64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff
运行文件为 vision_bundle.mjs、wasm/vision_wasm_internal.js、wasm/vision_wasm_internal.wasm。许可文本见 Apache-2.0.txt。

4. 轻量人脸检测与字体
Pico v6 模型及 MIT 许可见 sensor.js。Nunito Latin 900 字体使用 SIL Open Font License 1.1，见 assets/ROUND-LICENSE.txt。

5. 资源格式
manifest.js 列出每段文件名、长度与 SHA-256。按列表顺序合并 part 相同的二进制段后解 gzip 即可得到对应的原始文件。part 为 ort、ortLoader、ortWasm、faceKit、faceLoader、faceWasm、face、detect、pose。源码包提供解包脚本。本游戏的自定义巡查逻辑在 engine.js、vision.js 和 watch.js 中。模型为预训练版本，不使用用户画面再训练。

