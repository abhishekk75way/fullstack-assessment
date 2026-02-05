import {
  Button,
  Stack,
  Box,
  Typography,
  Paper,
  Divider,
  InputAdornment,
} from "@mui/material";
import Grid from "@mui/material/GridLegacy";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { styled, alpha } from "@mui/material/styles";

import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import RepeatOutlinedIcon from "@mui/icons-material/RepeatOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";

import { habitService } from "@/services/api";
import { ReactForm } from "../form/ReactForm";
import type { Habit } from "@/libs/types/habit.types";

interface Props {
  initialData?: Partial<Habit>;
  onSuccess: () => void;
}

interface FormValues {
  title: string;
  category: string;
  frequency: number;
  startDate: string;
  targetDate: string;
}

const today = new Date().toISOString().split("T")[0];

const habitSchema = z.object({
  title: z.string().min(1, "Title is required"),
  category: z.string().min(1, "Category is required"),
  frequency: z
    .number({ message: "Frequency is required" })
    .min(1, "Frequency must be at least 1"),
  startDate: z
    .string()
    .min(1, "Start date is required")
    .refine((val) => val >= today, {
      message: "Start date cannot be in the past",
    }),
  targetDate: z
    .string()
    .min(1, "Please fill target date")
    .refine((val) => val >= today, {
      message: "Target date cannot be in the past",
    }),
});

const SUGGESTED_HABITS = [
  { title: "Drink Water", category: "Health", emoji: "💧" },
  { title: "Workout", category: "Fitness", emoji: "💪" },
  { title: "Meditation", category: "Wellness", emoji: "🧘" },
  { title: "Read Book", category: "Learning", emoji: "📚" },
];

export const HabitForm = ({ initialData, onSuccess }: Props) => {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(habitSchema),
    defaultValues: initialData
      ? {
          title: initialData.title,
          category: initialData.category || "",
          frequency: initialData.frequency ?? 1,
          startDate: initialData.startDate?.split("T")[0] || today,
          targetDate: initialData.targetDate?.split("T")[0] || "",
        }
      : {
          frequency: 1,
          startDate: new Date().toISOString().split("T")[0],
          targetDate: "",
        },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      if (initialData && (initialData as Habit).id) {
        await habitService.updateHabit((initialData as Habit).id, values);
        toast.success(`Habit "${values.title}" updated successfully.`);
      } else {
        await habitService.createHabit(values);
        toast.success(`Habit "${values.title}" created successfully.`);
      }
      reset();
      onSuccess();
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    }
  };

  const handleSuggest = (title: string, category: string) => {
    setValue("title", title);
    setValue("category", category);
  };

  return (
    <FormRoot onSubmit={handleSubmit(onSubmit)}>
      <QuickPrepLabel variant="overline">Quick Prep</QuickPrepLabel>

      <Grid container spacing={1}>
        {SUGGESTED_HABITS.map((s) => (
          <Grid item xs={6} key={s.title}>
            <SuggestionCard onClick={() => handleSuggest(s.title, s.category)}>
              <EmojiWrapper>{s.emoji}</EmojiWrapper>
              <SuggestionText variant="body2">{s.title}</SuggestionText>
            </SuggestionCard>
          </Grid>
        ))}
      </Grid>

      <StyledDivider>
        <DividerText variant="caption">Or Create Custom</DividerText>
      </StyledDivider>

      <Stack spacing={2}>
        <Box>
          <SectionHeader
            icon={<BadgeOutlinedIcon fontSize="small" color="primary" />}
            title="Basics"
          />

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <ReactForm
                label="Habit Title"
                registration={register("title")}
                error={errors.title}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MutedIcon>
                        <BadgeOutlinedIcon fontSize="small" />
                      </MutedIcon>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <ReactForm
                label="Category"
                registration={register("category")}
                error={errors.category}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MutedIcon>
                        <CategoryOutlinedIcon fontSize="small" />
                      </MutedIcon>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <ReactForm
                label="Frequency (days)"
                type="number"
                registration={register("frequency", { valueAsNumber: true })}
                error={errors.frequency}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MutedIcon>
                        <RepeatOutlinedIcon fontSize="small" />
                      </MutedIcon>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </Box>

        <Box>
          <SectionHeader
            icon={
              <CalendarTodayOutlinedIcon fontSize="small" color="primary" />
            }
            title="Timeline"
          />

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <ReactForm
                label="Start Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                registration={register("startDate")}
                error={errors.startDate}
                inputProps={{ min: today }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MutedIcon>
                        <CalendarTodayOutlinedIcon fontSize="small" />
                      </MutedIcon>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <ReactForm
                label="Target Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                registration={register("targetDate")}
                error={errors.targetDate}
                inputProps={{ min: today }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MutedIcon>
                        <FlagOutlinedIcon fontSize="small" />
                      </MutedIcon>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </Box>

        <SubmitButton type="submit" variant="contained" disabled={isSubmitting}>
          {isSubmitting
            ? initialData
              ? "Updating..."
              : "Launching..."
            : initialData
              ? "Update Habit"
              : "Start Habit Journey"}
        </SubmitButton>
      </Stack>
    </FormRoot>
  );
};

const FormRoot = styled("form")(({ theme }) => ({
  marginTop: theme.spacing(1),
}));

const QuickPrepLabel = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
  fontWeight: 800,
  letterSpacing: "0.1em",
  marginBottom: theme.spacing(0.5),
}));

const StyledDivider = styled(Divider)(({ theme }) => ({
  margin: `${theme.spacing(2)} 0`,
  "&::before, &::after": {
    borderColor: alpha(theme.palette.common.black, 0.05),
  },
}));

const DividerText = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.disabled,
  fontWeight: 700,
  textTransform: "uppercase",
}));

const SuggestionCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(1.5),
  borderRadius: theme.spacing(2),
  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1.5),
  cursor: "pointer",
  boxShadow: "none",
  transition: "all 0.2s ease",
  "&:hover": {
    borderColor: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.04),
    transform: "translateY(-2px)",
  },
}));

const SuggestionText = styled(Typography)({
  fontWeight: 600,
});

const EmojiWrapper = styled(Box)(({ theme }) => ({
  width: 32,
  height: 32,
  borderRadius: 8,
  backgroundColor: alpha(theme.palette.primary.main, 0.08),
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "1rem",
}));

const MutedIcon = styled(Box)(({ theme }) => ({
  color: theme.palette.text.disabled,
  display: "flex",
  alignItems: "center",
}));

const SubmitButton = styled(Button)(({ theme }) => ({
  padding: theme.spacing(2),
  borderRadius: theme.spacing(4),
  fontWeight: 800,
  fontSize: "1rem",
  background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
  boxShadow: "0 8px 20px rgba(99,102,241,0.3)",
  textTransform: "none",
  letterSpacing: "0.02em",
  "&:hover": {
    boxShadow: "0 12px 25px rgba(99,102,241,0.4)",
    transform: "translateY(-1px)",
  },
  "&:active": {
    transform: "translateY(0)",
  },
  "&.Mui-disabled": {
    background: "#e2e8f0",
    color: "#94a3b8",
  },
}));

const SectionHeader = ({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
}) => (
  <HeaderRow>
    {icon}
    <HeaderTitle variant="subtitle2">{title}</HeaderTitle>
  </HeaderRow>
);

const HeaderRow = styled(Stack)(({ theme }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: theme.spacing(1),
  marginBottom: theme.spacing(1),
}));

const HeaderTitle = styled(Typography)(({ theme }) => ({
  fontWeight: 800,
  color: theme.palette.text.primary,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
}));
