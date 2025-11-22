import { Button } from "./button";

interface PromptSuggestionsProps {
  label: string;
  append: (message: string) => void;
  suggestions: string[];
}

export function PromptSuggestions({
  label,
  append,
  suggestions,
}: PromptSuggestionsProps) {
  return (
    <div className="space-y-10 my-auto">
      <h2 className="text-center text-2xl font-bold">{label}</h2>
      <div className="flex gap-5 text-sm">
        {suggestions.map((suggestion) => (
          <Button
            key={suggestion}
            variant="ghost"
            onClick={() => append(suggestion)}
            className="text-base h-auto flex-1 p-5 hover:bg-[#CEAB93]/10 whitespace-normal"
          >
            {suggestion}
          </Button>
        ))}
      </div>
    </div>
  );
}
