"use client"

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
} from "@tanstack/react-table"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import DashboardDataTableColumnHeader from "../dashboard-data-table-column-header"
import DashboardDataTablePagination from "../dashboard-data-table-pagination"
import DashboardDataTableViewOptions from "../dashboard-data-table-view-options"
import DashboardActorTableActions from "./dashboard-actor-table-actions"
import DashboardActorTableAdd from "./dashboard-actor-table-add"
import { cn } from "@/lib/utils"
import DashboardActorTableModal from "./dashboard-actor-table-modal"
import { Mars, Search, Venus, VenusAndMars } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { gnrCountryVietName, gnrSex } from "@/utils/utils"
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group"

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
// export type Payment = {
//     id: string
//     amount: number
//     status: "pending" | "processing" | "success" | "failed"
//     email: string
// }

export const columns: ColumnDef<IActor>[] = [
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                onCheckedChange={(value) =>
                    table.toggleAllPageRowsSelected(!!value)
                }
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
        id: "id",
        accessorKey: "id",
    },
    {
        accessorKey: "name",
        header: ({ column }) => (
            <DashboardDataTableColumnHeader column={column} title="Họ và tên" />
        ),
        cell: ({ row }) => {
            const actor = row.original
            return <DashboardActorTableModal actorData={actor} />
        },
        enableHiding: false,
    },
    {
        id: "Ngày sinh",
        accessorKey: "lastLogin",
        header: "Ngày sinh",
        cell: ({ row }) => {
            const actor = row.original
            return !actor.birthday
                ? "Không có dữ liệu"
                : new Date(actor.birthday).toLocaleDateString("vi")
        },
    },
    {
        id: "Quốc tịch",
        accessorKey: "nationality",
        header: "Quốc tịch",
        cell: ({ row }) => {
            const actor = row.original
            return !actor.nationality
                ? "Không có dữ liệu"
                : gnrCountryVietName(actor.nationality)
        },
    },

    {
        id: "Giới tính",
        accessorKey: "sex",
        header: "Giới tính",
        cell: ({ row }) => {
            const actor = row.original
            return (
                <Badge variant="outline" className="flex items-center gap-2">
                    {actor.sex === "MALE" ? (
                        <Mars />
                    ) : actor.sex === "FEMALE" ? (
                        <Venus />
                    ) : (
                        <VenusAndMars />
                    )}
                    <span className="text-[12px]">{gnrSex(actor.sex)}</span>
                </Badge>
            )
        },
    },
    {
        id: "actions",
        // header: "Hành động",
        cell: ({ row }) => {
            const actor = row.original
            return <DashboardActorTableActions actorData={actor} />
        },
    },
]

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
}

export default function DashboardActorTable<TData, TValue>({
    columns,
    data,
}: DataTableProps<TData, TValue>) {
    const [sorting, setSorting] = useState<SortingState>([])
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
        id: false,
    })
    const [rowSelection, setRowSelection] = useState({})

    const [addedRows, setAddedRows] = useState<string[]>([])

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onSortingChange: setSorting,
        getSortedRowModel: getSortedRowModel(),
        onColumnFiltersChange: setColumnFilters,
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
        },
    })

    return (
        <div>
            <div className="flex items-center gap-2 py-4">
                <InputGroup className="max-w-sm">
                    <InputGroupInput
                        placeholder="Tìm kiếm theo tên..."
                        value={
                            (table
                                .getColumn("name")
                                ?.getFilterValue() as string) ?? ""
                        }
                        onChange={(event) =>
                            table
                                .getColumn("name")
                                ?.setFilterValue(event.target.value)
                        }
                    />

                    <InputGroupAddon>
                        <Search />
                    </InputGroupAddon>
                </InputGroup>
                <DashboardDataTableViewOptions table={table} />
                <DashboardActorTableAdd setAddedRows={setAddedRows} />
            </div>
            <div className="overflow-hidden rounded-md border">
                <Table>
                    <TableHeader className="px-5">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead
                                            key={header.id}
                                            className="last:w-10 nth-[2]:w-60 nth-last-[2]:w-30"
                                        >
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                      header.column.columnDef
                                                          .header,
                                                      header.getContext()
                                                  )}
                                        </TableHead>
                                    )
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row, index) => (
                                <TableRow
                                    key={row.id}
                                    data-state={
                                        row.getIsSelected() && "selected"
                                    }
                                    className={cn(
                                        addedRows.some(
                                            (item) =>
                                                item === row.getValue("id")
                                        ) && "bg-green-100 hover:bg-green-200"
                                    )}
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
                                    Không có kết quả.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
            <DashboardDataTablePagination table={table} className="mt-3 mb-3" />
        </div>
    )
}
