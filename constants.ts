
import { Voice, Language, Tone } from './types';

export const VOICES: Voice[] = [
  { id: 'Kore', name: 'Kore' },
  { id: 'Puck', name: 'Puck' },
  { id: 'Charon', name: 'Charon' },
  { id: 'Fenrir', name: 'Fenrir' },
  { id: 'Zephyr', name: 'Zephyr' },
];

export const LANGUAGES: Language[] = [
    { id: 'en-US', name: 'English (US)', sampleText: 'Hello! Welcome to the Gemini Text-to-Speech experience. Try typing something here and listen.' },
    { id: 'es-ES', name: 'Español', sampleText: '¡Hola! Bienvenido a la experiencia de texto a voz de Gemini. Intenta escribir algo aquí y escucha.' },
    { id: 'fr-FR', name: 'Français', sampleText: 'Bonjour! Bienvenue dans l\'expérience de synthèse vocale Gemini. Essayez de taper quelque chose ici et écoutez.' },
    { id: 'de-DE', name: 'Deutsch', sampleText: 'Hallo! Willkommen beim Text-to-Speech-Erlebnis von Gemini. Versuchen Sie, hier etwas einzugeben und zuzuhören.' },
    { id: 'hi-IN', name: 'हिन्दी', sampleText: 'नमस्ते! जेमिनी टेक्स्ट-टू-स्पीच अनुभव में आपका स्वागत है। यहां कुछ टाइप करने का प्रयास करें और सुनें।' },
    { id: 'ja-JP', name: '日本語', sampleText: 'こんにちは！Geminiテキスト読み上げへようこそ。ここに何か入力して聞いてみてください。' },
    { id: 'ko-KR', name: '한국어', sampleText: '안녕하세요! Gemini 텍스트 음성 변환 환경에 오신 것을 환영합니다. 여기에 무엇이든 입력하고 들어보세요.' },
];

export const TONES: Tone[] = [
  { id: 'default', name: 'Default', prefix: '' },
  { id: 'cheerful', name: 'Cheerful', prefix: 'Say cheerfully:' },
  { id: 'sad', name: 'Sad', prefix: 'Say sadly:' },
  { id: 'angry', name: 'Angry', prefix: 'Say angrily:' },
  { id: 'whispering', name: 'Whispering', prefix: 'Say in a whisper:' },
];

export const VOICE_PREVIEW_TEXT = "Hello, this is my voice. You can use me to read any text you want.";
