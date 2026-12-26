import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { HiSun } from "react-icons/hi";
import { PiMoonStarsFill } from "react-icons/pi";
import { SideBarData } from "./SideBarData";
import LogoAvatar from "../assets/logoAvatar.png";
import "./siteNavigation.css";

const shortLabels = {
  Home: "Home",
  Works: "Works",
  Writings: "Write",
  "Little Things": "Little",
  "About Me": "About",
};

function sectionForPath(path) {
  const section = path.split("/")[1]?.toLowerCase() || "";
  if (section === "projectdetails" || section === "works") return "Works";
  if (section === "writingdetails" || section === "writings") return "Writings";
  if (section === "littlethings") return "Little Things";
  if (section === "otheractivities" || section === "designlibrary") return "About Me";
  return "Home";
}

export default function Navbar() {
  const { pathname } = useLocation();
  const section = sectionForPath(pathname);
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === "light");
  const [scrolled, setScrolled] = useState(() => window.scrollY > 12);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);

  function toggleTheme() {
    const next = !light;
    document.documentElement.dataset.theme = next ? "light" : "dark";
    setLight(next);
  }

  return <>
    <header className={`site-header${section === "Home" && !scrolled ? " site-header-over-hero" : ""}`}>
      <div className="site-header-inner">
        <Link to="/" className="site-brand">
          <img src={LogoAvatar} alt="" />
          <span>{section === "Home" ? "Manohar Manu" : section}</span>
        </Link>
      </div>
    </header>
    <div className="site-nav-wrap">
      <nav className="site-nav" aria-label="Main navigation">
        {SideBarData.map(item => <NavLink key={item.path} to={item.path}
          className={section === item.title ? "site-nav-link selected" : "site-nav-link"}
          aria-label={item.title}
          aria-current={section === item.title ? "page" : undefined}>
          {item.icon}
          <span className="site-nav-label-full">{item.title}</span>
          <span className="site-nav-label-short">{shortLabels[item.title]}</span>
        </NavLink>)}
      </nav>
      <button type="button" className="site-theme-toggle" onClick={toggleTheme}
        aria-label={light ? "Switch to dark theme" : "Switch to light theme"}>
        {light ? <PiMoonStarsFill /> : <HiSun />}
      </button>
    </div>
  </>;
}
