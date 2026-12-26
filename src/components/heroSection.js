import React, { useState } from "react";
import { usePageContent } from "../helper/pageContent";
import DesignWheel from "./DesignWheel";
import HeroButton from "./HeroButton";
import SecondaryButton from "./SecondaryButton";
import BottomDrawer from "./BottomDrawer";
import SubmitForm from "./submitForm";
import "../App.css";
import "../css/Home.css";
import "../css/Global.css";
import "./heroSection.css";

export default function HeroSection() {
  const content = usePageContent("home");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <div className="homepage-hero" style={{ color: "var(--text-color0)" }}>
      <div className="hero-background hero-background-dark" style={content.darkBackground ? { backgroundImage: `url("${content.darkBackground}")` } : undefined} aria-hidden="true" />
      <div className="hero-background hero-background-light" style={content.lightBackground ? { backgroundImage: `url("${content.lightBackground}")` } : undefined} aria-hidden="true" />
      <div className="hero-background hero-background-overlay" aria-hidden="true" />

      <div className="homepage-hero-copy">
        <h1 className="homepage-hero-title">
          <span>{content.eyebrow ?? "A Digital Designer"}</span>
          {content.heading ?? "Crafting Meaningful Experiences & Creating Seamless Interactions"}
        </h1>
        <div className="homepage-hero-actions">
          <a className="link" href="mailto:manoharmanu4444@gmail.com">
            <HeroButton>{content.contactLabel ?? "Get In Touch"}</HeroButton>
          </a>
          <SecondaryButton onClick={() => setIsDrawerOpen(true)}>{content.sayHiLabel ?? "Say Hi"}</SecondaryButton>
        </div>
      </div>

      <DesignWheel />

      <BottomDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)}>
        <SubmitForm handleClose={() => setIsDrawerOpen(false)} />
      </BottomDrawer>
    </div>
  );
}
