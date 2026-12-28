import { useEffect, useRef, useState, type FormEvent } from "react";
import { CONTACT, CORE_STACK } from "./data";

type TermLine = { kind: "in" | "out"; text: string };

const TERMINAL_COMMANDS = ["whoami", "experience", "stack", "contact"] as const;

function answerCommand(raw: string): string[] {
  const command = raw.trim().toLowerCase();
  if (command === "whoami") {
    return ["NTWARI Hugues", "Tech Lead · Software Engineer"];
  }
  if (command === "experience") {
    return [
      "Tech Lead · RSSB",
      "Software Engineer · Bouletteproof",
      "Backend Engineer · Rwanda Build Program",
    ];
  }
  if (command === "stack") {
    const lines: string[] = [];
    for (let index = 0; index < CORE_STACK.length; index += 3) {
      lines.push(CORE_STACK.slice(index, index + 3).join("  ·  "));
    }
    return lines;
  }
  if (command === "contact") {
    return [CONTACT.email, "github.com/ntwarihugues", "hugues-ntwari"];
  }
  if (command === "help") {
    return ["whoami", "experience", "stack", "contact"];
  }
  if (!command) return [];
  return ["Unknown command. Try help."];
}

function canHoverFocus() {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function TerminalHero() {
  const [lines, setLines] = useState<TermLine[]>([]);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);

  const run = (command: string) => {
    const trimmed = command.trim();
    if (!trimmed) return;
    const output = answerCommand(trimmed);
    setLines((current) => {
      const next = [...current, { kind: "in" as const, text: trimmed }];
      for (const text of output) next.push({ kind: "out", text });
      return next.slice(-8);
    });
    setValue("");
  };

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [lines]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    run(value);
  };

  return (
    <figure className="hero-terminal fade" aria-label="Interactive terminal">
      <div className="hero-term">
        <div className="hero-term-bar">
          <span>hugues</span>
          <span>shell</span>
        </div>
        <div className="hero-term-log" ref={logRef} aria-live="polite">
          {lines.length === 0 ? <p className="hero-term-out">whoami, experience, stack, contact</p> : null}
          {lines.map((line, lineIndex) => (
            <p className={line.kind === "in" ? "hero-term-in" : "hero-term-out"} key={`${lineIndex}-${line.text}`}>
              {line.kind === "in" ? `$ ${line.text}` : line.text}
            </p>
          ))}
        </div>
        <form className="hero-term-form" onSubmit={onSubmit}>
          <span aria-hidden="true">$</span>
          <input
            ref={inputRef}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-label="Terminal command"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
          />
        </form>
        <div className="hero-term-keys">
          {TERMINAL_COMMANDS.map((command) => (
            <button
              type="button"
              key={command}
              onClick={() => {
                run(command);
                if (canHoverFocus()) inputRef.current?.focus();
              }}
            >
              {command}
            </button>
          ))}
        </div>
      </div>
    </figure>
  );
}
