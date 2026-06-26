import { Box, Button, Text, Title } from "@mantine/core";
import { ShiftSummary } from "./ShiftSummary";
import { useDisclosure } from "@mantine/hooks";
import { RideForm } from "../RideForm/RideForm";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DistanceAndAmount } from "./DistanceAndAmount";
import { ShiftTable } from "./ShiftTable";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { editShift } from "../../api/sfhitApi";
import {formatDate} from "../../utils/formatDate.ts";

const schema = z.object({
  distanceStart: z.preprocess((val) => Number(val), z.number().min(1)),
  distanceEnd: z.preprocess((val) => Number(val), z.number().min(1)),
  totalCash: z.preprocess((val) => Number(val), z.number().min(1)),
  totalCard: z.preprocess((val) => Number(val), z.number().min(1)),
  tableData: z.array(
    z.object({
      id: z.string(),
      start: z.preprocess((val) => Number(val), z.number().min(1)),
      end: z.preprocess((val) => Number(val), z.number().min(1)),
      total: z.string(),
    })
  ),
});

type FormData = z.infer<typeof schema>;
type ShiftDetailProps = {
  shiftDetails: any;
};


export const ShiftDetail: React.FC<ShiftDetailProps> = ({ shiftDetails }) => {
  const [opened, { open, close }] = useDisclosure(false);
  const [isEditing, setIsEditing] = useState(false);
  const originalValues = useRef<FormData>();
  const data = useMemo(
    () => [
      {
        id: "F01",
        start: shiftDetails?.startInformation?.f01Start,
        end: shiftDetails?.endInformation?.f01Start,
      },
      {
        id: "F02",
        start: shiftDetails?.startInformation?.f02Start,
        end: shiftDetails?.endInformation?.f02Start,
      },
      {
        id: "F03",
        start: shiftDetails?.startInformation?.f03Start,
        end: shiftDetails?.endInformation?.f03Start,
      },
      {
        id: "A12",
        start: shiftDetails?.startInformation?.a12Start,
        end: shiftDetails?.endInformation?.a12Start,
      },
    ],
    [shiftDetails]
  );
  console.log({shiftDetails})
  const { id } = useParams();
  const queryClient = useQueryClient();
  const {
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      distanceStart: shiftDetails?.startInformation?.kilometerStand || 0,
      distanceEnd: shiftDetails?.endInformation?.kilometerStand || 0,
      totalCash: 5.0,
      totalCard: 5.5,
      tableData: data,
    },
  });

  useEffect(() => {
    if (shiftDetails) {
      reset({
        distanceStart: shiftDetails?.startInformation?.kilometerStand || 0,
        distanceEnd: shiftDetails?.endInformation?.kilometerStand || 0,
        totalCash: 5.0,
        totalCard: 5.5,
        tableData: data,
      });
    }
  }, [shiftDetails, reset, data]);

  const editShiftMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await editShift(id, data);
      return response.data;
    },
  });
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["rides"] });
  }, [shiftDetails, id]);
  const handleEditToggle = () => {
    if (isEditing) {
      const updatedValues = getValues();
      console.log(originalValues.current, updatedValues);
      const startInformation: any = {};
      const endInformation: any = {};
      updatedValues.tableData?.forEach((value) => {
        if (value.id === "F01") {
          startInformation["f01Start"] = Number(value.start);
          endInformation["f01Start"] = Number(value.end);
        }
        if (value.id === "F02") {
          startInformation["f02Start"] = Number(value.start);
          endInformation["f02Start"] = Number(value.end);
        }
        if (value.id === "F03") {
          startInformation["f03Start"] = Number(value.start);
          endInformation["f03Start"] = Number(value.end);
        }
        if (value.id === "A12") {
          startInformation["a12Start"] = Number(value.start);
          endInformation["a12Start"] = Number(value.end);
        }
      });
      startInformation["kilometerStand"] = Number(updatedValues.distanceStart);
      endInformation["kilometerStand"] = Number(updatedValues.distanceEnd);
      startInformation["car"] = shiftDetails?.car?._id;
      endInformation["car"] = shiftDetails?.car?._id;
      startInformation["schicht"] = shiftDetails?.startInformation?.schicht;
      endInformation["schicht"] = shiftDetails?.endInformation?.schicht;
      editShiftMutation.mutate({
        startInformation,
        endInformation,
      });
    } else {
      originalValues.current = getValues();
      console.log("Original Values Stored:", originalValues.current);
    }
    setIsEditing((prev) => !prev);
  };

  return (
    <Box className="flex flex-col gap-5">
      <Box className="flex items-start justify-between">
        <Title order={1} className="font-segoe font-[400]">
          Shift#{shiftDetails.shiftId}
        </Title>
        <Text>Date: {formatDate(shiftDetails.updatedAt)}</Text>
      </Box>
      <form>
        <DistanceAndAmount
          control={control}
          isEditing={isEditing}
          getValues={getValues}
          errors={errors}
          shiftDetails={shiftDetails}
        />
        <ShiftTable
          control={control}
          isEditing={isEditing}
          getValues={getValues}
          errors={errors}
          shiftDetails={shiftDetails}
        />
      </form>
      <ShiftSummary shiftDetails={shiftDetails} />
      <Box className="flex justify-end gap-3">
        <Button variant="filled" color="#00B6CE" onClick={open}>
          Add Ride
        </Button>
        {isEditing ? (
          <Button variant="filled" color="#00B6CE" onClick={handleEditToggle}>
            {editShiftMutation?.isPending ? "Save..." : "Save"}
          </Button>
        ) : (
          <Button variant="outline" color="#00B6CE" onClick={handleEditToggle}>
            Edit
          </Button>
        )}
      </Box>
      <RideForm opened={opened} close={close} shiftDetails={shiftDetails} />
    </Box>
  );
};
