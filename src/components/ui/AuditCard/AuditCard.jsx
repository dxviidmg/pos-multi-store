import React, { useEffect, useState } from "react";
import {
  LinearProgress,
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Divider,
} from "@mui/material";
import { getTaskResult } from "../../../api/products";
import CustomButton from "../Button/Button";
import { exportToExcel } from "../../../utils/utils";
import { logger } from "../../../utils/logger";
import { showError, showRequestError, SUPPORT_HINT } from "../../../utils/alerts";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import ErrorOutlinedIcon from "@mui/icons-material/ErrorOutlined";
import HourglassTopOutlinedIcon from "@mui/icons-material/HourglassTopOutlined";

const statusConfig = {
  idle: { color: "default", icon: <HourglassTopOutlinedIcon />, label: "En espera" },
  pending: { color: "info", icon: <HourglassTopOutlinedIcon />, label: "Procesando" },
  success: { color: "success", icon: <CheckCircleOutlinedIcon />, label: "Sin problemas" },
  danger: { color: "error", icon: <ErrorOutlinedIcon />, label: "Requiere atención" },
};

const AuditCard = ({ title, taskId, syncResult, pollInterval = 7500 }) => {
  const [data, setData] = useState([]);
  const [info, setInfo] = useState({ total: "por definir", progress: 0 });
  const isSync = syncResult !== undefined;

  useEffect(() => {
    if (syncResult === undefined || syncResult === null) return;
    setData(syncResult);
    setInfo({ total: syncResult.length, progress: 100 });
  }, [syncResult]);

  useEffect(() => {
    if (!taskId) return;

    let cancelled = false;
    let intervalId;
    setData([]);

    // Devuelve true cuando ya no hay que seguir consultando.
    const fetchTask = async () => {
      try {
        const { data: taskData } = await getTaskResult(taskId);
        if (cancelled) return true;
        const { result, info: taskInfo, status } = taskData;

        if (status === "SUCCESS") {
          setData(result || []);
          setInfo((prev) => ({ ...prev, progress: 100 }));
          clearInterval(intervalId);
          return true;
        }
        if (status === "FAILURE") {
          logger.error(`La tarea "${title}" falló:`, taskData);
          showError("Error al procesar la tarea", taskData.error?.message || SUPPORT_HINT);
          clearInterval(intervalId);
          return true;
        }
        setInfo((prev) => ({ total: taskInfo?.total ?? prev.total, progress: taskInfo?.percent ?? prev.progress }));
        return false;
      } catch (error) {
        clearInterval(intervalId);
        if (cancelled) return true;
        logger.error(`Error al consultar la tarea "${title}":`, error);
        showRequestError("consultar la tarea", error);
        return true;
      }
    };

    fetchTask().then((finished) => {
      if (!finished && !cancelled) {
        intervalId = setInterval(fetchTask, pollInterval);
      }
    });

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [taskId, pollInterval, title]);

  const isComplete = info.progress === 100;
  const hasSource = isSync ? syncResult !== undefined && syncResult !== null : !!taskId;
  const status = !hasSource ? "idle" : !isComplete ? "pending" : data.length === 0 ? "success" : "danger";
  const { color, icon, label } = statusConfig[status];

  return (
    <Card
      variant="outlined"
      sx={{
        height: "100%",
        bgcolor: "background.default",
        boxShadow: "none",
        "&:hover": { boxShadow: "none", transform: "none" },
      }}
    >
      <CardContent sx={{ textAlign: "center", pb: 1 }}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          {title}
        </Typography>

        <Divider sx={{ mb: 2 }} />

        <Typography variant="h3" fontWeight={700} color={`${color}.main`}>
          {data.length}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          de {info.total} registros
        </Typography>

        <Chip icon={icon} label={label} color={color} size="small" variant="outlined" sx={{ mb: 2 }} />

        {!isSync && (
          <Box sx={{ width: "100%", mb: 2 }}>
            <LinearProgress
              variant="determinate"
              value={info.progress}
              color={isComplete ? "success" : "primary"}
              sx={{ height: 8, borderRadius: "var(--radius-pill)" }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
              {info.progress}%
            </Typography>
          </Box>
        )}

        <CustomButton
          fullWidth
          disabled={!data || data.length === 0}
          onClick={() => exportToExcel(data, title, false)}
          startIcon={<DownloadOutlinedIcon />}
        >
          Descargar
        </CustomButton>
      </CardContent>
    </Card>
  );
};

export default AuditCard;
