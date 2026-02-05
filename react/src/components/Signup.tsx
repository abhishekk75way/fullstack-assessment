import { useState } from "react";
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Link,
  CircularProgress,
  Stack,
  Divider,
  InputAdornment,
  IconButton,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  EmailOutlined,
  PersonOutline,
  LockOutlined,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { signup as signupApi } from "@/services/api";
import { setCredentials } from "@/store/authSlice";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const signupSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["USER", "STAFF"]),
});

type SignupFormData = z.infer<typeof signupSchema>;

export default function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      role: "USER",
      fullName: "",
      email: "",
      password: "",
    },
  });

  const dispatch = useDispatch();
  const onSubmit = async (data: SignupFormData) => {
    try {
      const response = await signupApi(data);
      dispatch(setCredentials(response));
      toast.success("Account created successfully!");
      navigate("/dashboard");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Signup failed");
    }
  };

  return (
    <Box sx={styles.mainContainer}>
      <Container maxWidth="xs">
        <Paper elevation={0} sx={styles.paper}>
          <Box sx={styles.avatarBox}>
            <LockOutlined sx={{ fontSize: 32 }} />
          </Box>
          <Typography
            variant="h4"
            fontWeight="900"
            gutterBottom
            letterSpacing={-1}
            sx={{ mt: 2 }}
          >
            Create Account
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={4}>
            Join our community of Users
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2.5}>
              <TextField
                fullWidth
                label="Full Name"
                placeholder="Enter your full name"
                {...register("fullName")}
                error={!!errors.fullName}
                helperText={errors.fullName?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutline color="action" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                label="Email"
                placeholder="Enter your email"
                {...register("email")}
                error={!!errors.email}
                helperText={errors.email?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlined color="action" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                label="Password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                {...register("password")}
                error={!!errors.password}
                helperText={errors.password?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                fullWidth
                size="large"
                variant="contained"
                type="submit"
                disabled={isSubmitting}
                sx={styles.submitButton}
              >
                {isSubmitting ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  "Create Account"
                )}
              </Button>

              <Box sx={{ position: "relative", my: 1 }}>
                <Divider>
                  <Typography variant="caption" color="text.secondary">
                    OR
                  </Typography>
                </Divider>
              </Box>

              <Button
                fullWidth
                variant="outlined"
                size="large"
                onClick={() => {
                  const API_URL = import.meta.env.VITE_API_URL;
                  window.location.href = `${API_URL}/api/auth/google`;
                }}
                startIcon={
                  <img
                    src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                    width="20"
                    alt="Google"
                  />
                }
                sx={styles.socialBtn}
              >
                Sign up with Google
              </Button>
            </Stack>
          </form>

          <Box mt={4}>
            <Typography variant="body2" color="text.secondary">
              Already have an account?{" "}
              <Link onClick={() => navigate("/login")} sx={styles.signInLink}>
                Sign In
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}

const styles = {
  mainContainer: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    py: 6,
    background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
  },
  paper: {
    p: 5,
    borderRadius: 2,
    textAlign: "center",
    background: "rgba(255, 255, 255, 0.8)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.5)",
    position: "relative",
    overflow: "hidden",
  },
  avatarBox: {
    width: 64,
    height: 64,
    bgcolor: "rgba(99, 102, 241, 0.1)",
    borderRadius: 3,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    mx: "auto",
    mb: 3,
    color: "#6366f1",
  },
  submitButton: {
    py: 1.5,
    borderRadius: 3,
    fontWeight: 700,
    textTransform: "none",
    fontSize: "1rem",
    background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
    boxShadow: "0 4px 6px -1px rgba(99, 102, 241, 0.4)",
    "&:hover": {
      boxShadow: "0 10px 15px -3px rgba(99, 102, 241, 0.5)",
    },
  },
  socialBtn: {
    borderRadius: 3,
    py: 1.2,
    borderColor: "#e2e8f0",
    color: "#475569",
    textTransform: "none",
    fontWeight: 600,
    "&:hover": {
      borderColor: "#cbd5e1",
      bgcolor: "#f8fafc",
    },
  },
  signInLink: {
    cursor: "pointer",
    fontWeight: 700,
    color: "#818cf8",
    textDecoration: "none",
    "&:hover": {
      color: "#6366f1",
    },
  },
};
