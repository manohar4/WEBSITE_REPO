/* eslint-disable */
import { useState, useEffect, useRef } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import cx from "classnames";

const slides = [
  "https://media-hosting.imagekit.io//ff964d9a43f44c74/userlmn_5441a1feb5e3c786a328dcca4432b721.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=SNh8NXxihoJ1PxpUutRRvuPlJuUiYHyMusRcGmTlOowQ9Rzc4OYPETmoqiVAtkTzz-4kwNIET740itC8kYbtKu9yOZ-B-OyW2S1i092oRzCzHt9QBJDrCJ0mkynsaQ5Q7Xrn8I9~kzfaPO2OfCFimB9tRLKxmE0QNgDpmnRCE1ZBQg5Gf0RxbB~C1bKJV6-23dfpXIzLSTZJ87Ty5NnxJryNRGGRn9dcGqlwAW8emWhis9uvwQPKgMgY3WCDHHo8~eJmXcAHBYflqo73OaW27PpApDe3lPPf1kqaL3E3NMM~5vY-pdWtRFX13zk0sIsKMgb9F7-A-vu7RPFvB9OkHQ__",
  "https://media-hosting.imagekit.io//97a9fd3a128d4524/userlmn_01960bae78e582eeaf22f7060c0e4720.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=kUOxKP9u5hDkMCi1OzWC~lcWaVRbPXNxdC-C82VAIeHg-DebuE3vZIoVj44Jkb-BWiQOAbekMiwKZEAADsJ6wslx8a8Q4oUtTvCtPrC-MkAMzsz0deRiArxOcCzDC7in3qu2q-wHyDGVESUhcUhChrxT8O2bFNr3hXZ0lbiDjcVt5Icc1fSpxMUfqINeYGgiSL1CjuHYBU8w~5BQUvVXzcArXtLw3PUSDRyaWSy6nufr1K9pUond-AoQXR9XPxY2K3qQxLvETWTqJ8DPbGlFSfOuL1xYgtzab5kdxVAdBxGDSzceh~NQkN6p51Jq0LXdlobRhE4BuH2JUrmoZ9-WYA__",
  "https://media-hosting.imagekit.io//2ca0640b85644d9b/userlmn_8cce2d846e0eaedc8c98dbdb004c16f1.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=LtgwvrvdSYxQBp54IshX0c7EA6ZUTme51T1yTr07jfM~16zC8kgLbjihaAQuyh~cNiswSyehx-QmZUVFNGMSbf5NbZARmYzyuF9qCg9~7oeMiaTwFspG1QK4ZWpB0fY1p09ceLg9Gqc9QMbsFs8V2N0x2aHWnsqUyMoWgPPVv6TSMXHruNSU~D2Km3-j4wp3BpEqwmXCONAiJ1XCPqJILmpR0MtbiXu20Mh1x9hcdtX7US7Y3JbQ~jXZXgUB6QrPQTlgJqg8XsHzSwBdERMDFuIucwmr3UrhG3~C6k~qOpJZQBeSVG1Omwn9CzUmUkhZTBjkaxn6nv7IGgyPQ4UJZA__",
  "https://media-hosting.imagekit.io//bbf30757b0d5496f/userlmn_5cde6b1beb27a8f6028ff09bff638ea4.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=dEDS9Gy18j80n46aWJpJ-csBi2WYfEqMOQzZ4uqCoupf~rOfDkdoJKByd70bAMIGLumBJPbF0ZZmjKfj6OPpcxAJbDbBzW8iteLEWIGb0YOtHtKuoxDqfLNa9xn7orvsqBuY1r96BB3H1HyA8NLlFVR31gGH219cg~mhGkqwXLXSHpd1G3En~pbqrFxsrCEvQ8DCrumb0PgXca0-uxFGoaVEpCKKTH4JTg~k21uex8qJwW6nBYTk1RbjIQNn77qOXzTl8-NMWdZgIJi4cMtDXj2rk31c63Z26Te8n~RgX2HYwnRPmpRFG1Y~HVVVSb6aqAfGzhBkTr1hEGQTq7rbEA__",
  "https://media-hosting.imagekit.io//5027219143414480/userlmn_82db11ae0c8bf308036ac9edb85b0d1d.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=ZlxHCLopXZ~yN3ZHD~SJ2A8j61laoHpw-IxsASfsH-6aLOyEK4bOd-esrmvJVkQNbvKfsrFPo4IJAriq~PuNNH8SFzOFQt6cZ~lOpzDEb4TS2RpTttqlIvR4u3FvwZXU8aTKSrJyXW2lSeIx2POClrn23ThYjIYbDLM2DaNDxKMSHmrWuPi7YE5JKOIZOKHT8MMfxq9NF5tp~O2WMNpb0Oh9fGnsOucoNSvBDlXSLeGVjxxhDfbPHE18yg6hAm2GhwPg08bvkBZ~VKUppj2auVsP-EGUzvlZfegfwl2bnV0IdqvdxyJjz6lVxZxgSvuEUxZkQZB5-fWQGEZ73R7gRQ__",
  "https://media-hosting.imagekit.io//75f860fe3c9d439e/userlmn_afddac76c0c5fcce035864a7e56f6b97.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=GX8hEqjh3mbnc1veA7OHH7r2oIeszwixBlD4SpsWKctWNr5Zz-RYvs9ns0vBSbCLe-qzsvxjVIODj2dTXa3AAVIS2LD-iWmt3YScyX74ys0As39oFNAAznqFDVF6uXT7-jB-xEnSbAv5DA1e7-Hkkk7zQxR5QowO7fZr-2XZlGSbaIbWQnHazHTIs8qzxw~Qy4NYMvEPGY2QwD7akJTZGVO5FW7bIyJrEc84IagTFaQnkZ3dChXp064QCShU0ODw3U9kvvU9WBvEGatIImfNcJiXJIiAfnU~aXSzgLLrN1KU5rN1L-wsy4d~cjgQmLxNNmkoBUnYsj56w7DiGOcNyg__",
  "https://media-hosting.imagekit.io//fc0838252975431c/userlmn_8cde22ae7f6f059de2b768d3e8015870.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=JW4E7ZvzE14vpDujUcGXsD9MIJPjn2Cb14Uwj~P9Fg3DFOr3ljJLIsKBEOTqGPDYacUQOVOMROyCO-NLUIe7j4T63u4PsvzCESVUEgPGLNYig2zzZCM3JBeKzCLABoCeq-c8miHhK6nRD0g5hLXpdypvvOEbniAi~KffsZlUwiTzVP4DNe-ex53iN7cTS9TPN~tKOTssiC9mwheOv5x6Kijnuf~lx88C~kTEL7VuZ2sviWVNqhe0am3HbyDVTAz-7uOHlOEedm-V5Z86ywG6--qAeftABtSplhWLZPKZN14PXcg4dd5lAAsTBntM-s3wP4wIT2WT1meG~~lKc1MFkA__",
  "https://media-hosting.imagekit.io//790ecefe8dd541c5/userlmn_c647693ba60f5ceca0a97f6cf17675c8.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=UarMCSaIRdYMZ25EJgBVZBjB~XSrpShh6GPQdi-e2efD5wvmiGyY7uMfZQ5OoUITaqmAvJAdHL9SBIMsztATRzm1DmXTC9bGDbAuBJoim-TEWfbxZo23uSwKAesmabJHTowfeI9PEv~En2QzB1HV~GhupPbyOOGWF5kQ6q~vpXGjTJyBVpn3CIP7HdcXlHqA5mqbazgaOKWRZcqW5AHTau6rJ1iimsS6-bShX2WraCZk~xD39J2ZjYInZOx8W12hjGiTmUczAwbklHbs5VtR6kQ1USlyuS1v8bbZPLE~i1qPnkEqy1kYGQyYqOuhBUFhLZVv7k1iL-GHU-90GTMq3Q__",
  "https://media-hosting.imagekit.io//e5e8771d4fdc407a/userlmn_e9a87a7481f7998118d44e3131d53118.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=guhHG1UuLzrqLDpF9nUzKDAmHLIkn2S1ZwMu9PUO-e9FRsnyhZQmZA-4ZrNlSUev28aFzUiicwGbjwdqToiL-2bWtu8pbrFq59LEZUr7UqcI9IVZ59tCzSZxzOrdf2J2U7J-mmnarKA6tWDsTmrzdLSyIDeI5Obf7SujtPjz7QT05PZyloCX5aVeYLCE~cvDXavrnZPzupTZx5JG~BqualUZnaM99qcqJLBM4QRcI3got2PQSiTI3nvxl2prIIR7hlLo1urQwVzpmECXxWNSSgI72I19s3sd7P36qAGEnqNXw-YaQgolPADNB~TZozf6H9kB1o2vEMcMj3QU4maicA__",
  "https://media-hosting.imagekit.io//a12b68a9012c4d51/userlmn_2ab29d72ba75cab1acf3a1fc0f8a40eb.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=oaO9jsd1SlUtzZRJit0~ALM4cB42bEsZxUAK713nnWp5OePV9wvjGFvlQp~5nflXq5oDb4IJXBUHTRjEVL9gXmTHLorzLRZOwjAReHAoY1~7tuZqRIRvcRovkUS2AOC-QgFZ5c4Q~DoVjxpXHRAL9O-H0vPvslILd6vp-W1zj3w~HecWbUE3fUhkTe5Fbc34w1JSrQQmg-hbkOdBSH2hOQ4~kYBKAWVoFHzgK746XIU3L7uR4PtboqFWJZCv~76VTIKdI1zAWXAMDoC6lOj3oKrEmHMp0u4NtjHTsStHVNieRvvKLg4XbdoEwLdEQTLp~cy7pjHWNow8gzLuVx3Yvw__",
  "https://media-hosting.imagekit.io//ae6b6c9977ae42eb/userlmn_3ffea144c37c107499856e417080df09.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=qyZe7C6T5GqGPRZ6WXMFO-GKbEkx5-Hs0VK-p-jUfaR6lnB7h-Edqek92NeH91C1rNno2r7K8Lt0Tc8xHuuSZMN28E1glN6uXZqN8iPaje3dosPbqrZ~zaZq8RYQcqhbxivqLQfFgMT9lqsHFEwd1ioTJyy-kFO3Qw2rmzzPRL927BV4sAegQgawNr7mpw70P5uWAlzBOF7S1h8mxAJmf4oRq2E-P-b6QBrT31Seb8A46YGWc5HKXzZptYDCVjMFPs9fwMA5UWXncVwBgEfHkDIpNWdu9hKT~rV2~CZzE82CugA~lvbibzxG2n-uolecUOd8eOL~j-B85jZKeatWkw__",
  "https://media-hosting.imagekit.io//b5d4f9e1795f4b64/userlmn_13e0253c1f8a128df3caf36630cedb5e.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=lp7nUfimxiOZRlYF0igMP0~iKYIk5L3eAGmrvugOgvK1Wrp6cPk6DTOQWF8ve4W9svVhpS9HScZAy2-IU8mUQiLeD6CkCXNjzoDtOPZrTrn5t6~V~EGDKsJ3amDnwZqBD5FETx3bAZ6lUFRboD7u0lmsVdfivcItYxwSoX59VuIOrCzc1olI82TvMXcdwtBDFIoQJ7FKKXw2C-t5GKCGNd-Gdw5uXLevB8tLMxuIJgCmdFK9SbU9CIJCPDx23wneACkw0adiGwqS29fgL8ntLBsjByVFpfSwyGWqm7dLzUapvh7JxaHljjIfkbPION6Iga1RjJzVMoF5lF07fyd1Kw__",
  "https://media-hosting.imagekit.io//f305265e75e74c4d/userlmn_efc0721fc01dcc8da54af3e1f8f937aa.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=MgpTr54OXueVv9CVlWE7dwh7gegovnEJBy5zEqivVo6uuTSLT00TU8LK5wynBRz8o7fFo3dAHUT~89rcxkyOai2c~76j79u1AKv02az479wnN1iczFEVnHfLbt8tH340fftG311hsc2hAjwSINuQS9pQyN0HG8dUxdmJo5G0ebhiwejd7McdwRdUELEEcIOcIWF8mn8eVUKi7EF0m35Nrc5HZCyTFkCS6OwCvMnp2pO~g4QvkFRoWCjinh4ds7xos6ofKOtEiM1R2ZO5sKqpXAHp8kHNF8wW3IKZHcaLQeSjoASaKYf5AB4qisuHr-ero~wnR3UoMykx4KljfhOdEQ__",
  "https://media-hosting.imagekit.io//8999ff8ba8d145fd/userlmn_16796563ca42e544b3032f5f0112dc67.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=inN5jHkdEJCA-EcblwfKpL6LKI~mBPt2xeWfP6t5TjBQeOQM4G57-uPa3yMAnthD~WhS1p-7zxCUD4vHuyoAJulwC9XpcRPjOdjrE41nveBmyfBxX3TnIVVFH0hSW8Q7GrEfLHx2-zwx8Gq~0Zq1CpZLyN02uznic-fRjg81YJUqyn06NjQ-ITv3KcS4i1PlqUFNoPpCAu~zmviM5cRn2vqxIqaJlfY4FK4wcLRfp8iZeY1TGgw5m~buyivp5ehf6HrK0FcaGfWx~fpB3Gw7Ii6U7Xvc~D4i8tgSFEbxNJnLQpMi6Spn0ZSzkrNNZr5kCy1I3r8QBLaQiO~iJh8vaw__",
  "https://media-hosting.imagekit.io//d2aeeca1642b4969/userlmn_af49a4d1c01c296a1c7938e976652938.png?Expires=1837228642&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=mj9rFKS5dR~KhQhPJijOqb--DWgzXXu0JOJBb3y0hCkuLu-Do2pk40PIEkAsEAHOMkNBW5-gzZfUvR89tD2Kb6pyKLeL2jhOdNHcWR4e1enslTzYYg1nt39S3RqLjYnG2RDHFCq~dOAt26ESEAoEoSOjl1Kwg9Mct9PpxO8sOZYjI3cC8j-M5OlMbUlvnp0OA3LeI5UTfa6Jcpgp5x8aqXRht5cIlnszzzvZMBLxCgUJa3McLF~PPcs5RFJ0i0MzYSZau48cBfMoTcy96Dx~ku0JSstbIwGPz49VBjRafJaCDqWtoxv21CjODGmt8HrWA1NQe1c9sBUO~an0puJ~SQ__",
];

export function Example({ className }) {
  const [active, setActive] = useState(0);
  const [autoScroll, setAutoScroll] = useState(true);
  const [autoScrollSpeed, setAutoScrollSpeed] = useState(6000); // ms per slide

  const requestRef = useRef(null);
  const previousTimeRef = useRef(0);
  const progressRef = useRef(0);
  const lastPositionRef = useRef(0);
  const transitioningRef = useRef(false);

  // Use Framer Motion's useMotionValue for better integration
  const x = useMotionValue(0);

  const diameter = 600; // Reduced rotation radius for visible arc
  const degrees = 4.3;
  const slideWidth = diameter / slides.length;
  const totalWidth = slideWidth * slides.length;

  // Number of slides to duplicate at each end
  const duplicateCount = 5;

  // Create an augmented array with duplicate slides for infinite scrolling
  const getVisibleSlides = () => {
    // Add copies of slides at the end and beginning for seamless looping
    return [
      ...slides.slice(-duplicateCount),
      ...slides,
      ...slides.slice(0, duplicateCount),
    ];
  };

  const visibleSlides = getVisibleSlides();
  const offset = duplicateCount; // Number of slides added to the beginning

  // Calculate the transition point - when to jump to create seamless loop
  const earlyTransitionPoint = slideWidth * (slides.length + offset - 2);
  const earlyStartTransitionPoint = slideWidth * 2; // When near the beginning clones

  // Update active slide based on x value with wrapping
  useEffect(() => {
    const unsubscribe = x.onChange(() => {
      const currentX = x.get();
      let normalizedPosition = -currentX / slideWidth;

      // Get the wrapped index for the active slide
      let newActive = Math.floor(normalizedPosition - offset);

      // Wrap around for infinite scrolling
      while (newActive < 0) {
        newActive += slides.length;
      }
      newActive = newActive % slides.length;

      if (newActive !== active) {
        setActive(newActive);
      }

      // Always keep track of the latest position
      lastPositionRef.current = currentX;
    });

    return unsubscribe;
  }, [
        x,
        slideWidth,
        active,
        slides.length,
        offset,
        totalWidth,
        earlyTransitionPoint,
        earlyStartTransitionPoint,
  ]);

  // Smooth animation loop using requestAnimationFrame
  const animate = (time) => {
    if (previousTimeRef.current === 0) {
      previousTimeRef.current = time;
    }

    const deltaTime = time - previousTimeRef.current;

    if (autoScroll && !transitioningRef.current) {
      // Update progress based on delta time and speed
      const speed = totalWidth / (autoScrollSpeed * slides.length);
      progressRef.current += deltaTime * speed;

      // Handle the early transition for a more seamless experience
      const currentPosition = progressRef.current;

      if (currentPosition >= earlyTransitionPoint) {
        // Reset to after the duplicate section at the start, keeping the same relative position
        const excess = currentPosition - earlyTransitionPoint;
        progressRef.current = offset * slideWidth + excess;
        transitioningRef.current = true;

        // Reset the transitioning flag after a small delay
        setTimeout(() => {
          transitioningRef.current = false;
        }, 50);
      }

      // Update position (negative for moving left)
      x.set(-progressRef.current);
    }

    previousTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  };

  // Setup and cleanup animation loop
  useEffect(() => {
    // Initialize the position to start with the real slides (after the offset)
    progressRef.current = offset * slideWidth;
    x.set(-progressRef.current);

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [autoScroll, autoScrollSpeed, offset, slideWidth]);
  

  return (
    <div className={cx("root", className)}>
      <div className="carousel-container">
        <motion.div drag="x" initial={false} dragListener={false} style={{cursor: "grab", userSelect: "none"}} className="no-transform-override">
          <div className="slides-container">
            {visibleSlides.map((slide, index) => {
              const rotate = (index - offset) * degrees;
              const denominator = (slideWidth / degrees) * 1;

              // Create a derived motion value for each slide's rotation
              const slideRotation = useTransform(
                x,
                (value) => value / denominator + rotate
              );

              // Calculate the actual slide index for the active class
              const actualIndex = (index - offset) % slides.length;
              const isActive =
                (actualIndex < 0
                  ? actualIndex + slides.length
                  : actualIndex) === active;

              return (
                <motion.div
                  key={index}
                  className={cx("slide", {
                    active: isActive,
                  })}
                  style={{
                    rotate: slideRotation,
                    transformOrigin: `50% ${diameter}px`,
                    willChange: "transform",
                  }}
                >
                  <img src={slide} alt="" />
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
