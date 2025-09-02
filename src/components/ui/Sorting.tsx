import type { SortingProps } from "@/types";

export default function Sorting({ itemsPerPage, setItemsPerPage, sortOrder, setSortOrder, searchTerm, setSearchTerm, setCurrentPage }: SortingProps) {
  return (
    <div className="flex items-center gap-3">
      <select
        value={itemsPerPage}
        onChange={(e) => {
          setItemsPerPage(parseInt(e.target.value) as 10 | 25 | 50);
          setCurrentPage(1);
        }}
        className="border border-gray-300 rounded px-2 py-1 text-sm text-gray-700"
      >
        <option value={10}>Items : 10</option>
        <option value={25}>Items : 25</option>
        <option value={50}>Items : 50</option>
      </select>
      <select
        value={sortOrder}
        onChange={(e) => {
          setSortOrder(e.target.value as "newest" | "oldest");
          setCurrentPage(1);
        }}
        className="border border-gray-300 rounded px-2 py-1 text-sm text-gray-700"
      >
        <option value="newest">Short by: Newest</option>
        <option value="oldest">Short by: Oldest</option>
      </select>
      <div className="relative">
        <input
          type="text"
          placeholder="Search"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="border border-gray-300 rounded px-3 py-1 pl-10 text-sm"
        />
        <svg className="absolute left-3 top-2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z" />
        </svg>
      </div>
    </div>
  );
}
