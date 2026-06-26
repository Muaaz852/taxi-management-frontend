import {useEffect, useMemo, useState} from "react";
import {Image, Input} from "@mantine/core";
import search from "../../Assets/Search.png";
import {
    MRT_SortingState,
    MantineReactTable,
    useMantineReactTable,
    type MRT_ColumnDef,
} from "mantine-react-table";
import {ButtonMenu} from "../../components/ButtonMenu/ButtonMenu";
import CustomDatePicker from "../../components/CustomDatePicker/CustomDatePicker";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import {formatDate} from "../../utils/formatDate";
import {useDebounce} from "use-debounce";
import {getAllShifts} from "../../api/sfhitApi";
import {ExpandedRow} from "../../components/ExpandedRow/ExpandedRow";
import {getAllLogs} from "../../api/logApi.ts";

// type SfhitTypes = {
//     // _id: string;
//     logId: string;
//     rideId: string;
//     shiftId: string;
//     createdAt: string;
//     type: string;
// };

export const Logs = () => {
    const queryClient = useQueryClient();

    const [searchQuery, setSearchQuery] = useState("");
    const [dropDownSearch, setDropDownSearch] = useState({
        car: "",
        log: "",
        ride: "",
        shiftType: "",
    });
    const [debouncSearchQuery] = useDebounce(searchQuery, 500);
    const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
        null,
        null,
    ]);

    const [sorting, setSorting] = useState<MRT_SortingState>([]);
    const startDate = dateRange[0] ? formatDate(dateRange[0], 'MM/dd/yyyy') : "";
    const endDate = dateRange[1] ? formatDate(dateRange[1], 'MM/dd/yyyy') : "";
    const getShifts = async () => {
        const data = {};
        const response = await getAllShifts(data);

        const shifts = response.map((shift: any) => ({
            _id: shift._id,
            shiftId: shift.shiftId,
            createdAt: formatDate(shift?.createdAt),
            carName: shift?.carDetails?.carName,
            username: shift?.userDetails?.username,
            schicht: shift?.startInformation?.schicht,
        }));
        return shifts;
    };
    const {data: shifts = []} = useQuery({
        queryKey: ["shifts"],
        queryFn: getShifts,
    });


    const getLogs = async () => {
        console.log('getLogs called')
        const data = {
            fromDate: startDate,
            toDate: endDate,
            searchQuery: debouncSearchQuery,
            car: dropDownSearch.car,
            logId: dropDownSearch.log,
            rideId: dropDownSearch.ride,
            shiftType: dropDownSearch.shiftType,
            sortBy: sorting[0]?.id,
            sortOrder: sorting[0]?.desc ? 1 : -1,
        };

        const logResponse: any[] = await getAllLogs(data);

        const logs = logResponse.map((log: any) => ({
            logId: log._id,
            rideId: log?.rideInfo?.rideId ?? '',
            shiftId: log.shiftInfo?.shiftId ?? '',
            createdAt: formatDate(log?.timestamp, 'dd/MM/yyyy h:mm:s a'),
            type: log.userRoles[0].role,
            ...log
        }));
        return logs;
    };

    const {data: logs = [], isLoading: isLogsLoading} = useQuery({
        queryKey: ["logs"],
        queryFn: getLogs,
    });

    const cars = [...new Set(shifts?.map((item: any) => item.carName))];
    const rideIds = [...new Set(logs?.map((item: any) => item.rideInfo.rideId))];
    const logIds = [...new Set(logs?.map((item: any) => item._id))];
    const shiftTypes = [...new Set(shifts?.map((item: any) => item.schicht))];

    console.log('Logs component called :::')

    useEffect(() => {
        console.log({sorting})
        queryClient.invalidateQueries({queryKey: ['logs']});
    }, [startDate, endDate, debouncSearchQuery, dropDownSearch, sorting]);


    const columns = useMemo<MRT_ColumnDef<any>[]>(
        () => [
            {
                accessorKey: "logId",
                header: "Log ID",
            },
            {
                accessorKey: "rideId",
                header: "Ride ID",
            },
            {
                accessorKey: "shiftId",
                header: "Shift ID",
            },
            {
                accessorKey: "createdAt",
                header: "Date",
            },
            {
                accessorKey: "type",
                header: "Type",
            },
        ],
        []
    );

    console.log({logs})

    const table = useMantineReactTable({
        columns,
        data: logs || [],
        enableColumnPinning: true,
        enableColumnOrdering: false,
        enableColumnFilterModes: false,
        enableRowActions: false,
        enableFullScreenToggle: false,
        enableDensityToggle: false,
        enableHiding: false,
        enableFilters: false,
        enableGlobalFilter: false,
        enableTopToolbar: false,
        enableColumnActions: false,
        enableStickyHeader: true,
        renderDetailPanel: ({row}) => {
            return <ExpandedRow logInfo={row.original}/>
        },
        onSortingChange: setSorting,
        state: {
            sorting,
            isLoading: isLogsLoading,
        },
        mantineTableContainerProps: {style: {maxHeight: "50vh"}},
        mantineTableBodyCellProps: {
            style: {padding: "6px 14px", fontSize: "12px"},
        },
        mantineTableHeadCellProps: {
            style: {padding: "12px 14px", fontSize: "12px"},
        },
        initialState: {
            showColumnFilters: false,
            showGlobalFilter: false,
        },
    });

    return (
        <div className="flex flex-col gap-5">
            <div className="flex justify-between">
                <h1 className="text-2xl">Logs</h1>
            </div>
            <div className="flex justify-between gap-5 ">
                <CustomDatePicker dateRange={dateRange} setDateRange={setDateRange}/>
                <ButtonMenu
                    name="Car"
                    data={cars}
                    setDropDownSearch={setDropDownSearch}
                />
                <ButtonMenu
                    name="Log ID"
                    data={logIds}
                    setDropDownSearch={setDropDownSearch}
                />
                <ButtonMenu
                    name="Ride ID"
                    data={rideIds}
                    setDropDownSearch={setDropDownSearch}
                />
                <ButtonMenu
                    name="Shift Type"
                    data={shiftTypes}
                    setDropDownSearch={setDropDownSearch}
                />
            </div>
            <Input
                placeholder="Search..."
                style={{width: "500px"}}
                size="md"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftSection={<Image src={search} h={27} w={27}/>}
            />

            <div className="w-full">
                <MantineReactTable table={table}/>
            </div>
        </div>
    );
};
