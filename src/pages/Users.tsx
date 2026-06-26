import "@mantine/core/styles.css";
import "@mantine/dates/styles.css"; // if using mantine date picker features
import "mantine-react-table/styles.css"; // make sure MRT styles were imported in your app root (once)
import {useEffect, useMemo, useState} from "react";
import {
    MantineReactTable,
    useMantineReactTable,
    type MRT_ColumnDef,
} from "mantine-react-table";
import {Text} from "@mantine/core";
import {useDisclosure} from "@mantine/hooks";
import {Modal, Button} from "@mantine/core";
import {Autocomplete} from "@mantine/core";
import {TextInput, PasswordInput, Paper, Container} from "@mantine/core";
import {Box} from "@mantine/core";
import {IconEdit, IconTrash} from "@tabler/icons-react";
import {modals} from "@mantine/modals";
import {useForm} from "react-hook-form";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import axiosInstance from "../axios/axiosInstance";
import {EditUser} from "./EditUsers";
import {useDebounce} from "use-debounce";
import {toast} from "react-toastify";

type Person = {
    name: {
        srNo: number;
        userName: string;
    };
    password: string;
    status: string;
};

// nested data is ok, see accessorKeys in ColumnDef below
const fetchUsers = async (searchQuery?: string) => {
    const payload: { searchQuery?: string } = {}
    if (searchQuery && searchQuery !== '') {
        payload['searchQuery'] = searchQuery;
    }
    console.log({searchQuery}, {...payload})
    const {data} = await axiosInstance.post("/user/get-users",payload);
    console.log("logs are here : fetch", data.data);

    console.log({data})
    // return data.data
    const users = data.data.map((item: any, index: any) => ({
        sr_no: index + 1,
        username: item.username,
        email: item.email,
        role: item.roles.role,
        id: item._id,
        status: item.isActive ? "Active" : "Inactive",
    }));
    return users;
};

const createUser = async (userData: string) => {
    const {data} = await axiosInstance.post("/user/create-user", userData);
    console.log(userData);

    return data;
};

const deleteUser = async (userId: string) => {
    const {data} = await axiosInstance.delete(`/user/delete-user/${userId}`);
    return data;
};

// const editUser = async (payload: any) => {
//     console.log("logs are here : payload", payload);
//     const {data} = await axiosInstance.put(
//         `/user/edit-user/${payload.id}`,
//         payload
//     );
//     console.log("logs are here : response", data);
//     return data;
// };

export const Users = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedSearchQuery] = useDebounce(searchQuery, 500);
    const [editUserData, setEditUser] = useState<{ username: string, userId: string, isActive: boolean } | null>(null);
    const queryClient = useQueryClient();
    const {data, error, isLoading} = useQuery({
        queryKey: ["users"],
        queryFn: () => fetchUsers(debouncedSearchQuery),
    });


    console.log({debouncedSearchQuery});
    const mutation = useMutation({
        mutationFn: (data: any) => createUser(data),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['users']});
        },
    });

    const mutationDelete = useMutation({
        mutationFn: (userId: string) => deleteUser(userId),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['users']});
        },
    });

    // const mutationEdit = useMutation({
    //     mutationFn: (payload: any) => editUser(payload),
    //     onSuccess: () => {
    //         queryClient.invalidateQueries({queryKey: ['users']});
    //     },
    // });

    const [opened, {open, close}] = useDisclosure(false);
    const [editOpened, {open: editOpen, close: editClose}] =
        useDisclosure(false);

    const {
        register,
        handleSubmit,
        formState: {errors},
    } = useForm();

    const onSubmit = (formData: any) => {
        mutation.mutate({
            username: formData.userName,
            password: formData.password,
        });
        console.log(formData);
        close();
    };

    // should be memoized or stable
    const columns = useMemo<MRT_ColumnDef<Person>[]>(
        () => [
            {
                accessorKey: "sr_no", // access nested data with dot notation
                enablePinning: true,
                header: "Sr No",
                mantineTableHeadCellProps: {
                    style: {
                        position: "sticky",
                        left: 0,
                        zIndex: 2,
                    },
                },
                mantineTableBodyCellProps: {
                    style: {
                        position: "sticky",
                        left: 0,
                        zIndex: 2,
                    },
                },
            },
            {
                accessorKey: "username",
                header: "User Name",
            },
            {
                accessorKey: "email", // normal accessorKey
                header: "Email",
            },
            {
                accessorKey: "role", // normal accessorKey
                header: "Role",
            },
            {
                accessorKey: "status",
                header: "Status",
            },
            {
                accessorKey: "actions",
                header: "Actions",
                Cell: ({row}) => (
                    <Box
                        style={{
                            display: "flex",
                            flexWrap: "nowrap",
                            gap: "8px",
                            position: "sticky",
                            right: 0,
                            zIndex: 2,
                        }}
                    >
                        <IconEdit onClick={() => openEditModal(row)}/>
                        <IconTrash onClick={() => openDeleteModal(row)}/>
                    </Box>
                ),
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
        []
    );

    const openDeleteModal = (data: any) => {
        modals.openConfirmModal({
            title: "Delete your profile",
            centered: true,
            children: (
                <Text size="sm">
                    Are you sure you want to delete your profile? This action is
                    destructive and you will have to contact support to restore your data.
                </Text>
            ),
            labels: {confirm: "Delete account", cancel: "No don't delete it"},
            confirmProps: {color: "red"},
            onCancel: () => console.log("Cancel"),
            onConfirm: () => mutationDelete.mutate(data?.original?.id),
        });
    };

    const openEditModal = (data: any) => {
        console.log(data?.original, 'original row')
        setEditUser({userId: data?.original?.id, username: data?.original.username, isActive: data?.original?.status === 'Active'});
        editOpen();
    };

    const table = useMantineReactTable({
        columns,
        data: data || [], // must be memoized or stable (useState, useMemo, defined outside of this component, etc.)
        enableColumnPinning: true,
        enableColumnOrdering: false,
        enableColumnFilterModes: false,
        enableFullScreenToggle: false,
        enableDensityToggle: false,
        enableHiding: false,
        enableFilters: false,
        enableGlobalFilter: false,
        positionActionsColumn: "last",
        enableTopToolbar: false,
        enableColumnActions: false,
        enableRowActions: false,
        enableStickyHeader: true,
        mantineTableContainerProps: {style: {maxHeight: "50vh"}},
        mantineTableBodyCellProps: {
            style: {padding: "12px 14px", fontSize: "12px"},
        },
        mantineTableHeadCellProps: {
            style: {padding: "12px 14px", fontSize: "12px"},
        },
        state: {
            isLoading
        },
        initialState: {
            showColumnFilters: false,
            showGlobalFilter: false,
            columnPinning: {
                left: ["name.srNo"],
                right: ["actions"],
            },
        },
    });

    useEffect(() => {
        queryClient.invalidateQueries({ queryKey: ['users'] })
    }, [debouncedSearchQuery]);

    // if (isLoading) return <div>Loading...</div>;
    if (error) toast.success("Something went wrong");

    return (
        <div className="m-auto w-full">
            <div>
                <div className="flex justify-between items-center">
                    <Text size="xl">Users</Text>
                    <div className="flex gap-2 my-4">
                        <Autocomplete placeholder="search" value={searchQuery}
                                      onChange={(e) => setSearchQuery(e)}/>
                        <Button onClick={open}>Create User</Button>
                    </div>
                </div>
                <div className="w-full">
                    <MantineReactTable table={table}/>
                </div>
            </div>
            <Modal mt={20} opened={opened} onClose={close} title="Create User">
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Container size={420}>
                        <Paper pb={15} radius="md">
                            <TextInput
                                {...register("userName", {
                                    required: true,
                                    maxLength: 20,
                                    pattern: /^[A-Za-z]+$/i,
                                })}
                                label="User Name"
                                placeholder="Name"
                            />
                            {errors?.userName?.type === "required" && (
                                <Text color="red" size="sm">
                                    User Name is required
                                </Text>
                            )}
                            {errors?.userName?.type === "maxLength" && (
                                <Text color="red" size="sm">
                                    First name cannot exceed 20 characters
                                </Text>
                            )}
                            {errors?.userName?.type === "pattern" && (
                                <Text color="red" size="sm">
                                    Alphabetical characters only
                                </Text>
                            )}
                            <PasswordInput
                                label="Password"
                                placeholder="Your password"
                                mt="md"
                                {...register("password", {
                                    required: true,
                                })}
                            />
                            {errors?.password?.type === "required" && (
                                <Text color="red" size="sm">
                                    Password is required
                                </Text>
                            )}
                            <Button fullWidth mt="xl" type="submit">
                                Create
                            </Button>
                        </Paper>
                    </Container>
                </form>
            </Modal>
            {
                editUserData && (
                    <EditUser
                        opened={editOpened}
                        close={editClose}
                        open={editOpen}
                        editUserData={editUserData}
                        setEditUser={setEditUser}
                        // updateUser={(data: any) => {
                        //     editClose();
                        //     if (editUserData) {
                        //         const payload = {
                        //             id: editUserData.userId,
                        //             ...data,
                        //         };
                        //         mutationEdit.mutate(payload);
                        //     }
                        // }}
                    />
                )
            }
        </div>
    );
};
