import React from "react";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import { getPendingMovements } from "../../../api/notifications";
import MessageGroupsMenu from "../MessageGroupsMenu/MessageGroupsMenu";

const PendingMenu = () => (
  <MessageGroupsMenu
    icon={<AssignmentOutlinedIcon />}
    title="Movimientos pendientes"
    fetchFn={getPendingMovements}
    errorMessage="Error al obtener movimientos pendientes:"
    emptyIcon={InboxOutlinedIcon}
    emptyText="Sin pendientes"
  />
);

export default PendingMenu;
