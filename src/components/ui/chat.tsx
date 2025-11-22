import { forwardRef, type FormEvent } from "react";

export function ChatMessages({ children }: React.PropsWithChildren) {
  return (
    <div className="grid grid-cols-1 pb-5">
      <div className="max-w-full col-[1/1] row-[1/1]">{children}</div>
    </div>
  );
}

export const ChatContainer = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  return <div ref={ref} className={className} {...props} />;
});
ChatContainer.displayName = "ChatContainer";

interface ChatFormProps {
  className?: string;
  handleSubmit: () => void;
  children: React.ReactNode;
}

export const ChatForm = forwardRef<HTMLFormElement, ChatFormProps>(
  ({ children, handleSubmit, className }, ref) => {
    const onSubmit = (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      handleSubmit();
    };
    return (
      <form ref={ref} onSubmit={onSubmit} className={className}>
        {children}
      </form>
    );
  },
);
ChatForm.displayName = "ChatForm";
