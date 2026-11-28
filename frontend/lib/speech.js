import { pipeline, env } from '@xenova/transformers';

// Force models to load from the same origin (cached by the PWA service worker)
env.allowRemoteModels = false;

class SpeechRecognizer {
  static task = 'automatic-speech-recognition';
  static model = 'Xenova/whisper-tiny.en';
  static instance = null;

  static async getInstance(progress_callback = null) {
    if (this.instance === null) {
      this.instance = pipeline(this.task, this.model, { progress_callback });
    }
    return this.instance;
  }
}

export async function transcribeAudio(audioBlob) {
  const transcriber = await SpeechRecognizer.getInstance();
  
  // Convert Blob to Float32Array for the model
  const arrayBuffer = await audioBlob.arrayBuffer();
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  const audioData = audioBuffer.getChannelData(0);

  const output = await transcriber(audioData);
  return output.text;
}