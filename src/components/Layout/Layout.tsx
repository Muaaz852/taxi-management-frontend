import { ScrollArea } from "@mantine/core";
import { Header } from "./Header/Header";
import { Sidebar } from "./Sidebar/Sidebar";
import { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
}
function Layout({ children }: LayoutProps) {
  return (
    <div className="flex flex-col">
      <Header />
      <div className="flex">
        <Sidebar />
        <ScrollArea scrollbarSize={4}>
          <main className="w-[calc(100vw-80px)] h-[88vh] px-10 pt-6">
            {children}
          </main>
        </ScrollArea>
      </div>
    </div>
  );
}

export default Layout;
