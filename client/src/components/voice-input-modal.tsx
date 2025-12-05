import { useState, useEffect, useRef, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Mic, MicOff, Loader2, Check, AlertTriangle, X, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ParsedTask, TaskStatus, TaskPriority } from "@shared/schema";
import { taskStatuses, taskPriorities } from "@shared/schema";

interface VoiceInputModalProps {
  open: boolean;
  onClose: () => void;
  onCreateTask: (task: ParsedTask) => void;
  isParsing: boolean;
  onParseText: (text: string) => Promise<ParsedTask | null>;
}

type RecordingState = "idle" | "recording" | "processing" | "parsed" | "error";

const statusLabels: Record<TaskStatus, string> = {
  backlog: "Backlog",
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
  cancelled: "Cancelled",
};

const priorityLabels: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export function VoiceInputModal({
  open,
  onClose,
  onCreateTask,
  isParsing,
  onParseText,
}: VoiceInputModalProps) {
  const [recordingState, setRecordingState] = useState<RecordingState>("idle");
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(true);
  const [parsedTask, setParsedTask] = useState<ParsedTask | null>(null);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  // Check for Web Speech API support
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      setError("Voice input is not supported in your browser. Please use Chrome, Edge, or Safari.");
    }
  }, []);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!open) {
      setRecordingState("idle");
      setTranscript("");
      setInterimTranscript("");
      setError(null);
      setParsedTask(null);
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    }
  }, [open]);

  const startRecording = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    setError(null);
    setTranscript("");
    setInterimTranscript("");
    setParsedTask(null);

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setRecordingState("recording");
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = "";
      let interim = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }

      if (finalTranscript) {
        setTranscript((prev) => prev + finalTranscript);
      }
      setInterimTranscript(interim);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error("Speech recognition error:", event.error);
      if (event.error === "not-allowed") {
        setError("Microphone access denied. Please allow microphone access and try again.");
      } else if (event.error === "no-speech") {
        setError("No speech detected. Please try speaking again.");
      } else {
        setError(`Error: ${event.error}. Please try again.`);
      }
      setRecordingState("error");
    };

    recognition.onend = () => {
      if (recordingState === "recording") {
        setRecordingState("idle");
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [recordingState]);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setRecordingState("idle");
    setInterimTranscript("");
  }, []);

  const handleParseTranscript = async () => {
    const textToParse = transcript.trim();
    if (!textToParse) return;

    setRecordingState("processing");
    setError(null);

    try {
      const result = await onParseText(textToParse);
      if (result) {
        setParsedTask(result);
        setRecordingState("parsed");
      } else {
        setError("Failed to parse the task. Please try again or edit manually.");
        setRecordingState("error");
      }
    } catch (err) {
      setError("Failed to parse the task. Please try again.");
      setRecordingState("error");
    }
  };

  const handleCreateTask = () => {
    if (parsedTask) {
      onCreateTask(parsedTask);
    }
  };

  const updateParsedField = <K extends keyof ParsedTask>(field: K, value: ParsedTask[K]) => {
    if (parsedTask) {
      setParsedTask({ ...parsedTask, [field]: value });
    }
  };

  const displayTranscript = transcript + interimTranscript;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mic className="w-5 h-5" />
            Voice Task Input
          </DialogTitle>
        </DialogHeader>

        {!isSupported ? (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Voice input is not supported in your browser. Please use Chrome, Edge, or Safari.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4">
            {recordingState !== "parsed" && (
              <>
                <div className="flex flex-col items-center justify-center py-6">
                  <button
                    onClick={recordingState === "recording" ? stopRecording : startRecording}
                    disabled={recordingState === "processing"}
                    className={cn(
                      "w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300",
                      recordingState === "recording"
                        ? "bg-red-500 animate-pulse"
                        : "bg-primary hover:scale-105",
                      recordingState === "processing" && "opacity-50 cursor-not-allowed"
                    )}
                    data-testid="button-record"
                  >
                    {recordingState === "recording" ? (
                      <MicOff className="w-8 h-8 text-white" />
                    ) : recordingState === "processing" ? (
                      <Loader2 className="w-8 h-8 text-white animate-spin" />
                    ) : (
                      <Mic className="w-8 h-8 text-white" />
                    )}
                  </button>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {recordingState === "recording"
                      ? "Listening... Click to stop"
                      : recordingState === "processing"
                      ? "Processing with AI..."
                      : "Click to start speaking"}
                  </p>
                </div>

                <div className="relative min-h-[100px] p-4 rounded-md border border-border bg-muted/50">
                  {displayTranscript ? (
                    <p className="text-base">
                      {transcript}
                      <span className="text-muted-foreground">{interimTranscript}</span>
                    </p>
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      Your speech will appear here...
                    </p>
                  )}
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={onClose}
                    data-testid="button-cancel-voice"
                  >
                    Cancel
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleParseTranscript}
                    disabled={!transcript.trim() || recordingState === "processing" || isParsing}
                    data-testid="button-parse-voice"
                  >
                    {isParsing || recordingState === "processing" ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Parsing...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-4 h-4 mr-2" />
                        Parse with AI
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}

            {recordingState === "parsed" && parsedTask && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="w-4 h-4 text-green-500" />
                  AI parsed your input. Review and edit if needed:
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Title</label>
                    <Input
                      value={parsedTask.title}
                      onChange={(e) => updateParsedField("title", e.target.value)}
                      data-testid="input-parsed-title"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-1 block">Description</label>
                    <Textarea
                      value={parsedTask.description || ""}
                      onChange={(e) => updateParsedField("description", e.target.value)}
                      className="min-h-[60px] resize-none"
                      data-testid="input-parsed-description"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Status</label>
                      <Select
                        value={parsedTask.status || "todo"}
                        onValueChange={(v) => updateParsedField("status", v as TaskStatus)}
                      >
                        <SelectTrigger data-testid="select-parsed-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {taskStatuses.map((s) => (
                            <SelectItem key={s} value={s}>
                              {statusLabels[s]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-1 block">Priority</label>
                      <Select
                        value={parsedTask.priority || "medium"}
                        onValueChange={(v) => updateParsedField("priority", v as TaskPriority)}
                      >
                        <SelectTrigger data-testid="select-parsed-priority">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {taskPriorities.map((p) => (
                            <SelectItem key={p} value={p}>
                              {priorityLabels[p]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {parsedTask.dueDate && (
                    <div>
                      <label className="text-sm font-medium mb-1 block">Due Date</label>
                      <Input
                        type="date"
                        value={parsedTask.dueDate}
                        onChange={(e) => updateParsedField("dueDate", e.target.value)}
                        data-testid="input-parsed-due-date"
                      />
                    </div>
                  )}

                  {parsedTask.tags && parsedTask.tags.length > 0 && (
                    <div>
                      <label className="text-sm font-medium mb-1 block">Tags</label>
                      <div className="flex flex-wrap gap-1">
                        {parsedTask.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="gap-1">
                            {tag}
                            <button
                              onClick={() =>
                                updateParsedField(
                                  "tags",
                                  parsedTask.tags?.filter((t) => t !== tag)
                                )
                              }
                              className="ml-1"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setParsedTask(null);
                      setRecordingState("idle");
                    }}
                    data-testid="button-re-record"
                  >
                    Re-record
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleCreateTask}
                    disabled={!parsedTask.title.trim()}
                    data-testid="button-create-from-voice"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Create Task
                  </Button>
                </div>
              </div>
            )}

            <div className="text-xs text-muted-foreground text-center">
              <Badge variant="outline" className="font-mono text-xs">
                Ctrl/Cmd + Shift + V
              </Badge>
              <span className="ml-2">to open voice input</span>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// Add type declarations for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}
