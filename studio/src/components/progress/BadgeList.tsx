'use client';
import { Badge as BadgeDefinition } from '@/lib/definitions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { Lock } from 'lucide-react';

export function BadgeList({ badges }: { badges: BadgeDefinition[] }) {
  const unlockedBadges = badges.filter(b => b.unlocked);
  const lockedBadges = badges.filter(b => !b.unlocked);
  const sortedBadges = [...unlockedBadges, ...lockedBadges];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Badges</CardTitle>
      </CardHeader>
      <CardContent>
        {badges.length === 0 ? (
           <p className="text-muted-foreground">No badges available yet. Keep completing tasks!</p>
        ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {sortedBadges.map(badge => (
                    <BadgeItem key={badge.id} badge={badge} />
                ))}
            </div>
        )}
      </CardContent>
    </Card>
  );
}

function BadgeItem({ badge }: { badge: BadgeDefinition }) {
    const Icon = badge.icon;
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className={cn(
                        "flex flex-col items-center justify-center gap-2 p-4 border rounded-lg aspect-square text-center transition-all",
                        badge.unlocked ? 'bg-accent/20 border-accent/50 shadow-sm' : 'bg-muted/50 opacity-60'
                    )}>
                        <div className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center",
                            badge.unlocked ? 'bg-accent text-accent-foreground' : 'bg-muted-foreground/20'
                        )}>
                           {badge.unlocked ? <Icon className="w-7 h-7" /> : <Lock className="w-7 h-7 text-muted-foreground" />}
                        </div>
                        <p className="font-semibold text-sm leading-tight">{badge.name}</p>
                    </div>
                </TooltipTrigger>
                <TooltipContent>
                    <p>{badge.description}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}
