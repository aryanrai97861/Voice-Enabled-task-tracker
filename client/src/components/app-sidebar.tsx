import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Mic,
  ListTodo,
  CheckCircle2,
  Circle,
  Timer,
  Archive,
  AlertTriangle,
  ArrowUp,
  Minus,
  ArrowDown,
  Keyboard,
} from "lucide-react";
import type { Task, TaskStatus, TaskPriority } from "@shared/schema";

interface AppSidebarProps {
  tasks: Task[];
  onVoiceInput: () => void;
  currentFilter: { status?: TaskStatus; priority?: TaskPriority } | null;
  onFilterChange: (filter: { status?: TaskStatus; priority?: TaskPriority } | null) => void;
}

const statusItems = [
  { status: "backlog" as const, label: "Backlog", icon: Archive },
  { status: "todo" as const, label: "To Do", icon: Circle },
  { status: "in_progress" as const, label: "In Progress", icon: Timer },
  { status: "done" as const, label: "Done", icon: CheckCircle2 },
  { status: "cancelled" as const, label: "Cancelled", icon: AlertTriangle },
];

const priorityItems = [
  { priority: "urgent" as const, label: "Urgent", icon: AlertTriangle },
  { priority: "high" as const, label: "High", icon: ArrowUp },
  { priority: "medium" as const, label: "Medium", icon: Minus },
  { priority: "low" as const, label: "Low", icon: ArrowDown },
];

export function AppSidebar({ tasks, onVoiceInput, currentFilter, onFilterChange }: AppSidebarProps) {
  const [location] = useLocation();

  const getStatusCount = (status: TaskStatus) => tasks.filter((t) => t.status === status).length;
  const getPriorityCount = (priority: TaskPriority) => tasks.filter((t) => t.priority === priority).length;

  const isActiveFilter = (filter: { status?: TaskStatus; priority?: TaskPriority }) => {
    if (!currentFilter) return false;
    return currentFilter.status === filter.status && currentFilter.priority === filter.priority;
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
            <Mic className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-semibold text-lg">VoiceTask</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="p-2">
        <div className="p-2">
          <Button
            onClick={onVoiceInput}
            className="w-full justify-start gap-3"
            data-testid="button-voice-input"
          >
            <Mic className="w-4 h-4" />
            <span>Voice Input</span>
            <Badge variant="secondary" className="ml-auto text-xs font-mono">
              V
            </Badge>
          </Button>
        </div>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={!currentFilter}
                  onClick={() => onFilterChange(null)}
                  data-testid="nav-all-tasks"
                >
                  <button className="w-full">
                    <ListTodo className="w-4 h-4" />
                    <span>All Tasks</span>
                    <Badge variant="outline" className="ml-auto text-xs font-mono">
                      {tasks.length}
                    </Badge>
                  </button>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wide text-muted-foreground px-2">
            By Status
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {statusItems.map((item) => (
                <SidebarMenuItem key={item.status}>
                  <SidebarMenuButton
                    isActive={isActiveFilter({ status: item.status })}
                    onClick={() => onFilterChange({ status: item.status })}
                    data-testid={`nav-status-${item.status}`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                    <Badge variant="outline" className="ml-auto text-xs font-mono">
                      {getStatusCount(item.status)}
                    </Badge>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wide text-muted-foreground px-2">
            By Priority
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {priorityItems.map((item) => (
                <SidebarMenuItem key={item.priority}>
                  <SidebarMenuButton
                    isActive={isActiveFilter({ priority: item.priority })}
                    onClick={() => onFilterChange({ priority: item.priority })}
                    data-testid={`nav-priority-${item.priority}`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                    <Badge variant="outline" className="ml-auto text-xs font-mono">
                      {getPriorityCount(item.priority)}
                    </Badge>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Keyboard className="w-3 h-3" />
          <span>Press</span>
          <Badge variant="outline" className="text-xs font-mono px-1.5 py-0">V</Badge>
          <span>for voice input</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
