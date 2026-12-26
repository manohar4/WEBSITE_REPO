import React from "react";
import { Link } from "react-router-dom";
import { TiArrowBack } from "react-icons/ti";
import "../App.css";

export default function Header({ back, backTo, headerTitle, bgColor }) {
  return (
    <>
      {back && (
        <Link to={backTo} className="fillBtn" style={{ width: "fit-content", margin: "0 0 1rem", padding: "0.5rem 0.8rem", borderRadius: "2rem", textDecoration: "none" }}>
          <TiArrowBack className="backIcon" style={{ color: "var(--text-color0)" }} aria-hidden="true" />
          Back
        </Link>
      )}
      <div id="headerID" className="HeaderFixed position-sticky" style={{ backgroundColor: bgColor }}>
        {headerTitle}
      </div>
    </>
  );
}
