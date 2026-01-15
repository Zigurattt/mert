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
  <div className="relative z-10 flex flex-col items-center justify-center px-2">
    <span className="mb-4 sm:mb-6 md:mb-8 bg-gradient-to-r from-yellow-500 to-yellow-300 bg-clip-text font-medium text-transparent text-sm sm:text-base">
      {subtitle}
    </span>
    <h2 className="mb-4 sm:mb-6 md:mb-8 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white text-center">{title}</h2>
    <span className="absolute -top-[200px] sm:-top-[350px] left-[50%] z-0 h-[300px] sm:h-[500px] w-[400px] sm:w-[600px] -translate-x-[50%] rounded-full bg-gradient-to-r from-yellow-500/10 to-yellow-300/5 blur-3xl" />
  </div>
);

const FAQTabs: React.FC<FAQTabsProps> = ({ categories, selected, setSelected }) => (
  <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 sm:gap-4 px-2">
    {Object.entries(categories).map(([key, label]) => (
      <button
        key={key}
        onClick={() => setSelected(key)}
        className={cn(
          "relative overflow-hidden whitespace-nowrap rounded-md border px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-medium transition-colors duration-500",
          selected === key
            ? "border-yellow-500 text-black"
            : "border-white/20 bg-transparent text-white/70 hover:text-white"
        )}
      >
        <span className="relative z-10">{label}</span>
        <AnimatePresence>
          {selected === key && (
            <motion.span
              initial={{ y: "100%" }}
              animate={{ y: "0%" }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.5, ease: "backIn" }}
              className="absolute inset-0 z-0 bg-gradient-to-r from-yellow-500 to-yellow-400"
            />
          )}
        </AnimatePresence>
      </button>
    ))}
  </div>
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
                <FAQItem key={index} {...faq} />
              ))}
            </motion.div>
          );
        }
        return null;
      })}
    </AnimatePresence>
  </div>
);

const FAQItem: React.FC<FAQItem> = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      animate={isOpen ? "open" : "closed"}
      className={cn(
        "rounded-lg sm:rounded-xl border transition-colors",
        isOpen ? "bg-white/5 border-yellow-500/30" : "bg-black/20 border-white/10"
      )}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between gap-3 sm:gap-4 p-3 sm:p-4 text-left"
      >
        <span
          className={cn(
            "text-sm sm:text-base md:text-lg font-medium transition-colors",
            isOpen ? "text-white" : "text-white/80"
          )}
        >
          {question}
        </span>
        <motion.span
          variants={{
            open: { rotate: "45deg" },
            closed: { rotate: "0deg" },
          }}
          transition={{ duration: 0.2 }}
        >
          <Plus
            className={cn(
              "h-4 w-4 sm:h-5 sm:w-5 transition-colors shrink-0",
              isOpen ? "text-yellow-500" : "text-white/60"
            )}
          />
        </motion.span>
      </button>
      <motion.div
        initial={false}
        animate={{ 
          height: isOpen ? "auto" : "0px", 
          marginBottom: isOpen ? "12px" : "0px" 
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="overflow-hidden px-3 sm:px-4"
      >
        <p className="text-white/70 text-sm sm:text-base">{answer}</p>
      </motion.div>
    </motion.div>
  );
};