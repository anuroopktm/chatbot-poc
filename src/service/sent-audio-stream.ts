import { useCallback, useRef, useState } from "react";

type ChunkCallback = (chunk: string) => void;
type MetadataCallback = (meta: any) => void;
type DoneCallback = (fullReply: string) => void;

type StreamCallbacks = {
  onChunk?: ChunkCallback;
  onMetadata?: MetadataCallback;
  onDone?: DoneCallback;
};

export function useSendAudioStream() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [fullReply, setFullReply] = useState<string>("");

  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const startAudioStream = useCallback(
    async (
      audioBlob: Blob,
      sessionId: string | null,
      { onChunk, onMetadata, onDone }: StreamCallbacks = {},
    ) => {
      if (!sessionId || !audioBlob) return;

      stop();
      setIsStreaming(true);
      setFullReply("");

      const controller = new AbortController();
      abortRef.current = controller;

      const formData = new FormData();
      formData.append("session_id", sessionId);

      let filename = "audio.webm";
      if (audioBlob instanceof File) {
        filename = audioBlob.name || "audio.webm";
      } else if (audioBlob.type) {
        // Extract extension from MIME type
        const ext = audioBlob.type.split("/")[1] || "webm";
        filename = `audio.${ext}`;
      }

      formData.append("audio", audioBlob, filename);

      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL}/chat/stream`,
        { method: "POST", body: formData, signal: controller.signal },
      );

      if (!response.ok) throw new Error("Streaming failed");

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data:")) continue;

          try {
            const data = JSON.parse(line.replace("data:", "").trim());

            if (data.type === "metadata") {
              onMetadata?.(data);
              continue;
            }

            if (data.type === "chunk") {
              setFullReply((prev) => prev + data.content);
              onChunk?.(data.content);
              continue;
            }

            if (data.type === "done") {
              onDone?.(data.full_reply ?? null);
              break;
            }
          } catch (err) {
            console.warn("Invalid SSE data:", line);
          } finally {
            setIsStreaming(false);
            abortRef.current = null;
          }
        }
      }
    },
    [stop],
  );

  return {
    isStreaming,
    fullReply,
    startAudioStream,
    stop,
  };
}
