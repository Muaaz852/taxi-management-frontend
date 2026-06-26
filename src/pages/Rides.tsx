import {useEffect, useMemo, useState} from "react";
import {Box, Image, Input, Text} from "@mantine/core";
import search from "../Assets/Search.png";
import {MantineReactTable, type MRT_ColumnDef, MRT_SortingState, useMantineReactTable,} from "mantine-react-table";
import {ButtonMenu} from "../components/ButtonMenu/ButtonMenu";
import {CustomDatePicker} from "../components/CustomDatePicker/CustomDatePicker";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {formatDate} from "../utils/formatDate";
import {useDebounce} from "use-debounce";
import {deleleteRideShift, getAllRides} from "../api/rideApi";
import {IconEdit, IconTrash} from "@tabler/icons-react";
import {useDisclosure} from "@mantine/hooks";
import {EditRide} from "../components/RideForm/EditRide";
import {modals} from "@mantine/modals";
import {toast} from "react-toastify";

type RideTypes = {
    _id: string;
    rideId: string;
    shiftId: string;
    createdAt: string;
    pickupLocation: string;
    destination: string;
    totalPayment: number | string;
    note: string;
    carName: string;
    user: string;
};

export const Rides = () => {
    const queryClient = useQueryClient();
    const [searchQuery, setSearchQuery] = useState("");
    const [dropDownSearch, setDropDownSearch] = useState({
        car: "",
        user: "",
        shiftType: "",
    });
    const [opened, {open, close}] = useDisclosure(false);
    const [singleRide, setSingleRide] = useState<RideTypes | null>(null);
    const [debouncedSearchQuery] = useDebounce(searchQuery, 500);
    const [sorting, setSorting] = useState<MRT_SortingState>([]);
    const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
        null,
        null,
    ]);
    const startDate = dateRange[0] ? formatDate(dateRange[0]) : "";
    const endDate = dateRange[1] ? formatDate(dateRange[1]) : "";

    const getRides = async () => {
        const data = {
            fromDate: startDate,
            toDate: endDate,
            searchQuery: debouncedSearchQuery,
            car: dropDownSearch.car,
            user: dropDownSearch.user,
            shiftType: dropDownSearch.shiftType,
            sortBy: sorting[0]?.id,
            sortOrder: sorting[0]?.desc ? 1 : -1,
        };
        const response = await getAllRides(data);
        console.log({response})
        return response.map((ride: any) => ({
            _id: ride?._id,
            localId: ride.localId,
            localShiftId: ride.localShiftId,
            rideId: ride.rideId,
            shift_id: ride?.shift?._id,
            paymentMethods: ride?.paymentMethods,
            totalPayment: ride?.paymentMethods.reduce((acc: number, curr: any) => acc + curr?.price, 0),
            shiftId: ride.shift.shiftId,
            createdAt: formatDate(ride.createdAt),
            pickupLocation: ride.pickupLocation,
            destination: ride.destination,
            note: ride.note,
            shiftType: ride.shift.startInformation.schicht,
            carName: ride.shift.car.carName,
            user: ride.user.username,
        }));
    };

    const {data: rides = [], isLoading} = useQuery({
        queryKey: ["ride"],
        queryFn: getRides,
    });

    const cars = [...new Set(rides?.map((item: any) => item.carName))];
    const users = [...new Set(rides?.map((item: any) => item.user))];
    const shiftTypes = [...new Set(rides?.map((item: any) => item.shiftType))];

    useEffect(() => {
        queryClient.invalidateQueries({queryKey: ['ride']});
    }, [
        startDate,
        endDate,
        debouncedSearchQuery,
        dropDownSearch,
        queryClient,
        sorting,
    ]);

    const deleteMutation = useMutation({
        mutationKey: ["deleteRide"],
        mutationFn: async (id: string) => {
            return await deleleteRideShift(id);
        },
        onError: (error: any) => {
            toast.error("Delete Ride Failed");
            console.error(
                "Delete Ride Failed:",
                error.response?.data || error.message
            );
        },
        onSuccess: (data) => {
            if (data.success) {
                toast.success("Ride Deleted Successfully");
                queryClient.invalidateQueries({queryKey: ['ride']});
            }
        },
    });

    const openDeleteModal = (id: string) => {
        modals.openConfirmModal({
            title: "Delete Ride",
            centered: true,
            children: <Text size="sm">Are you sure you want to delete Ride?</Text>,
            labels: {confirm: "Delete Ride", cancel: "No don't delete it"},
            confirmProps: {color: "red"},
            onCancel: () => console.log("Cancel"),
            onConfirm: () => {
                deleteMutation.mutate(id);
            },
        });
    };

    const columns = useMemo<MRT_ColumnDef<RideTypes>[]>(
        () => [
            {
                accessorKey: "rideId",
                enablePinning: true,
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
                accessorKey: "pickupLocation",
                header: "Start Point",
            },
            {
                accessorKey: "destination",
                header: "Destination",
                size: 300,
            },
            {
                accessorKey: "totalPayment",
                header: "Total Price",
                size: 300,
            },
            {
                accessorKey: "note",
                header: "Notice",
                size: 300,
            },
            {
                accessorKey: "carName",
                header: "Car",
            },
            {
                accessorKey: "actions",
                header: "Actions",
                enablePinning: true,
                Cell: ({row}) => {
                    return (
                        <Box
                            style={{
                                display: "flex",
                                gap: "8px",
                            }}
                        >
                            <IconTrash
                                className="cursor-pointer text-[#C42929]"
                                onClick={() => {
                                    const id = row.original._id;
                                    openDeleteModal(id);
                                    setSingleRide(
                                        rides.find((item: any) => item._id === id) || null
                                    );
                                }}
                            />
                            <IconEdit
                                className="cursor-pointer text-[#00B6CE]"
                                onClick={() => {
                                    const id = row.original._id;
                                    open();
                                    setSingleRide(
                                        rides.find((item: any) => item._id === id) || null
                                    );
                                }}
                            />
                        </Box>
                    );
                },
                mantineTableHeadCellProps: {
                    style: {
                        position: "sticky",
                        right: 0,
                        zIndex: 2,
                    },
                },
                mantineTableBodyCellProps: {
                    style: {
                        position: "sticky",
                        right: 0,
                        zIndex: 2,
                    },
                },
            },
        ],
        [rides]
    );

    const table = useMantineReactTable({
        columns,
        data: rides || [],
        enableSorting: true,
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
        mantineTableBodyRowProps: ({ row }) => ({
            onClick: () => {
                console.log(row, row.original._id, 'ride table row clicked');
                open();
                setSingleRide(
                    rides.find((item: any) => item._id === row.original._id) || null
                );
            },
            sx: { cursor: 'pointer' },
        }),
        mantineTableContainerProps: {style: {maxHeight: "50vh"}},
        mantineTableBodyCellProps: {
            style: {padding: "12px 14px", fontSize: "12px"},
        },
        mantineTableHeadCellProps: {
            style: {
                padding: "12px 14px",
                fontSize: "12px",
                textAlign: "center",
                verticalAlign: "middle",
            },
        },
        initialState: {
            showColumnFilters: false,
            showGlobalFilter: false,
            columnPinning: {
                left: ["rideId"],
                right: ["actions"],
            },
        },
    });
    return (
        <div className="flex flex-col gap-5">
            <div className="flex justify-between">
                <h1 className="text-2xl">Rides</h1>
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
            {
                singleRide &&
                <EditRide opened={opened} close={close} singleRide={singleRide} setSingleRide={setSingleRide}/>
            }
        </div>
    );
};
