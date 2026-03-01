import { HistoryList } from '@/components/history/HistoryList';
import { getHistoryLogs } from '@/lib/data';
import { HistoryLog } from '@/lib/definitions';
import { format } from 'date-fns';

export const metadata = {
  title: 'Task History',
}

const groupLogsByDay = (logs: HistoryLog[]) => {
    const grouped: Record<string, HistoryLog[]> = {};
    logs.forEach(log => {
        const day = format(new Date(log.date), 'yyyy-MM-dd');
        if (!grouped[day]) {
            grouped[day] = [];
        }
        grouped[day].push(log);
    });
    return grouped;
}

export default async function HistoryPage() {
  const logs = await getHistoryLogs();
  const groupedLogs = groupLogsByDay(logs);
  
  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline">Task History</h1>
        <p className="text-muted-foreground">A chronological log of your completed tasks, grouped by day.</p>
      </div>
      <HistoryList groupedLogs={groupedLogs} />
    </div>
  );
}
