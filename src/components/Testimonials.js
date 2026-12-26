import React from "react";
import "../css/Testimonials.css";

export default function Testimonials({ elementData = [] }) {
  return <div className="endorsement-grid">
    {elementData.filter(Boolean).slice(0, 4).map((src, index) => (
      <figure className="endorsement-card" key={src + index}>
        <img src={src} alt={`Endorsement ${index + 1}`} loading="lazy" />
      </figure>
    ))}
  </div>;
}
