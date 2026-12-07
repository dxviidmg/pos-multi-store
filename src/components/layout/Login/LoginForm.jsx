import React from "react";
import { Alert, CircularProgress, Stack } from "@mui/material";
import { TextField } from "../../ui/Field/Field";
import CustomButton from "../../ui/Button/Button";
import PersonAddOutlinedIcon from "@mui/icons-material/PersonAddOutlined";
import LoginOutlinedIcon from "@mui/icons-material/LoginOutlined";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";
import { colors } from "../../../theme/colors";
import {
  desktopLabelSx, mobileInputSx,
  desktopPrimaryButtonSx, mobilePrimaryButtonSx,
  desktopSecondaryButtonSx, mobileSecondaryButtonSx,
} from "./Login.styles";

const VARIANTS = {
  desktop: {
    input: desktopLabelSx,
    primaryButton: desktopPrimaryButtonSx,
    secondaryButton: desktopSecondaryButtonSx,
    spinnerColor: colors.white,
  },
  mobile: {
    input: mobileInputSx,
    primaryButton: mobilePrimaryButtonSx,
    secondaryButton: mobileSecondaryButtonSx,
    spinnerColor: colors.sidebar,
  },
};

/**
 * Formulario de inicio de sesión. `variant` ("desktop" sobre una tarjeta, "mobile" sobre el
 * fondo de marca) solo cambia los estilos; los dos comparten campos, textos y comportamiento.
 */
const LoginForm = ({
  variant, formData, error, showPassword, passwordAdornment,
  isLoading, isFormEmpty, onChange, onSubmit, onRegister,
}) => {
  const styles = VARIANTS[variant];

  return (
    <>
      {error && (
        <Alert severity="error" variant="filled" icon={<ErrorOutlineOutlinedIcon fontSize="small" />} sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Stack component="form" onSubmit={onSubmit} spacing={2.5}>
        <TextField fullWidth name="username" label="Usuario" placeholder="Ingresa tu usuario"
          value={formData.username} onChange={onChange}
          required autoFocus autoComplete="username" size="small"
          sx={styles.input}
        />

        <TextField fullWidth name="password" label="Contraseña" placeholder="Ingresa tu contraseña"
          type={showPassword ? "text" : "password"}
          value={formData.password} onChange={onChange}
          required autoComplete="current-password" size="small"
          sx={styles.input}
          InputProps={{ endAdornment: passwordAdornment }}
        />

        <CustomButton type="submit" fullWidth
          disabled={isLoading || isFormEmpty}
          startIcon={isLoading ? <CircularProgress size={18} sx={{ color: styles.spinnerColor }} /> : <LoginOutlinedIcon />}
          sx={styles.primaryButton}
        >
          {isLoading ? "Iniciando sesión…" : "Iniciar sesión"}
        </CustomButton>

        <CustomButton onClick={onRegister} fullWidth
          variant="outlined" startIcon={<PersonAddOutlinedIcon />}
          sx={styles.secondaryButton}
        >
          Crear mi negocio
        </CustomButton>
      </Stack>
    </>
  );
};

export default LoginForm;
