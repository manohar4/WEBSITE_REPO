import React, { useEffect } from "react";
import Imagescroll from "./Imagescroll";
// ===== Stylesheet Imports =====
import './../App.css'        // Global application styles
import './../css/Home.css'   // Home component specific styles
import './../css/Global.css' // Shared global styles

const HeroSection = () => {
  const importAll = (r) => r.keys().map(r);
    const images = importAll(require.context("../assets/heroImages", false, /\.(png|jpe?g|svg)$/));
    images.map((image) => ({
      id: crypto.randomUUID(),
      image
    }));
  useEffect(() => {
    const style = document.createElement("style");
    
    style.innerHTML = `
          @font-face {
            font-family: 'Recoleta';
            src: url('../public/fonts/Recoleta-Regular.otf') format('opentype');
          }
        `;
    document.head.appendChild(style);
  }, []);

  return (
    <>

     <div className="h-[100vh-48px] overflow-hidden  text-white flex flex-col items-center justify-center scrollHide">
        <div className="h-[70vh] flex items-center justify-center text-center ">
          <h1
            style={{ fontFamily: "'Recoleta', sans-serif", fontSize: "2.6rem" }}
          >
            Creating Delightful Experiences❤️, <br />
            <span style={{ display: "block", marginTop: "24px" }}>
              ✨ User Interfaces👁️
            </span>
          </h1>
        </div>
        <Imagescroll  images={images}  />
      </div>

     
      {/* Auto-scrolling brand carousel */}
      {/* <Imagescroll /> */}
    </>
  );
};

export default HeroSection;