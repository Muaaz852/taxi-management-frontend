import React, {useEffect} from "react";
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
import {useForm, useFieldArray, SubmitHandler} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import * as z from "zod";
import {FaMinus} from "react-icons/fa";
import plus from "../../Assets/plus.png";
import location from "../../Assets/Location.png";
import Classes from "./RideForm.module.css";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {editRideShift} from "../../api/rideApi";
import {toast} from "react-toastify";

const schema = z.object({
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
    singleRide: any;
    setSingleRide: (value: any) => void;
}

type FormField = z.infer<typeof schema>;
export const EditRide: React.FC<ModalActions> = ({
                                                     close,
                                                     opened,
                                                     singleRide,
                                                     setSingleRide
                                                 }) => {
    const queryClient = useQueryClient();
    const {
        register,
        handleSubmit,
        watch,
        setValue,
        reset,
        formState: {errors},
        control,
    } = useForm<FormField>({
        resolver: zodResolver(schema),
        defaultValues: {
            pickupLocation: singleRide?.pickupLocation,
            destination: "",
            // paymentMethods: [{price: undefined, paymentMethod: ""}],
            paymentMethods: singleRide.paymentMethods.map((payment: any) => {
                return {
                    localId: payment.localId,
                    localRideId: payment.localRideId,
                    price: payment.price,
                    paymentMethod: payment.paymentMethod,
                    isDeleted: payment.isDeleted
                }
            }),
        },
    });
    useEffect(() => {
        console.log({singleRide}, 'singleRIDE')
        if (singleRide) {
            reset({
                pickupLocation: singleRide.pickupLocation,
                destination: singleRide.destination,
                paymentMethods:
                    singleRide?.paymentMethods?.length > 0
                        ? singleRide.paymentMethods
                        : [{price: 0, paymentMethod: ""}],
                note: singleRide.note || "",
            });
        }
    }, [singleRide, reset]);

    const editRideMutation = useMutation({
        mutationFn: async (data: FormField) => {
            const response = await editRideShift(data, singleRide?._id);
            return response;
        },
        onError: (error: any) => {
            toast.error("Update Ride Failed");
            console.error("Add Ride Failed:", error.response?.data || error.message);
        },
        onSuccess: (data) => {
            if (data.success) {
                queryClient.invalidateQueries({queryKey: ['ride']});
                reset();
                setSingleRide(null);
                close();
                toast.success("Ride Updated Successfully");
                console.log("Add Ride Successful:", data);
            }
        },
        mutationKey: ["editRide"],
    });

    const {fields, append, remove} = useFieldArray({
        control,
        name: "paymentMethods",
    });

    const watchPaymentMethods = watch('paymentMethods');

    const onSubmit: SubmitHandler<FormField> = (data) => {
        console.log({data})

        // const newItems = data.paymentMethods.filter((paymentMethod) => !paymentMethod.localId)
        //     .map((newItem: any) => {
        //     return {
        //         ...newItem,
        //         localId: crypto.randomUUID(),
        //     }
        // });
        // const newItems: any[] = [];
        // const updatedItems: any[] = [];
        // data.paymentMethods.forEach((paymentMethod) => {
        //     const originalItem = singleRide.paymentMethods.find(
        //         (item: any) => item.localId === paymentMethod.localId
        //     );
        //
        //     if (originalItem) {
        //         if (originalItem.paymentMethod !== paymentMethod.paymentMethod || originalItem.price !== paymentMethod.price) {
        //             console.log('inside if when originalItem found in updating items', originalItem.paymentMethod !== paymentMethod.paymentMethod, originalItem.price !== paymentMethod.price)
        //             updatedItems.push(paymentMethod);
        //         }
        //         // return (
        //         //     originalItem.price !== paymentMethod.price ||
        //         //     originalItem.paymentMethod !== paymentMethod.paymentMethod
        //         // );
        //     } else {
        //         console.log('inside else when new item found')
        //         newItems.push({...paymentMethod, localId: crypto.randomUUID()});
        //         // return false;
        //     }
        //
        //     return false;
        // });
        //
        // const deletedItems: any[] = []
        // singleRide.paymentMethods.forEach(
        //     (originalItem: any) => {
        //         const foundItem = data.paymentMethods.find((currentPayment) => currentPayment.localId === originalItem.localId)
        //         if (!foundItem) {
        //             deletedItems.push({...originalItem, isDeleted: true})
        //         } else {
        //             console.log('found item inside else part in deletedItems', foundItem)
        //         }
        //     }
        // )

        // const unchangedItems = singleRide.paymentMethods.filter(
        //     (originalItem: any) =>
        //         data.paymentMethods.some(
        //             (paymentMethod) =>
        //                 paymentMethod.localId === originalItem.localId &&
        //                 paymentMethod.price === originalItem.price &&
        //                 paymentMethod.paymentMethod === originalItem.paymentMethod &&
        //                 paymentMethod.isDeleted === originalItem.isDeleted
        //         )
        // );
        //
        // console.log({unchangedItems})


        const newItems: any[] = [];
        const updatedItems: any[] = [];
        const unchangedItems: any[] = [];

        data.paymentMethods.forEach((paymentMethod) => {
            const originalItem = singleRide.paymentMethods.find(
                (item: any) => item.localId === paymentMethod.localId
            );

            if (originalItem) {
                console.log('inside if when originalItem found when updating')
                if (
                    originalItem.paymentMethod !== paymentMethod.paymentMethod ||
                    originalItem.price !== paymentMethod.price
                ) {
                    console.log(
                        'inside if when originalItem found in updating items',
                        originalItem.paymentMethod !== paymentMethod.paymentMethod,
                        originalItem.price !== paymentMethod.price
                    );
                    updatedItems.push(paymentMethod);
                } else {
                    unchangedItems.push(paymentMethod);
                }
            } else {
                console.log('inside else when new item found inside adding new item', paymentMethod);
                newItems.push({...paymentMethod, localId: crypto.randomUUID()});
            }
        });

        const deletedItems: any[] = [];
        singleRide.paymentMethods.forEach((originalItem: any) => {
            const foundItem = data.paymentMethods.find(
                (currentPayment) => currentPayment.localId === originalItem.localId
            );
            if (!foundItem) {
                deletedItems.push({...originalItem, isDeleted: true});
            } else {
                console.log('found item inside else part in deletedItems', foundItem);
            }
        });


        const finalPaymentMethods = [
            ...newItems,
            ...unchangedItems,
            ...updatedItems,
            ...deletedItems
        ];

        console.log({unchangedItems})
        console.log({newItems})
        console.log({updatedItems})
        console.log({deletedItems})
        console.log({finalPaymentMethods})

        const finalData = {
            ...data,
            paymentMethods: finalPaymentMethods,
            updatedPaymentMethods: updatedItems,
            newPaymentMethods: newItems,
            deletedPaymentMethods: deletedItems,
        };


        const dataWithId = {...finalData, shiftId: singleRide?.shift_id};
        editRideMutation.mutate(dataWithId);
    };

    console.log({singleRide})

    return (
        <Modal
            opened={opened}
            onClose={() => {
                setSingleRide(null);
                close();
            }}
            size={"3xl"}
            centered
            className={Classes.modal}
            title={
                <Title order={2} className="font-segoe font-[400]">
                    Fahrt #{singleRide.rideId ?? ''}
                </Title>
            }
            padding={"xl"}
        >
            <ScrollArea style={{height: "70vh"}} scrollbarSize={6}>
                <Box className={Classes.flexColumn}>
                    <Box className="flex flex-col gap-2">
                        <TextInput
                            label="Pickup"
                            placeholder="New york street xyz 1245"
                            {...register("pickupLocation")}
                            size="md"
                            classNames={{input: Classes.input, label: Classes.label}}
                            leftSection={
                                <Image src={location} h={18} w={12} alt="location icon"/>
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
                            classNames={{input: Classes.input, label: Classes.label}}
                            leftSection={
                                <Image src={location} h={18} w={12} alt="location icon"/>
                            }
                            rightSection={
                                <Box className="flex gap-1 justify-end">
                                    <CloseButton
                                        onClick={() => setValue("destination", "")}
                                        style={{display: watch("destination") ? "block" : "none"}}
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
                                                append({
                                                    localId: undefined,
                                                    localRideId: singleRide.localId,
                                                    price: 0,
                                                    paymentMethod: 'card',
                                                    isDeleted: false
                                                });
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
                            classNames={{input: Classes.input, label: Classes.label}}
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
                            {editRideMutation?.isPending ? "Save Ride..." : "Save Ride"}
                        </Button>
                        <Button
                            variant="outline"
                            color="#00B6CE"
                            size="md"
                            radius="md"
                            className="flex-1"
                            onClick={close}
                        >
                            Cancel Ride
                        </Button>
                    </Box>
                </Box>
            </ScrollArea>
        </Modal>
    );
};
