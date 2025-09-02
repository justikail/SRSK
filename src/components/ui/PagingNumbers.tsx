import type { PagingNumbersProps } from "@/types";

export default function PagingNumbers({ totalPages, setCurrentPage, currentPage }: PagingNumbersProps) {
  const getPageNumbers = () => {
    let start = Math.max(1, currentPage - 2);
    let end = start + 4;

    if (end > totalPages) {
      end = totalPages;
      start = Math.max(1, end - 4);
    }

    const pages = [];
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="flex items-center gap-1">
      <button onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="px-3 py-1 cursor-pointer rounded-md border bg-white text-[#155263] hover:bg-gray-100 disabled:opacity-50">
        &lt;
      </button>
      {pageNumbers.map((page) => (
        <button key={page} onClick={() => setCurrentPage(page)} className={`cursor-pointer px-3 py-1 rounded-md border text-sm ${currentPage === page ? "bg-[#155263] text-white" : "bg-white text-[#155263] hover:bg-gray-100"}`}>
          {page}
        </button>
      ))}
      <button
        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
        disabled={currentPage === totalPages}
        className="px-3 py-1 cursor-pointer rounded-md border bg-white text-[#155263] hover:bg-gray-100 disabled:opacity-50"
      >
        &gt;
      </button>
    </div>
  );
}
