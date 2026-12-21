import React, {useEffect,useState } from 'react'
import {Link} from 'react-router-dom'
import '../App.css'
import { TiArrowBack } from 'react-icons/ti'

export default function Header(props) {

    var [smallerDeviceCheck, setSmallerDeviceCheck] = useState(true);

    useEffect(()=>{
        if(window.innerWidth<1024){
            setSmallerDeviceCheck= true;
        }
        else{
            setSmallerDeviceCheck = false;
        }

        }
         // eslint-disable-next-line
    ,[]);

   

    window.addEventListener("scroll",()=>{
        var header = document.querySelector("#headerID");
        // if(smallerDeviceCheck){
        //     if(window.scrollY>104){

        //         header.classList.remove("HeaderFixed");
        //         header.classList.add("HeaderSticky");
        //     }
        //     else if(window.scrollY===0){
        //         header.classList.remove("HeaderSticky");
        //         header.classList.add("HeaderFixed");
        //     }

        // }
        
    })
   

// var smallerDeviceCheck;
//     if(window.innerWidth<1024){
//         smallerDeviceCheck= true;
        
//     }
//     else{
//         smallerDeviceCheck= false;
//     }

    return (
        <>
        {props.back && (
            <Link
                to={props.backTo}
                className="fillBtn"
                style={{ width: "fit-content", margin: "0 0 1rem", padding: "0.5rem 0.8rem", borderRadius: "2rem", textDecoration: "none" }}
            >
                <TiArrowBack className="backIcon" style={{ color: "var(--text-color0)" }} aria-hidden="true" />
                Back
            </Link>
        )}
        <div id="headerID" className='HeaderFixed position-sticky' style={{backgroundColor:props.bgColor}}>
            {props.headerTitle}
        </div>
        
          
        </>
      )
  
}

