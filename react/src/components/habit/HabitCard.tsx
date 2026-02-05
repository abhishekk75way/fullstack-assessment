import {
  Card,
  CardContent,
  Typography,
  Button,
  Stack,
  Chip,
  Box,
  IconButton,
  Tooltip,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { styled, alpha } from "@mui/material/styles";
import { useState, useEffect } from "react";
import CloseIcon from "@mui/icons-material/Close";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import ShareIcon from "@mui/icons-material/Share";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import { toast } from "react-toastify";

import { HabitCalendar } from "./HabitCalendar";
import { HabitCheckin } from "./HabitCheckIn";
import { HabitForm } from "./HabitForm";
import { habitService } from "@/services/api";
import type { Habit, HabitStats, Reminder } from "@/libs/types/habit.types";
import { RemindersDialog } from "./HabitReminder";
import { MilestoneDialog } from "./HabitMilestone";

interface Props {
  habit: Habit;
  onRefresh: () => void;
}

export const HabitCard = ({ habit, onRefresh }: Props) => {
  const [meta, setMeta] = useState<HabitStats | null>(null);
  const [checkinOpen, setCheckinOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showMilestone, setShowMilestone] = useState(false);
  const [milestone, setMilestone] = useState<number | null>(null);

  const [remindersOpen, setRemindersOpen] = useState(false);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [newReminderTime, setNewReminderTime] = useState("");

  const fetchReminders = async () => {
    try {
      const data = await habitService.getReminders(habit.id);
      setReminders(data);
    } catch (error) {
      console.error("Failed to fetch reminders", error);
    }
  };

  const handleAddReminder = async () => {
    if (!newReminderTime) return;
    try {
      await habitService.createReminder(habit.id, newReminderTime);
      setNewReminderTime("");
      fetchReminders();
      toast.success("Reminder added successfully!");
    } catch (error) {
      console.error("Failed to add reminder", error);
      toast.error("Failed to add reminder");
    }
  };

  const handleDeleteReminder = async (id: number) => {
    try {
      await habitService.deleteReminder(id);
      fetchReminders();
      toast.success("Reminder removed!");
    } catch (error) {
      console.error("Failed to delete reminder", error);
      toast.error("Failed to remove reminder");
    }
  };

  const fetchMeta = async () => {
    try {
      const res = await habitService.getHabitGoals(habit.id);
      setMeta(res);
    } catch (error) {
      console.error("Failed to fetch habit meta", error);
    }
  };

  useEffect(() => {
    fetchMeta();
  }, [habit.id]);

  const handleCheckin = async (journal?: string) => {
    if (!meta?.canCheckInToday) return;
    try {
      const response = await habitService.checkIn(habit.id, {
        journal,
        date: meta.today,
      });
      setCheckinOpen(false);

      const updatedMeta = await habitService.getHabitGoals(habit.id);
      setMeta(updatedMeta);

      if (response.milestone) {
        setMilestone(response.milestone);
        setShowMilestone(true);
      }

      if (response.goalReached) {
        setTimeout(
          () => {
            setMilestone(null);
            setShowMilestone(true);
          },
          response.milestone ? 2000 : 0,
        );
      }

      onRefresh();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = () => setDeleteOpen(true);

  const confirmDelete = async () => {
    try {
      setDeleting(true);
      await habitService.deleteHabit(habit.id);
      setDeleteOpen(false);
      onRefresh();
    } catch (error) {
      console.error(error);
    } finally {
      setDeleting(false);
    }
  };

  const handleShare = async () => {
    const text = `I'm on a ${meta?.streak || habit.streak} day streak for "${habit.title}"!`;
    try {
      if (navigator.share && navigator.canShare({ text })) {
        await navigator.share({
          title: "Habit Achievement",
          text,
          url: window.location.origin,
        });
      } else {
        await navigator.clipboard.writeText(
          `${text} ${window.location.origin}`,
        );
        alert("Share link copied!");
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (!meta) return null;

  return (
    <>
      <StyledCard>
        <CardContent>
          <Stack spacing={2}>
            <HeaderRow>
              <Stack spacing={1}>
                <HabitTitle variant="h5">{habit.title}</HabitTitle>
                <CategoryRow>
                  <CategoryChip label={habit.category} size="small" />
                  <FrequencyLabel>
                    {habit.frequency === 1
                      ? "Daily"
                      : `Every ${habit.frequency} days`}
                  </FrequencyLabel>
                </CategoryRow>
              </Stack>

              <ActionIcons>
                <Tooltip title="Share Achievement">
                  <IconButton size="small" onClick={handleShare}>
                    <ShareIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Reminders">
                  <IconButton
                    size="small"
                    onClick={() => {
                      setRemindersOpen(true);
                      fetchReminders();
                    }}
                  >
                    <NotificationsOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Edit Habit">
                  <IconButton size="small" onClick={() => setEditOpen(true)}>
                    <EditOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete Habit">
                  <IconButton size="small" onClick={handleDelete}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </ActionIcons>
            </HeaderRow>

            {meta.targetDate && (
              <GoalTimeline>
                <Typography variant="caption" fontWeight={700}>
                  GOAL TIMELINE
                </Typography>
                <Typography variant="caption" fontWeight={800} color="primary">
                  {meta.remainingDays} days left
                </Typography>
                <LinearProgressStyled
                  variant="determinate"
                  value={meta.progressPercent}
                />
              </GoalTimeline>
            )}

            <StatsBox>
              <StatItem>
                <LocalFireDepartmentIcon color="warning" />
                <StatValue>{meta.streak}</StatValue>
                <StatLabel>STREAK</StatLabel>
              </StatItem>
              <Divider />
              <StatItem>
                <EmojiEventsIcon color="secondary" />
                <StatValue>{meta.bestStreak}</StatValue>
                <StatLabel>BEST</StatLabel>
              </StatItem>
            </StatsBox>

            <HabitCalendar
              completedDates={meta.completedDates}
              scheduledDates={meta.scheduledDates}
              onTodayClick={() => meta.canCheckInToday && setCheckinOpen(true)}
            />

            {meta.canCheckInToday ? (
              <CompleteButton fullWidth onClick={() => setCheckinOpen(true)}>
                Mark Complete
              </CompleteButton>
            ) : (
              <CompletedBanner>
                <CompletedDot />
                {meta.todayCompleted ? "Done for today" : "Not Scheduled Today"}
              </CompletedBanner>
            )}
          </Stack>
        </CardContent>
      </StyledCard>

      <HabitCheckin
        open={checkinOpen}
        onClose={() => setCheckinOpen(false)}
        onConfirm={handleCheckin}
      />

      <StyledDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitleRow>
          <Typography variant="h6">Edit Habit</Typography>
          <IconButton onClick={() => setEditOpen(false)} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitleRow>
        <DialogContent>
          <HabitForm
            initialData={habit}
            onSuccess={() => {
              setEditOpen(false);
              onRefresh();
            }}
          />
        </DialogContent>
      </StyledDialog>

      <MilestoneDialog
        open={showMilestone}
        onClose={() => setShowMilestone(false)}
        milestone={milestone}
      />

      <RemindersDialog
        open={remindersOpen}
        onClose={() => setRemindersOpen(false)}
        reminders={reminders}
        newReminderTime={newReminderTime}
        setNewReminderTime={setNewReminderTime}
        handleAddReminder={handleAddReminder}
        handleDeleteReminder={handleDeleteReminder}
        habitTitle={habit.title}
      />

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
      >
        <DialogTitle fontWeight={700}>Delete Habit?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Are you sure you want to delete "<strong>{habit.title}</strong>"?
            This cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setDeleteOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            variant="contained"
            color="error"
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete Habit"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

const StyledCard = styled(Card)({
  height: "100%",
  position: "relative",
  overflow: "visible",
});
const HeaderRow = styled(Box)({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
});
const HabitTitle = styled(Typography)({
  fontWeight: 700,
  letterSpacing: "-0.01em",
});
const CategoryRow = styled(Stack)({
  flexDirection: "row",
  alignItems: "center",
  gap: 8,
});
const CategoryChip = styled(Chip)(({ theme }) => ({
  width: "fit-content",
  backgroundColor: alpha(theme.palette.primary.main, 0.1),
  color: theme.palette.primary.main,
  fontWeight: 700,
  fontSize: "0.65rem",
  textTransform: "uppercase",
  height: 24,
  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
  "& .MuiChip-label": {
    paddingLeft: theme.spacing(1),
    paddingRight: theme.spacing(1),
  },
}));
const FrequencyLabel = styled(Typography)({
  color: "#64748b",
  fontWeight: 500,
  fontSize: "0.75rem",
  backgroundColor: "#f1f5f9",
  padding: "2px 6px",
  borderRadius: 4,
});
const ActionIcons = styled(Box)({ display: "flex", gap: 4 });
const StatsBox = styled(Box)({
  display: "flex",
  gap: 16,
  backgroundColor: "#f8fafc",
  padding: 16,
  borderRadius: 16,
  border: "1px solid #e2e8f0",
});
const StatItem = styled(Stack)({ flex: 1, alignItems: "center", gap: 4 });
const StatValue = styled(Typography)({ fontWeight: 800 });
const StatLabel = styled(Typography)({ color: "#64748b" });
const Divider = styled(Box)({ width: 1, backgroundColor: "#e2e8f0" });
const CompleteButton = styled(Button)(({ theme }) => ({
  paddingTop: 12,
  paddingBottom: 12,
  borderRadius: 16,
  fontWeight: 700,
  border: "1px solid #e2e8f0",
  backgroundColor: "transparent",
  ":hover": { backgroundColor: "rgba(16,185,129,0.1)" },
  color: theme.palette.success.main,
  transition: "all 0.2s ease",
}));
const CompletedBanner = styled(Box)(({ theme }) => ({
  paddingTop: 12,
  paddingBottom: 12,
  textAlign: "center",
  backgroundColor: "rgba(16,185,129,0.1)",
  color: theme.palette.success.main,
  borderRadius: 16,
  border: "1px solid rgba(16,185,129,0.2)",
  fontWeight: 600,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
}));
const CompletedDot = styled(Box)(({ theme }) => ({
  width: 8,
  height: 8,
  borderRadius: "50%",
  backgroundColor: theme.palette.success.main,
}));
const StyledDialog = styled(Dialog)({
  "& .MuiPaper-root": { borderRadius: 16, padding: 8 },
});
const DialogTitleRow = styled(Box)({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
});
const GoalTimeline = styled(Box)({
  display: "flex",
  flexDirection: "column",
  gap: 6,
});
const LinearProgressStyled = styled(LinearProgress)({
  height: 6,
  borderRadius: 3,
  backgroundColor: "#f1f5f9",
  "& .MuiLinearProgress-bar": { borderRadius: 3 },
});
