import { pipeline, env } from '@xenova/transformers';

// Disable browser cache to fix Next.js 'self is not defined' error
env.userBrowserCache = false;

// Force models to load from the same origin (cached by the PWA service worker)
env.allowRemoteModels = false;

class SpeechRecognizer {
  static task = 'automatic-speech-recognition';
  // REMOVED '.en' - This makes it multilingual (Hindi, Marathi, English, etc.)
  static model = 'Xenova/whisper-tiny'; 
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
  
  const arrayBuffer = await audioBlob.arrayBuffer();
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  
  // Whisper expects 16kHz audio
  const audioData = audioBuffer.getChannelData(0);

  // Run the model. It will auto-detect the language.
  const output = await transcriber(audioData, {
    chunk_length_s: 30,
    stride_length_s: 5,
  });
  
  return output.text;
}