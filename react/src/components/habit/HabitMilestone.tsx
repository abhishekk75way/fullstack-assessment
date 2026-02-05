import { Typography, Button, Box, Dialog } from "@mui/material";

interface MilestoneDialogProps {
  open: boolean;
  onClose: () => void;
  milestone: number | null;
}

// Milestone maps
const milestoneEmojis: Record<number, string> = {
  3: "🌟",
  7: "🎯",
  14: "🔥",
  30: "⭐",
  50: "💎",
  100: "🏆",
};

const milestoneMessages: Record<number, string> = {
  3: "Streak Started!",
  7: "Week Winner!",
  14: "Two Week Warrior!",
  30: "Monthly Master!",
  50: "Half Century Hero!",
  100: "Century Champion!",
};

const getMilestoneEmoji = (milestone: number) =>
  milestoneEmojis[milestone] ?? "🎉";

const getMilestoneMessage = (milestone: number) =>
  milestoneMessages[milestone] ?? "Keep Going!";

export const MilestoneDialog = ({
  open,
  onClose,
  milestone,
}: MilestoneDialogProps) => (
  <Dialog
    open={open}
    onClose={onClose}
    PaperProps={{
      sx: {
        borderRadius: 4,
        p: 4,
        textAlign: "center",
        background: milestone
          ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
          : "linear-gradient(135deg, #10b981 0%, #059669 100%)",
        color: "white",
        minWidth: 320,
      },
    }}
  >
    <Box sx={{ position: "relative" }}>
      <Box
        sx={{
          fontSize: "5rem",
          animation: "bounce 0.6s ease-in-out infinite",
          "@keyframes bounce": {
            "0%,100%": { transform: "translateY(0)" },
            "50%": { transform: "translateY(-20px)" },
          },
        }}
      >
        {milestone ? getMilestoneEmoji(milestone) : "🎊"}
      </Box>
      <Typography variant="h4" fontWeight={800} sx={{ mt: 2, mb: 1 }}>
        {milestone ? getMilestoneMessage(milestone) : "Goal Completed!"}
      </Typography>
      <Typography variant="h2" fontWeight={900} sx={{ mb: 1 }}>
        {milestone ? `${milestone} Days!` : "🏁 Finished!"}
      </Typography>
      <Typography variant="body1" sx={{ opacity: 0.9, mb: 3 }}>
        {milestone
          ? "You're on fire! Keep the momentum going! 🔥"
          : "Congratulations! You've reached your habit goal! 🎉"}
      </Typography>
      <Button
        variant="contained"
        onClick={onClose}
        sx={{
          bgcolor: "white",
          color: milestone ? "#667eea" : "#10b981",
          fontWeight: 700,
          px: 4,
          py: 1.5,
          borderRadius: 3,
          "&:hover": { bgcolor: "rgba(255,255,255,0.9)" },
        }}
      >
        Awesome!
      </Button>
    </Box>
  </Dialog>
);
