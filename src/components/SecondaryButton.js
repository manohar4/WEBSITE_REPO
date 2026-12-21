import React from "react";
import * as GiIcons from 'react-icons/gi';    // Game icons
import * as FaIcons from 'react-icons/fa'; 

const SecondaryButton = ({ children, onClick, className = "" }) => {
  return (
    <button 
      onClick={onClick} 
      className={`relative border-none bg-transparent p-0 cursor-pointer outline-offset-4 transition-all duration-250 user-select-none touch-manipulation active:translate-y-1 hover:brightness-110 ${className}`}
    >
      <span className="shadow absolute top-0 left-0 w-full h-full rounded-xl bg-black/25 will-change-transform translate-y-2 transition-transform duration-600 ease-[cubic-bezier(.3,.7,.4,1)] hover:translate-y-3 active:translate-y-1"></span>
      <span className="edge absolute top-0 left-0 w-full h-full rounded-xl bg-gradient-to-l from-[var(--text-color5)] via-[var(--text-color5)] to-[var(--text-color5)]"></span>
      <span className="front relative block px-6 py-2 rounded-xl text-[var(--bg-color1)] text-lg bg-[var(--text-color1)] will-change-transform -translate-y-1 transition-transform duration-600 ease-[cubic-bezier(.3,.7,.4,1)] hover:-translate-y-2 active:-translate-y-0.5">
      <GiIcons.GiHand  className="backIcon inline-block mr-2" style={{ color: 'var(--bg-color0)' }} />
        {children}
      </span>
    </button>
  );
};

export default SecondaryButton;