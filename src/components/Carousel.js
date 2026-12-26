import React, { useRef, useState } from "react";
import "./Carousel.css";
import { FaArrowAltCircleLeft, FaArrowAltCircleRight } from "react-icons/fa";

// Content galleries use the images supplied by their parent page.
export default function Carousel({ elementData = [], elementWidth = "100%", elementHeight = "auto" }) {
  const images = (Array.isArray(elementData) ? elementData : [])
    .map(item => typeof item === "string"
      ? { url: item, caption: "" }
      : { url: item?.elementUrl || item?.url, caption: item?.elementCaption || "" })
    .filter(item => item.url);
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState({});
  const dialog = useRef(null);
  const currentIndex = images.length ? index % images.length : 0;
  const current = images[currentIndex];

  const move = direction => {
    setIndex(previous => (previous + direction + images.length) % images.length);
  };

  if (!current) return <p role="status">No images are available right now.</p>;

  const markFailed = () => setFailed(previous => ({ ...previous, [current.url]: true }));
  const image = failed[current.url] ? (
    <span role="status">Unable to load image.</span>
  ) : (
    <img src={current.url} alt={current.caption || `Artwork ${currentIndex + 1}`}
      loading="lazy" onError={markFailed} />
  );

  return (
    <section className="content-gallery" aria-label="Image gallery" style={{ width: elementWidth }}>
      <figure>
        <div className="content-gallery-frame" style={{ height: elementHeight }}>
          {failed[current.url] ? image : (
            <button type="button" className="content-gallery-open" onClick={() => dialog.current?.showModal()}
              aria-label="Enlarge image">
              {image}
            </button>
          )}
        </div>
      </figure>
      {images.length > 1 && (
        <div className="content-gallery-controls">
          <button type="button" onClick={() => move(-1)} aria-label="Previous image"><FaArrowAltCircleLeft aria-hidden="true" /> Previous</button>
          <span aria-live="polite">{currentIndex + 1} / {images.length}</span>
          <button type="button" onClick={() => move(1)} aria-label="Next image">Next <FaArrowAltCircleRight aria-hidden="true" /></button>
        </div>
      )}
      <dialog ref={dialog} className="content-gallery-dialog" aria-label="Enlarged image"
        onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
        <button type="button" className="content-gallery-close" onClick={() => dialog.current.close()}>Close ✕</button>
        {image}
      </dialog>
    </section>
  );
}
