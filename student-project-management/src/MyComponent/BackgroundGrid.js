import React, { useEffect, useRef } from "react";
import "./BackgroundGrid.css";

function BackgroundGrid() {
  const canvasRef = useRef(null);
  const startTimeRef = useRef(Date.now());
  const starsRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let animationFrameId;

    // Handle high-DPI scaling
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Color definitions
    const colors = {
      primary: "40, 75, 99",     // #284b63 (Slate Blue)
      secondary: "60, 110, 113",   // #3c6e71 (Teal/Sage)
      accent: "217, 217, 217"    // #d9d9d9 (Silver/Grey)
    };

    // 1. Setup Stripe-style Aurora Blobs
    // These blobs orbit slowly to generate morphing gradient shapes
    const blobs = [
      {
        centerX: 0.25, centerY: 0.35,
        orbitRadiusX: 0.15, orbitRadiusY: 0.1,
        angle: 0, speed: 0.0004, baseRadiusFactor: 0.35,
        color: colors.secondary, opacity: 0.26
      },
      {
        centerX: 0.75, centerY: 0.65,
        orbitRadiusX: 0.12, orbitRadiusY: 0.15,
        angle: Math.PI, speed: 0.0003, baseRadiusFactor: 0.42,
        color: colors.primary, opacity: 0.24
      },
      {
        centerX: 0.45, centerY: 0.55,
        orbitRadiusX: 0.18, orbitRadiusY: 0.08,
        angle: Math.PI / 2, speed: 0.0005, baseRadiusFactor: 0.32,
        color: colors.accent, opacity: 0.18
      },
      {
        centerX: 0.15, centerY: 0.8,
        orbitRadiusX: 0.1, orbitRadiusY: 0.12,
        angle: -Math.PI / 4, speed: 0.00035, baseRadiusFactor: 0.38,
        color: colors.secondary, opacity: 0.22
      }
    ];

    // 2. Setup Twinkling Stars
    const starCount = 30;
    const stars = [];
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random(), // relative coordinates (0 to 1)
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.0003, // slow drift
        vy: (Math.random() - 0.5) * 0.0003,
        r: Math.random() * 1.5 + 1, // radius 1px to 2.5px
        twinkleSpeed: 0.001 + Math.random() * 0.002,
        twinklePhase: Math.random() * Math.PI * 2
      });
    }
    starsRef.current = stars;

    const draw = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const now = Date.now();
      const elapsed = now - startTimeRef.current;

      // --- Draw Aurora Blobs ---
      blobs.forEach((blob) => {
        // Update orbit angle
        if (!prefersReducedMotion) {
          blob.angle = elapsed * blob.speed;
        }

        // Calculate positions
        const x = (blob.centerX + Math.sin(blob.angle) * blob.orbitRadiusX) * width;
        const y = (blob.centerY + Math.cos(blob.angle) * blob.orbitRadiusY) * height;

        // Radius pulses slightly
        const pulse = prefersReducedMotion ? 1 : 1 + Math.sin(blob.angle * 1.2) * 0.08;
        const minScreenDim = Math.min(width, height);
        const radius = minScreenDim * blob.baseRadiusFactor * pulse;

        // Draw radial color gradient
        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        grad.addColorStop(0, `rgba(${blob.color}, ${blob.opacity})`);
        grad.addColorStop(0.5, `rgba(${blob.color}, ${blob.opacity * 0.4})`);
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      });

      // --- Draw Twinkling Stars ---
      starsRef.current.forEach((star) => {
        // Move star positions slowly
        if (!prefersReducedMotion) {
          star.x += star.vx;
          star.y += star.vy;

          // Wrap screen bounds
          if (star.x < 0) star.x = 1;
          if (star.x > 1) star.x = 0;
          if (star.y < 0) star.y = 1;
          if (star.y > 1) star.y = 0;
        }

        const sx = star.x * width;
        const sy = star.y * height;

        // Opacity oscillation
        const opacity = prefersReducedMotion 
          ? 0.5 
          : 0.3 + Math.sin(now * star.twinkleSpeed + star.twinklePhase) * 0.25;

        // Draw star dot
        ctx.save();
        ctx.beginPath();
        ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, Math.min(0.85, opacity))})`;
        ctx.shadowColor = "#ffffff";
        ctx.shadowBlur = 3;
        ctx.fill();
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    animationFrameId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="bg-grid-container">
      {/* Backing layout background */}
      <div className="bg-grid-backing">
        <div className="bg-grid-backing-left" />
        <div className="bg-grid-backing-right" />
      </div>

      {/* Animation Canvas */}
      <canvas ref={canvasRef} className="bg-grid-pulses" />
    </div>
  );
}

export default BackgroundGrid;
