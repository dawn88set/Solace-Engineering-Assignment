import { Search } from "lucide-react";

interface EmptyStateProps {
  searchTerm?: string;
}

export default function EmptyState({ searchTerm }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <Search className="h-10 w-10 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {searchTerm ? "No advocates found" : "No advocates available"}
      </h3>
      <p className="text-gray-600 text-center max-w-md">
        {searchTerm
          ? `We couldn't find any advocates matching "${searchTerm}". Try adjusting your search terms.`
          : "There are currently no advocates available. Please check back later."}
      </p>
    </div>
  );
}