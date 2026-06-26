import React, {useMemo} from "react";
import {
    MantineReactTable,
    useMantineReactTable,
    type MRT_ColumnDef,
} from "mantine-react-table";

import {Controller} from "react-hook-form";
import {Box, TextInput} from "@mantine/core";

interface ShiftTableType {
    control: any;
    isEditing: boolean;
    getValues: any;
    errors: any;
    shiftDetails: any;
}

export const ShiftTable: React.FC<ShiftTableType> = ({
                                                         control,
                                                         isEditing,
                                                         getValues,
                                                     }) => {
    const columns = useMemo<MRT_ColumnDef<any>[]>(
        () => [
            {
                accessorKey: "id",
                enablePinning: true,
                header: "#ID",
            },
            {
                accessorKey: "start",
                header: "Start",
                Cell: ({cell}) => {
                    return isEditing ? (
                        <Controller
                            control={control}
                            name={`tableData.${cell.row.index}.start` as const}
                            render={({field}) => <TextInput {...field} type="number"/>}
                        />
                    ) : (
                        getValues(`tableData.${cell.row.index}.start`)
                    );
                },
            },
            {
                accessorKey: "end",
                header: "End",
                Cell: ({cell}) => {
                    return isEditing ? (
                        <Controller
                            control={control}
                            name={`tableData.${cell.row.index}.end` as const}
                            render={({field}) => <TextInput {...field} type="number"/>}
                        />
                    ) : (

                        getValues(`tableData.${cell.row.index}.end`) ?? 0

                    );
                },
            },
            {
                accessorKey: "total",
                enablePinning: true,
                header: "Total",
                Cell: ({cell}) => {
                    const start = Number(getValues(`tableData.${cell.row.index}.start`));
                    const end = Number(getValues(`tableData.${cell.row.index}.end`));
                    console.log({end}, {start})
                    return Math.max((Number.isNaN(end) ? 0 : end) - start, 0);
                },
            },
        ],
        [isEditing, control]
    );

    const table = useMantineReactTable({
        columns,
        data: getValues("tableData"),
        enableColumnPinning: true,
        enableColumnOrdering: false,
        enableColumnFilterModes: false,
        enableTopToolbar: false,
        enableColumnActions: false,
        enableBottomToolbar: false,
        mantineTableContainerProps: {style: {maxHeight: "1000px"}},
        mantineTableBodyCellProps: {
            style: {padding: "12px 14px", fontSize: "12px"},
        },
        mantineTableHeadCellProps: {
            style: {padding: "12px 14px", fontSize: "12px"},
        },
        initialState: {
            showColumnFilters: false,
            showGlobalFilter: true,
            pagination: {pageSize: 5, pageIndex: 0},
            columnPinning: {
                left: ["id"],
                right: ["total"],
            },
        },
        mantinePaginationProps: {
            rowsPerPageOptions: ["5", "10", "15"],
        },
        paginationDisplayMode: "pages",
    });
    return (
        <Box className="flex flex-col gap-5 mt-5">
            <Box className="w-full">
                <MantineReactTable table={table}/>
            </Box>
        </Box>
    );
};
