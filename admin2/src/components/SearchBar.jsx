import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";

const SearchBar = ({
  searchQuery,
  setSearchQuery,
  placeholder = "Search...",
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  onReset,
}) => {
  const handleClear = () => {
    setSearchQuery("");
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 w-full mt-4 mb-8">
      {/* Search Input */}
      <div className="relative flex-1 w-[400px]">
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
      {/* Date Pickers and Reset Button */}
      <div className="flex items-center gap-2 ml-auto">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-[180px] sm:w-[200px] justify-start text-left font-normal rounded-lg border-primary-200/50 bg-white/80",
                "focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm",
                !startDate && "text-primary-600/50"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4 text-primary-600" />
              {startDate ? format(startDate, "PPP") : <span>Start Date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 bg-white/90 border-primary-100/50 rounded-xl shadow-xl backdrop-blur-md animate-in slide-in-from-top">
            <Calendar
              mode="single"
              selected={startDate}
              onSelect={setStartDate}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-[180px] sm:w-[200px] justify-start text-left font-normal rounded-lg border-primary-200/50 bg-white/80",
                "focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm",
                !endDate && "text-primary-600/50"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4 text-primary-600" />
              {endDate ? format(endDate, "PPP") : <span>End Date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 bg-white/90 border-primary-100/50 rounded-xl shadow-xl backdrop-blur-md animate-in slide-in-from-top">
            <Calendar
              mode="single"
              selected={endDate}
              onSelect={setEndDate}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        <Button
          onClick={onReset}
          className="bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
        >
          Reset
        </Button>
      </div>
    </div>
  );
};

export default SearchBar;