import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import SplineScene from "../components/SplineScene";
import { Example } from "../components/Example";
import SubmitFrom from '../components/submitForm';   // Font Awesome icons
import BottomDrawer from './BottomDrawer'; 

// ===== Stylesheet Imports =====
import "../App.css";
import "../css/Home.css";
import "../css/Global.css";
import "./heroSection.css";

// Import Cat Animation Frames
import cat1 from "../assets/catAnimation/cat1.svg";
import cat2 from "../assets/catAnimation/cat2.svg";
import cat3 from "../assets/catAnimation/cat3.svg";
import cat4 from "../assets/catAnimation/cat4.svg";
import cat5 from "../assets/catAnimation/cat5.svg";
import cat6 from "../assets/catAnimation/cat6.svg";
import cat7 from "../assets/catAnimation/cat7.svg";
import HeroButton from "./HeroButton";
import SecondaryButton from "./SecondaryButton";

const getDynamicHeight = (screenWidth) => {
  return 96809.15 * Math.pow(screenWidth, -0.9306);
};

const HeroSection = () => {
  // State for cat animation
  const [currentFrame, setCurrentFrame] = useState(0);
  const [yPosition,setYPosition] = useState(0);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1000);
  const catFrames = [cat1, cat2, cat3, cat4, cat5, cat6, cat7];
  const animationRef = useRef(null);

      const back=false;
      
       const [isOpen, setIsOpen] = useState(false);
                 // State to track if the drawer is open or closed
         const [isDrawerOpen, setIsDrawerOpen] = useState(false);
       
         // Function to open the drawer
         const openDrawer = () => {
           setIsDrawerOpen(true);
         };
       
         // Function to close the drawer
         const closeDrawer = () => {
           setIsDrawerOpen(false);
         };
       
           const togglePopup = () => {
       
               if(!isOpen){
                   document.getElementsByTagName("body")[0].style.overflowY = "hidden"
               }
               else{
                   document.getElementsByTagName("body")[0].style.overflowY = ""
               }
              
               setIsOpen(!isOpen);
             }
  
  // Example component images (using require.context)
  const images = (() => {
    const context = require.context("../assets/heroImages", false, /\.(png|jpe?g|svg)$/);
    return context.keys().map((key) => ({
      id: crypto.randomUUID(),
      image: context(key),
    }));
  })();
  
  // Update window width on resize for responsive path
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Frame animation loop - cycles through cat frames
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFrame((prevFrame) => (prevFrame + 1) % catFrames.length);
    }, 80); // Frame rate: 80ms per frame
    
    return () => clearInterval(interval);
  }, [catFrames.length]);
  
  // Path animation configuration
  const pathAnimation = {
    initial: { offsetDistance: "0%" },
    animate: { 
      offsetDistance: "98%",
      transition: { 
        duration: 14, // Time to travel across the path
        ease: "linear", 
        repeat: Infinity,
        repeatType: "loop",
      }
    }
  };



  // SVG path for cat to follow - arc path from left to right
  useEffect(() => {
    if (windowWidth > 2200) {
      setYPosition(134);
    } else if (windowWidth > 2000) {
        setYPosition(100);
    } else if (windowWidth > 1800) {
      setYPosition(86);
    } else if (windowWidth > 1600) {
      setYPosition(76);
    } else if (windowWidth > 1400) {
      setYPosition(66);
    } else if (windowWidth > 1200) {
      setYPosition(60);
    } else if (windowWidth > 1000) {
      setYPosition(54);
    } else if (windowWidth > 768) {
      setYPosition(48);
    } else if (windowWidth > 600) {
      setYPosition(40);
    } 
    else if (windowWidth > 400) {
      setYPosition(36);
    } else {
      setYPosition(30);
    }
  }, [windowWidth]);


  
  
  const pathString = `M 10,${yPosition} A 4200,2100 0 0,1 ${windowWidth},${yPosition}`;


  const [height, setHeight] = React.useState(getDynamicHeight(window.innerWidth));

  
  React.useEffect(() => {
    const handleResize = () => {
      setHeight(getDynamicHeight(window.innerWidth));
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div
      className="relative h-screen flex flex-col scrollHide"
      style={{ color: "var(--text-color0)" }}
    >
      <div className="hero-background hero-background-dark" aria-hidden="true" />
      <div className="hero-background hero-background-light" aria-hidden="true" />
      <div className="hero-background hero-background-overlay" aria-hidden="true" />
      
      {/* Background 3D Scene */}
      {/*  <div className="absolute left-0 w-screen pointer-events-auto ">
        <SplineScene />
      </div> */}

      {/* Hero Text Section */}
      <div className="flex flex-col basis-[65%] items-center justify-center text-center z-10 ">
        <h1 className="text-[3rem]  font-recoleta z-10 max-w-[900px] leading-[1.2]">
        <span className="block mb-6 text-[1.6rem]" style={{color:'var(--bg-color5)'}}> A Digital Designer</span>
       Crafting Meaningful Experiences & Creating Seamless Interactions
        
        </h1>
        <div className=" mt-8 ">
        <a rel="noreferrer" className='link' href="mailto:manoharmanu4444@gmail.com" target="_blank">
          <HeroButton >
          Get In Touch
          </HeroButton>
          </a>
          <SecondaryButton  onClick={openDrawer}>
            Say Hi
          </SecondaryButton>

        </div>
      
      </div>

      {/* Cat Animation Section */}
      <div className="relative basis-[35%] h-[400px] ">
        {/* SVG Path Line for Cat to Run On */}
        <svg 
          className="absolute top-0 left-0 w-full h-full pointer-events-none"
          style={{ overflow: 'visible', transform: 'translateY(20px)' }}
        >
          <path
            d={pathString}
            fill="none"
            stroke="var(--text-color3)"
            strokeWidth="2"
            strokeDasharray="8 8"
          />
        </svg>
        
        {/* First Child - Positioned Absolutely at the Top */}
        <div className="absolute flex top-0 bottom-0 h-[2px] left-0 w-full z-1">
          {/* Animated Cat */}
          <motion.div
            ref={animationRef}
            style={{
              offsetPath: `path("${pathString}")`,
              position: "absolute",
              bottom:"0px",
              height: '100px', 
              top:"0px",
              display:"flex"
             
            }}
            initial="initial"
            animate="animate"
            variants={pathAnimation}
          >
            <img 
              src={catFrames[currentFrame]} 
              alt="Running cat" 
              className="w-24 h-24 transform -translate-y-42" 
            />
          </motion.div>
        </div>

        {/* Second Child - Rotating images carousel */}
        <div className="absolute bottom-0 left-1/2 w-full pointer-events-none z-20"
             style={{ height: '200px', overflow: 'visible', transform: 'translateX(-50%)' }}>
          <Example images={images} />
        </div>
      </div>
      
      <BottomDrawer isOpen={isDrawerOpen} onClose={closeDrawer}>
        {/* Content of the drawer, pass your form or any other content here */}
        <SubmitFrom handleClose={togglePopup}/>
      </BottomDrawer>


    </div>
  );
};

export default HeroSection;
