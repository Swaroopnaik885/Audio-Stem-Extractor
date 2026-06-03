import { useRef, useEffect } from "react";

export default function CursorPage() {
  const path = useRef(null);
  const svgRef = useRef(null);

  let progress = 0;
  let x = 0.5;
  let time = Math.PI / 2;
  let reqId = null;

  useEffect(() => {
    setPath(progress);
  }, []);

  const setPath = (progressVal) => {
    const width = svgRef.current.getBoundingClientRect().width;
    path.current.setAttributeNS(
      null,
      "d",
      `M0 50 Q${width * x} ${50 + progressVal}, ${width} 50`
    );
  };

  const lerp = (a, b, t) => a * (1 - t) + b * t;

  const manageMouseEnter = () => {
    if (reqId) {
      cancelAnimationFrame(reqId);
      resetAnimation();
    }
  };

  const manageMouseMove = (e) => {
    const { movementY, clientX } = e;
    const pathBound = path.current.getBoundingClientRect();

    x = (clientX - pathBound.left) / pathBound.width;
    progress += movementY;

    setPath(progress);
  };

  const manageMouseLeave = () => {
    animateOut();
  };

  const animateOut = () => {
    const newProgress = progress * Math.sin(time);
    progress = lerp(progress, 0, 0.1);
    time += 0.5;

    setPath(newProgress);

    if (Math.abs(progress) > 0.75) {
      reqId = requestAnimationFrame(animateOut);
    } else {
      resetAnimation();
    }
  };

  const resetAnimation = () => {
    time = Math.PI / 2;
    progress = 0;
  };

  return (
    <div className="w-full h-auto flex items-center justify-center">
      <div className="flex items-center justify-center w-full h-auto">

        {/* LINE SECTION */}
        <div className="w-full h-[1px] flex items-center justify-center">
          <div
            className="relative z-10 w-full h-[100px] flex items-center justify-center"
            onMouseEnter={manageMouseEnter}
            onMouseMove={manageMouseMove}
            onMouseLeave={manageMouseLeave}
          >
            <svg ref={svgRef} className="absolute w-[80%] h-full flex items-center justify-center">
                
              <path ref={path} className="stroke-cyan-500" strokeWidth="2" fill="none" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}