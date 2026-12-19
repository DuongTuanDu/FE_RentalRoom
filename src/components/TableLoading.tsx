import { cn } from "@/lib/utils";

interface TableLoadingProps {
  className?: string;
}

const TableLoading = ({ className }: TableLoadingProps) => (
  <div className={cn("flex items-center justify-center py-12", className)}>
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
  </div>
);

export default TableLoading;
