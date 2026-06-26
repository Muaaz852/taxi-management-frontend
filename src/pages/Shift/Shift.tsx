import {useEffect, useMemo, useState} from "react";
import search from "../../Assets/Search.png";
import {
    MantineReactTable,
    useMantineReactTable,
    type MRT_ColumnDef,
} from "mantine-react-table";
import {ShiftDetail} from "../../components/ShiftDetail/ShiftDetail";
import {useQuery} from "@tanstack/react-query";
import {Image, Input} from "@mantine/core";
import {formatDate} from "../../utils/formatDate";
import {useParams} from "react-router-dom";
import {useDebounce} from "use-debounce";
import {useQueryClient} from "@tanstack/react-query";
import {getShiftById} from "../../api/sfhitApi";
import {useDisclosure} from "@mantine/hooks";
import {EditRide} from "../../components/RideForm/EditRide.tsx";

type RideTypes = {
    id: string;
    rideId: string;
    shiftId: string;
    startPoint: string;
    destination: string;
    notice: string;
    car: string;
    user: string;
};

export const Shift = () => {
    const {id} = useParams();
    const [opened, {open, close}] = useDisclosure(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [singleRide, setSingleRide] = useState<RideTypes | null>(null);
    const [value] = useDebounce(searchQuery, 500);
    const queryClient = useQueryClient();
    const getRides = async () => {
        const searchPayload = {
            searchQuery: value,
        };
        const response = await getShiftById(id, searchPayload);
        return response;
    };

    const {data: shiftDetails, isLoading: isShiftDetailsLoading} = useQuery({
        queryKey: ["shiftRides"],
        queryFn: getRides,
    });

    useEffect(() => {
        queryClient.invalidateQueries({ queryKey: ["shiftRides"] });
    }, [value]);
    const ridesData: RideTypes[] = useMemo(() => {
        return shiftDetails?.rides?.map((ride: any) => ({
            id: ride._id,
            rideId: ride.rideId,
            shiftId: shiftDetails?.shiftId,
            date: formatDate(shiftDetails?.updatedAt),
            startPoint: ride.pickupLocation,
            destination: ride.destination,
            notice: ride.note,
            car: shiftDetails?.car?.carName,
            user: ride.user,
        }));
    }, [shiftDetails]);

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
                accessorKey: "date",
                header: "Date",
            },
            {
                accessorKey: "startPoint",
                header: "Start Point",
            },
            {
                accessorKey: "destination",
                header: "Destination",
                size: 300,
            },
            {
                accessorKey: "notice",
                header: "Notice",
                size: 300,
            },
            {
                accessorKey: "car",
                enablePinning: true,
                header: "Car",
            },
        ],
        []
    );

    const table = useMantineReactTable({
        columns,
        data: ridesData || [],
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
        state: {
            isLoading: isShiftDetailsLoading,
        },
        mantineTableContainerProps: {style: {maxHeight: "50vh"}},
        mantineTableBodyCellProps: {
            style: {padding: "12px 14px", fontSize: "12px"},
        },
        mantineTableHeadCellProps: {
            style: {padding: "12px 14px", fontSize: "12px"},
        },
        mantineTableBodyRowProps: ({ row }) => ({
            onClick: () => {
                console.log(row, row.original.id, 'ride table row clicked');
                open();
                setSingleRide(
                    shiftDetails.rides.find((item: any) => item._id === row.original.id) || null
                );
            },
            sx: { cursor: 'pointer' },
        }),
        initialState: {
            showColumnFilters: false,
            showGlobalFilter: false,
            columnPinning: {
                left: ["rideId"],
                right: ["car"],
            },
            rowPinning: {
                top: ["rideId"],
                bottom: ["car"],
            },
        },
    });

    return (
        <div className="flex flex-col gap-5">
            {
                (!isShiftDetailsLoading && shiftDetails) &&
                <ShiftDetail shiftDetails={shiftDetails}/>
            }
            <div className="flex justify-between">
                <h1 className="text-2xl">Rides</h1>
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
