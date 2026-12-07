import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";

export const chooseIcon = (condition) => {
  if (condition) {
    return <CheckCircleOutlinedIcon sx={{ color: "success.main" }} />;
  }
  return <CancelOutlinedIcon sx={{ color: "error.main" }} />;
};
