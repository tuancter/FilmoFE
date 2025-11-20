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
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import {
    IconCircleCheckFilled,
    IconClockFilled,
    IconOctagonMinusFilled,
} from "@tabler/icons-react"
import DashboardTransactionTableModal from "./dashboard-transaction-table-modal"
import { convertCurrency } from "@/utils/utils"

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
// export type Payment = {
//     id: string
//     amount: number
//     status: "pending" | "processing" | "success" | "failed"
//     email: string
// }

export const columns: ColumnDef<ITransaction>[] = [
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
        accessorKey: "vnPayTxnRef",
        header: ({ column }) => (
            <DashboardDataTableColumnHeader
                column={column}
                title="Mã giao dịch"
                className="px-4.5"
            />
        ),
        cell: ({ row }) => {
            const transaction = row.original
            return (
                <DashboardTransactionTableModal transactionData={transaction} />
            )
        },
        enableHiding: false,
    },
    {
        id: "Phân loại",
        accessorKey: "type",
        header: ({ column }) => (
            <DashboardDataTableColumnHeader column={column} title="Phân loại" />
        ),
        cell: ({ row }) => {
            const transaction = row.original
            return (
                <Badge variant="outline" className="flex items-center gap-2">
                    <span className="text-[13px]">{transaction.type}</span>
                </Badge>
            )
        },
    },
    {
        id: "Số tiền",
        accessorKey: "amount",
        header: ({ column }) => (
            <DashboardDataTableColumnHeader column={column} title="Số tiền" />
        ),
        cell: ({ row }) => {
            const transaction = row.original
            return <span>{convertCurrency(transaction.amount)}</span>
        },
    },
    {
        id: "Thời gian",
        accessorKey: "lastLogin",
        header: ({ column }) => (
            <DashboardDataTableColumnHeader
                column={column}
                title="Thời gian thực hiện"
            />
        ),
        cell: ({ row }) => {
            const transaction = row.original
            return new Date(transaction.createdAt).toLocaleString("vn")
        },
    },
    {
        id: "Mã phản hồi",
        accessorKey: "vnPayResponseCode",
        header: "Mã phản hồi",
        cell: ({ row }) => {
            const transaction = row.original
            return (
                <Badge variant="outline" className="flex items-center gap-2">
                    <span className="text-[13px]">
                        {transaction.vnPayResponseCode || "Không xác định"}
                    </span>
                </Badge>
            )
        },
    },
    {
        id: "Trạng thái",
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => {
            const transaction = row.original
            return (
                <Badge variant="outline" className="flex items-center gap-2">
                    {transaction.status === "SUCCESS" ? (
                        <>
                            <IconCircleCheckFilled className="text-green-400" />
                            <span>Thành công</span>
                        </>
                    ) : transaction.status === "PENDING" ? (
                        <>
                            <IconClockFilled className="text-blue-400" />
                            <span>Đang xử lý</span>
                        </>
                    ) : (
                        <>
                            <IconOctagonMinusFilled className="text-red-400" />
                            <span>Thất bại</span>
                        </>
                    )}
                </Badge>
            )
        },
    },
]

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
}

export default function DashboardTransactionTable<TData, TValue>({
    columns,
    data,
}: DataTableProps<TData, TValue>) {
    const [sorting, setSorting] = useState<SortingState>([])
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        {}
    )
    const [rowSelection, setRowSelection] = useState({})

    const [addedRows, setAddedRows] = useState(0)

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
                <Input
                    placeholder="Tìm kiếm theo mã giao dịch..."
                    value={
                        (table
                            .getColumn("vnPayTxnRef")
                            ?.getFilterValue() as string) ?? ""
                    }
                    onChange={(event) =>
                        table
                            .getColumn("vnPayTxnRef")
                            ?.setFilterValue(event.target.value)
                    }
                    className="max-w-sm"
                />
                <DashboardDataTableViewOptions table={table} />
            </div>
            <div className="overflow-hidden rounded-md border">
                <Table>
                    <TableHeader className="px-5">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead key={header.id} className="">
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
                                        index < addedRows &&
                                            "bg-green-100 hover:bg-green-200"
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
