import { TaskForm } from '@/components/tasks/TaskForm';

export default function NewTaskPage() {
  return (
    <div className="container max-w-2xl py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold font-headline">Create a New Task</h1>
        <p className="text-muted-foreground">Define a new task to keep you on track.</p>
      </div>
      <TaskForm />
    </div>
  );
}
