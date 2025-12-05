import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { TaskList } from "@/components/task-list";
import { TaskDetail } from "@/components/task-detail";
import { VoiceInputModal } from "@/components/voice-input-modal";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Task, TaskStatus, TaskPriority, UpdateTask, ParsedTask } from "@shared/schema";

export default function Home() {
  const { toast } = useToast();
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [filter, setFilter] = useState<{ status?: TaskStatus; priority?: TaskPriority } | null>(null);

  // Fetch all tasks
  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) || null;

  // Create task mutation
  const createTaskMutation = useMutation({
    mutationFn: async (task: Omit<UpdateTask, "id">) => {
      const response = await apiRequest("POST", "/api/tasks", task);
      return response.json();
    },
    onSuccess: (newTask: Task) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setSelectedTaskId(newTask.id);
      setIsCreating(false);
      toast({
        title: "Task created",
        description: `"${newTask.title}" has been added to your tasks.`,
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create task. Please try again.",
      });
    },
  });

  // Update task mutation
  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, ...data }: UpdateTask & { id: string }) => {
      const response = await apiRequest("PATCH", `/api/tasks/${id}`, data);
      return response.json();
    },
    onSuccess: (updatedTask: Task) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task updated",
        description: `"${updatedTask.title}" has been updated.`,
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update task. Please try again.",
      });
    },
  });

  // Delete task mutation
  const deleteTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/tasks/${id}`);
      return id;
    },
    onSuccess: (deletedId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      if (selectedTaskId === deletedId) {
        setSelectedTaskId(null);
      }
      toast({
        title: "Task deleted",
        description: "The task has been removed.",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete task. Please try again.",
      });
    },
  });

  // Parse voice input mutation
  const parseVoiceMutation = useMutation({
    mutationFn: async (text: string) => {
      const response = await apiRequest("POST", "/api/parse-voice", { text });
      return response.json() as Promise<ParsedTask>;
    },
  });

  const handleParseText = async (text: string): Promise<ParsedTask | null> => {
    try {
      return await parseVoiceMutation.mutateAsync(text);
    } catch {
      return null;
    }
  };

  const handleCreateFromVoice = (parsedTask: ParsedTask) => {
    createTaskMutation.mutate({
      title: parsedTask.title,
      description: parsedTask.description,
      status: parsedTask.status || "todo",
      priority: parsedTask.priority || "medium",
      dueDate: parsedTask.dueDate,
      tags: parsedTask.tags,
    });
    setVoiceModalOpen(false);
  };

  const handleSaveTask = (data: UpdateTask) => {
    if (isCreating) {
      createTaskMutation.mutate(data);
    } else if (selectedTask) {
      updateTaskMutation.mutate({ id: selectedTask.id, ...data });
    }
  };

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    updateTaskMutation.mutate({ id: taskId, status });
  };

  const handleCreateTask = () => {
    setSelectedTaskId(null);
    setIsCreating(true);
  };

  const handleCloseDetail = () => {
    setSelectedTaskId(null);
    setIsCreating(false);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // V key or Ctrl/Cmd + Shift + V for voice input
      if (
        (e.key === "v" && !e.ctrlKey && !e.metaKey && !e.altKey && 
         document.activeElement?.tagName !== "INPUT" && 
         document.activeElement?.tagName !== "TEXTAREA") ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "V")
      ) {
        e.preventDefault();
        setVoiceModalOpen(true);
      }

      // N key for new task
      if (
        e.key === "n" &&
        !e.ctrlKey &&
        !e.metaKey &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        handleCreateTask();
      }

      // Escape to close detail panel
      if (e.key === "Escape") {
        handleCloseDetail();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const sidebarStyle = {
    "--sidebar-width": "280px",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={sidebarStyle}>
      <div className="flex h-screen w-full bg-background">
        <AppSidebar
          tasks={tasks}
          onVoiceInput={() => setVoiceModalOpen(true)}
          currentFilter={filter}
          onFilterChange={setFilter}
        />
        <SidebarInset className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between gap-4 px-4 py-2 border-b border-border h-14 flex-shrink-0">
            <div className="flex items-center gap-2">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
            </div>
            <ThemeToggle />
          </header>
          <div className="flex flex-1 overflow-hidden">
            <main className="flex-1 overflow-hidden">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-pulse text-muted-foreground">Loading tasks...</div>
                </div>
              ) : (
                <TaskList
                  tasks={tasks}
                  selectedTaskId={selectedTaskId}
                  onSelectTask={(id) => {
                    setIsCreating(false);
                    setSelectedTaskId(id);
                  }}
                  onStatusChange={handleStatusChange}
                  onCreateTask={handleCreateTask}
                  filter={filter}
                  onClearFilter={() => setFilter(null)}
                />
              )}
            </main>
            {(selectedTask || isCreating) && (
              <aside className="w-[400px] flex-shrink-0">
                <TaskDetail
                  task={selectedTask}
                  isCreating={isCreating}
                  onClose={handleCloseDetail}
                  onSave={handleSaveTask}
                  onDelete={(id) => deleteTaskMutation.mutate(id)}
                  isPending={createTaskMutation.isPending || updateTaskMutation.isPending}
                />
              </aside>
            )}
          </div>
        </SidebarInset>
      </div>

      <VoiceInputModal
        open={voiceModalOpen}
        onClose={() => setVoiceModalOpen(false)}
        onCreateTask={handleCreateFromVoice}
        isParsing={parseVoiceMutation.isPending}
        onParseText={handleParseText}
      />
    </SidebarProvider>
  );
}
