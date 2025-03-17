
import React, { useEffect, useState } from 'react'
import handlight from "../assets/handsLight.png"; // Adjust path if needed
import * as GiIcons from 'react-icons/gi';    // Game icons
import * as FaIcons from 'react-icons/fa'; 
import SubmitFrom from '../components/submitForm';   // Font Awesome icons

const AboutUsHero = () => {
    const back=false;
    
     const [isOpen, setIsOpen] = useState(false);
        const [isImgeOpen, setIsImgeOpen] = useState(false);
        const [imgSrc,setImgSrc] = useState("");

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
        <div data-aos="fade-up" id="splineFlex" className="heroContainer">
      <div className="intro">
        <p>
          Hey, I'm Manohar. I'm a{" "}
          <span
            className="highlighter"
            style={{ color: "var(--text-color1)", fontWeight: "500" }}
          >
            UX and Interface designer
          </span>{" "}
          based out of Bangalore, India.
        </p>
        <p>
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
          manufacturing, ecommerce, and more.
        </p>
      </div>
      <img
        style={{ width: "200px", height: "200px" }}
        src={handlight}
        alt="korean Love symbol"
      />
         

    </div>
    <div data-aos="fade-up" style={{display:"flex",gap:"1rem",marginTop:"1rem", marginBottom:"8rem"}}>
                         <a rel="noreferrer" className='link' href="mailto:manoharmanu4444@gmail.com" target="_blank">
                            <button  style={{margin:"0rem",padding:"0.5rem 0.8rem",borderRadius:"2rem"}} className='fillBtn'> <FaIcons.FaHandshake className='backIcon' style={{color:'var( --text-color0)'}}/>Get In Touch</button>
                        </a>
                        <button style={{margin:"0",padding:"0.5rem 0.8rem",borderRadius:"2rem"}} className='primaryBtn'   onClick={togglePopup} >  <GiIcons.GiHand className='backIcon' style={{color:'var( --text-color0)'}}/>Say Hello</button>
                        
                </div>
                {isOpen && <SubmitFrom handleClose={togglePopup}/>}

    </>

    
  );
};

export default AboutUsHero;