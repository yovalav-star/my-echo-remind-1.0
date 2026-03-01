'use client';
import { useActionState, useEffect, useState } from 'react';
import { createTaskAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, XCircle } from 'lucide-react';
import { useFormStatus } from 'react-dom';

const initialState = {
  message: null,
  errors: {},
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Create Task
    </Button>
  );
}

export function TaskForm() {
  const [state, formAction] = useActionState(createTaskAction, initialState);
  const { toast } = useToast();
  const [subtasks, setSubtasks] = useState<string[]>(['']);

  const handleAddSubtask = () => {
    setSubtasks([...subtasks, '']);
  };

  const handleRemoveSubtask = (index: number) => {
    if (subtasks.length > 1) {
        setSubtasks(subtasks.filter((_, i) => i !== index));
    } else {
        setSubtasks(['']);
    }
  };

  const handleSubtaskChange = (index: number, value: string) => {
    const newSubtasks = [...subtasks];
    newSubtasks[index] = value;
    setSubtasks(newSubtasks);
  };

  useEffect(() => {
    if (state?.message && state.errors) {
      toast({
        variant: "destructive",
        title: "Error Creating Task",
        description: state.message,
      });
    }
  }, [state, toast]);

  return (
    <form action={formAction}>
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Task Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Task Name</Label>
            <Input id="name" name="name" placeholder="e.g., Drink water" required />
            {state.errors?.name && <p className="text-sm font-medium text-destructive mt-1">{state.errors.name[0]}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" placeholder="e.g., Drink 8 glasses of water throughout the day" />
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
                <Label>Priority</Label>
                <RadioGroup name="priority" defaultValue="medium" className="flex items-center space-x-4 pt-2">
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="low" id="priority-low" />
                        <Label htmlFor="priority-low" className="font-normal">Low</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="medium" id="priority-medium" />
                        <Label htmlFor="priority-medium" className="font-normal">Medium</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="high" id="priority-high" />
                        <Label htmlFor="priority-high" className="font-normal">High</Label>
                    </div>
                </RadioGroup>
                {state.errors?.priority && <p className="text-sm font-medium text-destructive mt-1">{state.errors.priority[0]}</p>}
            </div>
            <div className="space-y-2">
                <Label>Difficulty</Label>
                <RadioGroup name="difficulty" defaultValue="medium" className="flex items-center space-x-4 pt-2">
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="easy" id="difficulty-easy" />
                        <Label htmlFor="difficulty-easy" className="font-normal">Easy</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="medium" id="difficulty-medium" />
                        <Label htmlFor="difficulty-medium" className="font-normal">Medium</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="hard" id="difficulty-hard" />
                        <Label htmlFor="difficulty-hard" className="font-normal">Hard</Label>
                    </div>
                </RadioGroup>
                {state.errors?.difficulty && <p className="text-sm font-medium text-destructive mt-1">{state.errors.difficulty[0]}</p>}
            </div>
          </div>
           <div className="space-y-2">
            <Label>Checklist / Sub-tasks</Label>
            <div className="space-y-2">
              {subtasks.map((subtask, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    name="subtasks"
                    value={subtask}
                    onChange={(e) => handleSubtaskChange(index, e.target.value)}
                    placeholder={`Step ${index + 1}`}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveSubtask(index)}
                    className="shrink-0"
                  >
                    <XCircle className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
              ))}
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleAddSubtask} className="mt-2">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Step
            </Button>
            {state.errors?.subtasks && <p className="text-sm font-medium text-destructive mt-1">{state.errors.subtasks[0]}</p>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="time">Time</Label>
              <Input id="time" name="time" type="time" required defaultValue="09:00" />
               {state.errors?.time && <p className="text-sm font-medium text-destructive mt-1">{state.errors.time[0]}</p>}
            </div>
            <div className="space-y-2">
              <Label>Repetition</Label>
              <RadioGroup name="repetition" defaultValue="daily" className="flex items-center space-x-4 pt-2">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="daily" id="daily" />
                  <Label htmlFor="daily" className="font-normal">Daily</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="weekly" id="weekly" />
                  <Label htmlFor="weekly" className="font-normal">Weekly</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="one-time" id="one-time" />
                  <Label htmlFor="one-time" className="font-normal">One-Time</Label>
                </div>
              </RadioGroup>
               {state.errors?.repetition && <p className="text-sm font-medium text-destructive mt-1">{state.errors.repetition[0]}</p>}
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <SubmitButton />
        </CardFooter>
      </Card>
    </form>
  );
}
