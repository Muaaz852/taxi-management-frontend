import { Box, Table, Text, TextInput } from "@mantine/core";
import React from "react";
import { Controller } from "react-hook-form";
import { formatCurrency } from "../../utils/formatCurrency";
import Classes from "./ShiftDetail.module.css";
interface DistanceAmountType {
  control: any;
  isEditing: boolean;
  getValues: any;
  errors: any;
  shiftDetails: any;
}
export const DistanceAndAmount: React.FC<DistanceAmountType> = ({
  control,
  isEditing,
  getValues,
  shiftDetails,
}) => {
  return (
    <Box className="flex justify-between bg-[#1A1B1] font-segoe">
      <Box className={Classes.distanceAndAmount}>
        <Table verticalSpacing="xs">
          <Table.Tbody>
            <Table.Tr>
              <Table.Td>
                <Text>Kilometerstand Start:</Text>
              </Table.Td>
              <Table.Td>
                {isEditing ? (
                  <Controller
                    control={control}
                    name="distanceStart"
                    render={({ field }) => (
                      <TextInput
                        {...field}
                        type="number"
                        className="w-[8rem]"
                      />
                    )}
                  />
                ) : (
                  getValues("distanceStart")
                )}
              </Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td>
                <Text>Kilometerstand End:</Text>
              </Table.Td>
              <Table.Td>
                {isEditing ? (
                  <Controller
                    control={control}
                    name="distanceEnd"
                    render={({ field }) => (
                      <TextInput
                        {...field}
                        type="number"
                        className="w-[8rem]"
                      />
                    )}
                  />
                ) : (
                  getValues("distanceEnd")
                )}
              </Table.Td>
            </Table.Tr>
          </Table.Tbody>
        </Table>
      </Box>
      <Box className={Classes.distanceAndAmount}>
        <Table verticalSpacing="xs">
          <Table.Tbody>
            <Table.Tr className={Classes.ammountDivider}>
              <Table.Td>
                <Text>Total Cash:</Text>
              </Table.Td>
              <Table.Td>
                {/* {isEditing ? (
                  <Controller
                    control={control}
                    name="totalCash"
                    render={({ field }) => (
                      <TextInput
                        {...field}
                        type="number"
                        className="w-[8rem]"
                      />
                    )}
                  />
                ) : ( */}
                {/* {formatCurrency(getValues("totalCash"))} */}
                {formatCurrency(shiftDetails?.totalCash)}
                {/* )} */}
              </Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td>
                <Text>Total Card:</Text>
              </Table.Td>
              <Table.Td>
                {/* {isEditing ? (
                  <Controller
                    control={control}
                    name="totalCard"
                    render={({ field }) => (
                      <TextInput
                        {...field}
                        type="number"
                        className="w-[8rem]"
                      />
                    )}
                  />
                ) : ( */}
                {/* {formatCurrency(getValues("totalCard"))} */}
                {formatCurrency(shiftDetails?.totalCard)}
                {/* )} */}
              </Table.Td>
            </Table.Tr>
          </Table.Tbody>
        </Table>
      </Box>
    </Box>
  );
};
