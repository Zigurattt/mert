"use client";

import React from "react";
import { Plus } from "lucide-react";

interface TextColorProps {
  words?: string[];
}

export function TextColor({ words = ["İlan Et.", "Değerlendir.", "Yönet."] }: TextColorProps) {
  return (
    <div>
      <div className="mb-10 mt-4 md:mt-6">
        <div className="px-2">
          <div className="relative p-8 w-full h-full border border-border [mask-image:radial-gradient(200rem_24rem_at_center,white,transparent)]">
            <h1 className="tracking-tighter flex select-none px-3 py-2 flex-col text-center text-5xl font-extrabold leading-none sm:text-6xl md:flex-col lg:flex-row lg:text-7xl xl:text-8xl">
              <Plus className="absolute -left-4 -top-4 h-8 w-8 text-primary" />
              <Plus className="absolute -bottom-4 -left-4 h-8 w-8 text-primary" />
              <Plus className="absolute -right-4 -top-4 h-8 w-8 text-primary" />
              <Plus className="absolute -bottom-4 -right-4 h-8 w-8 text-primary" />

              <span
                data-content={words[0]}
                className="before:animate-gradient-background-1 relative before:absolute before:bottom-4 before:left-0 before:top-0 before:z-0 before:w-full before:px-2 before:content-[attr(data-content)] sm:before:top-0"
              >
                <span className="from-gradient-1-start to-gradient-1-end animate-gradient-foreground-1 bg-gradient-to-r bg-clip-text px-2 text-transparent sm:px-5">
                  {words[0]}
                </span>
              </span>
              <span
                data-content={words[1]}
                className="before:animate-gradient-background-2 relative before:absolute before:bottom-0 before:left-0 before:top-0 before:z-0 before:w-full before:px-2 before:content-[attr(data-content)] sm:before:top-0"
              >
                <span className="from-gradient-2-start to-gradient-2-end animate-gradient-foreground-2 bg-gradient-to-r bg-clip-text px-2 text-transparent sm:px-5">
                  {words[1]}
                </span>
              </span>
              <span
                data-content={words[2]}
                className="before:animate-gradient-background-3 relative before:absolute before:bottom-1 before:left-0 before:top-0 before:z-0 before:w-full before:px-2 before:content-[attr(data-content)] sm:before:top-0"
              >
                <span className="from-gradient-3-start to-gradient-3-end animate-gradient-foreground-3 bg-gradient-to-r bg-clip-text px-2 text-transparent sm:px-5">
                  {words[2]}
                </span>
              </span>
            </h1>
          </div>
        </div>
      </div>
    </div>
  );
}
