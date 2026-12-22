import React from 'react';
import { HardDrive, Layers, ShieldCheck } from 'lucide-react';
import { MAX_BATCH_FILES, MAX_CANVAS_DIMENSION, MAX_FILE_SIZE_MB } from '../core/tools';

const PILLARS = [
  {
    icon: <ShieldCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />,
    title: 'Fayllar serverga yuborilmaydi',
    description:
      'Barcha konvertatsiya, siqish va kesish amallari bevosita brauzeringiz xotirasida bajariladi. Sahifani yopsangiz, vaqtinchalik ma’lumotlar tozalanadi.',
  },
  {
    icon: <HardDrive className="h-5 w-5 text-violet-600 dark:text-violet-400" aria-hidden="true" />,
    title: 'Aniq format va hajm cheklovlari',
    description: `Hozirda PNG, JPG (JPEG) va WEBP tasvirlar qo‘llab-quvvatlanadi. Har bir fayl ${MAX_FILE_SIZE_MB} MB gacha, bir navbatda ${MAX_BATCH_FILES} tagacha, maksimal o‘lcham ${MAX_CANVAS_DIMENSION} px.`,
  },
  {
    icon: <Layers className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />,
    title: 'Haqiqiy natija va ommaviy eksport',
    description:
      'Har bir fayl alohida yoki barchasi bitta ZIP arxiv shaklida yuklab olinadi. Oldingi va keyingi hajm hamda foiz farqi aniq hisoblanadi.',
  },
];

export const PrivacySection: React.FC = () => {
  return (
    <section
      id="xavfsizlik"
      className="scroll-mt-24 border-t border-slate-200 pt-14 sm:pt-16 dark:border-slate-800"
    >
      <div className="max-w-xl">
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Xavfsiz va shaffof ishlash
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
          Shaxsiy rasmlaringizni uchinchi tomon serverlariga yuklamasdan, tezkor va ishonchli qayta ishlang.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
        {PILLARS.map((pillar) => (
          <div key={pillar.title} className="flex flex-col">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800/90">
              {pillar.icon}
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
              {pillar.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {pillar.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};
