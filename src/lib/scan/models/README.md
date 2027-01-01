# Modelle für die Texterkennung

- `detect.onnx` – findet Textzeilen (PP-OCRv6 „tiny“, Detection)
- `read.onnx` – liest Textzeilen (PP-OCRv6 „tiny“, Recognition)

Herkunft: [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) (Apache License 2.0), in das ONNX-Format
umgewandelt verteilt mit dem Python-Paket [`onnxocr` 4.0.0](https://pypi.org/project/onnxocr/) (Apache License 2.0).
Die Dateien sind unverändert. Lizenztext: <https://www.apache.org/licenses/LICENSE-2.0>

Ausgeführt werden sie im Browser mit [onnxruntime-web](https://github.com/microsoft/onnxruntime) (MIT).
