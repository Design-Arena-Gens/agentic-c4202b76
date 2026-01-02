"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Send, Sparkles, Loader2, Compass, GaugeCircle } from "lucide-react";
import clsx from "clsx";
import { v4 as uuid } from "uuid";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  pending?: boolean;
}

function renderContent(content: string) {
  const blocks = content.split(/\n{2,}/);
  return blocks.map((block, index) => (
    <p key={`${index}-${block.slice(0, 12)}`} className="whitespace-pre-line">
      {block}
    </p>
  ));
}

const starterPrompts = [
  {
    title: "Trouver ma voiture idéale",
    description: "Je veux un SUV familial hybride autour de 40k€",
    prompt: "Je cherche un SUV familial hybride autour de 40 000 €."
  },
  {
    title: "Passer à l'électrique",
    description: "Besoin d'une compacte avec bonne autonomie",
    prompt: "Quelle compacte électrique avec plus de 400 km d'autonomie me conseilles-tu ?"
  },
  {
    title: "Sensations fortes",
    description: "Sportive homologuée pour le circuit",
    prompt: "Propose-moi une sportive utilisable au quotidien mais excellente sur circuit."
  }
];

const greeting = `Bienvenue dans l'atelier AutoSensei. Pose tes questions sur des modèles, une utilisation précise ou un budget : je te réponds avec une sélection commentée.`;

export default function HomePage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: uuid(),
      role: "assistant",
      content: greeting
    }
  ]);
  const [loading, setLoading] = useState(false);
  const messageEndRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  const canSubmit = useMemo(() => input.trim().length > 0 && !loading, [input, loading]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.trim() || loading) return;

    const question = input.trim();
    const questionMessage: Message = { id: uuid(), role: "user", content: question };
    const optimisticAssistant: Message = {
      id: uuid(),
      role: "assistant",
      content: "Je réfléchis à une sélection pertinente…",
      pending: true
    };

    setMessages((prev) => [...prev, questionMessage, optimisticAssistant]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            ...messages.map(({ role, content }) => ({ role, content })),
            { role: "user" as const, content: question }
          ]
        })
      });

      if (!response.ok) {
        throw new Error("Réponse serveur inattendue");
      }

      const data = await response.json();
      const answer = data.message?.content ?? "Je n'ai pas réussi à formuler une réponse.";

      setMessages((prev) =>
        prev.map((message) =>
          message.pending
            ? {
                ...message,
                content: answer,
                pending: false
              }
            : message
        )
      );
    } catch (error) {
      setMessages((prev) =>
        prev.map((message) =>
          message.pending
            ? {
                ...message,
                content:
                  "Je rencontre un petit souci technique. Réessaie dans un instant ou reformule ta question.",
                pending: false
              }
            : message
        )
      );
    } finally {
      setLoading(false);
      formRef.current?.reset();
    }
  }

  function handleSuggestion(prompt: string) {
    setInput(prompt);
    setTimeout(() => {
      formRef.current?.requestSubmit();
    }, 10);
  }

  return (
    <main className="min-h-screen px-4 py-10 sm:px-8">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-4 text-center">
          <div className="mx-auto flex items-center gap-2 rounded-full bg-slate-800/70 px-4 py-2 text-sm text-slate-200 shadow border border-slate-700/60">
            <Compass className="h-4 w-4 text-primary-400" />
            <span>Conseiller automobile augmenté</span>
          </div>
          <h1 className="text-3xl font-semibold text-white sm:text-5xl">
            Découvre la voiture qui correspond à ton univers
          </h1>
          <p className="mx-auto max-w-2xl text-base text-slate-300 sm:text-lg">
            Analyse des modèles, recommandations argumentées et focus techno spécialisés sur le domaine automobile.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-3">
          {starterPrompts.map((suggestion) => (
            <button
              key={suggestion.title}
              className="group rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-left transition hover:border-primary-500 hover:bg-slate-900/90"
              onClick={() => handleSuggestion(suggestion.prompt)}
              type="button"
            >
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-primary-400 transition group-hover:scale-110" />
                <h3 className="font-semibold text-white">{suggestion.title}</h3>
              </div>
              <p className="mt-2 text-sm text-slate-300">{suggestion.description}</p>
            </button>
          ))}
        </div>

        <div className="relative flex min-h-[460px] flex-col overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/60 shadow-2xl backdrop-blur">
          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
              {messages.map((message) => (
                <article
                  key={message.id}
                  className={clsx("flex flex-col gap-2 rounded-2xl p-5 text-sm sm:text-base", {
                    "self-end bg-primary-500/10 text-primary-100 border border-primary-500/40":
                      message.role === "user",
                    "bg-slate-800/60 border border-slate-700/60 text-slate-100 shadow-inner":
                      message.role === "assistant"
                  })}
                >
                  <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-primary-200/80">
                    {message.role === "user" ? "Toi" : "AutoSensei"}
                    {message.pending && <Loader2 className="h-3 w-3 animate-spin" />}
                  </div>
                  <div className="space-y-3 text-sm leading-relaxed sm:text-base">
                    {renderContent(message.content)}
                  </div>
                </article>
              ))}
              <div ref={messageEndRef} />
            </div>
          </div>

          <div className="border-t border-slate-800 bg-slate-900/80 p-4 sm:p-6">
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="mx-auto flex w-full max-w-3xl items-end gap-3"
            >
              <div className="relative flex-1">
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Décris tes besoins : type de véhicule, sensations, contraintes…"
                  className="h-28 w-full resize-none rounded-2xl border border-slate-700 bg-slate-950/70 px-5 py-4 text-sm text-slate-200 shadow-inner outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/40"
                  maxLength={600}
                  disabled={loading}
                />
                <div className="absolute bottom-3 right-4 flex items-center gap-2 text-xs text-slate-500">
                  <GaugeCircle className="h-3.5 w-3.5" />
                  <span>{input.trim().length}/600</span>
                </div>
              </div>
              <button
                type="submit"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-500 text-white transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:bg-slate-700"
                disabled={!canSubmit}
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
