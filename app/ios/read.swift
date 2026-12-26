// 画面の写真から文字を読む。CI で、ゲームが実際に描かれているかを確かめる: swift read.swift ios.png
import AppKit
import Vision

let image = NSImage(contentsOfFile: CommandLine.arguments[1])!.cgImage(forProposedRect: nil, context: nil, hints: nil)!
let request = VNRecognizeTextRequest()
try VNImageRequestHandler(cgImage: image).perform([request])
print("size: \(image.width)x\(image.height)")
for found in request.results ?? [] { print(found.topCandidates(1)[0].string, found.boundingBox) }
