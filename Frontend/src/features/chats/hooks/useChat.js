import { initializeSocketConnection } from "../service/chat.socket";
import {
  sendMessage,
  getchats,
  getMessages,
} from "./../service/chat.api";
import {
  addNewMessage,
  createNewChat,
  setChats,
  setCurrentChatId,
  setMessages,
  setIsLoading,
} from "./../chat.slice";

import { useDispatch } from "react-redux";

export const useChat = () => {
  const dispatch = useDispatch();

  async function handleGetChats() {
    dispatch(setIsLoading(true));
    try {
      const { chats } = await getchats();
      dispatch(
        setChats(
          chats.reduce((items, chat) => {
            items[chat._id] = {
              id: chat._id,
              title: chat.title,
              messages: [],
              lastUpdated: chat.updatedAt,
            };
            return items;
          }, {}),
        ),
      );
    } finally {
      dispatch(setIsLoading(false));
    }
  }

  async function handleSendMessage({ message, chatId }) {
    dispatch(setIsLoading(true));
    try {
      const { chat, ChatTitle, aiMessage } = await sendMessage({
        message,
        chatId,
      });
      const resolvedChatId = chat?._id || chatId;

      if (!chatId) {
        dispatch(
          createNewChat({
            chatId: resolvedChatId,
            title: chat?.title || ChatTitle,
          }),
        );
      }
      dispatch(
        addNewMessage({
          chatId: resolvedChatId,
          content: message,
          role: "user",
        }),
      );
      dispatch(
        addNewMessage({
          chatId: resolvedChatId,
          content: aiMessage.content,
          role: aiMessage.role,
        }),
      );
      dispatch(setCurrentChatId(resolvedChatId));
    } finally {
      dispatch(setIsLoading(false));
    }
  }

  async function handleDraftchat(chatId) {
    dispatch(setIsLoading(true));
    try {
      const { messages } = await getMessages({ chatId });
      dispatch(
        setMessages({
          chatId,
          messages: messages.map(({ content, role, _id }) => ({
            _id,
            content,
            role,
          })),
        }),
      );
      dispatch(setCurrentChatId(chatId));
    } finally {
      dispatch(setIsLoading(false));
    }
  }


  return {
    initializeSocketConnection,
    handleSendMessage,
    handleDraftchat,
    handleGetChats,
  };
};
