import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "" });

// Helper for rate limit retries
async function callWithRetry<T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error: unknown) {
    const err = error as { message?: string; status?: number };
    if (retries > 0 && (err.message?.includes("429") || err.status === 429)) {
      console.log(`Rate limited. Retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return callWithRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  try {
    const { message, history, systemPrompt } = await req.json();

    const messages: { role: "system" | "user" | "assistant"; content: string }[] = [];
    
    // Add system prompt if exists
    if (systemPrompt) {
      messages.push({ role: "system", content: systemPrompt });
    }

    // Add conversation history
    if (history && Array.isArray(history)) {
      history.forEach((msg: { role: string; content: string }) => {
        messages.push({
          role: msg.role === "user" ? "user" : "assistant",
          content: msg.content
        });
      });
    }

    // Add current user message
    messages.push({ role: "user", content: message });

    const completion = await callWithRetry(() => groq.chat.completions.create({
      messages: messages,
      model: "llama-3.3-70b-versatile",
      max_tokens: 1024,
      temperature: 0.7,
    }));

    const text = completion.choices[0]?.message?.content || "";

    return NextResponse.json({ reply: text });
  } catch (error) {
    console.error(error);
    return new NextResponse("Error processing request", { status: 500 });
  }
}
