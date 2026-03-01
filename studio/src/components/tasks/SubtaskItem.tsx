'use client';

import { useTransition } from 'react';
import { SubTask } from '@/lib/definitions';
import { updateSubtaskAction } from '@/lib/actions';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export function SubtaskItem({ taskId, subtask }: { taskId: string; subtask: SubTask }) {
  const [isPending, startTransition] = useTransition();

  const handleCheckedChange = (checked: boolean) => {
    startTransition(() => {
      updateSubtaskAction(taskId, subtask.id, checked);
    });
  };

  return (
    <div className="flex items-center space-x-3 rounded-md bg-muted/50 p-3">
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      ) : (
        <Checkbox
          id={subtask.id}
          checked={subtask.completed}
          onCheckedChange={handleCheckedChange}
          disabled={isPending}
          aria-label={subtask.text}
        />
      )}
      <Label
        htmlFor={subtask.id}
        className={cn(
          "text-sm font-normal flex-1 cursor-pointer",
          subtask.completed && "text-muted-foreground line-through"
        )}
      >
        {subtask.text}
      </Label>
    </div>
  );
}
