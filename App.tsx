
import React, { useState, useRef, useEffect } from 'react';
import { LANGUAGES, VOICES, TONES, VOICE_PREVIEW_TEXT } from './constants';
import { Language, Voice, Tone } from './types';
import { generateSpeech } from './services/geminiService';
import { createWavBlob, decode } from './utils/audio';
import { SparklesIcon, LoadingSpinner, AlertIcon, PlayIcon } from './components/icons';

interface VoicePreviewState {
    url: string | null;
    isLoading: boolean;
}

const LanguageSelector: React.FC<{
    selectedLanguage: string;
    onSelectLanguage: (languageId: string) => void;
}> = ({ selectedLanguage, onSelectLanguage }) => {
    return (
        <div>
            <h2 className="text-sm font-medium text-gray-500 mb-2">LANGUAGE</h2>
            <div className="relative">
                <select
                    value={selectedLanguage}
                    onChange={(e) => onSelectLanguage(e.target.value)}
                    className="w-full appearance-none bg-white border border-gray-300 rounded-lg py-3 px-4 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
                >
                    {LANGUAGES.map((lang: Language) => (
                        <option key={lang.id} value={lang.id}>
                            {lang.name}
                        </option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />
                    </svg>
                </div>
            </div>
        </div>
    );
};

const ToneSelector: React.FC<{
    selectedTone: string;
    onSelectTone: (toneId: string) => void;
}> = ({ selectedTone, onSelectTone }) => {
    return (
        <div>
            <h2 className="text-sm font-medium text-gray-500 mb-2">TONE</h2>
            <div className="relative">
                <select
                    value={selectedTone}
                    onChange={(e) => onSelectTone(e.target.value)}
                    className="w-full appearance-none bg-white border border-gray-300 rounded-lg py-3 px-4 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
                >
                    {TONES.map((tone: Tone) => (
                        <option key={tone.id} value={tone.id}>
                            {tone.name}
                        </option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
                     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />
                    </svg>
                </div>
            </div>
        </div>
    );
};


const VoiceSelector: React.FC<{
    selectedVoice: string;
    onSelectVoice: (voiceId: string) => void;
    voicePreviews: Record<string, VoicePreviewState>;
    onPreviewVoice: (voiceId: string) => void;
}> = ({ selectedVoice, onSelectVoice, voicePreviews, onPreviewVoice }) => {
    return (
        <div>
            <h2 className="text-sm font-medium text-gray-500 mb-2">CHOOSE A VOICE</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {VOICES.map((voice: Voice) => {
                    const previewState = voicePreviews[voice.id] || { url: null, isLoading: false };
                    return (
                        <div
                            key={voice.id}
                            onClick={() => onSelectVoice(voice.id)}
                            className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                                selectedVoice === voice.id
                                    ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-300'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            <span className="font-medium">{voice.name}</span>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation(); // Prevent selecting the voice
                                    onPreviewVoice(voice.id);
                                }}
                                className={`w-8 h-8 flex items-center justify-center rounded-full transition-colors ${
                                    selectedVoice === voice.id
                                        ? 'hover:bg-indigo-500'
                                        : 'hover:bg-gray-300'
                                }`}
                                aria-label={`Preview voice ${voice.name}`}
                                disabled={previewState.isLoading}
                            >
                                {previewState.isLoading ? (
                                    <LoadingSpinner className="w-4 h-4" />
                                ) : (
                                    <PlayIcon className="w-4 h-4" />
                                )}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const App: React.FC = () => {
    const [text, setText] = useState<string>(LANGUAGES[0].sampleText);
    const [selectedLanguage, setSelectedLanguage] = useState<string>(LANGUAGES[0].id);
    const [selectedVoice, setSelectedVoice] = useState<string>(VOICES[0].id);
    const [selectedTone, setSelectedTone] = useState<string>(TONES[0].id);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [voicePreviews, setVoicePreviews] = useState<Record<string, VoicePreviewState>>({});
    
    const audioRef = useRef<HTMLAudioElement>(null);
    const previewAudioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        // Cleanup object URLs to prevent memory leaks
        return () => {
            if (audioUrl) {
                URL.revokeObjectURL(audioUrl);
            }
            Object.values(voicePreviews).forEach(preview => {
                if (preview.url) {
                    URL.revokeObjectURL(preview.url);
                }
            });
        };
    }, [audioUrl, voicePreviews]);
    
    const handleSelectLanguage = (langId: string) => {
        const language = LANGUAGES.find(l => l.id === langId);
        if (language) {
            setSelectedLanguage(language.id);
            setText(language.sampleText);
            setAudioUrl(null);
            setError(null);
        }
    };

    const handlePreviewVoice = async (voiceId: string) => {
        const currentPreview = voicePreviews[voiceId];
        if (currentPreview?.isLoading) return;

        if (currentPreview?.url) {
            if (!previewAudioRef.current) {
                previewAudioRef.current = new Audio(currentPreview.url);
            } else {
                previewAudioRef.current.src = currentPreview.url;
            }
            previewAudioRef.current.play().catch(e => console.error("Preview playback failed:", e));
            return;
        }

        setVoicePreviews(prev => ({ ...prev, [voiceId]: { url: null, isLoading: true } }));

        try {
            const base64Audio = await generateSpeech(VOICE_PREVIEW_TEXT, voiceId);
            const pcmData = decode(base64Audio);
            const wavBlob = createWavBlob(pcmData);
            const url = URL.createObjectURL(wavBlob);
            
            setVoicePreviews(prev => ({ ...prev, [voiceId]: { url, isLoading: false } }));
            
            if (!previewAudioRef.current) {
                previewAudioRef.current = new Audio(url);
            } else {
                previewAudioRef.current.src = url;
            }
            previewAudioRef.current.play().catch(e => console.error("Preview playback failed:", e));

        } catch (err) {
            console.error("Failed to generate voice preview:", err);
            setVoicePreviews(prev => ({ ...prev, [voiceId]: { url: null, isLoading: false } }));
        }
    };

    const handleGenerateSpeech = async () => {
        if (isLoading) return;

        setIsLoading(true);
        setError(null);
        
        if (audioUrl) {
            URL.revokeObjectURL(audioUrl);
        }
        setAudioUrl(null);

        try {
            const tone = TONES.find(t => t.id === selectedTone);
            const prefix = tone?.prefix || '';
            const textToGenerate = prefix ? `${prefix} ${text}` : text;

            const base64Audio = await generateSpeech(textToGenerate, selectedVoice);
            const pcmData = decode(base64Audio);
            const wavBlob = createWavBlob(pcmData);
            const url = URL.createObjectURL(wavBlob);
            setAudioUrl(url);
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
      if (audioUrl && audioRef.current) {
        audioRef.current.play().catch(e => console.error("Audio playback failed:", e));
      }
    }, [audioUrl]);

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
            <div className="w-full max-w-2xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-500 to-indigo-600 text-transparent bg-clip-text mb-2">
                        Gemini Text-to-Speech
                    </h1>
                    <p className="text-gray-500">
                        Convert your text into lifelike audio with Google's Gemini.
                    </p>
                </header>

                <main className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-200 space-y-6">
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Enter text here..."
                        className="w-full h-40 p-4 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-shadow resize-none text-gray-800 placeholder-gray-400"
                        aria-label="Text to synthesize"
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <LanguageSelector selectedLanguage={selectedLanguage} onSelectLanguage={handleSelectLanguage} />
                        <ToneSelector selectedTone={selectedTone} onSelectTone={setSelectedTone} />
                    </div>

                    <VoiceSelector 
                        selectedVoice={selectedVoice} 
                        onSelectVoice={setSelectedVoice}
                        voicePreviews={voicePreviews}
                        onPreviewVoice={handlePreviewVoice}
                    />
                    
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg flex items-center space-x-2" role="alert">
                            <AlertIcon className="w-5 h-5 flex-shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {audioUrl && (
                         <div className="bg-gray-100 p-3 rounded-lg">
                            <audio ref={audioRef} controls src={audioUrl} className="w-full" aria-label="Generated audio player">
                                Your browser does not support the audio element.
                            </audio>
                        </div>
                    )}

                    <button
                        onClick={handleGenerateSpeech}
                        disabled={isLoading || !text.trim()}
                        className="w-full flex items-center justify-center p-4 text-lg font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg"
                    >
                        {isLoading ? (
                            <>
                                <LoadingSpinner className="w-5 h-5 mr-3" />
                                Generating...
                            </>
                        ) : (
                            <>
                                <SparklesIcon className="w-6 h-6 mr-2" />
                                Generate Speech
                            </>
                        )}
                    </button>
                </main>

                <footer className="text-center mt-8 text-gray-500 text-sm">
                    <p>Powered by Google Gemini</p>
                </footer>
            </div>
        </div>
    );
};

export default App;
