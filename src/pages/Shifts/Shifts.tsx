import {useEffect, useMemo, useState} from "react";
import {Image, Input} from "@mantine/core";
import search from "../../Assets/Search.png";
import {useNavigate} from "react-router-dom";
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

type SfhitTypes = {
    _id: string;
    shiftId: string;
    createdAt: string;
    carName: string;
    username: string;
    schicht: string;
};

export const Shifts = () => {
    const queryClient = useQueryClient();
    const [searchQuery, setSearchQuery] = useState("");
    const [dropDownSearch, setDropDownSearch] = useState({
        car: "",
        user: "",
        shiftType: "",
    });
    const navigate = useNavigate();
    const [debouncSearchQuery] = useDebounce(searchQuery, 500);
    const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
        null,
        null,
    ]);

    const [sorting, setSorting] = useState<MRT_SortingState>([]);
    const startDate = dateRange[0] ? formatDate(dateRange[0]) : "";
    const endDate = dateRange[1] ? formatDate(dateRange[1]) : "";
    const getShifts = async () => {
        const data = {
            fromDate: startDate,
            toDate: endDate,
            searchQuery: debouncSearchQuery,
            car: dropDownSearch.car,
            user: dropDownSearch.user,
            shiftType: dropDownSearch.shiftType,
            sortBy: sorting[0]?.id,
            sortOrder: sorting[0]?.desc ? 1 : -1,
        };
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
    const {data: shifts = [], isLoading} = useQuery({
        queryKey: ["shifts"],
        queryFn: getShifts,
    });

    const cars = [...new Set(shifts?.map((item: any) => item.carName))];
    const users = [...new Set(shifts?.map((item: any) => item.username))];
    const shiftTypes = [...new Set(shifts?.map((item: any) => item.schicht))];

    useEffect(() => {
        if (startDate && endDate) {
            queryClient.invalidateQueries({queryKey: ['shifts']});
        }
        queryClient.invalidateQueries({queryKey: ['shifts']});
    }, [startDate, endDate, debouncSearchQuery, dropDownSearch, sorting]);

    const columns = useMemo<MRT_ColumnDef<SfhitTypes>[]>(
        () => [
            {
                accessorKey: "shiftId",
                enablePinning: true,
                header: "Shift ID",
            },
            {
                accessorKey: "createdAt",
                header: "Date",
            },
            {
                accessorKey: "carName",
                header: "Car",
            },
            {
                accessorKey: "username",
                header: "User",
                size: 300,
            },
            {
                accessorKey: "schicht",
                enablePinning: true,
                header: "Shift Type",
            },
        ],
        []
    );

    const table = useMantineReactTable({
        columns,
        data: shifts || [],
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
        onSortingChange: setSorting,
        state: {
            sorting,
            isLoading,
        },
        mantineTableContainerProps: {style: {maxHeight: "50vh"}},
        mantineTableBodyCellProps: {
            style: {padding: "12px 14px", fontSize: "12px"},
        },
        mantineTableHeadCellProps: {
            style: {padding: "12px 14px", fontSize: "12px"},
        },
        mantineTableBodyRowProps: ({row}) => ({
            onClick: () => {
                const id = row.original._id;
                navigate(`/shift/${id}`);
            },
            style: {
                cursor: "pointer",
            },
        }),
        initialState: {
            showColumnFilters: false,
            showGlobalFilter: false,
            columnPinning: {
                left: ["shiftId"],
                right: ["shiftType"],
            },
            rowPinning: {
                top: ["shiftId"],
                bottom: ["shiftType"],
            },
        },
    });

    return (
        <div className="flex flex-col gap-5">
            <div className="flex justify-between">
                <h1 className="text-2xl">Shifts</h1>
            </div>
            <div className="flex justify-between gap-5 ">
                <CustomDatePicker dateRange={dateRange} setDateRange={setDateRange}/>
                <ButtonMenu
                    name="Car"
                    data={cars}
                    setDropDownSearch={setDropDownSearch}
                />
                <ButtonMenu
                    name="User"
                    data={users}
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
