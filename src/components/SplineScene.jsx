import Spline from "@splinetool/react-spline";
import { useRef, useEffect, useState } from "react";

const SplineScene = () => {
  const splineRef = useRef(null);
  const [theme, setTheme] = useState(document.documentElement.getAttribute("data-theme"));

  // Function to update bg color
  const updateBackground = () => {
    if (splineRef.current) {
      const scene = splineRef.current._scene;
      if (scene) {
        const isLight = theme === "light";
        if (isLight) {
          scene.bgColor.a = 1;
          scene.bgColor.b = 0.8947398361650485;
          scene.bgColor.g = 0.8947398361650485;
          scene.bgColor.r = 0.8947398361650485;
        } else {
          scene.bgColor.a = 1;
          scene.bgColor.b = 0.03529411764705882;
          scene.bgColor.g = 0.03529411764705882;
          scene.bgColor.r = 0.03529411764705882;
        }
      }
    }
  };

  useEffect(() => {
    updateBackground(); // Apply bg color when theme changes
  }, [theme]); // Rerun effect when theme state changes

  useEffect(() => {
    // Observer to detect theme changes
    const observer = new MutationObserver(() => {
      const newTheme = document.documentElement.getAttribute("data-theme");
      setTheme(newTheme); // Update state to trigger re-render
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect(); // Cleanup
  }, []);


  return (
    <div className=" w-screen h-screen overflow-hidden ">
    <div className="spline-scene inset-0" style={{height:"100vh",width:"100vw"}}>
      <Spline
        scene="https://prod.spline.design/SlKgAP5XxJQ1FzSp/scene.splinecode"
        onLoad={(spline) => {
          splineRef.current = spline;
        }}
      
      />
    </div>
    </div>
  );
};

export default SplineScene;