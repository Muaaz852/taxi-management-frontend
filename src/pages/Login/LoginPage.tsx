import {
    TextInput,
    PasswordInput,
    Paper,
    Title,
    Text,
    Button,
    Box,
} from "@mantine/core";
import {useForm, SubmitHandler} from "react-hook-form";
import {z} from "zod";
import {zodResolver} from "@hookform/resolvers/zod";
import {useMutation} from "@tanstack/react-query";
import {useNavigate} from "react-router-dom";
import classes from "./LoginPage.module.css";
import {login} from "../../api/authApi";
import {toast} from "react-toastify";
import useAuth from "../../hooks/useAuth";

const schema = z.object({
    username: z
        .string()
        .min(3, {message: "Username must be at least 3 characters long"}),
    password: z
        .string()
        .min(6, {message: "Password must be at least 6 characters long"})
        .max(20),
});

type FormField = z.infer<typeof schema>;

export const LoginPage = () => {
    const navigate = useNavigate();
    const {setIsAuthenticated} = useAuth();
    const {
        register,
        handleSubmit,
        formState: {errors},
    } = useForm<FormField>({
        defaultValues: {
            username: "",
            password: "",
        },
        resolver: zodResolver(schema),
    });

    const loginMutation = useMutation({
        mutationFn: async (data: FormField) => {
            return await login(data);
        },
        onError: (error: any) => {
            toast.error("Login Failed");
            console.error("Login failed:", error.response?.data || error.message);
        },
        onSuccess: (data) => {
            if (data.success) {
                const {role} = data?.data?.user?.roles[0];
                if (role === "ADMIN") {
                    toast.success(data.message);
                    localStorage.setItem("user", JSON.stringify(data));
                    setIsAuthenticated(true);
                    navigate("/");
                }
            }
            if (!data.success) {
                toast.error(data.message);
            }
        },
    });

    const onSubmit: SubmitHandler<FormField> = async (data) => {
        loginMutation.mutate(data);
    };

    return (
        <Box className="h-[100vh] flex justify-center items-center ">
            <Box className={classes.container}>
                <Title ta="center" className={classes.title}>
                    Welcome back!
                </Title>
                <Paper
                    withBorder
                    shadow="md"
                    p={30}
                    mt={30}
                    radius="md"
                    className={classes.paper}
                >
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <TextInput
                            {...register("username")}
                            label="Username"
                            placeholder="Your username"
                        />
                        {errors.username && (
                            <Text className="text-red-600">{errors.username.message}</Text>
                        )}
                        <PasswordInput
                            {...register("password")}
                            label="Password"
                            placeholder="Your password"
                            mt="md"
                        />
                        {errors.password && (
                            <Text className="text-red-600">{errors.password.message}</Text>
                        )}
                        <Button
                            type="submit"
                            fullWidth
                            mt="xl"
                            className={classes.submitBtn}
                        >
                            {loginMutation.isPending ? "Signing in..." : "Sign in"}
                        </Button>
                    </form>
                </Paper>
            </Box>
        </Box>
    );
};
