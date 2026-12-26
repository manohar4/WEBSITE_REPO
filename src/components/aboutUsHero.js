
import React, { useEffect, useState } from 'react'
import { usePageContent } from '../helper/pageContent';
import handlight from "../assets/handsLight.png"; // Adjust path if needed
import * as GiIcons from 'react-icons/gi';    // Game icons
import * as FaIcons from 'react-icons/fa'; 


const AboutUsHero = () => {
  const content = usePageContent("about");
    const back=false;
    
     const [isOpen, setIsOpen] = useState(false);
        const [isImgeOpen, setIsImgeOpen] = useState(false);
        const [imgSrc,setImgSrc] = useState("");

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
  return (
    <>
        <div data-reveal id="splineFlex" className="heroContainer">
      <div className="intro">
        <p>{content.intro !== undefined ? content.intro : <>
          Hey, I'm Manohar. I'm a{" "}
          <span
            className="highlighter"
            style={{ color: "var(--text-color1)", fontWeight: "500" }}
          >
            UX and Interface designer
          </span>{" "}
          based out of Bangalore, India.</>}
        </p>
        <p>{content.bio !== undefined ? content.bio : <>
          With six years of experience in the field, I've honed my skills in
          designing enterprise products, leading design teams, and building B2B
          applications on{" "}
          <span
            className="highlighter"
            style={{ color: "var(--text-color1)", fontWeight: "500" }}
          >
            SAP
          </span>
          . My expertise extends to a variety of industries, including
          manufacturing, ecommerce, and more.</>}
        </p>
      </div>
      <img
        style={{ width: "200px", height: "200px" }}
        src={content.avatar || handlight}
        alt="korean Love symbol"
      />
         

    </div>
    <div data-reveal className='location'>
                <h6 className='subTitle'>FROM WHERE</h6>
                <div className='location-row'>
                <div role="img" aria-label="Map Location:Vizag"  className='locationImg' style={content.map ? { backgroundImage: `url("${content.map}")` } : undefined}></div>

                <p style={{textAlign:'right'}}> {content.location ?? "Visakhapatnam, India"}</p>

                </div>
        </div> 
    
    </>

    
  );
};

export default AboutUsHero;
