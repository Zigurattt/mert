import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export type FormatFileProps =
  | "doc"
  | "docx"
  | "pdf"
  | "md"
  | "mdx"
  | "csv"
  | "xls"
  | "xlsx"
  | "txt"
  | "ppt"
  | "pptx"
  | "zip"
  | "rar"
  | "tar"
  | "gz"
  | "code"
  | "html"
  | "js"
  | "jsx"
  | "tsx"
  | "ts"
  | "css"
  | "json"
  | "img"
  | "png"
  | "jpg"
  | "jpeg"
  | "webp"
  | "gif"
  | "svg"
  | "audio"
  | "mp3"
  | "wav"
  | "video"
  | "mp4"
  | "file";

type FileCardSize = "sm" | "md" | "lg";

type FileCardProps = {
  formatFile: FormatFileProps;
  size?: FileCardSize;
  className?: string;
};

const colorBannerMap: Record<FormatFileProps, string> = {
  doc: "bg-blue-500 text-white",
  docx: "bg-blue-500 text-white",
  pdf: "bg-red-500 text-white",
  md: "bg-neutral-600 text-white",
  mdx: "bg-neutral-600 text-white",
  txt: "bg-gray-500 text-white",
  csv: "bg-teal-700 text-white",
  xls: "bg-emerald-600 text-white",
  xlsx: "bg-emerald-600 text-white",
  ppt: "bg-orange-500 text-white",
  pptx: "bg-orange-500 text-white",
  zip: "bg-purple-500 text-white",
  rar: "bg-purple-600 text-white",
  tar: "bg-yellow-600 text-white",
  gz: "bg-yellow-700 text-white",
  html: "bg-orange-600 text-white",
  js: "bg-yellow-600 text-white",
  jsx: "bg-blue-600 text-white",
  ts: "bg-blue-600 text-white",
  css: "bg-blue-600 text-white",
  json: "bg-yellow-500 text-white",
  tsx: "bg-blue-600 text-white",
  code: "bg-orange-600 text-white",
  img: "bg-pink-500 text-white",
  png: "bg-neutral-600 text-white",
  jpg: "bg-green-700 text-white",
  jpeg: "bg-green-700 text-white",
  webp: "bg-pink-500 text-white",
  gif: "bg-pink-500 text-white",
  svg: "bg-pink-500 text-white",
  audio: "bg-fuchsia-600 text-white",
  mp3: "bg-fuchsia-600 text-white",
  wav: "bg-fuchsia-600 text-white",
  video: "bg-green-700 text-white",
  mp4: "bg-green-700 text-white",
  file: "bg-slate-500 text-white",
};

const sizeMap: Record<FileCardSize, { card: string; banner: string; body: string; gap: string }> = {
  sm: { card: "w-10 h-12", banner: "text-[7px] py-[1px]", body: "p-1 gap-[2px]", gap: "gap-[2px]" },
  md: { card: "w-14 h-18", banner: "text-[9px] py-[2px]", body: "p-1.5 gap-1", gap: "gap-1" },
  lg: { card: "w-20 h-24", banner: "text-[11px] py-[3px]", body: "p-2 gap-1.5", gap: "gap-1.5" },
};

const Bar = ({ className }: { className?: string }) => (
  <div className={cn("h-[3px] rounded-sm bg-current opacity-30", className)} />
);

export const FileCard = ({ formatFile, size = "md", className }: FileCardProps) => {
  const colorBannerClass = colorBannerMap[formatFile] ?? colorBannerMap.file;
  const dims = sizeMap[size];

  let placeholder: ReactNode = (
    <div className={cn("flex flex-col w-full h-full", dims.body)}>
      <Bar className="w-3/4" />
      <Bar className="w-full" />
      <Bar className="w-5/6" />
      <Bar className="w-2/3" />
      <Bar className="w-full" />
    </div>
  );

  if (formatFile === "md" || formatFile === "mdx") {
    placeholder = (
      <div className={cn("flex flex-col w-full h-full text-current", dims.body)}>
        <span className="text-[10px] font-bold leading-none">#</span>
        <Bar className="w-full" />
        <Bar className="w-3/4" />
      </div>
    );
  }

  if (formatFile === "xls" || formatFile === "xlsx" || formatFile === "csv") {
    placeholder = (
      <div className={cn("grid grid-cols-3 w-full h-full", dims.body)}>
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="border border-current/20" />
        ))}
      </div>
    );
  }

  if (formatFile === "zip" || formatFile === "rar" || formatFile === "tar" || formatFile === "gz") {
    placeholder = (
      <div className={cn("flex flex-col items-center w-full h-full", dims.body)}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="w-2 h-1 bg-current/40 rounded-sm my-[1px]" />
        ))}
      </div>
    );
  }

  if (formatFile === "ppt" || formatFile === "pptx") {
    placeholder = (
      <div className={cn("flex flex-col w-full h-full", dims.body)}>
        <div className="w-full h-1/2 border border-current/30 rounded-sm" />
        <Bar className="w-full mt-1" />
        <Bar className="w-2/3" />
      </div>
    );
  }

  if (
    formatFile === "img" ||
    formatFile === "png" ||
    formatFile === "jpg" ||
    formatFile === "jpeg" ||
    formatFile === "webp" ||
    formatFile === "gif" ||
    formatFile === "svg"
  ) {
    placeholder = (
      <div className={cn("flex items-end justify-center w-full h-full relative", dims.body)}>
        <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-current/60" />
        <div className="w-full h-1/2 bg-current/20 rounded-sm" />
      </div>
    );
  }

  if (formatFile === "video" || formatFile === "mp4") {
    placeholder = (
      <div className={cn("flex items-center justify-center w-full h-full", dims.body)}>
        <div className="w-0 h-0 border-y-[6px] border-y-transparent border-l-[10px] border-l-current/70" />
      </div>
    );
  }

  if (formatFile === "audio" || formatFile === "mp3" || formatFile === "wav") {
    placeholder = (
      <div className={cn("flex items-end justify-center w-full h-full gap-[2px]", dims.body)}>
        {[3, 6, 4, 8, 5, 7, 3].map((h, i) => (
          <div key={i} className="w-[2px] bg-current/60 rounded-sm" style={{ height: `${h * 2}px` }} />
        ))}
      </div>
    );
  }

  if (
    formatFile === "html" ||
    formatFile === "js" ||
    formatFile === "jsx" ||
    formatFile === "tsx" ||
    formatFile === "ts" ||
    formatFile === "code"
  ) {
    placeholder = (
      <div className={cn("flex flex-col w-full h-full font-mono leading-none text-[7px]", dims.body)}>
        <span>{"<>"}</span>
        <span className="pl-1">{"</>"}</span>
        <span>{"<>"}</span>
      </div>
    );
  }

  if (formatFile === "css" || formatFile === "json") {
    placeholder = (
      <div className={cn("flex flex-col w-full h-full font-mono leading-none text-[7px]", dims.body)}>
        <span>{"{"}</span>
        <Bar className="w-2/3 ml-1" />
        <Bar className="w-1/2 ml-1" />
        <span>{"}"}</span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex flex-col rounded-md border border-border/60 bg-background shadow-sm overflow-hidden flex-shrink-0 transition-transform hover:scale-105",
        dims.card,
        className
      )}
    >
      <div
        className={cn(
          "uppercase font-bold tracking-wide text-center leading-none",
          dims.banner,
          colorBannerClass
        )}
      >
        {formatFile}
      </div>
      <div className={cn("flex-1 flex items-stretch", colorBannerClass.split(" ")[0].replace("bg-", "text-"))}>
        {placeholder}
      </div>
    </div>
  );
};

/**
 * Map a MIME type or filename to a FormatFileProps for FileCard.
 */
export const getFileFormat = (mimeType?: string, fileName?: string): FormatFileProps => {
  const mt = (mimeType || "").toLowerCase();
  const ext = (fileName?.split(".").pop() || "").toLowerCase();

  if (mt.startsWith("image/") || ["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext)) {
    if (ext === "png") return "png";
    if (ext === "jpg" || ext === "jpeg") return "jpeg";
    if (ext === "webp") return "webp";
    if (ext === "gif") return "gif";
    if (ext === "svg") return "svg";
    return "img";
  }
  if (mt.startsWith("video/") || ["mp4", "mov", "webm", "avi", "mkv"].includes(ext)) return "video";
  if (mt.startsWith("audio/") || ["mp3", "wav", "ogg", "m4a"].includes(ext)) return "audio";
  if (mt === "application/pdf" || ext === "pdf") return "pdf";
  if (ext === "doc" || ext === "docx" || mt.includes("word")) return "doc";
  if (ext === "xls" || ext === "xlsx" || mt.includes("excel") || mt.includes("spreadsheet")) return "xlsx";
  if (ext === "ppt" || ext === "pptx" || mt.includes("presentation")) return "pptx";
  if (ext === "csv" || mt === "text/csv") return "csv";
  if (ext === "txt" || mt === "text/plain") return "txt";
  if (ext === "md" || ext === "mdx") return "md";
  if (ext === "json" || mt === "application/json") return "json";
  if (ext === "css") return "css";
  if (ext === "html" || mt === "text/html") return "html";
  if (ext === "js") return "js";
  if (ext === "jsx") return "jsx";
  if (ext === "ts") return "ts";
  if (ext === "tsx") return "tsx";
  if (["zip", "rar", "tar", "gz"].includes(ext)) return ext as FormatFileProps;
  return "file";
};

export default FileCard;
