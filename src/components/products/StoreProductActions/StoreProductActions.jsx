import React, { memo } from "react";
import CustomButton from "../../ui/Button/Button";
import CustomTooltip from "../../ui/Tooltip";
import { AdjustActionIcon, HistoryActionIcon, SendActionIcon } from "../../ui/Icons/actionIcons";
import { useUser } from "../../../context/UserContext";
import { isOwner, isSeller } from "../../../constants/routeAccess";

/**
 * Acciones por fila del inventario de tienda, visibles según el rol.
 */
const StoreProductActions = ({ row, onAdjust, onLogs, onRequest }) => {
  const { user } = useUser();
  const owner = isOwner(user);

  return (
    <>
      {owner && (
        <CustomTooltip text="Ajustar cantidad">
          <CustomButton onClick={() => onAdjust(row)}>
            <AdjustActionIcon />
          </CustomButton>
        </CustomTooltip>
      )}
      {!isSeller(user) && (
        <CustomTooltip text="Movimientos de stock">
          <CustomButton onClick={() => onLogs(row)}>
            <HistoryActionIcon />
          </CustomButton>
        </CustomTooltip>
      )}
      {!owner && (
        <CustomTooltip text="Solicitar ajuste de stock">
          <CustomButton onClick={() => onRequest(row)}>
            <SendActionIcon />
          </CustomButton>
        </CustomTooltip>
      )}
    </>
  );
};

export default memo(StoreProductActions);
