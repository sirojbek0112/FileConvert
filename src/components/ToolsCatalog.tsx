import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Crop,
  Maximize2,
  Minimize2,
  RotateCw,
  SlidersHorizontal,
} from 'lucide-react';
import { ToolDefinition, ToolId } from '../types/converter';

interface ToolsCatalogProps {
  convertTools: ToolDefinition[];
  editTools: ToolDefinition[];
  activeToolId: ToolId;
  onSelectTool: (id: ToolId) => void;
}

const EDIT_ICONS: Record<string, React.ReactNode> = {
  resize: <Maximize2 className="h-5 w-5" aria-hidden="true" />,
  compress: <Minimize2 className="h-5 w-5" aria-hidden="true" />,
  quality: <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />,
  crop: <Crop className="h-5 w-5" aria-hidden="true" />,
  rotate: <RotateCw className="h-5 w-5" aria-hidden="true" />,
};

export const ToolsCatalog: React.FC<ToolsCatalogProps> = ({
  convertTools,
  editTools,
  activeToolId,
  onSelectTool,
}) => {
  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Format conversion tools */}
      <section id="formatlar" className="scroll-mt-24">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-5 sm:flex-row sm:items-end dark:border-slate-800">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Rasm formatini o‘zgartirish
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              Kerakli yo‘nalishni tanlang — sozlamalar avtomatik moslanadi.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {convertTools.length} ta vosita
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {convertTools.map((tool) => {
            const isActive = tool.id === activeToolId;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onSelectTool(tool.id)}
                className={`group flex h-full cursor-pointer flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'border-blue-600 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-950/25'
                    : 'border-slate-200 bg-white hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-blue-600 dark:text-blue-400">
                      <span>{tool.fromLabel}</span>
                      <ArrowRight
                        className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:text-slate-500 dark:group-hover:text-blue-400"
                        aria-hidden="true"
                      />
                      <span>{tool.toLabel}</span>
                    </div>

                    <ArrowUpRight
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                        isActive
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-slate-300 group-hover:text-blue-600 dark:text-slate-600 dark:group-hover:text-blue-400'
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {tool.shortLabel}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-5 text-xs font-medium text-blue-600 dark:text-blue-400">
                  {isActive ? 'Tanlangan' : 'Ochish'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Editing tools */}
      <section id="tahrirlash" className="scroll-mt-24">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-5 sm:flex-row sm:items-end dark:border-slate-800">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Rasmni tahrirlash
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              Hajm, sifat, kesish va aylantirish amallarini qo‘shimcha dastursiz bajaring.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {editTools.length} ta vosita
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {editTools.map((tool) => {
            const isActive = tool.id === activeToolId;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onSelectTool(tool.id)}
                className={`group flex h-full cursor-pointer flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${
                  isActive
                    ? 'border-violet-600 bg-violet-50/50 dark:border-violet-500 dark:bg-violet-950/25'
                    : 'border-slate-200 bg-white hover:border-violet-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-violet-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                        isActive
                          ? 'bg-violet-600 text-white'
                          : 'bg-violet-50 text-violet-600 group-hover:bg-violet-100 dark:bg-violet-500/15 dark:text-violet-300 dark:group-hover:bg-violet-500/25'
                      }`}
                    >
                      {EDIT_ICONS[tool.id]}
                    </div>

                    <ArrowUpRight
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                        isActive
                          ? 'text-violet-600 dark:text-violet-400'
                          : 'text-slate-300 group-hover:text-violet-600 dark:text-slate-600 dark:group-hover:text-violet-400'
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {tool.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-5 text-xs font-medium text-violet-600 dark:text-violet-400">
                  {isActive ? 'Tanlangan' : 'Ochish'}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
