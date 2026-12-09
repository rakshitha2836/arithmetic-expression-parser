import React, { useEffect, useRef } from 'react';

interface AudioWaveformProps {
  isListening: boolean;
  audioLevel: number; // 0 - 100
  barCount?: number;
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({
  isListening,
  audioLevel,
  barCount = 32,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;
      const barWidth = Math.max(2, (width / barCount) - 3);

      for (let i = 0; i < barCount; i++) {
        const x = i * (barWidth + 3);
        let amplitude = 4; // idle baseline

        if (isListening) {
          const normalizedLevel = Math.max(0.18, audioLevel / 100);
          const waveFactor = Math.sin(phase + (i * 0.3)) * 0.5 + 0.5;
          amplitude = Math.max(
            4,
            Math.min(height * 0.9, (normalizedLevel * (height * 0.8) * waveFactor) + 6)
          );
        }

        const gradient = ctx.createLinearGradient(0, centerY - amplitude / 2, 0, centerY + amplitude / 2);
        if (isListening && audioLevel > 50) {
          gradient.addColorStop(0, '#FF3548');
          gradient.addColorStop(0.5, '#FFB547');
          gradient.addColorStop(1, '#FF3548');
        } else if (isListening) {
          gradient.addColorStop(0, '#387BFF');
          gradient.addColorStop(0.5, '#16C98A');
          gradient.addColorStop(1, '#00D2D3');
        } else {
          gradient.addColorStop(0, '#293750');
          gradient.addColorStop(0.5, '#1B2940');
          gradient.addColorStop(1, '#293750');
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        const halfAmp = amplitude / 2;
        ctx.roundRect(x, centerY - halfAmp, barWidth, amplitude, 2);
        ctx.fill();
      }

      phase += 0.08;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isListening, audioLevel, barCount]);

  return (
    <div className="w-full h-12 flex items-center justify-center bg-[#0F1728]/80 rounded-xl px-2 border border-[#293750] shadow-inner">
      <canvas
        ref={canvasRef}
        width={360}
        height={44}
        className="w-full h-full max-w-[380px]"
      />
    </div>
  );
};
