import { TextField } from "@mui/material";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";

interface ReactFormProps {
  label: string;
  type?: string;
  registration: UseFormRegisterReturn;
  error?: FieldError;
  InputLabelProps?: object;
  InputProps?: object;
  inputProps?: object;
  sx?: object;
}

export const ReactForm = ({
  label,
  type = "text",
  registration,
  error,
  InputLabelProps,
  InputProps,
  inputProps,
  sx,
}: ReactFormProps) => {
  return (
    <TextField
      fullWidth
      label={label}
      type={type}
      error={Boolean(error)}
      helperText={error?.message}
      InputLabelProps={{
        shrink: true,
        ...InputLabelProps,
      }}
      InputProps={InputProps}
      inputProps={inputProps}
      sx={sx}
      {...registration}
    />
  );
};
