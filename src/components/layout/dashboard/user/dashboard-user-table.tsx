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
import DashboardUserTableActions from "./dashboard-user-table-actions"
import DashboardUserTableAdd from "./dashboard-user-table-add"
import { cn } from "@/lib/utils"
import DashboardUserTableModal from "./dashboard-user-table-modal"
import {
    Search,
    ShieldUser,
    SquareUserRound,
    UserRound,
    Wrench,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
    IconCircleCheckFilled,
    IconOctagonMinusFilled,
} from "@tabler/icons-react"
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

export const columns: ColumnDef<IUser>[] = [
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
        meta: true,
    },
    {
        accessorKey: "displayName",
        header: ({ column }) => (
            <DashboardDataTableColumnHeader
                column={column}
                title="Tên người dùng"
            />
        ),
        cell: ({ row }) => {
            const user = row.original
            return <DashboardUserTableModal userData={user} />
        },
        enableHiding: false,
    },
    {
        id: "email",
        accessorKey: "email",
        header: ({ column }) => (
            <DashboardDataTableColumnHeader column={column} title="Email" />
        ),
    },
    {
        id: "Đăng nhập lần cuối",
        accessorKey: "lastLogin",
        header: "Đăng nhập lần cuối",
        cell: ({ row }) => {
            const user = row.original
            return !user.lastLogin
                ? "Chưa hoạt động"
                : new Date(user.lastLogin).toLocaleString("vi")
        },
    },
    {
        id: "Vai trò",
        accessorKey: "role",
        header: "Vai trò",
        cell: ({ row }) => {
            const user = row.original
            return (
                <Badge variant="outline" className="flex items-center gap-2">
                    {user.role === "ADMIN" ? (
                        <Wrench size={20} />
                    ) : (
                        <UserRound size={20} />
                    )}
                    <span className="text-[13px]">{user.role}</span>
                </Badge>
            )
        },
    },
    {
        id: "Phân loại",
        accessorKey: "provider",
        header: "Phân loại",
        cell: ({ row }) => {
            const user = row.original
            return (
                <Badge variant="outline" className="flex items-center gap-2">
                    <span className="text-[13px]">{user.provider}</span>
                </Badge>
            )
        },
    },
    {
        id: "Trạng thái",
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => {
            const user = row.original
            return (
                <Badge variant="outline" className="flex items-center gap-2">
                    {user.status === "ACTIVE" ? (
                        <IconCircleCheckFilled className="text-green-400" />
                    ) : (
                        <IconOctagonMinusFilled className="text-red-400" />
                    )}
                    <span className="text-[12px]">{user.status}</span>
                </Badge>
            )
        },
    },
    {
        id: "actions",
        // header: "Hành động",
        cell: ({ row }) => {
            const user = row.original
            return <DashboardUserTableActions userData={user} />
        },
    },
]

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
}

export default function DashboardUserTable<TData, TValue>({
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
                                .getColumn("displayName")
                                ?.getFilterValue() as string) ?? ""
                        }
                        onChange={(event) =>
                            table
                                .getColumn("displayName")
                                ?.setFilterValue(event.target.value)
                        }
                    />
                    <InputGroupAddon>
                        <Search />
                    </InputGroupAddon>
                </InputGroup>
                <DashboardDataTableViewOptions table={table} />
                <DashboardUserTableAdd setAddedRows={setAddedRows} />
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
