import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface SearchFilterProps {
  searchTerm: string;
  resourceFilter: string;
  onSearchChange: (value: string) => void;
  onResourceFilterChange: (value: string) => void;
}

const SearchFilter: React.FC<SearchFilterProps> = ({
  searchTerm,
  resourceFilter,
  onSearchChange,
  onResourceFilterChange
}) => {
  return (
    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 items-center">
      <div className="relative w-full sm:w-auto">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-gray-400" />
        </div>
        <Input
          type="text"
          placeholder="Search hospitals..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 w-full sm:w-64"
        />
      </div>
      <Select
        value={resourceFilter}
        onValueChange={onResourceFilterChange}
      >
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="Filter by resource" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Resources</SelectItem>
          <SelectItem value="beds">Hospital Beds</SelectItem>
          <SelectItem value="icu">ICU Beds</SelectItem>
          <SelectItem value="ambulances">Ambulances</SelectItem>
          <SelectItem value="oxygen">Oxygen</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default SearchFilter;
