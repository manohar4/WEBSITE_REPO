import React from "react";
import { motion } from "framer-motion";
import FollowMeBtn from "../assets/socialMedia/Follow Me.png";
import LinkedInBtn from "../assets/socialMedia/Linkedin.png";
import DribbbleBtn from "../assets/socialMedia/Dribbble.png";
import XBtn from "../assets/socialMedia/X.png";
import BehanceBtn from "../assets/socialMedia/Behance.png";
import EmailBtn from "../assets/socialMedia/Email.png";
import clickSound from "../assets/switch30.ogg";

const socialLinks = [
  { label: "LinkedIn", image: LinkedInBtn, href: "https://www.linkedin.com/in/manoharmanu4444/" },
  { label: "Dribbble", image: DribbbleBtn, href: "https://dribbble.com/manoharmanu" },
  { label: "Behance", image: BehanceBtn, href: "https://www.behance.net/manoharmande31" },
  { label: "X", image: XBtn, href: "https://twitter.com/manoharmanu4444" },
  { label: "Email Me", image: EmailBtn, href: "mailto:manoharmanu4444@gmail.com" },
];

function playSound() {
  const audio = new Audio(clickSound);
  audio.volume = 0.3;
  audio.play().catch(() => {});
}

function SocialKey({ item, wide = false }) {
  return <motion.a href={item.href} aria-label={item.label}
    target={item.href.startsWith("https:") ? "_blank" : undefined}
    rel={item.href.startsWith("https:") ? "noreferrer" : undefined}
    whileTap={{ scale: 0.95 }} onClick={playSound}
    className={wide ? "block flex-1" : "block"}>
    <img src={item.image} alt="" className="block h-20 w-auto cursor-pointer" />
  </motion.a>;
}

export default function FollowMe() {
  return <div className="bg-[#1C1C1C] p-[2px] rounded-[8px] shadow-2xl inline-block border-[#484848] border h-fit">
    <div className="flex gap-[2px] mb-[2px]">
      <motion.img whileTap={{ scale: 0.95 }} className="h-20 w-auto"
        src={FollowMeBtn} alt="Follow Me" />
      {socialLinks.slice(0, 3).map(item => <SocialKey key={item.label} item={item} />)}
    </div>
    <div className="flex gap-[2px]">
      <SocialKey item={socialLinks[3]} />
      <SocialKey item={socialLinks[4]} wide />
    </div>
  </div>;
}
