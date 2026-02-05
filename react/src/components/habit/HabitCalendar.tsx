import { styled } from "@mui/material/styles";
import { Box, Tooltip } from "@mui/material";
import { getLocalDateString } from "@/libs/date";

interface Props {
  completedDates: string[];
  scheduledDates: string[];
  onTodayClick: () => void;
}

export const HabitCalendar = ({ completedDates, scheduledDates, onTodayClick }: Props) => {
  const today = getLocalDateString();

  // Use all scheduled dates from backend 
  const allDays = Array.from(new Set([...scheduledDates, ...completedDates])).sort();

  return (
    <Box>
      <CalendarGrid>
        {allDays.map((day) => {
          const isCompleted = completedDates.includes(day);
          const isScheduled = scheduledDates.includes(day);
          const isToday = day === today;
          const isPast = day < today;
          const isFuture = day > today;
          const [y, m, d] = day.split("-").map(Number);
          const dateLabel = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            timeZone: 'UTC'
          });

          const tooltipText = isToday 
            ? (isCompleted ? `${dateLabel} - ✓ Completed` : `${dateLabel} - Click to Mark Complete`)
            : `${dateLabel}${isScheduled ? ' (Scheduled)' : ''}`;

          return (
            <Tooltip key={day} title={tooltipText} arrow>
              <DayCell
                completed={isCompleted}
                today={isToday}
                future={isFuture}
                scheduled={isScheduled}
                disabled={(isPast && !isCompleted) || !isScheduled}
                onClick={() => {
                  if (isToday && isScheduled && !isCompleted) {
                    onTodayClick();
                  }
                }}
              >
                {day.split("-")[2]}
              </DayCell>
            </Tooltip>
          );
        })}
      </CalendarGrid>
    </Box>
  );
};

const CalendarGrid = styled(Box)({
  display: "grid",
  gridTemplateColumns: "repeat(7, 1fr)",
  gap: 8,
  marginTop: 8,
});

const DayCell = styled(Box)<{
  completed: boolean;
  today: boolean;
  future: boolean;
  scheduled: boolean;
  disabled?: boolean;
}>(({ theme, completed, today, future, scheduled, disabled }) => ({
  height: 32,
  borderRadius: 8,
  cursor: completed ? "default" : disabled ? "not-allowed" : "pointer",
  backgroundColor: completed
    ? theme.palette.success.main
    : today 
      ? "rgba(99, 102, 241, 0.1)"
      : future
        ? "rgba(99, 102, 241, 0.05)"
        : scheduled
          ? "#f8fafc"
          : "#f1f5f9",
  opacity: scheduled ? 1 : 0.4,
  border: today 
    ? `2px solid ${theme.palette.primary.main}` 
    : future && scheduled
      ? "1px dashed #a5b4fc"
      : "1px solid #e2e8f0",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 11,
  fontWeight: 600,
  color: completed 
    ? "#fff" 
    : future 
      ? theme.palette.primary.light 
      : theme.palette.text.secondary,
  transition: "all 0.2s ease",
  "&:hover": {
    backgroundColor: (!completed && !disabled) ? "#f1f5f9" : completed ? theme.palette.success.main : undefined,
    transform: (!completed && !disabled) ? "scale(1.05)" : "none",
  }
}));
