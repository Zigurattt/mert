import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQProps {
  title?: string;
  subtitle?: string;
  categories: Record<string, string>;
  faqData: Record<string, FAQItem[]>;
  className?: string;
}

interface FAQHeaderProps {
  title: string;
  subtitle: string;
}

interface FAQTabsProps {
  categories: Record<string, string>;
  selected: string;
  setSelected: (category: string) => void;
}

interface FAQListProps {
  faqData: Record<string, FAQItem[]>;
  selected: string;
}

// Main reusable FAQ component
export const FAQ: React.FC<FAQProps> = ({ 
  title = "SSS",
  subtitle = "Sıkça Sorulan Sorular",
  categories,
  faqData,
  className,
  ...props 
}) => {
  const categoryKeys = Object.keys(categories);
  const [selectedCategory, setSelectedCategory] = useState(categoryKeys[0]);

  return (
    <section 
      className={cn(
        "relative overflow-hidden bg-transparent px-3 sm:px-4 py-10 sm:py-12 md:py-16 text-white",
        className
      )}
      {...props}
    >
      <FAQHeader title={title} subtitle={subtitle} />
      <FAQTabs 
        categories={categories}
        selected={selectedCategory} 
        setSelected={setSelectedCategory} 
      />
      <FAQList 
        faqData={faqData}
        selected={selectedCategory} 
      />
    </section>
  );
};

const FAQHeader: React.FC<FAQHeaderProps> = ({ title, subtitle }) => (
  <motion.div
    initial={{ opacity: 0, y: -20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    className="relative z-10 flex flex-col items-center justify-center px-2"
  >
    <span className="mb-4 sm:mb-6 md:mb-8 bg-gradient-to-r from-foreground via-muted-foreground to-foreground bg-clip-text font-medium text-transparent text-sm sm:text-base tracking-wider uppercase">
      {subtitle}
    </span>
    <h2 className="mb-4 sm:mb-6 md:mb-8 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold bg-gradient-to-b from-foreground to-foreground/60 bg-clip-text text-transparent text-center">
      {title}
    </h2>
    <span className="absolute -top-[200px] sm:-top-[350px] left-[50%] z-0 h-[300px] sm:h-[500px] w-[400px] sm:w-[600px] -translate-x-[50%] rounded-full bg-gradient-to-r from-foreground/10 to-foreground/5 blur-3xl" />
  </motion.div>
);

const FAQTabs: React.FC<FAQTabsProps> = ({ categories, selected, setSelected }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6, delay: 0.2 }}
    className="relative z-10 flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-2"
  >
    {Object.entries(categories).map(([key, label], idx) => (
      <motion.button
        key={key}
        onClick={() => setSelected(key)}
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.3 + idx * 0.08 }}
        className={cn(
          "relative overflow-hidden whitespace-nowrap rounded-full border backdrop-blur-sm px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium transition-colors duration-500",
          selected === key
            ? "border-foreground/50 text-background"
            : "border-foreground/10 bg-foreground/5 text-foreground/60 hover:text-foreground hover:border-foreground/30"
        )}
      >
        <span className="relative z-10">{label}</span>
        <AnimatePresence>
          {selected === key && (
            <motion.span
              layoutId="faq-tab-bg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 z-0 bg-gradient-to-r from-foreground via-foreground/95 to-foreground/90"
            />
          )}
        </AnimatePresence>
      </motion.button>
    ))}
  </motion.div>
);

const FAQList: React.FC<FAQListProps> = ({ faqData, selected }) => (
  <div className="mx-auto mt-6 sm:mt-8 md:mt-12 max-w-3xl px-2">
    <AnimatePresence mode="wait">
      {Object.entries(faqData).map(([category, questions]) => {
        if (selected === category) {
          return (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.5, ease: "backIn" }}
              className="space-y-3 sm:space-y-4"
            >
              {questions.map((faq, index) => (
                <FAQItem key={`${category}-${index}`} {...faq} index={index} />
              ))}
            </motion.div>
          );
        }
        return null;
      })}
    </AnimatePresence>
  </div>
);

const FAQItem: React.FC<FAQItem & { index?: number }> = ({ question, answer, index = 0 }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2 }}
      className={cn(
        "group relative rounded-xl sm:rounded-2xl border backdrop-blur-sm transition-all duration-500 overflow-hidden",
        isOpen
          ? "bg-foreground/[0.06] border-foreground/30 shadow-[0_8px_32px_-8px_hsl(var(--foreground)/0.15)]"
          : "bg-foreground/[0.02] border-foreground/10 hover:border-foreground/20 hover:bg-foreground/[0.04]"
      )}
    >
      {/* Animated glow on hover */}
      <div className={cn(
        "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none",
        "bg-gradient-to-r from-transparent via-foreground/[0.03] to-transparent"
      )} />
      
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex w-full items-center justify-between gap-3 sm:gap-4 p-4 sm:p-5 text-left"
      >
        <span
          className={cn(
            "text-sm sm:text-base md:text-lg font-medium transition-colors duration-300",
            isOpen ? "text-foreground" : "text-foreground/80 group-hover:text-foreground"
          )}
        >
          {question}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 45 : 0, scale: isOpen ? 1.1 : 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "flex items-center justify-center h-7 w-7 sm:h-8 sm:w-8 rounded-full shrink-0 transition-colors duration-300",
            isOpen ? "bg-foreground text-background" : "bg-foreground/10 text-foreground/70 group-hover:bg-foreground/20"
          )}
        >
          <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <motion.div
              initial={{ y: -10 }}
              animate={{ y: 0 }}
              exit={{ y: -10 }}
              transition={{ duration: 0.3 }}
              className="px-4 sm:px-5 pb-4 sm:pb-5"
            >
              <div className="h-px w-full bg-gradient-to-r from-transparent via-foreground/15 to-transparent mb-3" />
              <p className="text-foreground/70 text-sm sm:text-base leading-relaxed">{answer}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};