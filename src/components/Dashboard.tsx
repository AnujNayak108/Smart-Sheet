import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';
import { Target, TrendingUp, CheckCircle2, Clock, Flame, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

export function Dashboard() {
  const { questions, dailyTarget, setDailyGoal, checkDailyReset } = useStore();

  // Check daily reset on render
  checkDailyReset();

  const total = questions.length;
  const solved = questions.filter(q => q.isSolved).length;
  const remaining = total - solved;
  const completionPct = total > 0 ? Math.round((solved / total) * 100) : 0;
  const dailyRemaining = Math.max(0, dailyTarget.goal - dailyTarget.solvedToday);

  const stats = [
    { label: 'Total Questions', value: total, icon: Target, color: 'text-foreground' },
    { label: 'Solved', value: solved, icon: CheckCircle2, color: 'text-easy' },
    { label: 'Remaining', value: remaining, icon: Clock, color: 'text-primary' },
    { label: 'Completion', value: `${completionPct}%`, icon: TrendingUp, color: 'text-primary' },
  ];

  return (
    <div className="space-y-4">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
            className="glass rounded-xl p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground">{stat.label}</span>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <p className={`text-2xl font-bold tracking-tight ${stat.color}`}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Daily Target */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.3 }}
        className="glass rounded-xl p-4"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Flame className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Daily Target</h3>
              <p className="text-xs text-muted-foreground">
                {dailyTarget.solvedToday >= dailyTarget.goal
                  ? '🎉 Goal reached!'
                  : `${dailyRemaining} more to go`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost" size="icon" className="h-7 w-7"
              onClick={() => setDailyGoal(Math.max(1, dailyTarget.goal - 1))}
            >
              <Minus className="w-3.5 h-3.5" />
            </Button>
            <span className="text-sm font-mono font-semibold w-8 text-center">{dailyTarget.goal}</span>
            <Button
              variant="ghost" size="icon" className="h-7 w-7"
              onClick={() => setDailyGoal(dailyTarget.goal + 1)}
            >
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
        <Progress
          value={Math.min(100, (dailyTarget.solvedToday / dailyTarget.goal) * 100)}
          className="h-2"
        />
        <div className="flex justify-between mt-2">
          <span className="text-xs text-muted-foreground">
            {dailyTarget.solvedToday} / {dailyTarget.goal} solved today
          </span>
          <span className="text-xs font-medium text-primary">
            {Math.min(100, Math.round((dailyTarget.solvedToday / dailyTarget.goal) * 100))}%
          </span>
        </div>
      </motion.div>
    </div>
  );
}
