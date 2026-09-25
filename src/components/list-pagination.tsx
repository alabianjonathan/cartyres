import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function useListPagination<T>(items: T[], pageSize: number) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  useEffect(() => setPage(1), [items]);
  const goToPage = (next: number) => {
    setPage(Math.min(Math.max(next, 1), pageCount));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return {
    page: currentPage,
    pageCount,
    visible: items.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    goToPage,
  };
}

export function ListPagination({ page, pageCount, total, pageSize, label, onPageChange }: {
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  label: string;
  onPageChange: (page: number) => void;
}) {
  if (total <= pageSize) return null;
  const shown = Array.from({ length: pageCount }, (_, index) => index + 1)
    .filter((number) => number === 1 || number === pageCount || Math.abs(number - page) <= 1);
  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-2 border-t border-border pt-6" aria-label={`${label} pages`}>
      <span className="w-full text-center text-sm text-muted-foreground">
        Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total} · Page {page} of {pageCount}
      </span>
      <Button type="button" variant="outline" size="icon" onClick={() => onPageChange(page - 1)} disabled={page === 1} aria-label="Previous page"><ChevronLeft /></Button>
      {shown.map((number, index) => (
        <span key={number} className="flex items-center gap-2">
          {index > 0 && number - (shown[index - 1] ?? number) > 1 ? <span aria-hidden="true" className="px-1 text-muted-foreground">…</span> : null}
          <Button type="button" size="icon" variant={page === number ? "default" : "outline"} onClick={() => onPageChange(number)} aria-label={`Page ${number}`} aria-current={page === number ? "page" : undefined}>{number}</Button>
        </span>
      ))}
      <Button type="button" variant="outline" size="icon" onClick={() => onPageChange(page + 1)} disabled={page === pageCount} aria-label="Next page"><ChevronRight /></Button>
    </nav>
  );
}