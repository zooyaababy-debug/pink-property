"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/** Minimal shape of the Web Speech API we rely on. */
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function VoiceSearchButton({
  onResult,
  className,
}: {
  onResult: (transcript: string) => void;
  className?: string;
}) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const ref = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    setSupported(Boolean(getRecognitionCtor()));
    return () => ref.current?.stop();
  }, []);

  const toggle = () => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      toast.error("Voice search is not supported in this browser");
      return;
    }

    if (listening) {
      ref.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new Ctor();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      if (transcript) {
        onResult(transcript.trim());
        toast.success("Heard you", { description: transcript });
      }
    };
    recognition.onerror = (event) => {
      setListening(false);
      if (event.error !== "aborted") {
        toast.error("Could not hear that", { description: event.error });
      }
    };
    recognition.onend = () => setListening(false);

    ref.current = recognition;
    recognition.start();
    setListening(true);
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={listening ? "Stop voice search" : "Search by voice"}
      aria-pressed={listening}
      title={supported ? "Search by voice" : "Voice search unavailable"}
      className={cn(
        "rounded-full",
        listening && "text-destructive bg-destructive/10",
        className,
      )}
    >
      {listening ? (
        <span className="relative flex">
          <MicOff className="size-[1.15rem]" />
          <span className="bg-destructive/30 absolute -inset-2 animate-ping rounded-full" />
        </span>
      ) : (
        <Mic className="size-[1.15rem]" />
      )}
    </Button>
  );
}
