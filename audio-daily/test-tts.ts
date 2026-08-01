import { generatePodcastAudio } from "./src/tts.js";
async function run() {
  await generatePodcastAudio([
    { speaker: "Alex", text: "Hello, this is a test." },
    { speaker: "Sarah", text: "Yes, testing the audio generation." }
  ], "./public/episodes/test.mp3");
}
run();
