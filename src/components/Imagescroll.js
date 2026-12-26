import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

// Import all cat SVGs manually
import cat1 from "../assets/catAnimation/cat1.svg";
import cat2 from "../assets/catAnimation/cat2.svg";
import cat3 from "../assets/catAnimation/cat3.svg";
import cat4 from "../assets/catAnimation/cat4.svg";
import cat5 from "../assets/catAnimation/cat5.svg";
import cat6 from "../assets/catAnimation/cat6.svg";
import cat7 from "../assets/catAnimation/cat7.svg";

const catFrames = [cat1, cat2, cat3, cat4, cat5, cat6, cat7];

gsap.registerPlugin(MotionPathPlugin);

const ImageScroller = ({ images }) => {
  const [frame, setFrame] = useState(0);
  const imagesRef = useRef([]);

  // Cycle through cat frames for animation
  useEffect(() => {
    const interval = setInterval(() => {
      setFrame((prevFrame) => (prevFrame + 1) % catFrames.length);
    }, 100);

    return () => clearInterval(interval);
  }, []);

  // Animate images along the curved path
  useEffect(() => {
    gsap.to(imagesRef.current, {
      motionPath: {
        path: "#curvePath",
        align: "#curvePath",

        alignOrigin: [0, ],
        autoRotate: false, // No rotation needed for images
        
      },
       x: "-100vw", // Move left by viewport width (more controlled)
      ease: "linear",
      duration: 10,
      repeat: -1, // Infinite scrolling
    });
  }, []);

  return (
    <div className="relative w-screen overflow-auto h-[600px]">
      {/* 🏃 Running Cat Animation (Unchanged) */}
      <div className="relative top-[3.4rem] w-32 h-32 animate-moveUp">
        <img src={catFrames[frame]} alt="Running Cat" className="w-full h-full" />
      </div>

      {/* Scrolling Image Container */}
      <div className="relative w-screen">
        {/* SVG Path */}
        <svg
          className="absolute top-0 left-0 w-full h-full"
          viewBox="0 100 1000 100"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <path
            d="M0,150 Q500,120 1000,150"
            stroke="red"
            strokeWidth="3"
            fill="transparent"
            id="curvePath"
          />
        </svg>

        {/* Scrolling Images Below Curve */}
        <div className="absolute top-[150px] left-0 flex space-x-4 w-max border border-red-500">
          {[...images, ...images].map((image, index) => (
            <img
              key={index}
              ref={(el) => (imagesRef.current[index] = el)}
              src={image}
              alt={`scroll-${index}`}
              className="h-[600px] w-auto inline-block border border-blue-500"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ImageScroller;