'use client';

import { useEffect, useTransition } from 'react';
import { TaskViewModel } from '@/lib/definitions';
import { completeTaskAction, deleteTaskAction, getReminderMessageAction, uncompleteTaskAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Loader2, Clock, Repeat, Calendar, MoreVertical, Edit, Trash2, ArrowUpCircle, Shield, Undo2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { SubtaskItem } from './SubtaskItem';
import { Progress } from '@/components/ui/progress';


// Interval for reminders. Set to 1 minute for demonstration.
const REMINDER_INTERVAL_MS = 60 * 1000; 

export function TaskItem({ task }: { task: TaskViewModel }) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();

  // This effect simulates the persistent reminder notification feature
  useEffect(() => {
    if (task.isCompletedToday) {
      return; // Stop if task is already completed
    }

    // Determine if it's time to start sending reminders
    const [hours, minutes] = task.time.split(':').map(Number);
    const now = new Date();
    const taskTime = new Date();
    taskTime.setHours(hours, minutes, 0, 0);

    if (now < taskTime) {
      return; // Don't start reminders before the scheduled task time
    }

    const sendReminder = async () => {
      try {
        const message = await getReminderMessageAction(task.id);
        toast({
          title: `Reminder: ${task.name}`,
          description: message,
          duration: 10000,
        });
      } catch (error) {
        console.error('Failed to get reminder message:', error);
      }
    };

    // Send the first reminder immediately since the task is overdue
    sendReminder();

    // Set up an interval to send subsequent reminders
    const intervalId = setInterval(sendReminder, REMINDER_INTERVAL_MS);

    // Cleanup interval on component unmount or when task is completed
    return () => clearInterval(intervalId);
  }, [task.id, task.name, task.isCompletedToday, task.time, toast]);
  
  const handleToggleComplete = () => {
    startTransition(async () => {
      if (task.isCompletedToday) {
        await uncompleteTaskAction(task.id);
        toast({
            title: "Task Updated",
            description: `"${task.name}" is now marked as pending.`,
        });
      } else {
        await completeTaskAction(task.id);
        toast({
            title: "Task Complete!",
            description: `You've completed "${task.name}". Well done!`,
        });
      }
    });
  }

  const handleDelete = () => {
    startDeleteTransition(async () => {
        await deleteTaskAction(task.id);
        toast({
            title: "Task Deleted",
            description: `"${task.name}" has been removed.`,
        });
    });
  };

  const repetitionText = {
    daily: 'Daily',
    weekly: 'Weekly',
    'one-time': 'One-Time'
  }

  const completedSubtasks = task.subtasks?.filter(st => st.completed).length ?? 0;
  const totalSubtasks = task.subtasks?.length ?? 0;
  const progress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

  return (
    <Card className={cn(
        "flex flex-col transition-all duration-300 shadow-md hover:shadow-xl",
        task.isCompletedToday && "bg-card/60 border-dashed opacity-70",
    )}>
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
            <CardTitle className={cn("text-lg", task.isCompletedToday && "text-muted-foreground line-through")}>{task.name}</CardTitle>
             <div className="flex items-center gap-1">
                <Badge variant={task.isCompletedToday ? "secondary" : "default"} className="capitalize shrink-0">
                    {task.isCompletedToday ? "Done" : "Pending"}
                </Badge>
                <AlertDialog>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                                <MoreVertical size={16} />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem disabled>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                            </DropdownMenuItem>
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the 
                                <span className="font-semibold"> {task.name} </span> 
                                task and all of its history.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                                {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Delete"}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
        <CardDescription className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2">
            <span className="flex items-center gap-1.5"><Clock size={14} /> {task.time}</span>
            <span className="flex items-center gap-1.5">
                {task.repetition === 'daily' ? <Repeat size={14} /> : <Calendar size={14} />}
                {repetitionText[task.repetition]}
            </span>
            <span className="flex items-center gap-1.5 capitalize"><ArrowUpCircle size={14} /> {task.priority}</span>
            <span className="flex items-center gap-1.5 capitalize"><Shield size={14} /> {task.difficulty}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className={cn("text-sm text-muted-foreground", task.isCompletedToday && "line-through")}>
            {task.description || 'No description provided.'}
        </p>
         {task.subtasks && task.subtasks.length > 0 && (
            <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Checklist</span>
                    <span>{completedSubtasks} / {totalSubtasks}</span>
                </div>
                <Progress value={progress} className="h-2" />
                <div className="space-y-2 pt-2">
                    {task.subtasks.map(subtask => (
                        <SubtaskItem key={subtask.id} taskId={task.id} subtask={subtask} />
                    ))}
                </div>
            </div>
        )}
      </CardContent>
      <CardFooter>
        <Button 
            onClick={handleToggleComplete}
            className="w-full"
            disabled={isPending}
            variant={task.isCompletedToday ? 'outline' : 'default'}
        >
            {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : task.isCompletedToday ? (
                <>
                    <Undo2 className="mr-2 h-4 w-4" />
                    Undo
                </>
            ) : (
                <>
                    <Check className="mr-2 h-4 w-4" />
                    Mark as Complete
                </>
            )}
        </Button>
      </CardFooter>
    </Card>
  );
}
