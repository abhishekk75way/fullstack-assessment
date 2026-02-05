import { Box, Typography, Paper, Button, Chip, alpha } from "@mui/material";
import { styled } from "@mui/material/styles";
import {
  Droplets,
  Dumbbell,
  BookOpen,
  ScrollText,
  Brain,
  Timer,
  Apple,
  Wind,
} from "lucide-react";

interface Template {
  title: string;
  category: string;
  frequency: number;
  icon: React.ReactNode;
  color: string;
}

const TEMPLATES: Template[] = [
  {
    title: "Drink Water",
    category: "Health",
    frequency: 1,
    icon: <Droplets size={20} />,
    color: "#3b82f6",
  },
  {
    title: "Daily Workout",
    category: "Fitness",
    frequency: 1,
    icon: <Dumbbell size={20} />,
    color: "#ef4444",
  },
  {
    title: "Read 10 Pages",
    category: "Learning",
    frequency: 1,
    icon: <BookOpen size={20} />,
    color: "#8b5cf6",
  },
  {
    title: "Write Journal",
    category: "Mindset",
    frequency: 1,
    icon: <ScrollText size={20} />,
    color: "#10b981",
  },
  {
    title: "Meditation",
    category: "Wellness",
    frequency: 1,
    icon: <Brain size={20} />,
    color: "#f59e0b",
  },
  {
    title: "Deep Work",
    category: "Focus",
    frequency: 1,
    icon: <Timer size={20} />,
    color: "#6366f1",
  },
  {
    title: "Eat Fruit",
    category: "Nutrition",
    frequency: 1,
    icon: <Apple size={20} />,
    color: "#ec4899",
  },
  {
    title: "Breathing",
    category: "Health",
    frequency: 1,
    icon: <Wind size={20} />,
    color: "#14b8a6",
  },
];

interface Props {
  onSelect: (template: Omit<Template, "icon" | "color">) => void;
}

export const HabitTemplates = ({ onSelect }: Props) => {
  return (
    <Box>
      <Typography
        variant="subtitle1"
        fontWeight={700}
        gutterBottom
        sx={{ display: "flex", alignItems: "center", gap: 1 }}
      >
        Quick Start Templates
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Choose a pre-defined habit to start your journey instantly.
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 2,
        }}
      >
        {TEMPLATES.map((tmpl) => (
          <TemplateCard
            key={tmpl.title}
            elevation={0}
            onClick={() =>
              onSelect({
                title: tmpl.title,
                category: tmpl.category,
                frequency: tmpl.frequency,
              })
            }
          >
            <IconBox
              sx={{ bgcolor: alpha(tmpl.color, 0.1), color: tmpl.color }}
            >
              {tmpl.icon}
            </IconBox>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="body1" fontWeight={600} fontSize="0.95rem">
                {tmpl.title}
              </Typography>
              <Chip
                label={tmpl.category}
                size="small"
                sx={{
                  height: 18,
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  bgcolor: "#f1f5f9",
                  color: "#64748b",
                  mt: 0.5,
                }}
              />
            </Box>
            <Button
              size="small"
              variant="text"
              sx={{
                minWidth: 0,
                fontWeight: 700,
                fontSize: "0.75rem",
                textTransform: "none",
              }}
            >
              Add
            </Button>
          </TemplateCard>
        ))}
      </Box>
    </Box>
  );
};

const TemplateCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  borderRadius: theme.spacing(2),
  border: "1px solid #f1f5f9",
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(2),
  cursor: "pointer",
  transition: "all 0.2s ease",
  "&:hover": {
    borderColor: "#6366f1",
    backgroundColor: alpha("#6366f1", 0.02),
    transform: "translateY(-2px)",
    boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
  },
}));

const IconBox = styled(Box)({
  width: 40,
  height: 40,
  borderRadius: 12,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
});
