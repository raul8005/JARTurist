import React, { useState, useEffect, useRef } from 'react';
import { Chat } from "@google/genai";
import { ChatMessage, MessageSender } from './types';
import { initChat, sendMessageToGemini } from './services/geminiService';
import MessageBubble from './components/MessageBubble';
import ChatInput from './components/ChatInput';

const App: React.FC = () => {
  const [shownPlaces, setShownPlaces] = useState<string[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const chatRef = useRef<Chat | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [lastQuery, setLastQuery] = useState<string>('');

  // Mensaje de bienvenida
  useEffect(() => {
    chatRef.current = initChat();
    const welcomeMessage: ChatMessage = {
      id: 'welcome-message',
      sender: MessageSender.BOT,
      text: '¡Hola! Soy JARTurist, tu asistente virtual de turismo en la ciudad de Loja 🌄\nTe ayudaré a descubrir los mejores lugares, actividades y experiencias que ofrece esta hermosa ciudad.\n\n¿Qué tipo de lugares te gustaría conocer? (Por ejemplo: naturaleza, cultura, gastronomía, o sitios emblemáticos).',
    };
    setMessages([welcomeMessage]);
  }, []);

  // Auto scroll
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Envío de mensajes
  const handleSendMessage = async (text: string, isContinuation = false) => {
    if (!chatRef.current) return;

    const query = isContinuation ? lastQuery : text;
    if (!isContinuation) setLastQuery(query);

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: MessageSender.USER,
      text: text,
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const geminiResponse = await sendMessageToGemini(chatRef.current, query);

      const botMessage: ChatMessage = {
        id: Date.now().toString() + '-bot',
        sender: MessageSender.BOT,
        text: geminiResponse.response,
        places: geminiResponse.places,
        images: geminiResponse.images || [],
        hasMore: geminiResponse.hasMore,
        showFeedback: geminiResponse.places && geminiResponse.places.length > 0,
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Failed to get response from Gemini", error);
      const errorMessage: ChatMessage = {
        id: Date.now().toString() + '-error',
        sender: MessageSender.BOT,
        text: '¡Uy! Algo salió mal. Por favor, inténtalo de nuevo.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinue = () => {
    handleSendMessage("Muéstrame más lugares", true);
  };

  const handleFeedback = (wasHelpful: boolean) => {
    setMessages(prevMessages =>
      prevMessages.map(msg => ({ ...msg, showFeedback: false }))
    );

    const feedbackMessage: ChatMessage = {
      id: Date.now().toString() + '-feedback',
      sender: MessageSender.BOT,
      text: wasHelpful
        ? '¡Genial! Me alegra haberte ayudado. ✨ Si tienes más preguntas o quieres explorar otra cosa, ¡no dudes en preguntar! 🌿'
        : 'Lamento que la información no fuera lo que buscabas. 🙏 ¿Podrías darme más detalles o intentar con otra pregunta? Por ejemplo: "restaurantes con comida típica" o "actividades al aire libre".',
    };

    setMessages(prev => [...prev, feedbackMessage]);
  };

  return (
    <div className="flex flex-col h-screen bg-[#faf8f3]">

      {/* HEADER RESPONSIVO */}
      <header className="bg-white shadow-md z-10 w-full">
        <div className="max-w-7xl mx-auto py-3 px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center space-x-3 text-center">
            <span className="text-3xl sm:text-4xl">🤖</span>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#2ecc71] to-green-500">
              JARTurist - Tu asistente virtual de turismo en Loja
            </h1>
          </div>
        </div>
      </header>

      {/* CONTENIDO DEL CHAT */}
      <main
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6"
      >
        <div className="w-full max-w-3xl mx-auto px-1 sm:px-3 space-y-3">
          {messages.map(msg => (
            <MessageBubble
              key={msg.id}
              message={msg}
              onContinue={handleContinue}
              onFeedback={handleFeedback}
            />
          ))}

          {isLoading && (
            <div className="flex justify-start my-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#2ecc71] flex items-center justify-center flex-shrink-0 mr-3">
                <span className="text-xl sm:text-2xl">🤖</span>
              </div>
              <div className="bg-gray-100 text-gray-800 px-4 py-3 rounded-2xl rounded-bl-none flex items-center space-x-2">
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* FOOTER RESPONSIVO */}
      <footer className="sticky bottom-0 bg-[#faf8f3] px-2 sm:px-4 py-2">
        <ChatInput
          onSendMessage={(msg) => handleSendMessage(msg, false)}
          isLoading={isLoading}
        />
      </footer>
    </div>
  );
};

export default App;
