import {
    Box,
    Image,
    List,
    ListItem,
    Table,
    TableTbody,
    TableThead,
    Text,
} from "@mantine/core";
import arrowDown from "../../Assets/arrowDown.png";
import Classes from "./ExpandedRow.module.css";
import {useMemo} from "react";
import {formatCurrency} from "../../utils/formatCurrency.ts";

export const ExpandedRow = ({logInfo}: any) => {
    console.log({logInfo});

    const userType = useMemo(() => {
        const remainingLetters = logInfo.userRoles[0]?.role.slice(1).split('').map((ch: any) => ch.toLowerCase()).join('');
        return `${logInfo.userRoles[0]?.role.charAt(0)}${remainingLetters}`;
    }, [logInfo]);

    const isValueChanged = (oldValue: any, newValue: any) => {
        console.log({oldValue}, { newValue })
        if (!oldValue && newValue !== null) return true;
        else if (!oldValue && !newValue) return false;
        else if (oldValue !== newValue) return true;
        return false;
    };

    const hasPaymentChanged = (oldArray: any[], newItem: any, index: number) => {
        const oldItem = oldArray?.[index];
        return !oldItem || oldItem.paymentMethod !== newItem.paymentMethod || oldItem.price !== newItem.price;
    };

    return (
        <Box className="">
            <Text className="font-semibold pl-4">{userType ?? 'Some User'} has made changes</Text>
            <Table>
                <TableThead className={Classes.tableHead}>
                    <Table.Th className={Classes.tableTh}>Before</Table.Th>
                    <Table.Th className="text-[#00CE52] w-[50%] flex items-center gap-3 ">
                        <span className="text-[16px]">Changed</span>
                        <Image src={arrowDown} className="h-[.6rem] w-[.4rem]"/>
                    </Table.Th>
                </TableThead>
                <TableTbody>
                    <Table.Tr>
                        {/* First Column */}
                        <Table.Td className="border-r border-[#404040]">
                            <Box className={Classes.groupRowTableData}>
                                <Box className={Classes.tableRow}>
                                    <Box className={Classes.tableColOne}>pickup location</Box>
                                    <Box className={Classes.tableColTwo}>
                                        {logInfo.meta?.old_value?.pickupLocation ?? ''}
                                    </Box>
                                </Box>
                                <Box className={Classes.tableRow}>
                                    <Box className={Classes.tableColOne}>
                                        Destination location:
                                    </Box>
                                    <Box
                                        className={Classes.tableColTwo}>{logInfo.meta?.old_value?.destinationLocation ?? ''}</Box>
                                </Box>
                                <Box className={Classes.tableRow}>
                                    {/*<Box className={Classes.tableColOne}>note:</Box>*/}
                                    <Box className={Classes.tableColTwo}>
                                        Ride Notice: {logInfo.meta?.old_value?.note ?? ''}
                                    </Box>
                                </Box>
                                <Box className={Classes.tableRow}>
                                    <Box className={Classes.tableColOne}>Ride Cancelled:</Box>
                                    <Box
                                        className={Classes.tableColTwo}>{logInfo.meta.old_value ? logInfo.meta?.old_value?.isCancelled ? 'True' : 'False' : ''}</Box>
                                </Box>
                                <Box className={Classes.tableRow}>
                                    <Box className={Classes.tableColOne}>Payment Method:</Box>
                                    <Box className={Classes.tableColTwo}>
                                        <List>
                                            {
                                                logInfo.meta?.old_value?.paymentMethods?.length > 0 && (
                                                    logInfo.meta.old_value.paymentMethods.map((payment: any, index: number) => (
                                                        <ListItem key={index} className={Classes.listItem}>
                                                            {`${payment.paymentMethod} - ${formatCurrency(payment.price)}`}
                                                        </ListItem>
                                                    ))
                                                )
                                            }
                                        </List>
                                    </Box>
                                </Box>
                            </Box>
                        </Table.Td>
                        {/* Second Column */}
                        <Table.Td>
                            <Box className={Classes.groupRowTableData}>
                                <Box className={Classes.tableRow}>
                                    <Box className={Classes.tableColOne}>pickup location</Box>
                                    <Box className={`${Classes.tableColTwo} ${isValueChanged(logInfo.meta?.old_value?.pickupLocationLocation ?? null, logInfo.meta?.new_value?.pickupLocation) ? 'text-[#00CE52]' : ''}`}>
                                        {logInfo.meta?.new_value?.pickupLocation ?? ''}
                                    </Box>
                                </Box>
                                <Box className={Classes.tableRow}>
                                    <Box className={Classes.tableColOne}>
                                        Destination location:
                                    </Box>
                                    <Box
                                        className={`${Classes.tableColTwo} ${isValueChanged(logInfo.meta?.old_value?.destinationLocation ?? null, logInfo.meta?.new_value?.destinationLocation) ? 'text-[#00CE52]' : ''}`}>
                                        {logInfo.meta?.new_value?.destinationLocation ?? ''}
                                    </Box>
                                </Box>
                                <Box className={Classes.tableRow}>
                                    {/*<Box className={Classes.tableColOne}>note:</Box>*/}
                                    <Box
                                        className={`${Classes.tableColTwo} ${isValueChanged(logInfo.meta?.old_value?.note ?? null, logInfo.meta?.new_value?.note) ? 'text-[#00CE52]' : ''}`}>
                                        Ride Notice: {logInfo.meta?.new_value?.note ?? ''}
                                    </Box>
                                </Box>
                                <Box
                                    className={`${Classes.tableRow}`}>
                                    <Box className={Classes.tableColOne}>Ride Cancelled:</Box>
                                    <Box
                                        className={`${Classes.tableColTwo} ${isValueChanged(logInfo.meta?.old_value?.isCancelled ?? null, logInfo.meta?.new_value?.isCancelled) ? 'text-[#00CE52]' : ''}`}>{logInfo.meta?.new_value?.isCancelled ? 'True' : 'False'}</Box>
                                </Box>
                                <Box className={Classes.tableRow}>
                                    <Box className={Classes.tableColOne}>Payment Method:</Box>
                                    <Box className={Classes.tableColTwo}>
                                        <List>
                                            {
                                                logInfo.meta?.new_value?.paymentMethods?.length > 0 &&
                                                logInfo.meta.new_value.paymentMethods.map((payment: any, index: number) => {
                                                    const isChanged = hasPaymentChanged(logInfo.meta?.old_value?.paymentMethods ?? [], payment, index);
                                                    return (
                                                        <ListItem
                                                            className={`${Classes.listItemCard} ${isChanged ? 'text-[#00CE52]' : ''}`}
                                                            key={`${payment.paymentMethod}-${index}`}
                                                        >
                                                            {payment.paymentMethod} - {formatCurrency(payment.price)}
                                                        </ListItem>
                                                    );
                                                })
                                            }
                                        </List>
                                    </Box>
                                </Box>
                            </Box>
                        </Table.Td>
                    </Table.Tr>
                </TableTbody>
            </Table>
        </Box>
    );
};
