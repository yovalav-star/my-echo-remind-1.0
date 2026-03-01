import { Button } from '@/components/ui/button';
import { TaskList } from '@/components/tasks/TaskList';
import { getTasksForToday } from '@/lib/data';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

function TaskListSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {[...Array(3)].map((_, i) => (
        <Card key={i}>
          <div className="p-6">
            <div className="flex justify-between items-start">
              <Skeleton className="h-6 w-3/5" />
              <Skeleton className="h-6 w-16" />
            </div>
            <div className="flex items-center gap-4 pt-4">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
          <div className="p-6 pt-0">
             <Skeleton className="h-8 w-full mt-4" />
          </div>
           <div className="p-6 pt-0">
              <Skeleton className="h-10 w-full" />
           </div>
        </Card>
      ))}
    </div>
  )
}

export default async function Home() {
  const tasks = await getTasksForToday();

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold font-headline">Today's Tasks</h1>
      </div>
      
      <Suspense fallback={<TaskListSkeleton />}>
        {tasks.length > 0 ? (
          <TaskList tasks={tasks} />
        ) : (
          <div className="text-center py-20 border-2 border-dashed rounded-lg bg-card">
            <h2 className="text-xl font-semibold">All clear!</h2>
            <p className="text-muted-foreground mt-2 mb-6">You have no active tasks for today.</p>
            <Button asChild>
              <Link href="/tasks/new">
                <PlusCircle className="mr-2 h-4 w-4" />
                Create a new task
              </Link>
            </Button>
          </div>
        )}
      </Suspense>
    </div>
  );
}
