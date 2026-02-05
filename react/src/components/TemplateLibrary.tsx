import {
  Box,
  Typography,
  Container,
  Stack,
  Dialog,
  DialogContent,
  IconButton,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useState } from "react";
import { HabitTemplates } from "@/components/habit/HabitTemplates";
import { HabitForm } from "@/components/habit/HabitForm";
import { Library, X } from "lucide-react";
import type { Habit } from "@/libs/types/habit.types";
import { useNavigate } from "react-router-dom";

const TemplateLibrary = () => {
  const [open, setOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<
    Partial<Habit> | undefined
  >();
  const navigate = useNavigate();

  const handleSelect = (tmpl: Partial<Habit>) => {
    setSelectedTemplate(tmpl);
    setOpen(true);
  };

  return (
    <PageContainer maxWidth="lg">
      <Stack spacing={4}>
        <Box>
          <Typography
            variant="h4"
            fontWeight={800}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            Template Library <Library size={32} />
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Jumpstart your growth with our curated collection of daily habits.
          </Typography>
        </Box>

        <Box
          sx={{
            p: { xs: 2, sm: 4 },
            borderRadius: 4,
            border: "1px solid #f1f5f9",
            bgcolor: "#ffffff",
          }}
        >
          <HabitTemplates onSelect={handleSelect} />
        </Box>
      </Stack>

      <StyledDialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogHeader>
          <Typography variant="h5" fontWeight={700}>
            Start Habit Journey
          </Typography>
          <IconButton onClick={() => setOpen(false)}>
            <X />
          </IconButton>
        </DialogHeader>

        <DialogContent>
          <HabitForm
            initialData={selectedTemplate}
            onSuccess={() => {
              setOpen(false);
              navigate("/dashboard");
            }}
          />
        </DialogContent>
      </StyledDialog>
    </PageContainer>
  );
};

export default TemplateLibrary;

const PageContainer = styled(Container)(({ theme }) => ({
  paddingTop: theme.spacing(1),
  paddingBottom: theme.spacing(4),
}));

const StyledDialog = styled(Dialog)(({ theme }) => ({
  "& .MuiPaper-root": {
    borderRadius: theme.spacing(4),
    padding: theme.spacing(1),
  },
}));

const DialogHeader = styled(Box)({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "24px 24px 8px 24px",
});
