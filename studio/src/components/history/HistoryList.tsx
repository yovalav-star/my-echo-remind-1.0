'use client';
import { HistoryLog } from '@/lib/definitions';
import { format, isToday, isYesterday } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CheckCircle2, CalendarDays } from 'lucide-react';
import { Card } from '@/components/ui/card';

const formatDateTitle = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'EEEE, MMMM d, yyyy');
}

export function HistoryList({ groupedLogs }: { groupedLogs: Record<string, HistoryLog[]> }) {
  const sortedDays = Object.keys(groupedLogs).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  if (sortedDays.length === 0) {
    return (
      <div className="text-center py-20 border-2 border-dashed rounded-lg bg-card">
        <h2 className="text-xl font-semibold">No History Yet</h2>
        <p className="text-muted-foreground mt-2">Complete some tasks to see your history here.</p>
      </div>
    );
  }

  return (
    <Card>
      <Accordion type="multiple" defaultValue={sortedDays.slice(0, 2)} className="w-full">
          {sortedDays.map((day, dayIndex) => (
              <AccordionItem value={day} key={day} className={`px-6 ${dayIndex === sortedDays.length -1 ? 'border-b-0' : ''}`}>
                  <AccordionTrigger>
                      <div className='flex items-center gap-4'>
                          <CalendarDays className="h-5 w-5 text-muted-foreground" />
                          <div className="text-left">
                              <div className="font-semibold text-card-foreground">{formatDateTitle(day)}</div>
                              <div className="text-sm text-muted-foreground font-normal">
                                  {groupedLogs[day].length} task{groupedLogs[day].length > 1 ? 's' : ''} completed
                              </div>
                          </div>
                      </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-4">
                      <Table>
                          <TableBody>
                          {groupedLogs[day].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((log) => (
                              <TableRow key={log.id}>
                                  <TableCell className="pl-0 font-medium">{log.taskName}</TableCell>
                                  <TableCell>
                                      <Badge variant="outline" className="text-green-600 border-green-600/50 bg-green-500/10 dark:text-green-400 dark:border-green-400/50 dark:bg-green-500/10 capitalize">
                                          <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                                          {log.status}
                                      </Badge>
                                  </TableCell>
                                  <TableCell className="pr-0 text-right text-muted-foreground">
                                      {format(new Date(log.date), "p")}
                                  </TableCell>
                              </TableRow>
                          ))}
                          </TableBody>
                      </Table>
                  </AccordionContent>
              </AccordionItem>
          ))}
      </Accordion>
    </Card>
  );
}
