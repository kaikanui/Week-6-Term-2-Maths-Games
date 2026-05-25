/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';

interface ConfettiProps {
  active: boolean;
  onComplete?: () => void;
}

export function Confetti({ active, onComplete }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Match parent size
    const resizeCanvas = () => {
      if (canvas) {
        canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
        canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Particle class
    class Particle {
      x: number;
      y: number;
      radius: number;
      color: string;
      vx: number;
      vy: number;
      rotation: number;
      rotationSpeed: number;
      opacity: number;

      constructor(canvasWidth: number, canvasHeight: number) {
        // Burst from the bottom-left, bottom-right or center-bottom
        const origin = Math.random();
        if (origin < 0.33) {
          this.x = 0;
          this.y = canvasHeight;
          this.vx = Math.random() * 8 + 4;
          this.vy = -(Math.random() * 12 + 10);
        } else if (origin < 0.66) {
          this.x = canvasWidth;
          this.y = canvasHeight;
          this.vx = -(Math.random() * 8 + 4);
          this.vy = -(Math.random() * 12 + 10);
        } else {
          this.x = canvasWidth / 2;
          this.y = canvasHeight;
          this.vx = (Math.random() - 0.5) * 12;
          this.vy = -(Math.random() * 15 + 12);
        }

        this.radius = Math.random() * 6 + 4;
        const colors = [
          '#f43f5e', '#3b82f6', '#10b981', '#eab308', 
          '#a855f7', '#ec4899', '#f97316', '#06b6d4'
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.2;
        this.opacity = 1;
      }

      update(gravity: number, wind: number) {
        this.x += this.vx + wind;
        this.y += this.vy + gravity;
        this.vy += 0.3; // gravity pull
        this.rotation += this.rotationSpeed;
        if (this.y > canvas.height) {
          this.opacity -= 0.05;
        }
      }

      draw(c: CanvasRenderingContext2D) {
        c.save();
        c.translate(this.x, this.y);
        c.rotate(this.rotation);
        c.fillStyle = this.color;
        c.globalAlpha = Math.max(0, this.opacity);
        // Draw squares or circles representing confetti
        if (Math.random() > 0.5) {
          c.fillRect(-this.radius, -this.radius, this.radius * 2, this.radius * 2);
        } else {
          c.beginPath();
          c.arc(0, 0, this.radius, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      }
    }

    const particles: Particle[] = [];
    const particleCount = 80;
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle(canvas.width, canvas.height));
    }

    let animationId: number;
    let frameCount = 0;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      particles.forEach((p) => {
        p.update(0.15, Math.sin(frameCount * 0.02) * 0.2);
        p.draw(ctx);
        if (p.opacity > 0 && p.y < canvas.height + 50) {
          alive = true;
        }
      });

      frameCount++;

      if (alive && frameCount < 180) {
        animationId = requestAnimationFrame(animate);
      } else {
        if (onComplete) onComplete();
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [active, onComplete]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      id="confetti-canvas"
      className="absolute top-0 left-0 w-full h-full pointer-events-none z-50"
    />
  );
}
