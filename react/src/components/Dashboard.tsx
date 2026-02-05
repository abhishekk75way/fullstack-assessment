import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import {
  CircularProgress,
  Stack,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  Container,
  Paper,
} from "@mui/material";
import Grid from "@mui/material/GridLegacy";
import { styled } from "@mui/material/styles";
import { useState } from "react";
import { useHabits } from "@/hooks/useHabits";
import { HabitCard } from "@/components/habit/HabitCard";
import { HabitForm } from "@/components/habit/HabitForm";
import { List } from "lucide-react";

const Dashboard = () => {
  const { habits = [], loading, refetch } = useHabits();
  const [open, setOpen] = useState(false);

  if (loading) {
    return (
      <CenterLoader>
        <CircularProgress />
      </CenterLoader>
    );
  }

  const hasHabits = habits.length > 0;
  const totalHabits = habits.length;
  const totalStreaks = habits.reduce((acc, h) => acc + h.streak, 0);
  const bestOverallStreak =
    habits.length > 0 ? Math.max(...habits.map(h => h.bestStreak)) : 0;

  return (
    <PageContainer maxWidth="lg">
      <DashboardStack>
        <Header>
          <Box>
            <HeaderTitle variant="h4" gap={1}>List of Habits <List size={26} /></HeaderTitle>
            <HeaderSubtitle variant="body1">
              Keep going! You're doing great.
            </HeaderSubtitle>
          </Box>

          <CreateHabitButton
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpen(true)}
          >
            Create Habit
          </CreateHabitButton>
        </Header>

        <Grid container spacing={3}>
          <Grid item xs={12} sm={4}>
            <StatCard>
              <StatIcon color="#6366f1">
                <CheckCircleIcon />
              </StatIcon>
              <Box>
                <StatValue variant="h4">{totalHabits}</StatValue>
                <StatLabel variant="body2">Total Habits</StatLabel>
              </Box>
            </StatCard>
          </Grid>

          <Grid item xs={12} sm={4}>
            <StatCard>
              <StatIcon color="#f59e0b">
                <LocalFireDepartmentIcon />
              </StatIcon>
              <Box>
                <StatValue variant="h4">{totalStreaks}</StatValue>
                <StatLabel variant="body2">Active Streaks</StatLabel>
              </Box>
            </StatCard>
          </Grid>

          <Grid item xs={12} sm={4}>
            <StatCard>
              <StatIcon color="#ec4899">
                <TrendingUpIcon />
              </StatIcon>
              <Box>
                <StatValue variant="h4">{bestOverallStreak}</StatValue>
                <StatLabel variant="body2">Best Streak</StatLabel>
              </Box>
            </StatCard>
          </Grid>
        </Grid>

        {!hasHabits && (
          <EmptyState elevation={0}>
            <EmptyTitle variant="h5">No habits yet.</EmptyTitle>
            <EmptySubtitle variant="body1">
              Start your journey by creating your first daily habit.
            </EmptySubtitle>
            <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
              Initialize Habit
            </Button>
          </EmptyState>
        )}

        {hasHabits && (
          <Grid container spacing={3}>
            {habits.map(habit => (
              <Grid item xs={12} md={6} lg={4} key={habit.id}>
                <HabitCard habit={habit} onRefresh={refetch} />
              </Grid>
            ))}
          </Grid>
        )}

        <StyledDialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
          <DialogHeader>
            <DialogTitleText variant="h5">
              Create New Habit
            </DialogTitleText>
            <IconButton onClick={() => setOpen(false)}>
              <CloseIcon />
            </IconButton>
          </DialogHeader>

          <DialogContent>
            <HabitForm
              onSuccess={() => {
                setOpen(false);
                refetch();
              }}
            />
          </DialogContent>
        </StyledDialog>
      </DashboardStack>
    </PageContainer>
  );
};

export default Dashboard;

const PageContainer = styled(Container)(({ theme }) => ({
  paddingBottom: theme.spacing(2),
}));

const DashboardStack = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(3),
}));

const Header = styled(Stack)(({ theme }) => ({
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  [theme.breakpoints.down("sm")]: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: theme.spacing(2),
  },
}));

const HeaderTitle = styled(Typography)(({ theme }) => ({
  fontWeight: 600,
  marginBottom: theme.spacing(1),
  color: theme.palette.text.primary,
}));

const HeaderSubtitle = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
}));

const CreateHabitButton = styled(Button)(({ theme }) => ({
  borderRadius: theme.spacing(3),
  padding: `${theme.spacing(1.5)} ${theme.spacing(3)}`,
  fontWeight: 700,
  background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
  boxShadow: "0 4px 6px -1px rgba(99,102,241,0.4)",
}));

const CenterLoader = styled(Stack)({
  height: "100vh",
  justifyContent: "center",
  alignItems: "center",
});

const StatCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(3),
  borderRadius: theme.spacing(3),
  border: "1px solid #f1f5f9",
  boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
  transition: "transform 0.3s ease, box-shadow 0.3s ease",
  "&:hover": {
    transform: "translateY(-4px)",
    boxShadow: "0 10px 15px rgba(0,0,0,0.1)",
  },
}));

const StatIcon = styled(Box)<{ color: string }>(({ color }) => ({
  width: 56,
  height: 56,
  borderRadius: 16,
  backgroundColor: `${color}20`,
  color,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  "& svg": {
    fontSize: 32,
  },
}));

const StatValue = styled(Typography)({
  fontWeight: 800,
});

const StatLabel = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
}));

const EmptyState = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(8),
  textAlign: "center",
  borderRadius: theme.spacing(4),
  border: "2px dashed #e2e8f0",
}));

const EmptyTitle = styled(Typography)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  fontWeight: 700,
}));

const EmptySubtitle = styled(Typography)(({ theme }) => ({
  marginBottom: theme.spacing(4),
  color: theme.palette.text.secondary,
}));

const StyledDialog = styled(Dialog)(({ theme }) => ({
  "& .MuiPaper-root": {
    borderRadius: theme.spacing(4),
    padding: theme.spacing(1),
  },
}));

const DialogHeader = styled(DialogTitle)({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  paddingBottom: 8,
});

const DialogTitleText = styled(Typography)({
  fontWeight: 700,
});
