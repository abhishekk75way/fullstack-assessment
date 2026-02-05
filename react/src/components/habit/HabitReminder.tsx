import {
  Typography,
  Button,
  Stack,
  Box,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import type { Reminder } from "@/libs/types/habit.types";
import { DeleteIcon } from "lucide-react";
import AddIcon from "@mui/icons-material/Add";

interface RemindersDialogProps {
  open: boolean;
  onClose: () => void;
  reminders: Reminder[];
  newReminderTime: string;
  setNewReminderTime: (value: string) => void;
  handleAddReminder: () => void;
  handleDeleteReminder: (id: number) => void;
  habitTitle: string;
}
export const RemindersDialog = ({
  open,
  onClose,
  reminders,
  newReminderTime,
  setNewReminderTime,
  handleAddReminder,
  handleDeleteReminder,
  habitTitle,
}: RemindersDialogProps) => (
  <Dialog
    open={open}
    onClose={onClose}
    PaperProps={{ sx: { borderRadius: 2, p: 1, minWidth: 350 } }}
  >
    <DialogTitle
      fontWeight={800}
      sx={{ display: "flex", alignItems: "center", gap: 1 }}
    >
      <NotificationsOutlinedIcon color="primary" /> Manage Reminders
    </DialogTitle>
    <DialogContent>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Stay on track! Set reminders to receive email notifications for "
        <strong>{habitTitle}</strong>".
      </Typography>
      <Stack spacing={2}>
        {reminders.map((r) => (
          <ReminderItem key={r.id}>
            <Typography fontWeight={700} color="primary">
              {r.time}
            </Typography>
            <IconButton
              size="small"
              color="error"
              onClick={() => handleDeleteReminder(r.id)}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </ReminderItem>
        ))}
        <Typography variant="caption" fontWeight={700} color="primary">
          ADD NEW REMINDER
        </Typography>
        <Stack direction="row" spacing={1}>
          <ReminderInput
            type="time"
            value={newReminderTime}
            onChange={(e) => setNewReminderTime(e.target.value)}
          />
          <Button
            variant="contained"
            size="small"
            onClick={handleAddReminder}
            disabled={!newReminderTime}
          >
            <AddIcon />
          </Button>
        </Stack>
      </Stack>
    </DialogContent>
    <DialogActions sx={{ p: 2 }}>
      <Button onClick={onClose} fullWidth sx={{ fontWeight: 700 }}>
        Done
      </Button>
    </DialogActions>
  </Dialog>
);

const ReminderItem = styled(Box)({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  p: 2,
  bgcolor: "#f8fafc",
  borderRadius: 3,
  border: "1px solid #f1f5f9",
});

const ReminderInput = styled("input")({
  flex: 1,
  padding: "8px 12px",
  borderRadius: 8,
  border: "1px solid #e2e8f0",
  outline: "none",
  fontSize: 14,
  fontWeight: 600,
});
