import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "../../components/AppShell";
import {
  createChat,
  deleteChat,
  listChats,
  listMessages,
} from "../../lib/api/chats.functions";
import { askAssistant } from "../../lib/api/ai.functions";
import { relativeTime } from "../../lib/api/shared";



export const Route = createFileRoute("/_authenticated/chat")({
  head: () => ({
    meta: [
      { title: "AI Chat — DevPilot AI" },
      {
        name: "description",
        content: "Chat with your entire codebase: explain architecture, generate code, find security issues.",
      },
      { property: "og:title", content: "AI Chat — DevPilot AI" },
      { property: "og:description", content: "Ask questions about your repository in plain language." },
    ],
  }),
  component: ChatPage,
});

const starters = [
  "Explain authentication",
  "Explain this component",
  "How is state management implemented?",
  "Generate dark mode",
  "Find security issues",
  "Optimize performance",
  "Explain architecture",
  "Generate an API",
  "Generate tests",
];

function ChatPage() {
  const qc = useQueryClient();
  const fetchChats = useServerFn(listChats);
  const newChat = useServerFn(createChat);
  const removeChat = useServerFn(deleteChat);
  const fetchMessages = useServerFn(listMessages);
  const ask = useServerFn(askAssistant);


  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");

  const { data: chats = [] } = useQuery({ queryKey: ["chats"], queryFn: () => fetchChats() });

  useEffect(() => {
    if (!activeId && chats.length > 0) setActiveId(chats[0]!.id);
  }, [chats, activeId]);

  const { data: messages = [], isLoading: loadingMessages } = useQuery({
    queryKey: ["messages", activeId],
    queryFn: () => fetchMessages({ data: { chat_id: activeId! } }),
    enabled: Boolean(activeId),
  });

  const [live, setLive] = useState(false);

  useEffect(() => {
    const channel = supabase
      .channel("devpilot-chat")
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, (payload) => {
        const row = (payload.new ?? payload.old) as { chat_id?: string } | null;
        if (row?.chat_id) void qc.invalidateQueries({ queryKey: ["messages", row.chat_id] });
        void qc.invalidateQueries({ queryKey: ["chats"] });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "chats" }, () => {
        void qc.invalidateQueries({ queryKey: ["chats"] });
      })
      .subscribe((status) => setLive(status === "SUBSCRIBED"));

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [qc]);



  const createChatMut = useMutation({
    mutationFn: (title?: string) => newChat({ data: title ? { title } : {} }),
    onSuccess: (chat) => {
      setActiveId(chat.id);
      void qc.invalidateQueries({ queryKey: ["chats"] });
    },
  });

  const deleteChatMut = useMutation({
    mutationFn: (id: string) => removeChat({ data: { id } }),
    onSuccess: (res) => {
      if (activeId === res.id) setActiveId(null);
      void qc.invalidateQueries({ queryKey: ["chats"] });
    },
  });

  const sendMut = useMutation({
    mutationFn: async (text: string) => {
      let chatId = activeId;
      if (!chatId) {
        const chat = await newChat({ data: { title: text.slice(0, 60) } });
        chatId = chat.id;
        setActiveId(chatId);
      }
      await ask({ data: { chat_id: chatId, content: text } });
      return chatId;
    },
    onSuccess: (chatId) => {
      setInput("");
      void qc.invalidateQueries({ queryKey: ["messages", chatId] });
      void qc.invalidateQueries({ queryKey: ["chats"] });
    },
  });


  const send = (text: string) => {
    if (!text.trim() || sendMut.isPending) return;
    sendMut.mutate(text.trim());
  };

  return (
    <AppShell
      title="AI Chat"
      subtitle="Grounded in the indexed repository — answers cite real files."
      actions={
        <span className={`dp-tag ${live ? "dp-tag-green" : "dp-tag-amber"}`}>
          {live ? "Live" : "Connecting…"}
        </span>
      }
    >
      <div className="dp-cols" style={{ marginBottom: 16 }}>
        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Conversations</h3>
            <button className="dp-btn dp-btn-sm" onClick={() => createChatMut.mutate(undefined)}>
              New chat
            </button>
          </div>
          <div className="dp-list">
            {chats.length === 0 ? (
              <p className="dp-faint">No conversations yet — ask something below.</p>
            ) : (
              chats.map((c) => (
                <div key={c.id} className="dp-row">
                  <button
                    className="dp-row-title"
                    style={{
                      background: "none",
                      border: 0,
                      color: "inherit",
                      textAlign: "left",
                      cursor: "pointer",
                      fontWeight: c.id === activeId ? 700 : 400,
                    }}
                    onClick={() => setActiveId(c.id)}
                  >
                    {c.title}
                    <span className="dp-row-sub dp-faint"> · {relativeTime(c.updated_at)}</span>
                  </button>
                  <button className="dp-icon-btn" aria-label="Delete chat" onClick={() => deleteChatMut.mutate(c.id)}>
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <div className="dp-chat">
        <div className="dp-glass dp-chat-stream">
          {loadingMessages ? (
            <div className="dp-skel dp-skel-lg" />
          ) : messages.length === 0 ? (
            <div className="dp-msg">
              <span className="dp-avatar">◆</span>
              <div className="dp-bubble">
                Ask me anything about your indexed repositories, or pick a prompt below. Every message is
                stored in your workspace history.
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`dp-msg${m.role === "user" ? " dp-msg-user" : ""}`}>
                <span className="dp-avatar">{m.role === "user" ? "You" : "◆"}</span>
                <div className="dp-bubble">{m.content}</div>
              </div>
            ))
          )}
          {sendMut.isPending ? (
            <div className="dp-msg">
              <span className="dp-avatar">◆</span>
              <div className="dp-bubble">
                <span className="dp-typing">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            </div>
          ) : null}
        </div>

        <div>
          <div className="dp-prompts">
            {starters.map((s) => (
              <button key={s} className="dp-prompt" onClick={() => send(s)}>
                {s}
              </button>
            ))}
          </div>
          <form
            className="dp-glass dp-composer"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <textarea
              className="dp-textarea"
              rows={2}
              placeholder="Ask about any file, flow or decision in the codebase…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="dp-btn dp-btn-primary" disabled={sendMut.isPending}>
              Send
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
