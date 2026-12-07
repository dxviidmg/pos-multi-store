import React from "react";
import { Chip } from "@mui/material";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import ErrorOutlinedIcon from "@mui/icons-material/ErrorOutlined";
import PublishOutlinedIcon from "@mui/icons-material/PublishOutlined";
import CustomButton from "../Button/Button";
import CustomTooltip from "../Tooltip";

/** Botón "Validar" con el resultado de la validación (exitosos / con error). */
export const ImportValidateButton = ({ onClick, disabled, validationResult }) => {
  const hasErrors = validationResult?.errors > 0;
  return (
    <>
      <CustomButton
        onClick={onClick}
        disabled={disabled}
        fullWidth
        color={hasErrors ? "error" : "primary"}
        startIcon={hasErrors
          ? <ErrorOutlinedIcon sx={{ color: "error.main" }} />
          : <CheckCircleOutlinedIcon sx={{ color: disabled ? "inherit" : "success.main" }} />
        }
      >
        {validationResult ? (hasErrors ? "Tiene errores" : "Validado") : "Validar"}
      </CustomButton>
      {validationResult && (
        <>
          <Chip icon={<CheckCircleOutlinedIcon />} label={`${validationResult.successes} exitosos`} color="success" variant="outlined" />
          <Chip icon={<ErrorOutlinedIcon />} label={`${validationResult.errors} con error`} color="error" variant="outlined" />
        </>
      )}
    </>
  );
};

/** Botón "Importar"; solo se habilita con el archivo validado sin errores. */
export const ImportSubmitButton = ({ onClick, canImport }) => (
  <CustomTooltip text={canImport ? "" : "Primero valida el archivo sin errores"} position="bottom" fullWidth>
    <CustomButton
      onClick={onClick}
      fullWidth
      disabled={!canImport}
      startIcon={<PublishOutlinedIcon sx={{ color: canImport ? "success.main" : "inherit" }} />}
    >
      Importar
    </CustomButton>
  </CustomTooltip>
);
