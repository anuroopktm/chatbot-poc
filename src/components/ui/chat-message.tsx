import { MarkdownRenderer } from "@/components/ui/markdown-renderer";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import React from "react";

const chatBubbleVariants = cva(
  "group/message relative break-words rounded-lg p-2.5 text-base font-medium sm:max-w-[70%]",
  {
    variants: {
      isUser: {
        true: "bg-[#E3CAA5]/50 text-black",
        false: "bg-transparent text-black",
      },
      animation: {
        none: "",
        slide: "duration-300 animate-in fade-in-0",
        scale: "duration-300 animate-in fade-in-0 zoom-in-75",
        fade: "duration-500 animate-in fade-in-0",
      },
    },
    compoundVariants: [
      {
        isUser: true,
        animation: "slide",
        class: "slide-in-from-right",
      },
      {
        isUser: false,
        animation: "slide",
        class: "slide-in-from-left",
      },
      {
        isUser: true,
        animation: "scale",
        class: "origin-bottom-right",
      },
      {
        isUser: false,
        animation: "scale",
        class: "origin-bottom-left",
      },
    ],
  },
);

type Animation = VariantProps<typeof chatBubbleVariants>["animation"];

export interface Message {
  id: string;
  role: "user" | "agent";
  content: string;
  createdAt: string;
  meta?: {
    detected_language: string;
    detected_language_code: string;
    audio_url: string;
    customer_text: string;
    english_text: string;
    source: "text" | "audio";
  };
}

export interface ChatMessageProps extends Message {
  showTimeStamp?: boolean;
  animation?: Animation;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  role,
  content,
  createdAt,
  meta,
  showTimeStamp = false,
  animation = "scale",
}) => {
  const isUser = role === "user";

  const formattedTime = new Date(createdAt)?.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (!content) return;

  return (
    <div className={cn("flex flex-col", isUser ? "items-end" : "items-start")}>
      {!isUser && meta?.source === "audio" && (
        <div
          className={cn(
            chatBubbleVariants({ isUser, animation }),
            "bg-[#F7EEDB] border border-[#E5D7BD] text-black space-y-1",
          )}
        >
          <div className="font-medium">
            Detected Language:{" "}
            <span className="font-semibold">
              {meta?.detected_language} ({meta?.detected_language_code})
            </span>
          </div>

          <div className="font-medium">
            Customer Text:{" "}
            <span className="font-semibold">{meta?.customer_text}</span>
          </div>

          <div className="font-medium">
            <span className="font-semibold">Audio URL:</span>{" "}
            {meta?.audio_url ? (
              <a
                href={meta.audio_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline hover:text-blue-800 transition"
              >
                Open audio
              </a>
            ) : (
              <span className="text-gray-500">N/A</span>
            )}
          </div>
        </div>
      )}

      <div className={cn(chatBubbleVariants({ isUser, animation }))}>
        <MarkdownRenderer>{content}</MarkdownRenderer>
      </div>

      {showTimeStamp && createdAt ? (
        <time
          dateTime={new Date(createdAt).toISOString()}
          className={cn(
            "mt-1 block px-1 text-xs opacity-50",
            animation !== "none" && "duration-500 animate-in fade-in-0",
          )}
        >
          {formattedTime}
        </time>
      ) : null}
    </div>
  );
};
