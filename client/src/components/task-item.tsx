import { format, isToday, isTomorrow, isPast, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Circle,
  Timer,
  CheckCircle2,
  Archive,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  Minus,
  Calendar,
} from "lucide-react";
import type { Task, TaskStatus, TaskPriority } from "@shared/schema";
import { cn } from "@/lib/utils";

interface TaskItemProps {
  task: Task;
  isSelected: boolean;
  onSelect: () => void;
  onStatusChange: (status: TaskStatus) => void;
}

const statusIcons: Record<TaskStatus, typeof Circle> = {
  backlog: Archive,
  todo: Circle,
  in_progress: Timer,
  done: CheckCircle2,
  cancelled: AlertTriangle,
};

const statusColors: Record<TaskStatus, string> = {
  backlog: "text-muted-foreground",
  todo: "text-blue-500",
  in_progress: "text-yellow-500",
  done: "text-green-500",
  cancelled: "text-red-500",
};

const priorityIcons: Record<TaskPriority, typeof Minus> = {
  low: ArrowDown,
  medium: Minus,
  high: ArrowUp,
  urgent: AlertTriangle,
};

const priorityColors: Record<TaskPriority, string> = {
  low: "text-muted-foreground",
  medium: "text-blue-500",
  high: "text-orange-500",
  urgent: "text-red-500",
};

function formatDueDate(dateStr: string | null | undefined): { text: string; isOverdue: boolean } {
  if (!dateStr) return { text: "", isOverdue: false };
  
  try {
    const date = parseISO(dateStr);
    const isOverdue = isPast(date) && !isToday(date);
    
    if (isToday(date)) {
      return { text: "Today", isOverdue: false };
    }
    if (isTomorrow(date)) {
      return { text: "Tomorrow", isOverdue: false };
    }
    return { text: format(date, "MMM d"), isOverdue };
  } catch {
    return { text: dateStr, isOverdue: false };
  }
}

export function TaskItem({ task, isSelected, onSelect, onStatusChange }: TaskItemProps) {
  const StatusIcon = statusIcons[task.status];
  const PriorityIcon = priorityIcons[task.priority];
  const dueInfo = formatDueDate(task.dueDate);

  const handleCheckboxChange = (checked: boolean) => {
    onStatusChange(checked ? "done" : "todo");
  };

  return (
    <div
      onClick={onSelect}
      className={cn(
        "group flex items-center gap-3 px-4 py-3 border-b border-border cursor-pointer transition-colors duration-150",
        "hover-elevate",
        isSelected && "bg-accent"
      )}
      data-testid={`task-item-${task.id}`}
    >
      <Checkbox
        checked={task.status === "done"}
        onCheckedChange={handleCheckboxChange}
        onClick={(e) => e.stopPropagation()}
        className="flex-shrink-0"
        data-testid={`checkbox-task-${task.id}`}
      />

      <div className={cn("flex-shrink-0", priorityColors[task.priority])}>
        <PriorityIcon className="w-4 h-4" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "font-medium truncate",
              task.status === "done" && "line-through text-muted-foreground"
            )}
          >
            {task.title}
          </span>
        </div>
        {task.description && (
          <p className="text-sm text-muted-foreground truncate mt-0.5">
            {task.description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {task.tags && task.tags.length > 0 && (
          <div className="hidden sm:flex items-center gap-1">
            {task.tags.slice(0, 2).map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="text-xs font-mono px-1.5 py-0"
              >
                {tag}
              </Badge>
            ))}
            {task.tags.length > 2 && (
              <Badge variant="outline" className="text-xs font-mono px-1.5 py-0">
                +{task.tags.length - 2}
              </Badge>
            )}
          </div>
        )}

        {dueInfo.text && (
          <div
            className={cn(
              "flex items-center gap-1 text-xs",
              dueInfo.isOverdue ? "text-red-500" : "text-muted-foreground"
            )}
          >
            <Calendar className="w-3 h-3" />
            <span className="font-mono">{dueInfo.text}</span>
          </div>
        )}

        <div className={cn("flex-shrink-0", statusColors[task.status])}>
          <StatusIcon className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}
