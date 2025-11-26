export enum MessageSender {
  USER = 'user',
  BOT = 'bot',
}

export interface TouristSpot {
  name: string;
  location: string;
  openingHours: string;
  description: string;
  details: string;
  image?: string; // URL final que mostrarás
}

export interface TouristImage {
  title: string;
  description: string;
  url: string;
}

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  text: string;
  places?: TouristSpot[];
  images?: TouristImage[];   // 👈 Nuevo para TouristImage
  hasMore?: boolean;
  showFeedback?: boolean;
}

export interface GeminiResponse {
  response: string;
  places: TouristSpot[];
  images?: TouristImage[];   // 👈 Nuevo
  hasMore: boolean;
}
