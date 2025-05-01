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
import { ArrowUpDown, ChevronDown, Download, MoreHorizontal, Search, Trash2, FlaskConical } from "lucide-react";
import { format } from "date-fns";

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
  switch (testType) {
    case 'Blood Count':
      return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 2a4 4 0 0 1 4 4v2h-3a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h3v2a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z"></path></svg> // Placeholder drop icon
    case 'Urinalysis':
      return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path></svg>; // Placeholder beaker icon
    case 'Lipid Panel':
      return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"></path><path d="m9 12 2 2 4-4"></path></svg>; // Placeholder shield check
     case 'Thyroid Function':
      return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19.1 13.2C20.5 12.1 21 10.6 21 9c0-3.9-3.1-7-7-7s-7 3.1-7 7c0 1.6.5 3.1 1.9 4.2"/><path d="m11 13 2.7 2.7a4.8 4.8 0 0 0 6.8-6.8L17 5.5"/><path d="M12.5 7.5 11 9"/><path d="m7 13 3 3"/><path d="m10 16 2 2"/><path d="M13.5 19.5 15 21"/><path d="M3 21h18"/></svg>; // Placeholder activity
    default:
      return <FlaskConical className="h-4 w-4" />;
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
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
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
            {row.getValue("testType")}
          </div>
        ),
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
          >
            Date
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => <div>{format(row.getValue("date"), "PPp")}</div>,
    },
     {
        accessorKey: "notes",
        header: "Notes",
        cell: ({ row }) => <div className="text-sm text-muted-foreground truncate max-w-xs">{row.getValue("notes") || '-'}</div>,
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
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(result.id)}
              >
                Copy Result ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
                <AlertDialogTrigger asChild>
                   <DropdownMenuItem className="text-destructive focus:bg-destructive/20 focus:text-destructive">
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
                    for Patient ID <span className="font-medium">{result.patientId}</span> on <span className="font-medium">{format(result.date, "PP")}</span>.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive hover:bg-destructive/90"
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
      filtered = filtered.filter(item =>
        Object.values(item).some(val =>
          String(val).toLowerCase().includes(lowerCaseFilter)
        )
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
    },
  });

  const exportData = () => {
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const dataToExport = selectedRows.length > 0 ? selectedRows.map(row => row.original) : filteredData;

    if(dataToExport.length === 0) {
        alert("No data to export.");
        return;
    }

    const csvContent = "data:text/csv;charset=utf-8,"
      + Object.keys(dataToExport[0]).join(",") + "\n"
      + dataToExport.map(row => Object.values(row).map(value => {
          if (value instanceof Date) return format(value, "yyyy-MM-dd HH:mm:ss");
          // Escape commas and quotes
          const strValue = String(value).replace(/"/g, '""');
          return `"${strValue}"`;
        }).join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "lab_results.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  return (
    <div className="w-full space-y-4">
        <h2 className="text-xl font-semibold text-secondary-foreground">Lab Results</h2>
       <div className="flex flex-col md:flex-row items-center gap-4">
         <div className="relative w-full md:flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search all fields..."
              value={globalFilter}
              onChange={(event) => setGlobalFilter(event.target.value)}
              className="pl-10 w-full"
            />
          </div>

         <Select value={testTypeFilter ?? ""} onValueChange={(value) => setTestTypeFilter(value === "all" ? null : value)}>
            <SelectTrigger className="w-full md:w-[180px]">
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
                    "w-full md:w-[240px] justify-start text-left font-normal",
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
                    <Button variant="ghost" size="sm" className="w-full justify-start mt-1" onClick={() => setDateFilter(null)}>Clear Date Filter</Button>
                  )}
              </PopoverContent>
            </Popover>


        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-full md:w-auto ml-auto">
              Columns <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {column.id === 'patientId' ? 'Patient ID' : column.id}
                  </DropdownMenuCheckboxItem>
                );
              })}
          </DropdownMenuContent>
        </DropdownMenu>

         <Button onClick={exportData} variant="outline" className="w-full md:w-auto">
           <Download className="mr-2 h-4 w-4" /> Export CSV
         </Button>
      </div>
      <div className="rounded-md border shadow-sm bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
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
                  className="transition-colors duration-150 ease-in-out"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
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
                  className="h-24 text-center"
                >
                  No results found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        <div className="space-x-2">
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
        </div>
      </div>
    </div>
  );
}

