import React from "react";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { getDuplicateSales } from "../../../api/notifications";
import MessageGroupsMenu from "../MessageGroupsMenu/MessageGroupsMenu";

const DuplicateSalesMenu = () => (
  <MessageGroupsMenu
    icon={<ContentCopyOutlinedIcon />}
    title="Ventas duplicadas"
    fetchFn={getDuplicateSales}
    errorMessage="Error al obtener ventas duplicadas:"
    emptyIcon={CheckCircleOutlineOutlinedIcon}
    emptyText="Sin duplicadas hoy"
  />
);

export default DuplicateSalesMenu;
