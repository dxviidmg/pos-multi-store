import React from "react";
import { Box, Grid, Typography } from "@mui/material";
import PaymentOutlinedIcon from "@mui/icons-material/PaymentOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import AddCircleOutlinedIcon from "@mui/icons-material/AddCircleOutlined";
import CustomButton from "../../ui/Button/Button";
import StoreSelect from "../../ui/StoreSelect/StoreSelect";
import ViewModeToggle from "../../ui/ViewModeToggle/ViewModeToggle";
import { MOVEMENT_TYPES } from "../../../constants";
import { formatCurrency } from "../../../utils/currency";
import { CART_VIEW_OPTIONS } from "./cartViewModes";

const VALUE_SX = { fontWeight: 700, color: "primary.main" };
const LARGE_VALUE_SX = { ...VALUE_SX, fontSize: "1.75rem", lineHeight: 1.1 };
const MOBILE_CHARGE_SX = { height: 48, fontSize: "1rem" };

const destinationLabel = (store) => <b>{store.name} ({store.store_type_display})</b>;
const confirmationLabel = (store) => `${store.name} (${store.store_type_display})`;

const ViewToggle = ({ value, onChange }) => (
  <Box sx={{ display: "flex", gap: 1 }}>
    <ViewModeToggle variant="buttons" value={value} onChange={onChange} options={CART_VIEW_OPTIONS} />
  </Box>
);

// `key` cambia con el valor para repetir la animación value-pop
const AnimatedValue = ({ value, large = false }) => (
  <Typography key={value} variant="h4" className="value-pop" sx={large ? LARGE_VALUE_SX : VALUE_SX}>{value}</Typography>
);

const ProductsCount = ({ totalProducts, showToggle, viewMode, onViewModeChange }) => (
  <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
    {showToggle && <ViewToggle value={viewMode} onChange={onViewModeChange} />}
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
      <Typography variant="body2" color="text.secondary">Productos:</Typography>
      <AnimatedValue value={totalProducts} />
    </Box>
  </Box>
);

/**
 * Encabezado del carrito: vista (escritorio), conteo, total y la acción del movimiento
 * (cobrar, transferir/distribuir con destino confirmado o agregar a inventario).
 */
const CartToolbar = ({
  movementType,
  isMobile,
  viewMode,
  onViewModeChange,
  totalProducts,
  total,
  onCharge,
  destination,
  onSubmitTransfer,
  onSubmitDistribution,
  onSubmitAddToStock,
}) => {
  const countProps = { totalProducts, showToggle: !isMobile, viewMode, onViewModeChange };
  const isTransfer = movementType === MOVEMENT_TYPES.TRANSFER;

  return (
    <Grid container spacing={1} sx={{ mb: 1, alignItems: "center" }}>
      {(movementType === MOVEMENT_TYPES.SALE || movementType === MOVEMENT_TYPES.RESERVATION) && (
        <>
          <Grid item xs={5} md={3}>
            <ProductsCount {...countProps} />
          </Grid>
          <Grid item xs={7} md={5}>
            <Box sx={isMobile ? { display: "flex", flexDirection: "column", alignItems: "flex-end" } : { display: "flex", gap: 1, alignItems: "center" }}>
              <Typography variant="body2" color="text.secondary">Total:</Typography>
              <AnimatedValue value={formatCurrency(total)} large={isMobile} />
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <CustomButton fullWidth onClick={onCharge} startIcon={<PaymentOutlinedIcon />} sx={isMobile ? MOBILE_CHARGE_SX : { py: 1.2, fontSize: "0.875rem" }}>
              Ir a cobrar (Ctrl+P)
            </CustomButton>
          </Grid>
        </>
      )}

      {(isTransfer || movementType === MOVEMENT_TYPES.DISTRIBUTION) && (
        <>
          <Grid item xs={12} md={3}>
            <ProductsCount {...countProps} />
          </Grid>
          <Grid item xs={12} md={3}>
            <StoreSelect
              label="Destino"
              value={destination.selectedStore}
              onChange={(e) => destination.setSelectedStore(e.target.value)}
              placeholder="Selecciona un destino"
              getOptionLabel={destinationLabel}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <StoreSelect
              label="Confirmar destino"
              value={destination.confirmedStore}
              onChange={(e) => destination.setConfirmedStore(e.target.value)}
              placeholder="Confirma el destino"
              getOptionLabel={confirmationLabel}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <CustomButton
              onClick={isTransfer ? onSubmitTransfer : onSubmitDistribution}
              disabled={!destination.isDestinationConfirmed}
              fullWidth
              startIcon={<SendOutlinedIcon />}
            >
              {isTransfer ? "Transferir" : "Distribuir"}
            </CustomButton>
          </Grid>
        </>
      )}

      {movementType === MOVEMENT_TYPES.ADD_STOCK && (
        <>
          {!isMobile && (
            <Grid item md={1} sx={{ display: "flex", gap: 1, justifyContent: "flex-start", alignItems: "center" }}>
              <ViewModeToggle variant="buttons" value={viewMode} onChange={onViewModeChange} options={CART_VIEW_OPTIONS} />
            </Grid>
          )}
          <Grid item xs={12} md={8} />
          <Grid item xs={12} md={3}>
            <CustomButton fullWidth onClick={onSubmitAddToStock} startIcon={<AddCircleOutlinedIcon />}>
              Agregar
            </CustomButton>
          </Grid>
        </>
      )}
    </Grid>
  );
};

export default CartToolbar;
