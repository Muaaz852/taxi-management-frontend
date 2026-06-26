import React, {useMemo} from "react";
import {
  Modal,
  Button,
  Title,
  Box,
  TextInput,
  Radio,
  Image,
  CloseButton,
  Text,
  Group,
  ScrollArea,
} from "@mantine/core";
import { useForm, useFieldArray, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { FaMinus } from "react-icons/fa";
import plus from "../../Assets/plus.png";
import location from "../../Assets/Location.png";
import Classes from "./RideForm.module.css";
import { useMutation } from "@tanstack/react-query";
import axiosInstance from "../../axios/axiosInstance";
import { useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";


const schema = z.object({
  localId: z.string().optional(),
  localShiftId: z.string().optional(),
  pickupLocation: z.string().min(1, "Pickup location is required"),
  destination: z.string().min(1, "Destination is required"),
  paymentMethods: z.array(
    z.object({
      localId: z.string().optional(),
      localRideId: z.string().optional(),
      paymentMethod: z.string().optional(),
      price: z.number().positive("Price must be a positive number").optional(),
      isDeleted: z.boolean().optional(),
    })
  ),
  note: z.string().optional(),
});

interface ModalActions {
  close: () => void;
  opened: boolean;
  shiftDetails: any
}

type FormField = z.infer<typeof schema>;

export const RideForm: React.FC<ModalActions> = ({ close, opened, shiftDetails }) => {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const newRideId = useMemo(() => crypto.randomUUID(), [open, close]);

  console.log({shiftDetails}, 'shiftDetails inside Ride Form', shiftDetails.localId)
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
    control,
  } = useForm<FormField>({
    resolver: zodResolver(schema),
    defaultValues: {
      localId: newRideId,
      localShiftId: shiftDetails.localId,
      paymentMethods: [{ localId: crypto.randomUUID(), localRideId: newRideId, price: 0, paymentMethod: "card", isDeleted: false }],
    },
  });
  const addRideMutation = useMutation({
    mutationFn: async (data: FormField) => {
      const response = await axiosInstance.post(
        "/taxi/create-shift-ride",
        data
      );
      return response.data;
    },
    onError: (error: any) => {
      toast.error("Add Ride failed");
      console.error("Add Ride Failed:", error.response?.data || error.message);
    },
    onSuccess: (data) => {
      if (data.success) {
        reset();
        close();
        queryClient.invalidateQueries({ queryKey: ['shiftRides'] });
        toast.success("Ride Added Successfully");
        console.log("Add Ride Successful:", data);
      }
      console.log(data);
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "paymentMethods",
  });

  const watchPaymentMethods = watch('paymentMethods');

  const onSubmit: SubmitHandler<FormField> = (data) => {
    const dataWitId = { ...data, shiftId: id };
    console.log({dataWitId});

    addRideMutation.mutate(dataWitId);
  };

  return (
    <Modal
      opened={opened}
      onClose={() => {
        reset();
        close();
      }}
      size={"3xl"}
      centered
      className={Classes.modal}
      title={
        <Title order={2} className="font-segoe font-[400]">
          Neue Fahrt
        </Title>
      }
      padding={"xl"}
    >
      <ScrollArea style={{ height: "70vh" }} scrollbarSize={6}>
        <Box className={Classes.flexColumn}>
          <Box className="flex flex-col gap-2">
            <TextInput
              label="Pickup"
              placeholder="New york street xyz 1245"
              {...register("pickupLocation")}
              size="md"
              classNames={{ input: Classes.input, label: Classes.label }}
              leftSection={
                <Image src={location} h={18} w={12} alt="location icon" />
              }
              rightSection={
                <Box className="flex gap-1 justify-end">
                  <CloseButton
                    onClick={() => setValue("pickupLocation", "")}
                    style={{
                      display: watch("pickupLocation") ? "block" : "none",
                    }}
                  />
                </Box>
              }
            />
            {errors.pickupLocation && (
              <Text color="red" size="sm">
                {errors.pickupLocation.message}
              </Text>
            )}
          </Box>
          <Box className="flex flex-col gap-2">
            <TextInput
              label="Destination"
              placeholder="Your Destination"
              {...register("destination")}
              size="md"
              classNames={{ input: Classes.input, label: Classes.label }}
              leftSection={
                <Image src={location} h={18} w={12} alt="location icon" />
              }
              rightSection={
                <Box className="flex gap-1 justify-end">
                  <CloseButton
                    onClick={() => setValue("destination", "")}
                    style={{ display: watch("destination") ? "block" : "none" }}
                  />
                </Box>
              }
            />
            {errors.destination && (
              <Text color="red" size="sm">
                {errors.destination.message}
              </Text>
            )}
          </Box>

          <Box className="flex flex-col gap-3">
            <Box className="flex items-center gap-[30px]">
              <Text className={Classes.price}>Price €</Text>
              <Title className={Classes.paymentMethod} order={6}>
                Payment Method
              </Title>
            </Box>
            {/*{fields.map((field, index) => (*/}
            {/*  <Box key={field.id} className="flex gap-[30px] ">*/}
            {/*    <TextInput*/}
            {/*      placeholder="€"*/}
            {/*      size="md"*/}
            {/*      {...register(`paymentMethods.${index}.price` as const, {*/}
            {/*        valueAsNumber: true,*/}
            {/*      })}*/}
            {/*      classNames={{ input: Classes.input, label: Classes.label }}*/}
            {/*    />*/}
            {/*    <Box className="flex center h-[3rem] self-end ">*/}
            {/*      <Group className="">*/}
            {/*        <Radio*/}
            {/*          value="card"*/}
            {/*          label="Card"*/}
            {/*          color="#00B6CE"*/}
            {/*          {...register(*/}
            {/*            `paymentMethods.${index}.paymentMethod` as const*/}
            {/*          )}*/}
            {/*          classNames={{ label: Classes.radioLabel }}*/}
            {/*        />*/}
            {/*        <Radio*/}
            {/*          value="cash"*/}
            {/*          label="Cash"*/}
            {/*          color="#00B6CE"*/}
            {/*          {...register(*/}
            {/*            `paymentMethods.${index}.paymentMethod` as const*/}
            {/*          )}*/}
            {/*          classNames={{ label: Classes.radioLabel }}*/}
            {/*        />*/}
            {/*        <Radio*/}
            {/*          value="zuzahlung"*/}
            {/*          label="Zuzahlung"*/}
            {/*          color="#00B6CE"*/}
            {/*          {...register(*/}
            {/*            `paymentMethods.${index}.paymentMethod` as const*/}
            {/*          )}*/}
            {/*          classNames={{ label: Classes.radioLabel }}*/}
            {/*        />*/}
            {/*        <Radio*/}
            {/*          value="no payment"*/}
            {/*          label="No Payment"*/}
            {/*          color="#00B6CE"*/}
            {/*          {...register(*/}
            {/*            `paymentMethods.${index}.paymentMethod` as const*/}
            {/*          )}*/}
            {/*          classNames={{ label: Classes.radioLabel }}*/}
            {/*        />*/}
            {/*        <Radio*/}
            {/*          value="fixed price"*/}
            {/*          label="Fixed Price"*/}
            {/*          color="#00B6CE"*/}
            {/*          {...register(*/}
            {/*            `paymentMethods.${index}.paymentMethod` as const*/}
            {/*          )}*/}
            {/*          classNames={{ label: Classes.radioLabel }}*/}
            {/*        />*/}
            {/*      </Group>*/}
            {/*    </Box>*/}
            {/*    <Box*/}
            {/*      className="flex self-center cursor-pointer"*/}
            {/*      onClick={() =>*/}
            {/*        index === fields.length - 1*/}
            {/*          ? append({ price: undefined, paymentMethod: "" })*/}
            {/*          : remove(index)*/}
            {/*      }*/}
            {/*    >*/}
            {/*      {index === fields.length - 1 ? (*/}
            {/*        <Box className="flex justify-center items-center p-[8px] rounded-full w-[30px] h-[30px] border-[1.12px] border-[#00B6CE]">*/}
            {/*          <Image src={plus} alt="plus icon" />*/}
            {/*        </Box>*/}
            {/*      ) : (*/}
            {/*        <Box className="flex justify-center border-[1.12px] border-[#C42929] items-center p-[8px] rounded-full w-[30px] h-[30px]">*/}
            {/*          <FaMinus className="text-[#C42929]" />*/}
            {/*        </Box>*/}
            {/*      )}*/}
            {/*    </Box>*/}
            {/*  </Box>*/}
            {/*))}*/}
            {fields.map((field, index) => (
                <Box key={field.id} className="flex gap-[30px] ">
                  <TextInput
                      placeholder="€"
                      size="md"
                      {...register(`paymentMethods.${index}.price` as const, {
                        valueAsNumber: true,
                      })}
                      classNames={{input: Classes.input, label: Classes.label}}
                  />
                  <Box className="flex center h-[3rem] self-end ">
                    <Group className="">
                      <Radio
                          value="card"
                          label="Card"
                          color="#00B6CE"
                          {...register(
                              `paymentMethods.${index}.paymentMethod` as const
                          )}
                          classNames={{label: Classes.radioLabel}}
                      />
                      <Radio
                          value="cash"
                          label="Cash"
                          color="#00B6CE"
                          {...register(
                              `paymentMethods.${index}.paymentMethod` as const
                          )}
                          classNames={{label: Classes.radioLabel}}
                      />
                      <Radio
                          value="zuzahlung"
                          label="Zuzahlung"
                          color="#00B6CE"
                          {...register(
                              `paymentMethods.${index}.paymentMethod` as const
                          )}
                          classNames={{label: Classes.radioLabel}}
                      />
                      <Radio
                          value="no payment"
                          label="No Payment"
                          color="#00B6CE"
                          {...register(
                              `paymentMethods.${index}.paymentMethod` as const
                          )}
                          classNames={{label: Classes.radioLabel}}
                      />
                      <Radio
                          value="fixed price"
                          label="Fixed Price"
                          color="#00B6CE"
                          {...register(
                              `paymentMethods.${index}.paymentMethod` as const
                          )}
                          classNames={{label: Classes.radioLabel}}
                      />
                    </Group>
                  </Box>
                  <Box className={'flex gap-x-5 items-center justify-end w-[100px]'}>
                    {
                      (fields.length > 2 && index === 0) ? (
                          <Box
                              className={'flex justify-center items-center p-[8px] rounded-full w-[30px] h-[30px] border-[1.12px] border-[#CE0000]'}
                              onClick={() => remove(index)}
                          >
                            <FaMinus className="text-[#C42929]"/>
                          </Box>
                      ) : (fields.length > 1 && index !== 0) ? (
                          <Box
                              className={'flex justify-center items-center p-[8px] rounded-full w-[30px] h-[30px] border-[1.12px] border-[#CE0000]'}
                              onClick={() => remove(index)}
                          >
                            <FaMinus className="text-[#C42929]"/>
                          </Box>
                      ) : null
                    }
                    <Box
                        className={'flex justify-center'}
                        onClick={() => {
                          const lastItem = watchPaymentMethods[watchPaymentMethods.length - 1];
                          if (lastItem.price !== 0) {
                            append({localId: crypto.randomUUID(), localRideId: newRideId, price: 0, paymentMethod: 'card', isDeleted: false});
                          }
                        }}
                    >
                      <Box
                          className="flex justify-center items-center p-[8px] rounded-full w-[30px] h-[30px] border-[1.12px] border-[#00B6CE]">
                        <Image src={plus} alt="plus icon"/>
                      </Box>
                    </Box>
                  </Box>
                </Box>
            ))}
          </Box>
          <Box className="flex flex-col justify-end">
            <TextInput
              label="Note"
              size="md"
              {...register("note")}
              placeholder="Lorem ipsum"
              classNames={{ input: Classes.input, label: Classes.label }}
            />
          </Box>
          <Box className="flex justify-between gap-2.5 mt-5">
            <Button
              type="submit"
              variant="filled"
              color="#00B6CE"
              size="md"
              radius="md"
              className="flex-1"
              onClick={handleSubmit(onSubmit)}
            >
              {addRideMutation?.isPending ? "Save Ride..." : "Save Ride"}
            </Button>
            <Button
              variant="outline"
              color="#00B6CE"
              size="md"
              radius="md"
              className="flex-1"
              onClick={() => {
                reset();
                close();
              }}
            >
              Cancel Ride
            </Button>
          </Box>
        </Box>
      </ScrollArea>
    </Modal>
  );
};
