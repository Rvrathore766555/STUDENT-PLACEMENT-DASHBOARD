import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

const SearchBar = ({ searchQuery, setSearchQuery, placeholder = "Search..." }) => {
  const handleClear = () => {
    setSearchQuery("");
  };

  return (
    <div className="relative w-full max-w-xl mx-auto mt-4 mb-8 px-4 sm:px-0 sm:max-w-lg lg:max-w-xl">
      <div className="flex items-center rounded-2xl border border-primary-300/20 bg-gradient-to-r from-white/20 to-white/30 backdrop-blur-lg shadow-sm">
        <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-primary-600">
          <Search className="h-5 w-5" />
        </span>
        <Input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "border-none bg-transparent pl-12 pr-12 py-3 text-base text-primary-900 placeholder-primary-600 font-semibold",
            "focus:ring-2 focus:ring-primary-500/30 focus:ring-offset-0 transition-all duration-300 ease-in-out",
            "rounded-2xl w-full"
          )}
          aria-label="Search input"
        />
        {searchQuery && (
          <button
            onClick={handleClear}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-primary-600 p-1.5 rounded-full"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;