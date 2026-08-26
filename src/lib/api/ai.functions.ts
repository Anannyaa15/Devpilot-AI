import { createServerFn } from "@tanstack/react-start";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const SYSTEM_PROMPT = `You are DevPilot AI, an autonomous AI software engineer embedded in a developer workspace.
You help engineers understand and improve their codebases: explain architecture, review code, find security
issues, generate tests, write documentation and propose concrete refactors.
Be concise and practical. Use short markdown-free paragraphs, bullet lists where useful, and fenced code
blocks for code. When you don't have the actual file contents, say what you'd inspect and why instead of
inventing file paths.`;

export const askAssistant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        chat_id: z.string().uuid(),
        content: z.string().trim().min(1).max(8000),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    // Save user's message
    const { error: userMsgError } = await supabase
      .from("messages")
      .insert({
        chat_id: data.chat_id,
        user_id: userId,
        role: "user",
        content: data.content,
        token_count: Math.ceil(data.content.length / 4),
      });

    if (userMsgError) {
      throw new Error(userMsgError.message);
    }

    // Get conversation history
    const { data: history } = await supabase
      .from("messages")
      .select("role, content")
      .eq("chat_id", data.chat_id)
      .order("created_at", { ascending: true })
      .limit(30);

    // Get repository information
    const { data: repos } = await supabase
      .from("repositories")
      .select(
        "owner, name, default_branch, file_count, index_status",
      )
      .limit(10);

    const repoContext =
      repos && repos.length > 0
        ? `Repositories indexed in this workspace: ${repos
            .map(
              (r) =>
                `${r.owner}/${r.name} (${r.default_branch}, ${r.file_count} files, ${r.index_status})`,
            )
            .join("; ")}.`
        : "No repositories have been imported into this workspace yet.";

    // Gemini API key
    const apiKey = process.env["GEMINI_API_KEY"];

    if (!apiKey) {
      throw new Error(
        "GEMINI_API_KEY is not configured. Add it to your .env file.",
      );
    }

    // Create Gemini client
    const ai = new GoogleGenAI({
      apiKey,
    });

    // Convert database history to Gemini format
    const contents = (history ?? []).map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [
        {
          text: message.content,
        },
      ],
    }));

    // Generate response
    let answer: string;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: {
          systemInstruction: `${SYSTEM_PROMPT}\n\n${repoContext}`,
        },
      });

      answer =
        response.text?.trim() ||
        "I couldn't generate an answer for that.";
    } catch (error) {
      console.error("[askAssistant] Gemini error:", error);

      answer =
        "I couldn't reach the Gemini AI service right now. Please try again.";
    }

    // Save assistant response
    const { data: assistantRow, error: assistantError } =
      await supabase
        .from("messages")
        .insert({
          chat_id: data.chat_id,
          user_id: userId,
          role: "assistant",
          content: answer,
          token_count: Math.ceil(answer.length / 4),
        })
        .select("*")
        .single();

    if (assistantError) {
      throw new Error(assistantError.message);
    }

    // Update chat timestamp
    await supabase
      .from("chats")
      .update({
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.chat_id);

    return assistantRow;
  });