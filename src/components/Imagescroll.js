import React from "react";
import "./../App.css";

// Function to dynamically import all images from a folder
const importAll = (r) => r.keys().map(r);
const images = importAll(require.context("../assets/heroImages", false, /\.(png|jpe?g|svg)$/));

const ImageScroll = () => {
  return (
    <div className="relative w-screen overflow-auto h-[600px] " >
      <div className="flex overflow-hidden w-max animate-marquee-infinite">
        {[...images, ...images].map((image, index) => (
          <div key={index} className="w-auto h-[600px] mx-2">
            <img src={image} alt={`scroll-${index}`} className="w-full h-full object-cover rounded-lg " />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageScroll;