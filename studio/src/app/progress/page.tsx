import { getCompletionStats } from '@/lib/data';
import { StatCard } from '@/components/progress/StatCard';
import { ProgressChart } from '@/components/progress/ProgressChart';
import { Flame, CheckCircle, Award } from 'lucide-react';
import { BadgeList } from '@/components/progress/BadgeList';

export const metadata = {
  title: 'Progress Tracker',
}

export default async function ProgressPage() {
  const stats = await getCompletionStats();

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline">Your Progress</h1>
        <p className="text-muted-foreground">An overview of your task completion performance.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <StatCard 
            title="Tasks Completed"
            value={stats.totalCompleted}
            icon={CheckCircle}
            description="In the last 30 days"
        />
        <StatCard 
            title="Completion Rate"
            value={`${stats.completionRate}%`}
            icon={Award}
            description="Coming soon..."
        />
        <StatCard 
            title="Current Streak"
            value={`${stats.streak} Days`}
            icon={Flame}
            description={stats.streak > 0 ? "You're on a roll!" : "Complete a task to start a streak."}
        />
      </div>

      <div className="space-y-8">
        <ProgressChart data={stats.chartData} />
        <BadgeList badges={stats.badges} />
      </div>
    </div>
  );
}
