import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useTransform } from "framer-motion";
import runningCat from "../assets/runningCat/run-loop.webp";
import "./designWheel.css";
import imageSizes from "./heroImageSizes.json";

const assets = require.context("../assets/heroImages", false, /\.(png|jpe?g|svg)$/i);
// Exclude phone screens, mobile wireframes and mobile app mockups from this carousel.
const mobileImages = new Set(["13 Pro - 1.png", "8.jpg", "8.png", "Banking.png", "Dribbble Shot HD - 1.png", "Dribbble Shot HD.png", "For website.png", "Home-2.png", "Home-5.png", "Home.png", "Intro-6.png", "Intro.png", "Now Playing.png", "Queue.png", "Splash Screen - 2 – 29.png", "userlmn_01960bae78e582eeaf22f7060c0e4720.png", "userlmn_13e0253c1f8a128df3caf36630cedb5e.png", "userlmn_5441a1feb5e3c786a328dcca4432b721.png", "userlmn_5cde6b1beb27a8f6028ff09bff638ea4.png", "userlmn_82db11ae0c8bf308036ac9edb85b0d1d.png", "userlmn_af49a4d1c01c296a1c7938e976652938.png", "userlmn_efc0721fc01dcc8da54af3e1f8f937aa.png"]);
const allImageKeys = assets.keys().sort();
const imageKeys = allImageKeys.filter((key) => {
  const name = key.replace(/^\.\//, "");
  const size = imageSizes[name];
  return !mobileImages.has(name) && (!size || size[0] >= size[1]);
});
const images = imageKeys.map((key) => assets(key));
const imageRatios = imageKeys.map((key) => {
  const size = imageSizes[key.replace(/^\.\//, "")];
  return size ? size[0] / size[1] : 1.5;
});
const originalTitles = ["Mobile dashboard", "Project workspace", "Payment confirmation", "Subscription form", "Mobile wireframes", "Finance app screens", "Analytics dashboard", "Media browsing", "Music player", "Mobile learning", "Loan application", "Project tracking", "Shopping feed", "Mobile form", "Shopping collection", "Onboarding confirmation", "Editorial onboarding", "Music player screen", "Playlist screen", "Storyboard", "Map exploration", "User persona", "Model builder", "Workflow canvas", "Prediction tool", "Learning app mockup", "FitBites", "Workflow builder", "Project workspace", "User persona", "Media app mockup", "Finance app mockup", "Music app mockup", "Storyboard", "Analytics dashboard", "Mobile wireframes", "Project tracking", "Payment confirmation", "Loan application", "Shopping app"];
const titledKeys = allImageKeys.filter((key) => !/\.jpe?g$/i.test(key));
const titles = imageKeys.map((key) => originalTitles[titledKeys.indexOf(key)] || "Design preview");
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
function layoutCards(shape) {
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

function CarouselCard({ card, span, phase, shape, onOpen }) {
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
    aria-label={`View ${titles[index] || "design preview"}`}>
    <img src={images[index]} alt="" draggable="false" />
  </motion.button>;
}

export default function DesignWheel() {
  const stage = useRef(null);
  const dialog = useRef(null);
  const phase = useMotionValue(0);
  const [width, setWidth] = useState(800);
  const [reduced, setReduced] = useState(false);
  const [selected, setSelected] = useState(null);
  const shape = useMemo(() => geometry(width), [width]);
  const layout = useMemo(() => layoutCards(shape), [shape]);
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
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => { observer.disconnect(); media.removeEventListener("change", update); };
  }, []);

  useEffect(() => {
    if (reduced || !images.length) return;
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
  }, [reduced, phase]);

  useEffect(() => {
    if (selected !== null && !dialog.current.open) dialog.current.showModal();
  }, [selected]);

  const changeSelection = (direction) => setSelected((i) => wrap(i + direction, images.length));

  return <section className="design-carousel" aria-label="Design work carousel">
    <div className="design-carousel-stage" ref={stage} style={{ height: shape.height }}>
      {layout.cards.map((card) => <CarouselCard key={card.index} card={card} span={layout.span}
        phase={phase} shape={shape} onOpen={setSelected} />)}
      {!reduced && <motion.img className="design-carousel-cat" src={runningCat} alt="" aria-hidden="true"
        style={{ width: catSize, height: catSize * 0.8, x: catX, y: catY, rotate: catRotate }} />}
    </div>
    <dialog ref={dialog} className="design-carousel-dialog" onClose={() => setSelected(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") changeSelection(1);
        if (e.key === "ArrowLeft") changeSelection(-1);
      }}>
      {selected !== null && <>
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
