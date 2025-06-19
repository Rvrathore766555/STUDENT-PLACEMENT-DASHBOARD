import { FaSearch } from 'react-icons/fa';

const SearchBar = ({ searchQuery, setSearchQuery, placeholder = 'Search...' }) => {
  return (
    <div className="relative w-full max-w-md mx-auto mb-4">
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm transition-all duration-200"
        aria-label="Search input"
      />
      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
        <FaSearch />
      </span>
    </div>
  );
};

export default SearchBar;