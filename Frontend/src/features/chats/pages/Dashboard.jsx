import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useChat } from "../hooks/useChat";
import { setCurrentChatId } from "../chat.slice";

const markdownComponents = {
  h1: ({ children }) => (
    <h1 className="mb-3 mt-5 text-xl font-semibold text-[#eff1ed]">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-2 mt-4 text-lg font-semibold text-[#eff1ed]">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-2 mt-3 text-base font-semibold text-[#eff1ed]">
      {children}
    </h3>
  ),
  p: ({ children }) => <p className="my-3">{children}</p>,
  ul: ({ children }) => (
    <ul className="my-3 list-disc space-y-1 pl-6">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-3 list-decimal space-y-1 pl-6">{children}</ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-2 border-[#b9f27c]/60 pl-4 text-[#adb3aa]">
      {children}
    </blockquote>
  ),
  pre: ({ children }) => (
    <pre className="my-3 overflow-x-auto rounded-lg bg-[#151815] p-4 text-xs leading-5">
      {children}
    </pre>
  ),
  code: ({ children }) => (
    <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[0.9em]">
      {children}
    </code>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      className="text-[#b9f27c] underline underline-offset-2 hover:text-[#c9fb96]"
    >
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-white/15 bg-white/5 px-3 py-2 font-semibold">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-white/15 px-3 py-2">{children}</td>
  ),
  hr: () => <hr className="my-4 border-white/15" />,
};

function Dashboard() {
  const dispatch = useDispatch();
  const { handleDraftchat, handleGetChats, handleSendMessage } = useChat();
  const { user } = useSelector((state) => state.auth);
  const chatState = useSelector((state) => state.chat);
  const chats = Object.values(chatState.chats);
  const { currentChatId, isLoading: loading } = chatState;
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const messageListRef = useRef(null);
  const didLoadChatsRef = useRef(false);
  const currentChat = currentChatId ? chatState.chats[currentChatId] : null;
  const messages = currentChat?.messages || [];

  useEffect(() => {
    if (didLoadChatsRef.current) return;
    didLoadChatsRef.current = true;
    handleGetChats().catch(() => {
      setError("Could not load your conversations.");
    });
  }, [handleGetChats]);

  useEffect(() => {
    const list = messageListRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, loading]);

  const selectChat = async (chatId) => {
    dispatch(setCurrentChatId(chatId));
    setError("");

    try {
      await handleDraftchat(chatId);
    } catch {
      setError("Could not load this conversation.");
    }
  };

  const startNewChat = () => {
    dispatch(setCurrentChatId(null));
    setDraft("");
    setError("");
  };

  const sendMessage = async (event) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || loading) return;

    setDraft("");
    setError("");

    try {
      await handleSendMessage({
        message: content,
        chatId: currentChatId,
      });
    } catch (requestError) {
      setDraft(content);
      setError(
        requestError.response?.data?.message ||
          "Your message could not be sent.",
      );
    }
  };

  const displayName = user?.username || user?.name || "Your account";

  return (
    <main className="flex h-dvh min-h-120 bg-[#101311] text-[#f3f4f1]">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#151815] p-4 sm:flex">
        <div className="mb-6 flex items-center gap-2 text-sm font-semibold">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#b9f27c] text-[#182013]">
            ✦
          </span>
          perplexity
        </div>
        <button
          type="button"
          onClick={startNewChat}
          className="mb-6 flex h-10 items-center justify-center gap-2 rounded-lg bg-[#b9f27c] px-3 text-sm font-semibold text-[#182013] hover:bg-[#c9fb96]"
        >
          <span className="text-lg leading-none">+</span> New chat
        </button>
        <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-[#858b82]">
          Recent chats
        </p>
        <nav
          className="flex-1 space-y-1 overflow-y-auto"
          aria-label="Recent chats"
        >
          {chats.map((chat) => (
            <button
              key={chat.id}
              type="button"
              onClick={() => selectChat(chat.id)}
              className={`w-full truncate rounded-lg px-3 py-2.5 text-left text-[13px] ${
                currentChatId === chat.id
                  ? "bg-white/10 text-white"
                  : "text-[#b9beb7] hover:bg-white/5"
              }`}
            >
              {chat.title || "New chat"}
            </button>
          ))}
          {!chats.length && (
            <p className="px-3 py-2 text-xs text-[#777e76]">No chats yet</p>
          )}
        </nav>
        <div className="mt-4 truncate border-t border-white/10 px-2 pt-4 text-xs text-[#9da39c]">
          {displayName}
        </div>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <span className="text-sm font-semibold sm:hidden">perplexity</span>
            <span className="truncate text-sm text-[#adb3aa]">
              {currentChat?.title || "New chat"}
            </span>
          </div>
          <button
            type="button"
            onClick={startNewChat}
            className="rounded-lg px-3 py-2 text-xs text-[#c8f49f] hover:bg-white/5 sm:hidden"
          >
            New chat
          </button>
        </header>

        <div
          ref={messageListRef}
          className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8"
        >
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
            {!messages.length && !loading && (
              <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
                <h1 className="text-2xl font-medium text-[#eff1ed]">
                  Where should we begin?
                </h1>
                <p className="mt-2 text-sm text-[#858c82]">
                  Ask a question to start a chat.
                </p>
              </div>
            )}
            {messages.map((message, index) => {
              const isUser = message.role === "user";
              return (
                <div
                  key={message._id || `${index}-${message.role}`}
                  className={isUser ? "flex justify-end" : "flex justify-start"}
                >
                  <div
                    className={
                      isUser
                        ? "max-w-[85%] whitespace-pre-wrap wrap-break-word rounded-2xl rounded-br-sm bg-[#252a25] px-4 py-3 text-sm leading-6 text-[#eff1ed]"
                        : "max-w-full wrap-break-word py-1 text-sm leading-7 text-[#d3d7d0]"
                    }
                  >
                    {isUser ? (
                      message.content
                    ) : (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={markdownComponents}
                      >
                        {message.content}
                      </ReactMarkdown>
                    )}
                  </div>
                </div>
              );
            })}
            {loading && (
              <p className="text-sm text-[#858c82]" role="status">
                Thinking...
              </p>
            )}
            {error && (
              <p className="text-sm text-red-300" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>

        <div className="shrink-0 px-3 pb-4 sm:px-7 sm:pb-6">
          <form onSubmit={sendMessage} className="mx-auto max-w-3xl">
            <div className="rounded-xl border border-white/15 bg-[#191d19] p-2 focus-within:border-[#b9f27c]/50">
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    event.currentTarget.form.requestSubmit();
                  }
                }}
                rows={2}
                disabled={loading}
                placeholder="Ask anything..."
                aria-label="Write your message"
                className="max-h-32 min-h-12 w-full resize-none bg-transparent px-3 py-2 text-sm leading-6 text-white outline-none placeholder:text-[#777e76]"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!draft.trim() || loading}
                  aria-label="Send message"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#b9f27c] text-[#182013] hover:bg-[#c9fb96] disabled:bg-[#353a34] disabled:text-[#777e76]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 19V5m0 0L6 11m6-6 6 6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}

export default Dashboard;
