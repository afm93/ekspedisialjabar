import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { LabRecord } from '../utils/pdfExport';

interface LinearChartProps {
  records: LabRecord[];
  activeA: number;
  activeC: number;
  maxSafeLoadKg: number;
}

export interface LinearChartHandle {
  getDataUrl: () => string | null;
}

export const LinearChartCanvas = forwardRef<LinearChartHandle, LinearChartProps>(
  ({ records, activeA, activeC, maxSafeLoadKg }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useImperativeHandle(ref, () => ({
      getDataUrl: () => {
        if (!canvasRef.current) return null;
        return canvasRef.current.toDataURL('image/png');
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = 640;
      const height = 340;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);

      // Latar belakang bersih
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      const padLeft = 58;
      const padRight = 24;
      const padTop = 28;
      const padBottom = 50;
      const plotW = width - padLeft - padRight;
      const plotH = height - padTop - padBottom;

      const xMin = 0;
      const xMax = 16;
      const yMin = 0;
      const yMax = 100;

      const toPxX = (xVal: number) => padLeft + ((xVal - xMin) / (xMax - xMin)) * plotW;
      const toPxY = (yVal: number) => padTop + plotH - ((yVal - yMin) / (yMax - yMin)) * plotH;

      // Grid horizontal & vertikal
      ctx.strokeStyle = '#E5ECE7';
      ctx.lineWidth = 1;
      for (let yTick = 0; yTick <= yMax; yTick += 20) {
        const py = toPxY(yTick);
        ctx.beginPath();
        ctx.moveTo(padLeft, py);
        ctx.lineTo(width - padRight, py);
        ctx.stroke();

        ctx.fillStyle = '#4B6153';
        ctx.font = '13px Cambria, Caladea, Georgia, serif';
        ctx.textAlign = 'right';
        ctx.fillText(`${yTick}`, padLeft - 8, py + 4);
      }

      for (let xTick = 0; xTick <= xMax; xTick += 2) {
        const px = toPxX(xTick);
        ctx.beginPath();
        ctx.moveTo(px, padTop);
        ctx.lineTo(px, padTop + plotH);
        ctx.stroke();

        ctx.fillStyle = '#4B6153';
        ctx.font = '13px Cambria, Caladea, Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${xTick}`, px, padTop + plotH + 18);
      }

      // Garis batas aman 60 kg (putus-putus)
      const safePy = toPxY(maxSafeLoadKg);
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(padLeft, safePy);
      ctx.lineTo(width - padRight, safePy);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#B45309';
      ctx.font = '600 13px Cambria, Caladea, Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Batas Aman (${maxSafeLoadKg} kg)`, padLeft + 8, safePy - 6);

      // Garis model aktif T = a*x + c
      ctx.strokeStyle = '#15803D';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      const yStart = Math.min(yMax, activeA * 2 + activeC);
      const xEndRaw = 15;
      const yEndRaw = activeA * xEndRaw + activeC;
      ctx.moveTo(toPxX(2), toPxY(yStart));
      if (yEndRaw <= yMax) {
        ctx.lineTo(toPxX(xEndRaw), toPxY(yEndRaw));
      } else {
        const xClip = (yMax - activeC) / activeA;
        ctx.lineTo(toPxX(xClip), toPxY(yMax));
      }
      ctx.stroke();

      // Sumbu X dan Y utama
      ctx.strokeStyle = '#143628';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(padLeft, padTop);
      ctx.lineTo(padLeft, padTop + plotH);
      ctx.lineTo(width - padRight, padTop + plotH);
      ctx.stroke();

      // Label sumbu
      ctx.fillStyle = '#14241B';
      ctx.font = 'bold 14px Cambria, Caladea, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Berat per Keranjang x (kg)', padLeft + plotW / 2, height - 10);

      ctx.save();
      ctx.translate(16, padTop + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('Total Muatan T (kg)', 0, 0);
      ctx.restore();

      // Plot titik data simulasi siswa
      records.forEach((rec, index) => {
        const px = toPxX(rec.x);
        const clampedY = Math.min(yMax, rec.total);
        const py = toPxY(clampedY);

        ctx.fillStyle = '#0369A1';
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#0C4A6E';
        ctx.font = 'bold 12px Cambria, Caladea, Georgia, serif';
        ctx.textAlign = 'left';
        ctx.fillText(`#${index + 1} (${rec.x}, ${rec.total})`, px + 8, py - 5);
      });

      // Legenda ringkas di kanan atas
      ctx.fillStyle = '#F5F7F5';
      ctx.fillRect(width - 230, padTop + 4, 202, 46);
      ctx.strokeStyle = '#D4DDD6';
      ctx.lineWidth = 1;
      ctx.strokeRect(width - 230, padTop + 4, 202, 46);

      ctx.strokeStyle = '#15803D';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(width - 220, padTop + 18);
      ctx.lineTo(width - 196, padTop + 18);
      ctx.stroke();
      ctx.fillStyle = '#14241B';
      ctx.font = '12.5px Cambria, Caladea, Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Model T = ${activeA}x + ${activeC}`, width - 190, padTop + 22);

      ctx.fillStyle = '#0369A1';
      ctx.beginPath();
      ctx.arc(width - 208, padTop + 36, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#14241B';
      ctx.fillText('Data Simulasi Siswa', width - 190, padTop + 40);
    }, [records, activeA, activeC, maxSafeLoadKg]);

    return (
      <div className="bg-white border border-[#D4DDD6] rounded-xl p-3">
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <span className="text-xs font-semibold text-[#143628]">
            Grafik Hubungan Berat per Keranjang (x) dan Total Muatan (T) — Data Simulasi
          </span>
          <span className="text-xs font-math text-[#4B6153] tabular-nums">
            {records.length} titik terekam
          </span>
        </div>
        <canvas
          ref={canvasRef}
          className="w-full max-w-[640px] h-auto mx-auto block rounded-lg"
          aria-label="Grafik linear data simulasi bentuk aljabar"
        />
      </div>
    );
  }
);

LinearChartCanvas.displayName = 'LinearChartCanvas';
