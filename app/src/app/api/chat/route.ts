import { NextResponse } from "next/server";
import { z } from "zod";
import { generateResponse, type ChatMessage } from "@/lib/chat-engine";

const requestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant", "system"]),
        content: z.string().min(1)
      })
    )
    .min(1)
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { messages } = requestSchema.parse(body);
    const lastMessage = [...messages].reverse().find((message) => message.role === "user");

    if (!lastMessage) {
      return NextResponse.json({
        message: {
          role: "assistant",
          content: "Je n'ai pas reçu ta question. Peux-tu la reformuler ?"
        }
      });
    }

    const answer = generateResponse(lastMessage.content, messages as ChatMessage[]);

    return NextResponse.json({
      message: {
        role: "assistant",
        content: answer
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Requête invalide",
          details: error.flatten()
        },
        { status: 400 }
      );
    }

    console.error("chat-route-error", error);
    return NextResponse.json(
      {
        error: "Une erreur inattendue est survenue"
      },
      { status: 500 }
    );
  }
}
