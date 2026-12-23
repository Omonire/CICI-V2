'use client';

import { Reveal } from '@/components/ui/reveal';

const STATS = [
  { value: '3', label: 'synthetic patient records' },
  { value: '4', label: 'demo staff roles' },
  { value: '12+', label: 'workflow screens to explore' },
  { value: '1', label: 'browser-based demo data store' },
];

export default function Stats() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-12 px-6 md:grid-cols-4">
        {STATS.map((s, i) => (
          <Reveal key={s.label} delay={i * 100} direction="up">
            <div className="relative text-center">
              <span className="font-mono text-[clamp(1.9rem,4vw,3rem)] font-bold tracking-tight text-gold-600">
                {s.value}
              </span>
              <p className="mt-2 text-[12px] font-medium tracking-wide text-slate-400">{s.label}</p>
              {i < 3 && (
                <span className="absolute right-[-10px] top-1/2 hidden h-8 w-px -translate-y-1/2 bg-slate-100 md:block" />
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
