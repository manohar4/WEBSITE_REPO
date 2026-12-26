import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Draggable, Flip);

const Imagescroll = ({ images }) => {
  const wheelRef = useRef(null);
  const headerRef = useRef(null);
  const [currentCard, setCurrentCard] = useState(null);
  const cardSizes = useRef([]);

  useEffect(() => {
    const updateWheelSize = () => {
      if (!wheelRef.current) return;

      const viewportWidth = window.innerWidth;
      const wheelSize = viewportWidth * 3; // Wheel is 3x viewport width
      const radius = wheelSize / 2;
      const center = radius;
      const slice = 360 / images.length;
      const DEG2RAD = Math.PI / 180;
      const gap = 8; // Fixed 8px gap between images
      const cards = gsap.utils.toArray(".wheel__card");

      // Calculate width dynamically based on image aspect ratio
      cardSizes.current = cards.map((card, i) => {
        const img = card.querySelector("img");
        const imgWidth = (img.naturalWidth / img.naturalHeight) * 600; // Maintain aspect ratio
        return { width: imgWidth, height: 600 };
      });

      // Set wheel size
      gsap.set(wheelRef.current, {
        width: wheelSize,
        height: wheelSize,
      });

      // Position images with spacing
      gsap.set(cards, {
        x: (i) => center + (radius - cardSizes.current[i].width / 2 - gap) * Math.sin(i * slice * DEG2RAD),
        y: (i) => center - (radius - cardSizes.current[i].width / 2 - gap) * Math.cos(i * slice * DEG2RAD),
        rotation: (i) => i * slice,
        xPercent: -50,
        yPercent: -50,
        width: (i) => cardSizes.current[i].width,
        height: 600, // Fixed height
      });
      gsap.set(".wheel__card", { height: 600, width: "auto" });

      Draggable.create(wheelRef.current, {
        allowContextMenu: true,
        type: "rotation",
        trigger: wheelRef.current,
        inertia: true,
        snap: {
          rotation: gsap.utils.snap(360 / images.length),
        },
      });

      gsap.to(wheelRef.current, {
        rotation: -360,
        ease: "none",
        duration: images.length,
      });
    };

    updateWheelSize();
    window.addEventListener("resize", updateWheelSize);

    return () => {
      window.removeEventListener("resize", updateWheelSize);
    };
  }, [images.length]);

  const closeCurrentCard = () => {
    if (currentCard) {
      let img = headerRef.current.querySelector("img");
      let state = Flip.getState(img);
      currentCard.appendChild(img);
      Flip.from(state, { ease: "power1.inOut", scale: true });
      setCurrentCard(null);
    }
  };

  const onClickCard = (e) => {
    let card = e.target.closest(".wheel__card");
    let image = card.querySelector("img");
    if (card !== currentCard) {
      closeCurrentCard();
      setCurrentCard(card);
      let state = Flip.getState(image);
      headerRef.current.appendChild(image);
      Flip.from(state, { duration: 0.6, scale: true, ease: "power1.inOut" });
    } else {
      closeCurrentCard();
    }
  };

  return (
    <div className="w-screen h-[600vh] bg-gray-900 text-white overflow-hidden">
      <div ref={headerRef} className="fixed top-0 left-0 w-full h-[60vh] flex items-center justify-center cursor-pointer"></div>
      <section className="fixed bottom-0 w-full h-[22vh]">
        <div ref={wheelRef} className="absolute top-0 left-1/2 transform -translate-x-1/2 flex items-center justify-center">
          {images.map((image, i) => (
            <div key={i} className="absolute top-0 left-0 cursor-pointer wheel__card" onClick={onClickCard} style={{ height: 600 }}>
              <img src={image} alt={`Slide ${i}`} className="h-[600px] w-auto pointer-events-none absolute will-change-transform" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Imagescroll;