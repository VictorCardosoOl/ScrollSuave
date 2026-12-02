'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Dictionary } from '@/lib/i18n/dict'
import { faqAnchorId, faqQuestions } from '@/lib/seo/faq'

export interface AccordionItem {
  id: string
  number: string
  question: string
  answer: string
  tag?: string
}

interface FAQProps {
  dict: { faq?: Dictionary['faq'] }
  limit?: number
  viewAllHref?: string
}

export function FAQ({ dict, limit, viewAllHref }: FAQProps) {
  const f = dict?.faq ?? { title: '', questions: [] }
  const allQuestions = faqQuestions({ faq: f } as Dictionary)
  const rawQuestions = typeof limit === 'number' ? allQuestions.slice(0, limit) : allQuestions

  const items: AccordionItem[] = rawQuestions.map((q, idx) => ({
    id: faqAnchorId(q.q, idx),
    number: String(idx + 1).padStart(2, '0'),
    question: q.q,
    answer: q.a,
    tag: idx === 0 ? 'Compatibilidade' : idx === 1 ? 'Energia' : idx === 2 ? 'Segurança' : undefined,
  }))

  const [activeIndex, setActiveIndex] = useState<number | null>(0)

  const handleToggle = (index: number) => {
    setActiveIndex((prev) => (prev === index ? null : index))
  }

  return (
    <section id="faq" className="scroll-mt-24 px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32 py-[clamp(4rem,7vw,6.5rem)] 2xl:py-32 3xl:py-40 4xl:py-48 w-full">
      <div className="w-full max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10 sm:mb-12 pb-6 border-b border-stone-900/[0.07]">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B89258]">
              Perguntas &amp; Respostas
            </span>
            <h2
              data-parallax="-22"
              data-scroll-velocity
              className="text-[clamp(1.85rem,4.5vw,3rem)] font-bold tracking-tight text-stone-900 mt-2 will-change-transform"
            >
              {f.title || 'Perguntas Frequentes'}
            </h2>
          </div>
          <p className="text-sm text-stone-500 max-w-xs">
            Respostas diretas sobre compatibilidade, desempenho e privacidade.
          </p>
        </div>

        <div className="divide-y divide-stone-900/[0.07]">
          {items.map((item, idx) => {
            const isOpen = activeIndex === idx

            return (
              <div key={item.id} id={item.id}>
                <button
                  type="button"
                  onClick={() => handleToggle(idx)}
                  aria-expanded={isOpen}
                  className="group w-full py-6 flex items-center justify-between gap-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl cursor-pointer select-none"
                >
                  <div className="flex items-center gap-4 sm:gap-6 flex-1 min-w-0">
                    <span
                      className={`font-mono text-xs font-semibold transition-colors duration-300 ${
                        isOpen ? 'text-[#B89258]' : 'text-stone-400 group-hover:text-stone-600'
                      }`}
                    >
                      {item.number}
                    </span>
                    <h3
                      className={`text-base sm:text-lg font-semibold tracking-tight transition-colors duration-200 ${
                        isOpen ? 'text-stone-900' : 'text-stone-700 group-hover:text-stone-950'
                      }`}
                    >
                      {item.question}
                    </h3>
                  </div>

                  <div className="shrink-0 flex items-center gap-3">
                    {item.tag && (
                      <span className="hidden sm:inline-flex text-[11px] font-medium text-stone-500">
                        {item.tag}
                      </span>
                    )}
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className={`h-8 w-8 rounded-full flex items-center justify-center transition-colors duration-200 ${
                        isOpen
                          ? 'bg-[#26201C] text-[#FAF8F4]'
                          : 'bg-stone-900/[0.05] text-stone-700 group-hover:bg-stone-900/[0.09]'
                      }`}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </motion.span>
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0, y: -6 }}
                      animate={{ height: 'auto', opacity: 1, y: 0 }}
                      exit={{ height: 0, opacity: 0, y: -6 }}
                      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-6 pt-0 pl-0 sm:pl-11 pr-0 sm:pr-8">
                        <p className="max-w-3xl text-sm sm:text-base text-stone-600 leading-relaxed">
                          {item.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>

        {viewAllHref && (
          <div className="mt-10 text-center">
            <Button variant="outline" size="lg" asChild className="rounded-full min-h-[44px]">
              <Link href={viewAllHref}>
                {dict?.faq?.viewAll ?? 'Ver todas as perguntas'} →
              </Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
