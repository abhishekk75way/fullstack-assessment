import {
  Box,
  Typography,
  Container,
  Stack,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useHabits } from "@/hooks/useHabits";
import { HabitReports } from "@/components/habit/HabitReports";
import { BarChart3 } from "lucide-react";

const Analytics = () => {
  const { habits = [], loading } = useHabits();

  if (loading) {
    return (
      <CenterLoader>
        <CircularProgress />
      </CenterLoader>
    );
  }

  return (
    <PageContainer maxWidth="lg">
      <Stack spacing={4}>
        <Box>
          <Typography
            variant="h4"
            fontWeight={800}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            Analytics Dashboard <BarChart3 size={32} />
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Deep dive into your habits and consistency patterns.
          </Typography>
        </Box>

        <Box sx={{ mt: 2 }}>
          <HabitReports habits={habits} />
        </Box>
      </Stack>
    </PageContainer>
  );
};

export default Analytics;

const PageContainer = styled(Container)(({ theme }) => ({
  paddingTop: theme.spacing(1),
  paddingBottom: theme.spacing(4),
}));

const CenterLoader = styled(Stack)({
  height: "80vh",
  justifyContent: "center",
  alignItems: "center",
});
