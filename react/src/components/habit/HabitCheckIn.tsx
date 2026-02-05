import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  Typography,
  IconButton,
  Box,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: (journal?: string) => Promise<void>;
}

export const HabitCheckin = ({ open, onClose, onConfirm }: Props) => {
  const [journal, setJournal] = useState("");
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    try {
      setLoading(true);
      await onConfirm(journal);
      setJournal("");
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <StyledDialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <StyledDialogTitle>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="h6" fontWeight={600}>
            Daily Check-in
          </Typography>
        </Stack>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </StyledDialogTitle>

      <DialogContent>
        <Box>
          <Typography variant="body2" color="text.secondary" mb={2}>
            How did your habit go today?
          </Typography>
          <StyledTextField
            label="Journal (optional)"
            multiline
            rows={4}
            value={journal}
            onChange={(e) => setJournal(e.target.value)}
            fullWidth
          />
        </Box>
      </DialogContent>

      <StyledActions>
        <Button onClick={onClose} disabled={loading}>
          Skip
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={loading}
        >
          {loading ? "Saving..." : "Confirm"}
        </Button>
      </StyledActions>
    </StyledDialog>
  );
};

const StyledDialog = styled(Dialog)(({ theme }) => ({
  "& .MuiPaper-root": {
    borderRadius: theme.spacing(2),
  },
}));

const StyledDialogTitle = styled(DialogTitle)({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
});

const StyledTextField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: theme.spacing(1.5),
  },
}));

const StyledActions = styled(DialogActions)(({ theme }) => ({
  padding: theme.spacing(3),
  display: "flex",
  justifyContent: "space-between",
}));
