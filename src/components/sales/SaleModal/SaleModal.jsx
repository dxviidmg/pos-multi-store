import React, { useEffect, useState } from "react";
import CustomModal, { ModalBody } from "../../ui/Modal/Modal";
import CustomButton from "../../ui/Button/Button";
import SimpleTable from "../../ui/SimpleTable/SimpleTable";
import { useCancelSale } from "../../../hooks/useSaleMutations";
import { Box, Grid, Checkbox, FormControlLabel, Typography } from "@mui/material";
import { TextField } from "../../ui/Field/Field";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import { formatCurrency } from "../../../utils/currency";
import { SALE_TYPES } from "../../../constants";

const INITIAL_FORM_DATA = {
  products_sale: [],
};

const toQuantity = (value) => Number(value) || 0;

const SaleModal = ({ isOpen, sale, onClose, onUpdate }) => {
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [quantitiesToCancel, setQuantitiesToCancel] = useState({});
  const [totalCancel, setTotalCancel] = useState(false);
  const [reason, setReason] = useState("");
  const cancelMutation = useCancelSale();

  const isReservation = formData.sale_type === SALE_TYPES.RESERVATION;

  useEffect(() => {
    setFormData(sale?.id ? sale : INITIAL_FORM_DATA);
    setQuantitiesToCancel({});
    setReason("");

    // Si es apartado, siempre es cancelación total
    if (sale?.sale_type === SALE_TYPES.RESERVATION) {
      setTotalCancel(true);
      const all = {};
      sale.products_sale?.forEach((p) => { all[p.id] = p.quantity; });
      setQuantitiesToCancel(all);
    } else {
      setTotalCancel(false);
    }
  }, [sale]);

  // Productos por kg/lt aceptan hasta 3 decimales; por pieza solo enteros
  const handleQuantityChange = (row, value) => {
    const pattern = row.sells_by_fraction ? /^\d*\.?\d{0,3}$/ : /^\d*$/;
    if (!pattern.test(value)) return;
    const max = Number(row.quantity);
    const quantity = Number(value) > max ? String(max) : value;
    const updated = { ...quantitiesToCancel, [row.id]: quantity };
    setQuantitiesToCancel(updated);

    // Auto-marcar cancelación total si se devuelve todo
    const allReturned = formData.products_sale.every(
      (p) => toQuantity(updated[p.id]) >= Number(p.quantity)
    );
    setTotalCancel(allReturned);
  };

  const disabledButton = () => {
    if (reason.trim() === "") return true;
    if (totalCancel) return false;
    const total = Object.values(quantitiesToCancel).reduce((sum, qty) => sum + toQuantity(qty), 0);
    return total === 0;
  };

  const handleCheck = (e) => {
    if (e.target.checked) {
      const all = {};
      formData.products_sale.forEach((p) => { all[p.id] = p.quantity; });
      setQuantitiesToCancel(all);
    } else {
      setQuantitiesToCancel({});
      setReason("");
    }
    setTotalCancel(e.target.checked);
  };

  const handleSaveClient = async () => {
    const payload = totalCancel
      ? { id: sale.id, is_canceled: true, reason_cancel: reason }
      : {
          id: sale.id,
          products_to_return: Object.fromEntries(
            Object.entries(quantitiesToCancel).map(([id, qty]) => [id, toQuantity(qty)])
          ),
          reason_return: reason,
        };

    cancelMutation.mutate(payload, {
      onSuccess: () => {
        onUpdate();
        onClose();
      },
    });
  };

  const cashBack = isReservation
    ? (Number(formData.paid) || 0)
    : null;

  const getTitle = () => {
    if (isReservation) return "Cancelar apartado";
    return totalCancel ? "Cancelar venta" : "Devolver productos";
  };

  return (
    <CustomModal
      showOut={isOpen}
      onClose={onClose}
      title={getTitle()}
    >
      <ModalBody>
        <Grid container>
          <Grid item xs={12} className="card">
            <Grid container className="fill-row" spacing={2}>
              <Grid item xs={12} md={2}>
                <TextField size="small" fullWidth label="Folio" type="text" value={formData.id} disabled />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField size="small" fullWidth label="Cliente" type="text"
                  value={formData.client?.full_name}
                  disabled
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <TextField size="small" fullWidth label="Total" type="text" value={formatCurrency(formData.total)} disabled />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField size="small" fullWidth label="Creación" type="text" value={formData.created_at} disabled />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField size="small" fullWidth label="Vendedor" type="text"
                  value={formData.seller_username}
                  disabled
                />
              </Grid>

              {isReservation ? (
                <Grid item xs={12} md={4}>
                  <Typography variant="body2" sx={{ fontWeight: 600, mt: 1 }}>
                    Devolver al cliente: <Box component="span" sx={{ color: "primary.main", fontSize: "1.125rem" }}>{formatCurrency(cashBack)}</Box>
                  </Typography>
                </Grid>
              ) : (
                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Checkbox size="small"
                        checked={totalCancel}
                        onChange={handleCheck}
                      />
                    }
                    label="Cancelar venta completa"
                  />
                </Grid>
              )}

              <Grid item xs={12} md={5}>
                <TextField size="small" fullWidth label={isReservation ? "Motivo de cancelación" : totalCancel ? "Motivo de cancelación" : "Motivo de devolución"} type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={12}>
                <Typography variant="h5" component="h3" sx={{ mb: 1 }}>
                  {isReservation ? "Productos del apartado" : totalCancel ? "Todos los productos serán devueltos" : "Selecciona los productos a devolver"}
                </Typography>
                <SimpleTable
                  noDataComponent="Sin productos"
                  data={formData.products_sale}
                  columns={[
                    { name: "Descripción", selector: (row) => row.name },
                    { name: "Cantidad", selector: (row) => row.quantity },
                    ...(!isReservation ? [{
                      name: "Devolver",
                      width: 100,
                      cell: (row) => (
                        <TextField size="small" type="text"
                          inputProps={{ inputMode: row.sells_by_fraction ? "decimal" : "numeric" }}
                          value={quantitiesToCancel[row.id] ?? 0}
                          disabled={totalCancel}
                          onChange={(e) => handleQuantityChange(row, e.target.value)}
                        />
                      ),
                    }] : []),
                    { name: "Precio unitario", selector: (row) => formatCurrency(row.price) },
                    { name: "Importe", selector: (row) => formatCurrency(row.price * row.quantity) },
                  ]}
                />
              </Grid>

              <Grid item xs={12} md={12}>
                <CustomButton
                  fullWidth
                  onClick={handleSaveClient}
                  disabled={disabledButton()}
                  startIcon={<ShoppingCartOutlinedIcon />}
                >
                  {isReservation ? "Cancelar apartado" : totalCancel ? "Cancelar venta" : "Devolver productos"}
                </CustomButton>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </ModalBody>
    </CustomModal>
  );
};

export default SaleModal;
