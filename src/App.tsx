import "@mantine/core/styles.css";
import { MantineProvider } from "@mantine/core";
import { theme } from "./theme";
import { Router } from "./routes";
import { ModalsProvider } from "@mantine/modals";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";

export default function App() {
  const queryClient = new QueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <MantineProvider theme={theme} defaultColorScheme="dark">
        <ModalsProvider>
          <Router />
        </ModalsProvider>
      </MantineProvider>
    </QueryClientProvider>
  );
}
