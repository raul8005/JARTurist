
import React, { useState } from 'react';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isLoading) {
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-white/80 backdrop-blur-sm border-t border-gray-200">
      <div className="relative max-w-4xl mx-auto">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={isLoading ? 'JARTurist está pensando...' : 'Escribe tu consulta aquí...'}
          disabled={isLoading}
          className="w-full py-3 pl-4 pr-16 text-lg text-gray-700 bg-gray-100 border-2 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-[#2ecc71] focus:border-transparent transition-all"
          autoFocus
        />
        <button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          className="absolute inset-y-0 right-0 flex items-center justify-center w-14 h-14 text-white bg-[#f39c12] rounded-full m-1 disabled:bg-orange-300 disabled:cursor-not-allowed hover:bg-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all duration-200 transform hover:scale-110 disabled:scale-100"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
          </svg>
        </button>
      </div>
    </form>
  );
};

export default ChatInput;
