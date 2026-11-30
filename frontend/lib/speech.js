import { pipeline, env } from '@xenova/transformers';

// Crucial fixes for Next.js & Vercel
env.allowRemoteModels = true; 
env.useBrowserCache = false; 

// Force single-thread to avoid Vercel COOP/COEP header issues
if (env.backends.onnx.wasm) {
  env.backends.onnx.wasm.numThreads = 1; 
}

class SpeechRecognizer {
  static task = 'automatic-speech-recognition';
  static model = 'Xenova/whisper-tiny';
  static instance = null;

  static async getInstance(progress_callback = null) {
    if (this.instance === null) {
      this.instance = pipeline(this.task, this.model, { progress_callback });
    }
    return this.instance;
  }
}

// Accept the language code (hi, mr, etc.)
export async function transcribeAudio(audioBlob, language = 'en') {
  const transcriber = await SpeechRecognizer.getInstance();
  
  const arrayBuffer = await audioBlob.arrayBuffer();
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  const audioData = audioBuffer.getChannelData(0);

  // Pass the language to Whisper
  const output = await transcriber(audioData, {
    language: language, 
    task: 'transcribe',
  });
  
  return output.text;
}