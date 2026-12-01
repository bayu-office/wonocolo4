"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, ShieldCheck } from "lucide-react";

interface MetricItem {
  id: string;
  label: string;
  value: number;
  displayValue: string;
  tier: "Sangat Baik" | "Baik";
  description: string;
  ringColorClass: string;
  badgeClass: string;
}

const RAPOR_METRICS: MetricItem[] = [
  {
    id: "literasi",
    label: "Kemampuan Literasi",
    value: 92.31,
    displayValue: "92,31%",
    tier: "Sangat Baik",
    description: "Mayoritas siswa cakap memahami teks informasi & sastra.",
    ringColorClass: "text-emerald-600",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  {
    id: "numerasi",
    label: "Kemampuan Numerasi",
    value: 92.31,
    displayValue: "92,31%",
    tier: "Sangat Baik",
    description: "Kuat dalam bernalar logis dan pemecahan masalah matematika.",
    ringColorClass: "text-emerald-600",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  {
    id: "keamanan",
    label: "Iklim Keamanan Sekolah",
    value: 80.56,
    displayValue: "80,56%",
    tier: "Baik",
    description: "Lingkungan belajar aman, ramah anak, dan bebas perundungan.",
    ringColorClass: "text-amber-500",
    badgeClass: "bg-amber-50 text-amber-900 border-amber-200",
  },
  {
    id: "kebhinnekaan",
    label: "Iklim Kebhinnekaan",
    value: 74.17,
    displayValue: "74,17%",
    tier: "Baik",
    description: "Budaya toleransi, inklusif, dan saling menghargai terjaga.",
    ringColorClass: "text-amber-500",
    badgeClass: "bg-amber-50 text-amber-900 border-amber-200",
  },
  {
    id: "kualitas",
    label: "Kualitas Pembelajaran",
    value: 70.68,
    displayValue: "70,68%",
    tier: "Baik",
    description: "Manajemen kelas kondusif dan metode belajar interaktif.",
    ringColorClass: "text-navy-700",
    badgeClass: "bg-navy-50 text-navy-800 border-navy-200",
  },
  {
    id: "karakter",
    label: "Karakter Peserta Didik",
    value: 64.16,
    displayValue: "64,16%",
    tier: "Baik",
    description: "Pembiasaan akhlak mulia, gotong royong, dan kemandirian.",
    ringColorClass: "text-navy-700",
    badgeClass: "bg-navy-50 text-navy-800 border-navy-200",
  },
];

const RADIUS = 46;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function CircleMetricCard({
  metric,
  index,
}: {
  metric: MetricItem;
  index: number;
}) {
  const prefersReduced = useReducedMotion();
  const targetOffset = CIRCUMFERENCE * (1 - metric.value / 100);

  return (
    <div className="flex flex-col justify-between rounded-lg border border-navy-200/80 bg-white p-5 transition-colors hover:border-navy-300">
      <div className="flex items-center gap-4">
        <div
          className="relative size-24 shrink-0"
          role="img"
          aria-label={`${metric.label}: ${metric.displayValue} (${metric.tier})`}
        >
          <svg viewBox="0 0 112 112" className="size-full -rotate-90">
            <circle
              cx="56"
              cy="56"
              r={RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="9"
              className="text-navy-100"
            />
            <motion.circle
              cx="56"
              cy="56"
              r={RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              initial={
                prefersReduced
                  ? { strokeDashoffset: targetOffset }
                  : { strokeDashoffset: CIRCUMFERENCE }
              }
              whileInView={{ strokeDashoffset: targetOffset }}
              viewport={{ once: true, amount: 0.25 }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : {
                      duration: 0.9,
                      delay: index * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }
              }
              className={metric.ringColorClass}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-base font-bold tracking-tight text-navy-950 tabular-nums">
              {metric.displayValue}
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${metric.badgeClass}`}
          >
            <CheckCircle2 className="size-3 shrink-0" aria-hidden />
            {metric.tier}
          </span>
          <h3 className="mt-2 font-serif text-base font-bold leading-snug text-navy-950">
            {metric.label}
          </h3>
        </div>
      </div>

      <p className="mt-4 border-t border-navy-100 pt-3 text-xs leading-relaxed text-navy-600">
        {metric.description}
      </p>
    </div>
  );
}

export function RaporPendidikanMatrix() {
  return (
    <div className="rounded-xl border border-navy-200/80 bg-navy-50/40 p-6 sm:p-8">
      <div className="flex flex-col gap-4 border-b border-navy-200/80 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-600">
            <ShieldCheck className="size-3.5" aria-hidden />
            Data Resmi Rapor Pendidikan 2024 · Kemendikdasmen
          </span>
          <h2 className="mt-2 font-serif text-2xl font-bold text-navy-950 sm:text-3xl">
            Capaian Mutu &amp; Pembelajaran Sekolah
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-navy-700">
            Evaluasi objektif berbasis Asesmen Nasional untuk memastikan kualitas
            literasi, numerasi, keamanan, dan karakter peserta didik di SD Negeri
            Wonocolo 4.
          </p>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-navy-950 px-4 py-2.5 text-xs font-semibold text-white md:self-auto">
          <span className="size-2 rounded-full bg-emerald-400" aria-hidden />
          <span>Predikat Umum: Baik (TA 2024/2025)</span>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {RAPOR_METRICS.map((metric, idx) => (
          <CircleMetricCard key={metric.id} metric={metric} index={idx} />
        ))}
      </div>
    </div>
  );
}
