import { EdgeTTS } from "edge-tts-universal";
async function testTTS() {
  const tts = new EdgeTTS("Testing audio generation.", "en-US-AndrewNeural");
  const result = await tts.synthesize();
  console.log("Audio type:", typeof result.audio);
  console.log("Audio constructor:", result.audio.constructor.name);
  if (result.audio.byteLength !== undefined) {
      console.log("Audio byteLength:", result.audio.byteLength);
  }
}
testTTS();
