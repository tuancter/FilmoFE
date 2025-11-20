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
import { Checkbox } from "@/components/ui/checkbox"
import DashboardDataTableColumnHeader from "../dashboard-data-table-column-header"
import DashboardDataTablePagination from "../dashboard-data-table-pagination"
import DashboardDataTableViewOptions from "../dashboard-data-table-view-options"
import DashboardFilmTableActions from "./dashboard-film-table-actions"
import DashboardFilmTableAdd from "./dashboard-film-table-add"
import { cn } from "@/lib/utils"
import DashboardFilmTableModal from "./dashboard-film-table-modal"
import { Badge } from "@/components/ui/badge"
import {
    IconCircleCheckFilled,
    IconOctagonMinusFilled,
} from "@tabler/icons-react"
import { gnrCountryVietName } from "@/utils/utils"
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group"
import { Search } from "lucide-react"

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
// export type Payment = {
//     id: string
//     amount: number
//     status: "pending" | "processing" | "success" | "failed"
//     email: string
// }

export const columns: ColumnDef<IFilm>[] = [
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
        id: "slug",
        accessorKey: "slug",
    },
    {
        accessorKey: "title",
        header: ({ column }) => (
            <DashboardDataTableColumnHeader
                column={column}
                title="Tiêu đề chính"
            />
        ),
        cell: ({ row }) => {
            const film = row.original
            return <DashboardFilmTableModal filmData={film} />
        },
        enableHiding: false,
    },
    {
        id: "Tác giả",
        accessorKey: "author",
        header: ({ column }) => (
            <DashboardDataTableColumnHeader column={column} title="Tác giả" />
        ),
    },
    {
        id: "Quốc gia",
        accessorKey: "country",
        header: "Quốc gia",
        cell: ({ row }) => {
            const film = row.original
            return (
                <span className="text-[13px]">
                    {gnrCountryVietName(film.country)}
                </span>
            )
        },
    },
    {
        id: "Ngày ra mắt",
        accessorKey: "releaseDate",
        header: "Ngày ra mắt",
        cell: ({ row }) => {
            const film = row.original
            return new Date(film.releaseDate).toLocaleDateString("vi")
        },
    },
    {
        id: "Imdb",
        accessorKey: "imdbRating",
        header: "Imdb",
        cell: ({ row }) => {
            const film = row.original
            return (
                <Badge variant="outline" className="flex items-center gap-2">
                    <span className="text-[13px]">{film.imdbRating}</span>
                </Badge>
            )
        },
    },
    {
        id: "Nhãn tuổi",
        accessorKey: "ageRestriction",
        header: "Nhãn tuổi",
        cell: ({ row }) => {
            const film = row.original
            return (
                <Badge variant="outline" className="flex items-center gap-2">
                    <span className="text-[13px]">{film.ageRestriction}</span>
                </Badge>
            )
        },
    },
    {
        id: "Trả phí",
        accessorKey: "vip",
        header: "Trả phí",
        cell: ({ row }) => {
            const user = row.original
            return (
                <Badge variant="outline" className="flex items-center gap-2">
                    {user.vip ? (
                        <>
                            <IconCircleCheckFilled className="text-green-400" />
                            <span className="text-[12px]">Có</span>
                        </>
                    ) : (
                        <>
                            <IconOctagonMinusFilled className="text-red-400" />
                            <span className="text-[12px]">Không</span>
                        </>
                    )}
                </Badge>
            )
        },
    },
    {
        id: "actions",
        // header: "Hành động",
        cell: ({ row }) => {
            const film = row.original
            return <DashboardFilmTableActions filmData={film} />
        },
    },
]

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
}

export default function DashboardFilmTable<TData, TValue>({
    columns,
    data,
}: DataTableProps<TData, TValue>) {
    const [sorting, setSorting] = useState<SortingState>([])
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
        slug: false,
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
                                .getColumn("title")
                                ?.getFilterValue() as string) ?? ""
                        }
                        onChange={(event) =>
                            table
                                .getColumn("title")
                                ?.setFilterValue(event.target.value)
                        }
                    />
                    <InputGroupAddon>
                        <Search />
                    </InputGroupAddon>
                </InputGroup>

                <DashboardDataTableViewOptions table={table} />
                <DashboardFilmTableAdd setAddedRows={setAddedRows} />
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
                                                item === row.getValue("slug")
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
