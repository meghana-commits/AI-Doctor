import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Mic, MicOff, Video, VideoOff, PhoneOff } from "lucide-react";
import { cn } from "@/lib/utils";
import aiDoctorAvatar from "@/assets/ai-doctor-avatar.jpg";
import { GoogleGenerativeAI } from "@google/generative-ai";

interface VideoCallProps {
  onEndCall?: () => void;
}



export const VideoCall: React.FC<VideoCallProps> = ({ onEndCall }) => {
  // media
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // AI speaking glow
  const [isAISpeaking, setIsAISpeaking] = useState(false);

  // speech recognition
  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const debounceTimerRef = useRef<number | null>(null);

  // AI state
  const [aiText, setAiText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Gemini client
  const genAIRef = useRef<GoogleGenerativeAI | null>(null);
  const geminiModelRef = useRef<ReturnType<GoogleGenerativeAI["getGenerativeModel"]> | null>(null);

  useEffect(() => {
    // init camera/mic
    initializeMedia();

    // init Gemini
    const key = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
    if (key) {
      const genAI = new GoogleGenerativeAI(key);
      genAIRef.current = genAI;
      geminiModelRef.current = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    } else {
      console.warn("VITE_GEMINI_API_KEY not found in env.");
    }

    // set up SpeechRecognition instance once
    const SRAny: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SRAny) {
      const recognition = new SRAny();
      recognition.lang = "en-US";
      recognition.interimResults = true;
      recognition.continuous = true;

      recognition.onstart = () => setListening(true);
      recognition.onend = () => setListening(false);

      recognition.onresult = (event: any) => {
  let chunk = "";
  let isFinal = false;

  for (let i = event.resultIndex; i < event.results.length; i++) {
    chunk += event.results[i][0].transcript;
    if (event.results[i].isFinal) {
      isFinal = true;
    }
  }

  const newText = chunk.trim();
  setTranscript(newText);

  // ✅ Only call Gemini when the result is FINAL
  if (isFinal && newText.length > 2) {
    fetchGeminiSuggestions(newText);
  }
};

      recognition.onerror = (e: any) => {
        console.error("SpeechRecognition error:", e?.error || e);
      };

      recognitionRef.current = recognition;
    } else {
      console.warn("SpeechRecognition API not supported in this browser.");
    }

    // cleanup
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }
      try {
        if (recognitionRef.current) recognitionRef.current.stop();
      } catch {}
    };
  }, []);

  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setIsConnected(true);
    } catch (error) {
      console.error("Error accessing media devices:", error);
    }
  };

  const toggleMic = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !isMicOn;
        setIsMicOn((v) => !v);
      }
    }
  };

  const toggleVideo = () => {
    if (streamRef.current) {
      const vtrack = streamRef.current.getVideoTracks()[0];
      if (vtrack) {
        vtrack.enabled = !isVideoOn;
        setIsVideoOn((v) => !v);
      }
    }
  };

  const handleEndCall = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    setIsConnected(false);
    onEndCall?.();
  };

  // listening controls
  const startListening = () => {
    setTranscript("");
    setAiText("");
    setAiError(null);
    try {
      recognitionRef.current?.start?.();
    } catch {
      // starting while already started throws in some browsers
    }
  };

  const stopListening = () => {
    try {
      recognitionRef.current?.stop?.();
    } catch {}
  };

  // ---- TTS (speak AI response) ----
  const speakText = (text: string) => {
    if (!("speechSynthesis" in window)) return;
    // cancel existing utterances
    window.speechSynthesis.cancel();

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = 1; // 0.1–10
    utter.pitch = 1; // 0–2

    utter.onstart = () => setIsAISpeaking(true);
    utter.onend = () => setIsAISpeaking(false);
    utter.onerror = () => setIsAISpeaking(false);

    window.speechSynthesis.speak(utter);
  };

  // ---- Gemini call ----
  const fetchGeminiSuggestions = async (userText: string) => {
    if (!geminiModelRef.current) {
      setAiError("Gemini API key missing. Add VITE_GEMINI_API_KEY to your .env.");
      return;
    }
    setAiLoading(true);
    setAiError(null);

    const prompt = buildPrompt(userText);

    try {
      const result = await geminiModelRef.current.generateContent(prompt);
      const text = result.response.text().trim();
      setAiText(text);
      if (text) speakText(text);
    } catch (e: any) {
      console.error(e);
      setAiError("Could not fetch AI suggestions. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  const manualAskAI = () => {
    if (transcript && transcript.trim().length > 0) {
      fetchGeminiSuggestions(transcript.trim());
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      {/* Left: Video tiles + controls */}
      <div className="space-y-4">
        {/* User Video */}
        <Card className="relative overflow-hidden bg-card shadow-medical">
          <div className="aspect-video relative">
            {isVideoOn ? (
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-muted flex items-center justify-center">
                <VideoOff className="w-12 h-12 text-muted-foreground" />
              </div>
            )}
            <div className="absolute bottom-4 left-4 bg-background/80 backdrop-blur-sm rounded-lg px-3 py-1 text-sm font-medium">
              You
            </div>
            <div
              className={cn(
                "absolute top-4 right-4 w-3 h-3 rounded-full",
                isConnected ? "bg-success animate-pulse" : "bg-destructive"
              )}
            />
          </div>
        </Card>

        {/* AI Doctor Tile */}
        <Card className="relative overflow-hidden bg-card shadow-medical">
          <div className="aspect-video relative bg-gradient-background">
            <img
              src={aiDoctorAvatar}
              alt="AI Doctor"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute bottom-4 left-4 bg-background/80 backdrop-blur-sm rounded-lg px-3 py-1 text-sm font-medium">
              Dr. AI Assistant
            </div>
            <div
              className={cn(
                "absolute top-4 right-4 w-4 h-4 rounded-full border-2 transition-all duration-300",
                isAISpeaking ? "border-success bg-success/20 animate-speaking" : "border-muted bg-muted/20"
              )}
            />
            {isAISpeaking && <div className="absolute inset-0 bg-success/10 animate-pulse" />}
          </div>
        </Card>

        {/* Controls */}
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            variant={isMicOn ? "medical" : "outline"}
            size="icon"
            onClick={toggleMic}
            className={cn(!isMicOn && "bg-destructive text-destructive-foreground")}
            title={isMicOn ? "Mute mic" : "Unmute mic"}
          >
            {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </Button>

          <Button
            variant={isVideoOn ? "medical" : "outline"}
            size="icon"
            onClick={toggleVideo}
            className={cn(!isVideoOn && "bg-destructive text-destructive-foreground")}
            title={isVideoOn ? "Turn camera off" : "Turn camera on"}
          >
            {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </Button>

          <Button variant="critical" size="icon" onClick={handleEndCall} title="End call">
            <PhoneOff className="w-5 h-5" />
          </Button>

          {/* Listening toggle */}
          {!listening ? (
            <Button onClick={startListening} variant="medical">Start Speaking</Button>
          ) : (
            <Button onClick={stopListening} variant="outline">Stop Listening</Button>
          )}

          {/* Manual "Ask AI" */}
          <Button onClick={manualAskAI} variant="outline" disabled={!transcript}>
            Ask AI Now
          </Button>
        </div>

        {/* Connection pill */}
        <div className="text-center">
          <div
            className={cn(
              "inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium",
              isConnected
                ? "bg-success/10 text-success border border-success/20"
                : "bg-destructive/10 text-destructive border border-destructive/20"
            )}
          >
            <div className={cn("w-2 h-2 rounded-full", isConnected ? "bg-success animate-pulse" : "bg-destructive")} />
            {isConnected ? "Connected" : "Connecting..."}
          </div>
        </div>
      </div>

      {/* Right: Conversation + Analysis */}
      <div className="flex flex-col h-full">
        {/* Live Conversation */}
        <Card className="flex-1 p-6 mb-4 shadow-soft">
          <h3 className="text-lg font-semibold mb-4">Live Conversation</h3>
          <div className="space-y-3 h-64 overflow-y-auto">
            <div className="bg-accent p-3 rounded-lg">
              <div className="text-sm text-muted-foreground mb-1">Dr. AI</div>
              <div>
                Hello! I'm here to help assess your concerns. Please describe what you're feeling.
              </div>
            </div>

            <div className="bg-muted p-3 rounded-lg">
              <div className="text-sm text-muted-foreground mb-1">You</div>
              <div className="text-muted-foreground">
                {transcript || "Speak to share your symptoms..."}
              </div>
            </div>

            {aiLoading && (
              <div className="bg-accent/50 p-3 rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Dr. AI</div>
                <div>Thinking…</div>
              </div>
            )}

            {aiError && (
              <div className="bg-destructive/10 border border-destructive/30 p-3 rounded-lg">
                <div className="text-sm text-destructive font-medium">{aiError}</div>
              </div>
            )}

            {!aiLoading && aiText && (
              <div className="bg-accent/50 p-3 rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Dr. AI</div>
                <div className="whitespace-pre-wrap">{aiText}</div>
              </div>
            )}
          </div>
        </Card>

        {/* Quick Analysis */}
        <Card className="p-6 shadow-soft">
          <h3 className="text-lg font-semibold mb-4">Analysis</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Status</span>
              <div className="px-3 py-1 bg-muted rounded-full text-sm">
                {listening ? "Listening..." : "Idle"}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">AI Response</span>
              <div className="px-3 py-1 bg-muted rounded-full text-sm truncate max-w-[70%]">
                {aiText ? "Delivered" : aiLoading ? "Thinking…" : "—"}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

/** Builds a compact, safe prompt for Gemini. */
function buildPrompt(userText: string): string {
  return `
You are a supportive AI health assistant for laypeople.
The user said: "${userText}".

TASK:
- Provide 3–5 concise, practical suggestions tailored to what they said.
- Be empathetic, clear, and actionable.
- Keep each suggestion to one short sentence.
- Avoid diagnosis; add a brief "seek care now" note only if red flags mentioned.
- End with: "This is general guidance and not a medical diagnosis."

FORMAT:
- Return plain text with bullet points (•), no markdown.
`;
}
