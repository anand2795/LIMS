"use client";

import * as React from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronDown, Download, MoreHorizontal, Search, Trash2, FlaskConical, CalendarIcon } from "lucide-react"; // Added CalendarIcon
import { format } from "date-fns";

import { cn } from "@/lib/utils"; // Added import for cn
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

import type { LabResult } from "@/lib/types";
import { testTypes } from "@/lib/mockData";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";


interface ResultsTableProps {
  data: LabResult[];
  deleteResult: (id: string) => void;
}

const getIconForTestType = (testType: string) => {
  // Using placeholder icons for variety, replace with actual relevant icons if available
  switch (testType) {
    case 'Blood Count':
      // Using an inline SVG that resembles a blood drop
      return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0L12 2.69z"></path></svg>;
    case 'Urinalysis':
       // Using an inline SVG that resembles a beaker
      return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><path d="M6 14h12"></path></svg>;
    case 'Lipid Panel':
      // Using an inline SVG resembling a heartbeat or wave
       return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>;
     case 'Thyroid Function':
      // Using an inline SVG resembling a simplified thyroid gland or butterfly shape
       return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8c-2.5 0-5 2.5-5 6s2.5 6 5 6 5-2.5 5-6-2.5-6-5-6Z"/><path d="M14.5 3A9.9 9.9 0 0 1 20 8a9.9 9.9 0 0 1-5.5 5"/><path d="M9.5 3A9.9 9.9 0 0 0 4 8a9.9 9.9 0 0 0 5.5 5"/></svg>;
    case 'Glucose Test':
        // Using an inline SVG representing a sugar cube or molecule structure
        return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22v-5"/><path d="M12 12v5"/><path d="M12 7V2"/><path d="M12 12H7"/><path d="M17 12h-5"/><path d="M7 7l3.4-3.4"/><path d="M13.6 10.4 17 7"/><path d="M7 17l3.4 3.4"/><path d="M13.6 13.6 17 17"/></svg>;
    case 'Culture':
        // Using an inline SVG representing a petri dish
        return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.5 0 4.7.9 6.4 2.3"/><path d="M12 3v1m0 16v1m8.7-8.7h-1M4.3 12H3m7.4-6.3.7-.7m0 12.6-.7-.7M6.3 7.4l-.7-.7m12.1 7.3-.7.7"/></svg>;
    default:
      return <FlaskConical className="h-4 w-4 text-muted-foreground" />;
  }
};


export function ResultsTable({ data, deleteResult }: ResultsTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [globalFilter, setGlobalFilter] = React.useState('');
  const [testTypeFilter, setTestTypeFilter] = React.useState<string | null>(null);
  const [dateFilter, setDateFilter] = React.useState<Date | null>(null);

   const columns: ColumnDef<LabResult>[] = React.useMemo(() => [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-[2px]"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-[2px]"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
        accessorKey: "testType",
        header: "Test Type",
        cell: ({ row }) => (
          <div className="flex items-center gap-2 capitalize">
            {getIconForTestType(row.getValue("testType"))}
            <span className="font-medium">{row.getValue("testType")}</span>
          </div>
        ),
         meta: {
           className: "font-medium",
         },
      },
    {
      accessorKey: "patientId",
      header: "Patient ID",
      cell: ({ row }) => <div className="lowercase">{row.getValue("patientId")}</div>,
    },
    {
      accessorKey: "result",
      header: "Result",
      cell: ({ row }) => <div>{row.getValue("result")}</div>,
    },
    {
      accessorKey: "technician",
      header: "Technician",
      cell: ({ row }) => <div>{row.getValue("technician")}</div>,
    },
    {
      accessorKey: "date",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="-ml-4" // Adjust alignment
          >
            Date
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => <div>{format(row.getValue("date"), "PPp")}</div>, // Using PPp for more detail
    },
     {
        accessorKey: "notes",
        header: "Notes",
        cell: ({ row }) => <div className="text-sm text-muted-foreground truncate max-w-[200px] md:max-w-xs">{row.getValue("notes") || '-'}</div>, // Slightly more width on smaller screens
        enableSorting: false, // Notes usually aren't sorted
      },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const result = row.original;

        return (
         <AlertDialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[160px]">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(result.id)}
              >
                Copy Result ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
                <AlertDialogTrigger asChild>
                   {/* Using destructive variant for visual cue */}
                   <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                     <Trash2 className="mr-2 h-4 w-4" /> Delete Result
                    </DropdownMenuItem>
                </AlertDialogTrigger>
            </DropdownMenuContent>
          </DropdownMenu>
            <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the lab result
                    for Patient ID <span className="font-medium">{result.patientId}</span> recorded on <span className="font-medium">{format(result.date, "PP")}</span>.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className={buttonVariants({ variant: "destructive" })} // Using buttonVariants for consistency
                     onClick={() => deleteResult(result.id)}
                    >
                    Yes, delete result
                    </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
           </AlertDialog>
        );
      },
    },
  ], [deleteResult]);


  const filteredData = React.useMemo(() => {
     let filtered = data;

    if (globalFilter) {
      const lowerCaseFilter = globalFilter.toLowerCase();
      // Improved filtering to check specific relevant fields
      filtered = filtered.filter(item =>
        item.patientId.toLowerCase().includes(lowerCaseFilter) ||
        item.testType.toLowerCase().includes(lowerCaseFilter) ||
        item.result.toLowerCase().includes(lowerCaseFilter) ||
        item.technician.toLowerCase().includes(lowerCaseFilter) ||
        (item.notes && item.notes.toLowerCase().includes(lowerCaseFilter))
      );
    }

    if (testTypeFilter) {
      filtered = filtered.filter(item => item.testType === testTypeFilter);
    }

     if (dateFilter) {
      const filterDateStr = format(dateFilter, 'yyyy-MM-dd');
      filtered = filtered.filter(item => format(item.date, 'yyyy-MM-dd') === filterDateStr);
    }

    return filtered;
  }, [data, globalFilter, testTypeFilter, dateFilter]);


  const table = useReactTable({
    data: filteredData,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
       // No need for globalFilter state here, handled separately
    },
     initialState: {
      pagination: {
          pageSize: 10, // Set default page size
      },
    },
  });

  const exportData = () => {
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    // Decide whether to export selected rows or all currently filtered rows
    const dataToExport = selectedRows.length > 0 ? selectedRows.map(row => row.original) : filteredData;

    if(dataToExport.length === 0) {
        // Consider using toast notification instead of alert
        // toast({ title: "No Data", description: "There is no data to export based on current filters/selection." });
        alert("No data to export.");
        return;
    }

    // Define CSV headers based on visible columns for better relevance
    const visibleColumns = table.getVisibleLeafColumns().filter(col => col.id !== 'select' && col.id !== 'actions');
    const headers = visibleColumns.map(col => col.id);

    const csvContent = "data:text/csv;charset=utf-8,"
      + headers.join(",") + "\n"
      + dataToExport.map(row => headers.map(header => {
          let value = row[header as keyof LabResult];
          if (value instanceof Date) {
            return format(value, "yyyy-MM-dd HH:mm:ss"); // Consistent date format
          }
          // Escape commas and quotes more robustly
          const strValue = String(value ?? '').replace(/"/g, '""'); // Handle null/undefined
          return `"${strValue}"`; // Always quote fields
        }).join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    // More descriptive filename
    const timestamp = format(new Date(), 'yyyyMMdd_HHmmss');
    link.setAttribute("download", `lab_results_export_${timestamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link); // Clean up the link element
  };


  return (
    <div className="w-full space-y-4">
        <h2 className="text-xl font-semibold text-secondary-foreground mb-2">Lab Results</h2>
       {/* Improved layout for filter controls */}
       <div className="flex flex-col md:flex-row items-center justify-between gap-2 mb-4">
         <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
            <div className="relative w-full sm:w-auto flex-grow">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                placeholder="Search results..."
                value={globalFilter}
                onChange={(event) => setGlobalFilter(event.target.value)}
                className="pl-10 w-full sm:w-[200px] lg:w-[250px]" // Responsive width
                />
            </div>

            <Select value={testTypeFilter ?? ""} onValueChange={(value) => setTestTypeFilter(value === "all" ? null : value)}>
                <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by Test Type" />
                </SelectTrigger>
                <SelectContent>
                <SelectItem value="all">All Test Types</SelectItem>
                {testTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                    {type}
                    </SelectItem>
                ))}
                </SelectContent>
            </Select>

            <Popover>
                <PopoverTrigger asChild>
                    <Button
                    variant={"outline"}
                    className={cn(
                        "w-full sm:w-auto lg:w-[240px] justify-start text-left font-normal", // Adjusted width
                        !dateFilter && "text-muted-foreground"
                    )}
                    >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFilter ? format(dateFilter, "PPP") : <span>Filter by Date</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                    mode="single"
                    selected={dateFilter}
                    onSelect={(date) => setDateFilter(date ?? null)}
                    initialFocus
                    />
                    {dateFilter && (
                        <Button variant="ghost" size="sm" className="w-full justify-start mt-1 text-sm" onClick={() => setDateFilter(null)}>Clear Date Filter</Button>
                    )}
                </PopoverContent>
                </Popover>
           </div>


         <div className="flex items-center gap-2 mt-2 md:mt-0 w-full md:w-auto justify-end">
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" className="ml-auto">
                Columns <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => {
                    // Make column IDs more readable
                    const headerText = typeof column.columnDef.header === 'string'
                        ? column.columnDef.header
                        : column.id;
                    return (
                    <DropdownMenuCheckboxItem
                        key={column.id}
                        className="capitalize"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                        }
                    >
                         {headerText}
                    </DropdownMenuCheckboxItem>
                    );
                })}
            </DropdownMenuContent>
            </DropdownMenu>

            <Button onClick={exportData} variant="outline">
            <Download className="mr-2 h-4 w-4" /> Export CSV
            </Button>
          </div>
      </div>

      <div className="rounded-md border shadow-sm bg-card overflow-hidden"> {/* Added overflow-hidden */}
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id} className={cn(
                        header.column.columnDef.meta?.className // Apply meta className if exists
                      )}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="transition-colors duration-150 ease-in-out hover:bg-muted/50 data-[state=selected]:bg-muted/80" // Subtle selection style
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={cn(
                        cell.column.columnDef.meta?.className // Apply meta className if exists
                      )}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground" // Improved empty state styling
                >
                  No results found matching your criteria.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {/* Pagination Controls */}
       <div className="flex items-center justify-between space-x-2 py-4">
         <div className="flex-1 text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length} of{" "}
            {table.getFilteredRowModel().rows.length} row(s) selected.
             <span className="mx-2">|</span>
             Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
        </div>
         <div className="flex items-center space-x-2">
            <Button
                variant="outline"
                size="sm"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
            >
                First
            </Button>
            <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
            >
                Previous
            </Button>
            <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
            >
                Next
            </Button>
             <Button
                variant="outline"
                size="sm"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
            >
                Last
            </Button>
        </div>
      </div>
    </div>
  );
}

// Add buttonVariants to imports if not already present
import { buttonVariants } from "@/components/ui/button";
