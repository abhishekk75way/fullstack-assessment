import {
  Box,
  Typography,
  Paper,
  Stack,
  ToggleButtonGroup,
  ToggleButton,
  useTheme,
} from "@mui/material";
import Grid from "@mui/material/GridLegacy";
import { styled } from "@mui/material/styles";
import { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { Habit } from "@/libs/types/habit.types";
import { TrendingUp, Calendar } from "lucide-react";

interface Props {
  habits: Habit[];
}

export const HabitReports = ({ habits }: Props) => {
  const theme = useTheme();
  const [range, setRange] = useState<"weekly" | "monthly">("weekly");

  const chartData = useMemo(() => {
    const days = range === "weekly" ? 7 : 30;
    const data = [];
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setUTCDate(d.getUTCDate() - i);
      const dateStr = d.toISOString().split("T")[0];

      const completedCount = habits.reduce((acc, h) => {
        const isComp = h.completions?.some((c) => c.date.startsWith(dateStr));
        return acc + (isComp ? 1 : 0);
      }, 0);

      data.push({
        name: d.toLocaleDateString("en-US", {
          weekday: days === 7 ? "short" : undefined,
          day: "numeric",
          month: days === 30 ? "short" : undefined,
        }),
        completions: completedCount,
        fullDate: dateStr,
      });
    }
    return data;
  }, [habits, range]);

  const totalCompletions = useMemo(
    () => chartData.reduce((acc, curr) => acc + curr.completions, 0),
    [chartData],
  );

  const avgCompletion = useMemo(
    () => (totalCompletions / chartData.length).toFixed(1),
    [totalCompletions, chartData],
  );

  const bestStreak = useMemo(() => {
    if (habits.length === 0) return 0;
    return Math.max(...habits.map((h) => h.bestStreak || 0));
  }, [habits]);

  const completionRate = useMemo(() => {
    if (habits.length === 0) return 0;

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    let totalScheduledDays = 0;
    let totalCompletedDays = 0;

    habits.forEach((habit) => {
      const startDate = new Date(habit.startDate);
      startDate.setUTCHours(0, 0, 0, 0);

      // Only count habits that have started
      if (startDate > today) return;

      const daysSinceStart = Math.floor(
        (today.getTime() - startDate.getTime()) / 86400000,
      );

      // Calculate how many times this habit should have been done
      const scheduledDays = Math.floor(daysSinceStart / habit.frequency) + 1;

      totalScheduledDays += Math.max(0, scheduledDays);
      totalCompletedDays += habit.completions?.length || 0;
    });

    if (totalScheduledDays === 0) return 0;

    return Math.min(
      100,
      Math.round((totalCompletedDays / totalScheduledDays) * 100),
    );
  }, [habits]);

  const mostConsistentHabit = useMemo(() => {
    if (habits.length === 0) return null;

    const habitStats = habits.map((habit) => {
      const startDate = new Date(habit.startDate);
      startDate.setUTCHours(0, 0, 0, 0);
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      const daysSinceStart = Math.floor(
        (today.getTime() - startDate.getTime()) / 86400000,
      );
      const scheduledDays = Math.floor(daysSinceStart / habit.frequency) + 1;
      const completedDays = habit.completions?.length || 0;
      const rate =
        scheduledDays > 0
          ? Math.round((completedDays / scheduledDays) * 100)
          : 0;

      return {
        title: habit.title,
        rate,
        streak: habit.streak || 0,
        completedDays,
        scheduledDays,
      };
    });

    return habitStats.reduce((best, current) =>
      current.rate > best.rate ? current : best,
    );
  }, [habits]);

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Box>
          <Typography
            variant="h6"
            fontWeight={700}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            Progress Analytics{" "}
            <TrendingUp size={20} color={theme.palette.primary.main} />
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Your consistency over the last {range === "weekly" ? "7" : "30"}{" "}
            days
          </Typography>
        </Box>

        <StyledToggleButtonGroup
          value={range}
          exclusive
          onChange={(_, val: "weekly" | "monthly") => val && setRange(val)}
          size="small"
        >
          <ToggleButton value="weekly">Weekly</ToggleButton>
          <ToggleButton value="monthly">Monthly</ToggleButton>
        </StyledToggleButtonGroup>
      </Stack>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard elevation={0}>
            <Box sx={{ color: theme.palette.primary.main, mb: 1 }}>
              <Calendar size={24} />
            </Box>
            <Typography variant="h4" fontWeight={800}>
              {totalCompletions}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total Check-ins
            </Typography>
          </SummaryCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard elevation={0}>
            <Box sx={{ color: "#10b981", mb: 1 }}>
              <TrendingUp size={24} />
            </Box>
            <Typography variant="h4" fontWeight={800}>
              {avgCompletion}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Avg. Daily Habits
            </Typography>
          </SummaryCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard elevation={0}>
            <Box sx={{ color: "#f59e0b", mb: 1 }}>
              <TrendingUp size={24} />
            </Box>
            <Typography variant="h4" fontWeight={800}>
              {bestStreak}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Best Streak
            </Typography>
          </SummaryCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard elevation={0}>
            <Box sx={{ color: "#ec4899", mb: 1 }}>
              <Calendar size={24} />
            </Box>
            <Typography variant="h4" fontWeight={800}>
              {completionRate}%
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Completion Rate
            </Typography>
          </SummaryCard>
        </Grid>
      </Grid>

      {mostConsistentHabit && (
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 3,
            borderRadius: 3,
            border: "1px solid #c8e6c9",
            background: "linear-gradient(135deg, #c8e6c9 0%, #81c784 100%)",
            color: "black",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                bgcolor: "white",
                p: 1.5,
                borderRadius: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TrendingUp size={28} />
            </Box>
            <Box>
              <Typography
                variant="caption"
                sx={{ opacity: 0.9, fontWeight: 600 }}
              >
                MOST CONSISTENT HABIT
              </Typography>
              <Typography variant="h5" fontWeight={800}>
                {mostConsistentHabit.title}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.85 }}>
                {mostConsistentHabit.rate}% completion rate •{" "}
                {mostConsistentHabit.streak} day streak
              </Typography>
            </Box>
          </Stack>
        </Paper>
      )}

      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 4,
          border: "1px solid #f1f5f9",
          height: 350,
          width: "100%",
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#f1f5f9"
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#64748b", fontWeight: 500 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#64748b" }}
            />
            <Tooltip
              cursor={{ fill: "#f8fafc" }}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #f1f5f9",
                boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                padding: "12px",
              }}
            />
            <Bar
              dataKey="completions"
              radius={[6, 6, 0, 0]}
              barSize={range === "weekly" ? 40 : 15}
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    entry.completions === 0
                      ? "#f1f5f9"
                      : theme.palette.primary.main
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Paper>
    </Box>
  );
};

const SummaryCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: theme.spacing(3),
  border: "1px solid #f1f5f9",
  backgroundColor: "#ffffff",
  textAlign: "center",
}));

const StyledToggleButtonGroup = styled(ToggleButtonGroup)(({}) => ({
  backgroundColor: "#f1f5f9",
  padding: 4,
  borderRadius: 12,
  border: "none",
  "& .MuiToggleButton-root": {
    border: "none",
    borderRadius: 8,
    padding: "6px 16px",
    fontSize: "0.75rem",
    fontWeight: 700,
    textTransform: "none",
    color: "#64748b",
    "&.Mui-selected": {
      backgroundColor: "white",
      color: "#6366f1",
      boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
      "&:hover": {
        backgroundColor: "white",
      },
    },
  },
}));
