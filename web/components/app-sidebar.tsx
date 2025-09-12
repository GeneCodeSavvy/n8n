"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Workflow,
  Key,
  History,
  Plus,
  Home,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { generateRandomString } from "@/helper/randomUUID";

const mainNavItems = [
  {
    title: "Workflows",
    url: "/dashboard",
    icon: Workflow,
  },
  {
    title: "Credentials",
    url: "/dashboard/credentials",
    icon: Key,
  },
  {
    title: "Executions",
    url: "/dashboard/executions",
    icon: History,
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();

  return (
    <Sidebar {...props}>
      <SidebarHeader className="border-b border-border px-4 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <span className="text-sm font-bold">n8n</span>
          </div>
          <span className="text-lg font-semibold">n8n</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="px-2 py-4">
          <div className="px-2 mb-2">
            <Button asChild className="w-full justify-start gap-2">
              <Link href={`/workflow/${generateRandomString(10)}`}>
                <Plus className="h-4 w-4" />
                New Workflow
              </Link>
            </Button>
          </div>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url}
                    className="w-full"
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-border p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link href="/">
                <Home className="h-4 w-4" />
                <span>Back to Home</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
