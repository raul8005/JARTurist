import React from 'react';
import { ChatMessage, MessageSender } from '../types';
import TouristCard from './TouristCard';
import TouristImage from './TouristImage'; // 👈 NUEVO

interface MessageBubbleProps {
  message: ChatMessage;
  onContinue: () => void;
  onFeedback: (wasHelpful: boolean) => void;
}

const BotIcon = () => (
  <div className="w-10 h-10 rounded-full bg-[#2ecc71] flex items-center justify-center flex-shrink-0 mr-3">
    <span className="text-2xl">🤖</span>
  </div>
);

const UserIcon = () => (
  <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0 ml-3">
    <span className="text-2xl">👤</span>
  </div>
);



const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onContinue, onFeedback }) => {
  
  const isUser = message.sender === MessageSender.USER;

  return (
    <div className={`flex items-start my-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && <BotIcon />}

      <div className={`max-w-xl lg:max-w-3xl flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        
        {/* Texto */}
        <div
          className={`px-5 py-3 rounded-2xl ${
            isUser ? 'bg-blue-500 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'
          }`}
        >
          <p className="whitespace-pre-wrap">{message.text}</p>
        </div>

        {/* 👇 NUEVA SECCIÓN: Mostrar imágenes individuales */}
        {message.images && message.images.length > 0 && (
          <div className="mt-4 w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {message.images.map((img, index) => (
              <TouristImage
                key={`img-${message.id}-${index}`}
                title={img.title}
                description={img.description}
                image={img.url}
              />
            ))}
          </div>
        )}

        {/* Tarjetas de lugares */}
        {message.places && message.places.length > 0 && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
            {message.places.map((spot, index) => {
              const validImage =
                spot.image && spot.image.startsWith('http')
                  ? spot.image
                  : `https://source.unsplash.com/600x400/?${encodeURIComponent(spot.name + ', Loja, Ecuador')}`;

              return (
                <TouristCard
                  key={`${message.id}-${index}`}
                  spot={{ ...spot, image: validImage }}
                />
              );
            })}
          </div>
        )}

        {/* Continuar */}
        {message.hasMore && (
          <div className="mt-4">
            <button
              onClick={onContinue}
              className="bg-[#2ecc71] text-white font-semibold py-2 px-6 rounded-full hover:bg-green-600 transition-colors duration-200"
            >
              Sí, muéstrame más
            </button>
          </div>
        )}

        {/* Feedback */}
        {message.showFeedback && (
          <div className="mt-4 p-3 bg-gray-100 rounded-2xl flex items-center gap-4 self-start">
            <p className="text-sm text-gray-700 font-medium">¿Te fue útil esta información?</p>
            <div className="flex gap-2">
              <button
                onClick={() => onFeedback(true)}
                className="bg-green-100 text-green-800 font-semibold py-1 px-4 rounded-full hover:bg-green-200 text-sm"
              >
                👍 Sí 
              </button>

              <button
                onClick={() => onFeedback(false)}
                className="bg-red-100 text-red-800 font-semibold py-1 px-4 rounded-full hover:bg-red-200 text-sm"
              >
                👎 No
              </button>
            </div>
          </div>
        )}
      </div>

      {isUser && <UserIcon />}
    </div>
  );
};

export default MessageBubble;
