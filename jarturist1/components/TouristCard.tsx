import React, { useState } from 'react';
import { TouristSpot } from '../types';

interface TouristCardProps {
  spot: TouristSpot;
}


// Componente funcional 
const TouristCard: React.FC<TouristCardProps> = ({ spot }) => {

  //controla si se muestra la información adicional
  const [isExpanded, setIsExpanded] = useState(false);

  // Determina la imagen que se mostrará
  // Imagen personalizada o Unsplash como respaldo
  const imageUrl =
    spot.image && spot.image.startsWith('http')
      ? spot.image
      : `https://source.unsplash.com/600x400/?${encodeURIComponent(spot.name + ', Loja, Ecuador')}`;

  return (

    // COntenedor principal de la tarjeta
    <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 ease-in-out w-full max-w-sm mx-auto">
      <img
        className="w-full h-48 object-cover"
        src={imageUrl}
        alt={spot.name}
        onError={(e) => (e.currentTarget.src = '/images/default.jpg')}
      />
      <div className="p-5">
        <h3 className="text-xl font-bold text-gray-800 mb-1">{spot.name}</h3>
        <p className="text-sm text-gray-500 mb-2">📍 {spot.location}</p>
        <p className="text-sm text-gray-500 mb-3">🕒 {spot.openingHours}</p>
        <p className="text-gray-700 text-base mb-4">{spot.description}</p>

        {isExpanded && (
          <div className="bg-orange-50 p-3 rounded-lg mb-4 border-l-4 border-orange-300">
            <p className="text-gray-800">{spot.details}</p>
          </div>
        )}

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full bg-[#f39c12] text-white font-semibold py-2 px-4 rounded-lg hover:bg-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-opacity-75 transition-colors duration-200"
        >
          {isExpanded ? 'Mostrar menos' : 'Más información'}
        </button>
      </div>
    </div>
  );
};

export default TouristCard;
