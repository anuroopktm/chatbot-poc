import { ChatContainer, ChatForm, ChatMessages } from "@/components/ui/chat";
import type { Message } from "@/components/ui/chat-message";
import { MessageInput } from "@/components/ui/message-input";
import { MessageList } from "@/components/ui/message-list";
import { PromptSuggestions } from "@/components/ui/prompt-suggestions";
import { useSendAudioStream } from "@/service/sent-audio-stream";
import { useSendMessageStream } from "@/service/sent-message-stream";
import { useEffect, useRef, useState } from "react";

const ChatDemo = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [value, setValue] = useState<string>("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [containerHeight, setContainerHiehgt] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (containerRef) {
      containerRef.current?.scrollTo({
        top: containerRef.current.scrollHeight,
      });
    }
  }, [messages]);

  const {
    isStreaming: isTextStreaming,
    startTextStream,
    stop: stopText,
    fullReply: fullReplyText,
  } = useSendMessageStream();

  const {
    isStreaming: isAudioStreaming,
    startAudioStream,
    stop: stopAudio,
    fullReply: fullreplyAudio,
  } = useSendAudioStream();

  useEffect(() => {
    setSessionId(
      "session-" + Date.now() + "-" + Math.random().toString(36).slice(2),
    );
  }, []);

  const stop = () => {
    stopText();
    stopAudio();
  };

  const isEmpty = messages.length === 0;

  const sendMessage = async (text: string) => {
    const userId = crypto.randomUUID();
    const assistantId = crypto.randomUUID();

    setMessages((prev) => [
      ...prev,
      {
        id: userId,
        content: text,
        role: "user",
        createdAt: new Date().toISOString(),
      },
    ]);

    setMessages((prev) => [
      ...prev,
      {
        id: assistantId,
        content: "",
        role: "agent",
        createdAt: new Date().toISOString(),
      },
    ]);

    await startTextStream(text, sessionId, {
      onChunk: (chunk) => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? { ...msg, content: msg.content + chunk }
              : msg,
          ),
        );
      },
      onMetadata: (meta) => {
        setMessages((prev) =>
          prev.map((msg) => (msg.id === assistantId ? { ...msg, meta } : msg)),
        );
      },
      onDone: (final) => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId ? { ...msg, content: final } : msg,
          ),
        );
      },
    });
  };

  const handleSubmit = async () => {
    const text = value.trim();
    if (!text) return;

    setValue("");
    await sendMessage(text);
  };
  const handleAppendPrompt = async (prompt: string) => {
    await sendMessage(prompt);
  };

  const handleTranscribeAudio = async (blob: Blob) => {
    const userId = crypto.randomUUID();
    const assistantId = crypto.randomUUID();

    setMessages((prev) => [
      ...prev,
      {
        id: userId,
        content: "🎤 Voice message",
        role: "user",
        createdAt: new Date().toISOString(),
      },
    ]);

    setMessages((prev) => [
      ...prev,
      {
        id: assistantId,
        content: "",
        role: "agent",
        createdAt: new Date().toISOString(),
      },
    ]);

    await startAudioStream(blob, sessionId, {
      onChunk: (chunk) =>
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? { ...msg, content: msg.content + chunk }
              : msg,
          ),
        ),
      onMetadata: (meta) => {
        setMessages((prev) =>
          prev.map((msg) => (msg.id === assistantId ? { ...msg, meta } : msg)),
        );
      },
      onDone: (final) =>
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId ? { ...msg, content: final } : msg,
          ),
        ),
    });
  };

  const handleHeightChange = (height: number) => [setContainerHiehgt(height)];

  return (
    <div
      ref={containerRef}
      className="flex flex-col h-screen w-screen p-5 bg-[#FFFBE9] overflow-auto"
    >
      <ChatContainer
        className="flex flex-col relative container mx-auto max-w-4xl grow mb-40"
        style={{ marginBottom: containerHeight }}
      >
        {isEmpty && (
          <PromptSuggestions
            label="Try these prompts ✨"
            append={handleAppendPrompt}
            suggestions={[
              "ഹാലിബട്ട് ഒരു കിലോയ്ക്ക് എത്ര വില?",
              "Do you have mahi-mahi available?",
              "你能告诉我每种鱼有多少公斤吗?",
            ]}
          />
        )}

        {!isEmpty && (
          <ChatMessages>
            <MessageList
              showTimeStamps={false}
              messages={messages}
              isTyping={
                (isTextStreaming && fullReplyText === "") ||
                (isAudioStreaming && fullreplyAudio === "")
              }
            />
          </ChatMessages>
        )}

        <ChatForm handleSubmit={handleSubmit}>
          <MessageInput
            value={value}
            onChange={(e) => setValue(e.target.value)}
            stop={stop}
            isGenerating={isTextStreaming || isAudioStreaming}
            transcribeAudio={handleTranscribeAudio as any}
            onHeightChange={handleHeightChange}
          />
        </ChatForm>
      </ChatContainer>
    </div>
  );
};

export default ChatDemo;
