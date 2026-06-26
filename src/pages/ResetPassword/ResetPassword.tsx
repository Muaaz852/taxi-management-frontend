import { PasswordInput, Paper, Title, Text, Button, Box } from "@mantine/core";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import classes from "./ResetPassword.module.css";
import axiosInstance from "../../axios/axiosInstance";
import { toast } from "react-toastify";

const schema = z
  .object({
    newPassword: z
      .string()
      .min(8, { message: "New password must be a minimum of 8 characters." })
      .max(20),
    confirmPassword: z
      .string()
      .min(8, {
        message: "Confirm password must be a minimum of 8 characters.",
      })
      .max(20),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New and Confirm Passwords don't match",
    path: ["confirmPassword"],
  });

type FormField = z.infer<typeof schema>;

export const ResetPassword = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormField>({
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
    resolver: zodResolver(schema),
  });

  const resetMutation = useMutation({
    mutationFn: async (data: FormField) => {
      const response = await axiosInstance.post("/auth/reset-password", {
        newPassword: data.newPassword,
      });
      return response.data;
    },
    onError: (error: any) => {
      toast.error("Reset Password failed");
      console.error(
        "Reset Password failed:",
        error.response?.data || error.message
      );
    },
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message);
        reset();
      }
      if (!data.success) {
        toast.error(data.message);
      }
      console.log(data);
    },
  });

  const onSubmit: SubmitHandler<FormField> = async (data) => {
    resetMutation.mutate(data);
    console.log(data);
  };

  return (
    <Box className="h-[80vh] flex justify-center items-center ">
      <Box className={classes.container}>
        <Title ta="center" className={classes.title}>
          Change Password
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
            <PasswordInput
              {...register("newPassword")}
              label="New Password"
              placeholder="Your password"
              required
              size="md"
              mt="md"
            />
            {errors.newPassword && (
              <Text className="text-red-600">{errors.newPassword.message}</Text>
            )}
            <PasswordInput
              {...register("confirmPassword")}
              label="Confirm Password"
              placeholder="Your password"
              required
              size="md"
              mt="lg"
            />
            {errors.confirmPassword && (
              <Text className="text-red-600">
                {errors.confirmPassword.message}
              </Text>
            )}
            <Button
              type="submit"
              fullWidth
              mt="xl"
              size="md"
              className={classes.submitBtn}
            >
              {resetMutation.isPending
                ? "Changing Password..."
                : "Change Password"}
            </Button>
          </form>
        </Paper>
      </Box>
    </Box>
  );
};
