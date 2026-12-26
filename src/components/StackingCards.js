import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './../css/StackingCards.css';

const StackingCards = ({ projects }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [currentX, setCurrentX] = useState(0);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.clientX);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setCurrentX(e.clientX);
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    
    const diff = startX - currentX;
    if (Math.abs(diff) > 50) { // Threshold for swipe
      if (diff > 0 && activeIndex < projects.length - 1) {
        setActiveIndex(activeIndex + 1);
      } else if (diff < 0 && activeIndex > 0) {
        setActiveIndex(activeIndex - 1);
      }
    }
  };

  const getCardClass = (index) => {
    const diff = index - activeIndex;
    if (diff === 0) return 'active';
    if (diff === -1) return 'prev';
    if (diff === 1) return 'next';
    if (diff <= -2) return 'far-prev';
    if (diff >= 2) return 'far-next';
    return '';
  };

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div 
      className="stacking-cards-container"
      onMouseDown={handleMouseDown}
    >
      {projects.map((project, index) => (
        <div
          key={index}
          
        >
          <Link to={`/ProjectDetails/${project.project_Id}`} className="card-content">
            <div>
              <div>
                <p style={{ marginBottom: '1rem', fontSize: '1rem', color: 'var(--text-color3)' }}>
                  {project.Project_Duraction}
                </p>
                <h2>{project.project_Name}</h2>
              </div>
              <div className="card-tags">
                {project.Project_Tags.map((tag, tagIndex) => (
                  <span
                    key={tagIndex}
                    className="card-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <img
                src={project.Project_Image[0].url}
                alt={project.project_Name}
              />
            </div>
          </Link>
        </div>
      ))}
    </div>
  );
};

export default StackingCards; 