import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import {
  sendAiChat,
  type AiChatResponse,
  type AiChatHistoryMessage,
} from "../api/chat";
import { useAuth } from "./AuthContext";

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  content: string;
  response?: AiChatResponse;
};

type AiChatContextType = {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (content: string) => Promise<void>;
  clearChat: () => void;
  saveScrollPosition: (position: number) => void;
  getScrollPosition: () => number | null;
  collapsedMessageIds: number[];
  toggleRecommendation: (messageId: number) => void;
};

const CHAT_STORAGE_KEY = "honjobChatMessages";

const AiChatContext = createContext<AiChatContextType | undefined>(undefined);

export function AiChatProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      if (!isLoggedIn) {
        return [];
      }

      const savedMessages = sessionStorage.getItem(CHAT_STORAGE_KEY);

      if (!savedMessages) {
        return [];
      }

      const parsedMessages = JSON.parse(savedMessages);

      return Array.isArray(parsedMessages) ? parsedMessages : [];
    } catch {
      return [];
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [collapsedMessageIds, setCollapsedMessageIds] = useState<number[]>([]);

  const requestIdRef = useRef(0);

  const scrollPositionRef = useRef<number | null>(null);

  const saveScrollPosition = (position: number) => {
    scrollPositionRef.current = position;
  };

  const getScrollPosition = () => {
    return scrollPositionRef.current;
  };

  const toggleRecommendation = (messageId: number) => {
    setCollapsedMessageIds((prev) =>
      prev.includes(messageId)
        ? prev.filter((id) => id !== messageId)
        : [...prev, messageId],
    );
  };

  useEffect(() => {
    if (!isLoggedIn) {
      requestIdRef.current += 1;
      scrollPositionRef.current = null;

      setMessages([]);
      setIsLoading(false);
      setError(null);
      setCollapsedMessageIds([]);

      sessionStorage.removeItem(CHAT_STORAGE_KEY);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) {
      return;
    }

    try {
      sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // 저장 공간 부족 등의 오류가 발생해도 채팅 기능은 유지
    }
  }, [messages, isLoggedIn]);

  const clearChat = () => {
    if (isLoading) {
      return;
    }

    scrollPositionRef.current = null;
    setMessages([]);
    setError(null);
    setCollapsedMessageIds([]);
  };

  const sendMessage = async (value: string) => {
    const content = value.trim();

    if (!content || isLoading || !isLoggedIn) {
      return;
    }

    const requestId = ++requestIdRef.current;
    const requestToken = sessionStorage.getItem("accessToken");

    const isCurrentRequest = () =>
      requestId === requestIdRef.current &&
      requestToken !== null &&
      requestToken === sessionStorage.getItem("accessToken");

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: "user",
      content,
    };

    setMessages((prev) => [...prev, userMessage]);
    setError(null);
    setIsLoading(true);

    try {
      const history: AiChatHistoryMessage[] = messages
        .slice(-10)
        .map((message) => ({
          role: message.role,
          content: message.content,
        }));

      const response = await sendAiChat(content, history);

      if (!isCurrentRequest()) {
        return;
      }

      const aiMessage: ChatMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: response.answer,
        response,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      if (!isCurrentRequest()) {
        return;
      }

      setError(
        error instanceof Error
          ? error.message
          : "AI 채팅 요청 중 오류가 발생했습니다.",
      );
    } finally {
      if (isCurrentRequest()) {
        setIsLoading(false);
      }
    }
  };

  return (
    <AiChatContext.Provider
      value={{
        messages,
        isLoading,
        error,
        sendMessage,
        clearChat,
        saveScrollPosition,
        getScrollPosition,
        collapsedMessageIds,
        toggleRecommendation,
      }}
    >
      {children}
    </AiChatContext.Provider>
  );
}

export function useAiChat() {
  const context = useContext(AiChatContext);

  if (!context) {
    throw new Error("useAiChat은 AiChatProvider 내부에서 사용해야 합니다.");
  }

  return context;
}
