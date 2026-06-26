import {
    Button,
    Container,
    Modal,
    Paper,
    PasswordInput, rem, Switch,
    Text,
    TextInput, useMantineTheme,
} from "@mantine/core";
// import { useDisclosure } from "@mantine/hooks";
import {useForm} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import axiosInstance from "../axios/axiosInstance.ts";
import {toast} from "react-toastify";
import {useState} from "react";
import {IconCheck, IconX} from "@tabler/icons-react";

export const EditUser = (props: any) => {
    const {opened, close, editUserData, setEditUser} = props;
    console.log({editUserData})

    const theme = useMantineTheme();

    const [isActive, setActive] = useState<boolean>(editUserData.isActive);

    const queryClient = useQueryClient();

    const {
        register,
        handleSubmit,
        formState: {errors},
    } = useForm({
        defaultValues: {
            username: editUserData.username ?? '',
            password: ''
        }
    });

    const editUser = async (payload: any) => {
        console.log("logs are here : payload", payload);
        const requestData: any = {username: payload.username};
        if (payload.password) {
            console.log(payload.password)
            if (payload.password === '') requestData['username'] = payload.username;
        }
        const {data} = await axiosInstance.put(
            `/user/edit-user/${editUserData.userId}`,
            {id: editUserData.userId, ...requestData}
        );
        console.log("logs are here : response", data);
        return data;
    };

    const mutationEdit = useMutation({
        mutationFn: (payload: any) => editUser(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['users']});
            setEditUser(null);
            toast.success("User Updated Successfully");
            close();
        },
    });

    const userSubmit = (data: any) => {
        mutationEdit.mutate({id: editUserData.id, ...data});
    }

    return (
        <Modal mt={20} opened={opened} onClose={() => {
            setEditUser(null);
            close();
        }} title="Edit User">
            <form onSubmit={handleSubmit(userSubmit)}>
                <Container size={420}>
                    <Paper pb={15} radius="md">
                        <TextInput
                            {...register("username", {
                                required: true,
                                maxLength: 20,
                                pattern: /^[A-Za-z]+$/i,
                            })}
                            label="User Name"
                            placeholder="Name"
                        />
                        {errors?.username?.type === "required" && (
                            <Text color="red" size="sm">
                                User Name is required
                            </Text>
                        )}
                        {errors?.username?.type === "maxLength" && (
                            <Text color="red" size="sm">
                                First name cannot exceed 20 characters
                            </Text>
                        )}
                        {errors?.username?.type === "pattern" && (
                            <Text color="red" size="sm">
                                Alphabetical characters only
                            </Text>
                        )}
                        <PasswordInput
                            label="Password"
                            placeholder="Your password"
                            mt="md"
                            {...register("password", {
                                required: false,
                            })}
                        />
                        {errors?.password?.type === "required" && (
                            <Text color="red" size="sm">
                                Password is required
                            </Text>
                        )}
                        <Switch
                            className={'my-5'}
                            checked={isActive}
                            onChange={(event) => setActive(event.currentTarget.checked)}
                            size="sm"
                            label={isActive ? 'Active' : 'InActive'}
                            thumbIcon={
                                isActive ? (
                                    <IconCheck
                                        style={{ width: rem(12), height: rem(12) }}
                                        stroke={3}
                                    />
                                ) : (
                                    <IconX
                                        style={{ width: rem(12), height: rem(12) }}
                                        color={theme.colors.red[6]}
                                        stroke={3}
                                    />
                                )
                            }
                        />
                        <Button fullWidth mt="xl" type="submit">
                            {mutationEdit.isPending ? 'Loading...' : 'Update'}
                        </Button>
                    </Paper>
                </Container>
            </form>
        </Modal>
    );
};
