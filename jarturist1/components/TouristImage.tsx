import React from "react";

interface TouristImageProps {
  title: string;
  description: string;
  image: string;
}

const TouristImage: React.FC<TouristImageProps> = ({ title, description, image }) => {
  return (
    <div className="mt-4 p-4 border rounded-lg shadow-md bg-white">
      <img
        src={image}
        alt={title}
        className="w-full h-64 object-cover rounded-lg"
      />
      <h2 className="text-xl font-bold mt-2">{title}</h2>
      <p className="text-gray-700">{description}</p>
    </div>
  );
};

export default TouristImage;
