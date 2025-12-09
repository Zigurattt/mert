"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface ArticleCardProps {
  headline: string;
  excerpt: string;
  cover?: string;
  tag?: string;
  readingTime?: number; // in seconds
  writer?: string;
  publishedAt?: Date;
  clampLines?: number;
  onClick?: () => void;
}

// Human-friendly read time: seconds -> "X dk okuma"
export function formatReadTime(seconds: number): string {
  if (!seconds || seconds < 60) return "1 dk okuma";
  const minutes = Math.ceil(seconds / 60);
  return `${minutes} dk okuma`;
}

// Date -> "15 Ağu 2025" (localized Turkish)
export function formatPostDate(date: Date): string {
  if (!date) return "";
  return date.toLocaleDateString("tr-TR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  cover,
  tag,
  readingTime,
  headline,
  excerpt,
  writer,
  publishedAt,
  clampLines = 3,
  onClick,
}) => {
  const hasMeta = tag || readingTime;
  const hasFooter = writer || publishedAt;

  return (
    <Card 
      className="flex w-full flex-col gap-3 overflow-hidden rounded-3xl border border-border bg-card p-3 shadow-lg transition-all duration-300 hover:border-muted-foreground/30 hover:shadow-xl cursor-pointer group"
      onClick={onClick}
    >
      {cover && (
        <CardHeader className="p-0">
          <div className="relative h-56 w-full overflow-hidden rounded-2xl">
            <img
              src={cover}
              alt={headline}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        </CardHeader>
      )}

      <CardContent className="flex-grow p-3">
        {hasMeta && (
          <div className="mb-4 flex items-center text-sm text-muted-foreground">
            {tag && (
              <Badge className="rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground hover:bg-muted/80 border-0">
                {tag}
              </Badge>
            )}
            {tag && readingTime && <span className="mx-2">•</span>}
            {readingTime && <span>{formatReadTime(readingTime)}</span>}
          </div>
        )}

        <h2 className="mb-2 text-xl font-bold leading-tight text-card-foreground line-clamp-2">
          {headline}
        </h2>

        <p
          className={cn("text-muted-foreground text-sm", {
            "overflow-hidden text-ellipsis [-webkit-box-orient:vertical] [display:-webkit-box]":
              clampLines && clampLines > 0,
          })}
          style={{
            WebkitLineClamp: clampLines,
          }}
        >
          {excerpt}
        </p>
      </CardContent>

      {hasFooter && (
        <CardFooter className="flex items-center justify-between p-3 pt-0">
          {writer && (
            <div>
              <p className="text-xs text-muted-foreground">Yazar</p>
              <p className="text-sm font-semibold text-foreground">{writer}</p>
            </div>
          )}
          {publishedAt && (
            <div className={writer ? "text-right" : ""}>
              <p className="text-xs text-muted-foreground">Yayın Tarihi</p>
              <p className="text-sm font-semibold text-foreground">
                {formatPostDate(publishedAt)}
              </p>
            </div>
          )}
        </CardFooter>
      )}
    </Card>
  );
};
