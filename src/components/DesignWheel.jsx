import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useTransform } from "framer-motion";
import runningCat from "../assets/runningCat/run-loop.webp";
import "./designWheel.css";
import { usePageContent } from "../helper/pageContent";
import { defaultHeroCarouselImages } from "./heroCarouselAssets";
const wrap = (n, length) => ((n % length) + length) % length;
const cardWidth = 225;
const cardHeight = 325;

// Project the four corners of a rectangular image onto a slice of the arc.
function projection(quad) {
  const source = [[0, 0], [cardWidth, 0], [cardWidth, cardHeight], [0, cardHeight]];
  const rows = [];
  source.forEach(([x, y], i) => {
    const [u, v] = quad[i];
    rows.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    rows.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  });
  for (let col = 0; col < 8; col++) {
    let pivot = col;
    for (let row = col + 1; row < 8; row++) {
      if (Math.abs(rows[row][col]) > Math.abs(rows[pivot][col])) pivot = row;
    }
    [rows[col], rows[pivot]] = [rows[pivot], rows[col]];
    const divisor = rows[col][col];
    for (let j = col; j <= 8; j++) rows[col][j] /= divisor;
    for (let row = 0; row < 8; row++) {
      if (row === col) continue;
      const factor = rows[row][col];
      for (let j = col; j <= 8; j++) rows[row][j] -= factor * rows[col][j];
    }
  }
  const [a, b, c, d, e, f, g, h] = rows.map((row) => row[8]);
  return `matrix3d(${a},${d},0,${g},${b},${e},0,${h},0,0,1,0,${c},${f},0,1)`;
}

function geometry(width) {
  const mobile = width < 600;
  const radius = width * 2.8125;
  const depth = width * (mobile ? 0.25 : 0.132);
  const step = mobile ? 0.125 : 0.0545;
  const top = mobile ? 42 : 60;
  const point = (r, angle) => [
    width / 2 + r * Math.sin(angle),
    top + radius - r * Math.cos(angle),
  ];
  return { radius, depth, step, top, point, height: top + depth + width * 0.05 + 18 };
}

// Allocate angular space from each image's aspect ratio at a common radial height.
function layoutCards(shape, imageRatios) {
  const midRadius = shape.radius - shape.depth / 2;
  let span = 0;
  const cards = imageRatios.map((ratio, index) => {
    const half = Math.asin(Math.min(0.95, ratio * shape.depth / (2 * midRadius)));
    const center = span + half;
    span += half * 2 + shape.step * 0.09;
    return { index, center, half };
  });
  return { cards, span };
}

function CarouselCard({ card, span, phase, shape, onOpen, title, image }) {
  const { radius, depth, step, point } = shape;
  const { index, center, half } = card;
  const angle = useTransform(phase, (p) => wrap(center - p * step + span / 2, span) - span / 2);
  const transform = useTransform(angle, (a) => {
    // Keep off-screen projections well-conditioned while the carousel loops.
    const safe = Math.max(-0.4, Math.min(0.4, a));
    return projection([
      point(radius, safe - half), point(radius, safe + half),
      point(radius - depth, safe + half), point(radius - depth, safe - half),
    ]);
  });
  const visibility = useTransform(angle, (a) =>
    Math.abs(a) < Math.asin(0.5 / 2.8125) + half ? "visible" : "hidden"
  );
  // Bow both image edges along the wheel's arc. A small emphasis keeps the
  // curvature visible at normal screen sizes.
  const edgeBow = Math.min(20, radius * (1 - Math.cos(half)) / depth * cardHeight);
  const innerBow = edgeBow * (radius - depth) / radius;
  const curvedOutline = `path("M 4 ${edgeBow} Q ${cardWidth / 2} ${-edgeBow} ${cardWidth - 4} ${edgeBow}
    Q ${cardWidth} ${edgeBow + 1} ${cardWidth} ${edgeBow + 5}
    L ${cardWidth} ${cardHeight - 4} Q ${cardWidth} ${cardHeight} ${cardWidth - 4} ${cardHeight}
    Q ${cardWidth / 2} ${cardHeight - 2 * innerBow} 4 ${cardHeight}
    Q 0 ${cardHeight} 0 ${cardHeight - 4} L 0 ${edgeBow + 5}
    Q 0 ${edgeBow + 1} 4 ${edgeBow} Z")`.replace(/\s+/g, " ");
  return <motion.button className="design-carousel-card" type="button"
    style={{ transform, visibility, clipPath: curvedOutline }} onClick={() => onOpen(index)}
    aria-label={`View ${title || "design preview"}`}>
    <img src={image} alt="" draggable="false" />
  </motion.button>;
}

function MobileCarousel({ images, titles, onOpen, reduced }) {
  const track = useRef(null);
  const trackId = useId();
  const [index, setIndex] = useState(0);
  const active = Math.min(index, images.length - 1);

  const centerOf = (element) => element.offsetLeft + element.offsetWidth / 2;

  function updateActive() {
    const element = track.current;
    const center = element.scrollLeft + element.clientWidth / 2;
    let nearest = 0;
    let distance = Infinity;
    Array.from(element.children).forEach((slide, i) => {
      const nextDistance = Math.abs(centerOf(slide) - center);
      if (nextDistance < distance) {
        nearest = i;
        distance = nextDistance;
      }
    });
    setIndex(nearest);
  }

  function move(direction) {
    const element = track.current;
    const slide = element.children[active + direction];
    if (!slide) return;
    element.scrollTo({
      left: centerOf(slide) - element.clientWidth / 2,
      behavior: reduced ? "auto" : "smooth",
    });
  }

  if (!images.length) return null;
  return <div className="design-carousel-mobile">
    <div className="design-carousel-track" id={trackId} ref={track} onScroll={updateActive}>
      {images.map((image, i) => (
        <button key={`${i}-${image}`} className="design-carousel-slide" type="button"
          aria-label={`View ${titles[i]}, slide ${i + 1} of ${images.length}`}
          onClick={() => onOpen(i)}>
          <img src={image} alt="" loading={i < 2 ? "eager" : "lazy"} draggable="false" />
        </button>
      ))}
    </div>
    <div className="design-carousel-mobile-controls">
      {images.length > 1 && <button type="button" aria-label="Previous slide" aria-controls={trackId}
        onClick={() => move(-1)} disabled={active === 0}>←</button>}
      <div className="design-carousel-mobile-caption" aria-live="polite" aria-atomic="true">
        <strong>{titles[active]}</strong>
        {images.length > 1 && <span>{active + 1} / {images.length}</span>}
      </div>
      {images.length > 1 && <button type="button" aria-label="Next slide" aria-controls={trackId}
        onClick={() => move(1)} disabled={active === images.length - 1}>→</button>}
    </div>
  </div>;
}

export default function DesignWheel() {
  const homeContent = usePageContent("home");
  const carouselImages = Array.isArray(homeContent.carouselImages)
    ? homeContent.carouselImages.filter(image => image?.url)
    : defaultHeroCarouselImages;
  const titles = carouselImages.map(image => image.title || image.filename || "Design preview");
  const images = carouselImages.map(image => image.url);
  const imageRatios = carouselImages.map(image => image.ratio || 1.5);
  const stage = useRef(null);
  const dialog = useRef(null);
  const phase = useMotionValue(0);
  const [width, setWidth] = useState(800);
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 600px)").matches);
  const [reduced, setReduced] = useState(false);
  const [selected, setSelected] = useState(null);
  const shape = useMemo(() => geometry(width), [width]);
  const layout = useMemo(() => layoutCards(shape, imageRatios), [shape, imageRatios]);
  const catSize = Math.min(72, Math.max(42, width * 0.045));
  // Wrap only after the entire cat has passed the clipped stage edge.
  const travelAngle = Math.asin((width / 2 + catSize * 0.65) / shape.radius);
  const travelPeriod = (2 * travelAngle) / shape.step;
  const catAngle = useTransform(phase, (p) =>
    (wrap(p, travelPeriod) / travelPeriod * 2 - 1) * travelAngle
  );
  const catX = useTransform(catAngle, (a) => shape.point(shape.radius, a)[0] - catSize / 2);
  const catY = useTransform(catAngle, (a) => shape.point(shape.radius, a)[1] - catSize * 0.8 + 4);
  const catRotate = useTransform(catAngle, (a) => a * 180 / Math.PI);

  useEffect(() => {
    const element = stage.current;
    const measure = () => {
      if (element.clientWidth) setWidth(element.clientWidth);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    const smallScreen = window.matchMedia("(max-width: 600px)");
    const updateMobile = () => setMobile(smallScreen.matches);
    updateMobile();
    smallScreen.addEventListener("change", updateMobile);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
      smallScreen.removeEventListener("change", updateMobile);
    };
  }, []);

  useEffect(() => {
    if (mobile || reduced || !images.length) return;
    let request, previous;
    const tick = (time) => {
      const delta = previous === undefined ? 0 : Math.min(time - previous, 50);
      previous = time;
      if (!document.hidden) {
        const next = phase.get() + delta / 3000;
        phase.set(next);
      }
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [mobile, reduced, phase, images.length]);

  useEffect(() => {
    if (selected !== null && !dialog.current.open) dialog.current.showModal();
  }, [selected]);

  const changeSelection = (direction) => setSelected((i) => wrap(i + direction, images.length));

  return <section className="design-carousel" aria-label="Design work carousel">
    <div className="design-carousel-stage" ref={stage} style={{ height: shape.height }}>
      {!mobile && <>
      {layout.cards.map((card) => <CarouselCard key={`${card.index}-${images[card.index]}`} card={card} span={layout.span}
        phase={phase} shape={shape} onOpen={setSelected} title={titles[card.index]} image={images[card.index]} />)}
      {!reduced && <motion.img className="design-carousel-cat" src={runningCat} alt="" aria-hidden="true"
        style={{ width: catSize, height: catSize * 0.8, x: catX, y: catY, rotate: catRotate }} />}
      </>}
    </div>
    {mobile && <MobileCarousel images={images} titles={titles} onOpen={setSelected} reduced={reduced} />}
    <dialog ref={dialog} className="design-carousel-dialog" aria-label="Design preview" onClose={() => setSelected(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") changeSelection(1);
        if (e.key === "ArrowLeft") changeSelection(-1);
      }}>
      {selected !== null && images[selected] && <>
        <header><strong>{titles[selected] || "Design preview"}</strong>
          <button type="button" onClick={() => dialog.current.close()} aria-label="Close preview">✕</button></header>
        <img src={images[selected]} alt={titles[selected] || "Design preview"} />
        <footer>
          <button type="button" onClick={() => changeSelection(-1)}>← Previous</button>
          <Link to="/Works" onClick={() => dialog.current.close()}>Explore works ↗</Link>
          <button type="button" onClick={() => changeSelection(1)}>Next →</button>
        </footer>
      </>}
    </dialog>
  </section>;
}
