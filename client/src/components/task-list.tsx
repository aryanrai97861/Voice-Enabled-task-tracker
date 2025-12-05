import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Plus, X, SortAsc, SortDesc } from "lucide-react";
import { TaskItem } from "@/components/task-item";
import type { Task, TaskStatus, TaskPriority } from "@shared/schema";

interface TaskListProps {
  tasks: Task[];
  selectedTaskId: string | null;
  onSelectTask: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onCreateTask: () => void;
  filter: { status?: TaskStatus; priority?: TaskPriority } | null;
  onClearFilter: () => void;
}

type SortField = "createdAt" | "dueDate" | "priority" | "title";
type SortOrder = "asc" | "desc";

const priorityOrder: Record<TaskPriority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export function TaskList({
  tasks,
  selectedTaskId,
  onSelectTask,
  onStatusChange,
  onCreateTask,
  filter,
  onClearFilter,
}: TaskListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");

  const filteredAndSortedTasks = useMemo(() => {
    let result = [...tasks];

    // Apply status/priority filter from sidebar
    if (filter?.status) {
      result = result.filter((t) => t.status === filter.status);
    }
    if (filter?.priority) {
      result = result.filter((t) => t.priority === filter.priority);
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.description?.toLowerCase().includes(query) ||
          t.tags?.some((tag) => tag.toLowerCase().includes(query))
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case "title":
          comparison = a.title.localeCompare(b.title);
          break;
        case "priority":
          comparison = priorityOrder[b.priority] - priorityOrder[a.priority];
          break;
        case "dueDate":
          if (!a.dueDate && !b.dueDate) comparison = 0;
          else if (!a.dueDate) comparison = 1;
          else if (!b.dueDate) comparison = -1;
          else comparison = a.dueDate.localeCompare(b.dueDate);
          break;
        case "createdAt":
        default:
          comparison = b.createdAt.localeCompare(a.createdAt);
          break;
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });

    return result;
  }, [tasks, filter, searchQuery, sortField, sortOrder]);

  const getFilterLabel = () => {
    if (filter?.status) {
      return filter.status.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
    }
    if (filter?.priority) {
      return filter.priority.replace(/\b\w/g, (l) => l.toUpperCase()) + " Priority";
    }
    return "All Tasks";
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-shrink-0 p-4 border-b border-border space-y-3">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-semibold">{getFilterLabel()}</h1>
            <Badge variant="secondary" className="font-mono text-xs">
              {filteredAndSortedTasks.length}
            </Badge>
            {filter && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearFilter}
                className="h-6 px-2 text-xs"
                data-testid="button-clear-filter"
              >
                <X className="w-3 h-3 mr-1" />
                Clear
              </Button>
            )}
          </div>
          <Button onClick={onCreateTask} size="sm" data-testid="button-create-task">
            <Plus className="w-4 h-4 mr-1" />
            New Task
          </Button>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-tasks"
            />
          </div>

          <div className="flex items-center gap-2">
            <Select value={sortField} onValueChange={(v) => setSortField(v as SortField)}>
              <SelectTrigger className="w-[140px]" data-testid="select-sort-field">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt">Date Created</SelectItem>
                <SelectItem value="dueDate">Due Date</SelectItem>
                <SelectItem value="priority">Priority</SelectItem>
                <SelectItem value="title">Title</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              data-testid="button-sort-order"
            >
              {sortOrder === "asc" ? (
                <SortAsc className="w-4 h-4" />
              ) : (
                <SortDesc className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {filteredAndSortedTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-lg mb-1">No tasks found</h3>
            <p className="text-muted-foreground text-sm mb-4">
              {searchQuery
                ? "Try adjusting your search terms"
                : "Create your first task to get started"}
            </p>
            {!searchQuery && (
              <Button onClick={onCreateTask} data-testid="button-create-first-task">
                <Plus className="w-4 h-4 mr-1" />
                Create Task
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredAndSortedTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                isSelected={selectedTaskId === task.id}
                onSelect={() => onSelectTask(task.id)}
                onStatusChange={(status) => onStatusChange(task.id, status)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
