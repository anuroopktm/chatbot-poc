import { ChatContainer, ChatForm, ChatMessages } from "@/components/ui/chat";
import type { Message } from "@/components/ui/chat-message";
import { MessageInput } from "@/components/ui/message-input";
import { MessageList } from "@/components/ui/message-list";
import { PromptSuggestions } from "@/components/ui/prompt-suggestions";
import { useSendAudioStream } from "@/service/sent-audio-stream";
import { useSendMessageStream } from "@/service/sent-message-stream";
import { useEffect, useState, type ChangeEvent } from "react";

const ChatDemo = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [value, setValue] = useState<string>("");
  const [sessionId, setSessionId] = useState<string | null>(null);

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
      onMetadata: (meta) => console.log("META:", meta),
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
        content: "[Audio message]",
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
      onMetadata: (meta) => console.log("AUDIO META:", meta),
      onDone: (final) =>
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId ? { ...msg, content: final } : msg,
          ),
        ),
    });
  };

  return (
    <div className="flex flex-col h-screen w-screen p-5">
      <ChatContainer className="container mx-auto max-w-4xl grow">
        {isEmpty && (
          <PromptSuggestions
            label="Try these prompts ✨"
            append={handleAppendPrompt}
            suggestions={[
              "What is the capital of France?",
              "Who won the 2022 FIFA World Cup?",
              "Give me a vegan lasagna recipe for 3 people.",
            ]}
          />
        )}

        {!isEmpty && (
          <ChatMessages messages={messages}>
            <MessageList
              messages={messages}
              isTyping={
                (isTextStreaming && fullReplyText === "") ||
                (isAudioStreaming && fullreplyAudio === "")
              }
            />
          </ChatMessages>
        )}

        <ChatForm className="mt-auto" handleSubmit={handleSubmit}>
          <MessageInput
            value={value}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
              setValue(e.target.value)
            }
            stop={stop}
            isGenerating={isTextStreaming || isAudioStreaming}
            transcribeAudio={handleTranscribeAudio}
          />
        </ChatForm>
      </ChatContainer>
    </div>
  );
};

export default ChatDemo;
