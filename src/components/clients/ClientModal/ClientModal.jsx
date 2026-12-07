import React, { useEffect } from "react";
import { useForm } from "../../../hooks/useForm";
import CustomModal, { ModalBody } from "../../ui/Modal/Modal";
import CustomButton from "../../ui/Button/Button";
import { useDiscounts } from "../../../hooks/useDiscounts";
import { useCreateClient, useUpdateClient } from "../../../hooks/useClientMutations";
import { Grid, FormControl, InputLabel, MenuItem } from "@mui/material";
import { TextField, Select } from "../../ui/Field/Field";
import { AddActionIcon, SaveActionIcon } from "../../ui/Icons/actionIcons";

const INITIAL_FORM_DATA = {
  first_name: "",
  last_name: "",
  phone_number: "",
  discount: "",
};

const FORM_FIELDS = Object.keys(INITIAL_FORM_DATA);

/** Toma del cliente solo los campos del formulario (más su id). */
const pickFormData = (client) => ({
  id: client.id,
  ...Object.fromEntries(FORM_FIELDS.map((field) => [field, client[field]])),
});

const ClientModal = ({ isOpen, client, onClose, onUpdate }) => {
  const { values, handleChange, reset, setValues } = useForm(INITIAL_FORM_DATA);

  const { data: discounts = [] } = useDiscounts();
  const createMutation = useCreateClient();
  const updateMutation = useUpdateClient();
  const isLoading = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (isOpen) {
      setValues(client ? pickFormData(client) : INITIAL_FORM_DATA);
    }
  }, [isOpen, client, setValues]);

  const isFormIncomplete = FORM_FIELDS.some((field) => values[field] === "");

  const handleSaveClient = () => {
    const mutation = values.id ? updateMutation : createMutation;

    mutation.mutate(values, {
      onSuccess: (data) => {
        onClose();
        onUpdate?.(data?.data || data);
        reset();
      },
    });
  };

  return (
    <CustomModal
      showOut={isOpen}
      onClose={onClose}
      title={values.id ? "Editar cliente" : "Crear cliente"}
    >
      <ModalBody>
        <Grid item xs={12} className="card">
          <Grid container className="fill-row" spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField size="small" fullWidth label="Nombre" type="text"
                value={values.first_name}
                placeholder="Nombre"
                name="first_name"
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField size="small" fullWidth label="Apellidos" type="text"
                value={values.last_name}
                placeholder="Apellidos"
                name="last_name"
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField size="small" fullWidth label="Teléfono" type="text"
                value={values.phone_number}
                placeholder="Teléfono"
                name="phone_number"
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Descuento</InputLabel>
                <Select fullWidth size="small" aria-label="Seleccionar descuento"
                  value={values.discount}
                  onChange={handleChange}
                  name="discount"
                >
                  <MenuItem value="">Descuento</MenuItem>
                  {discounts.map((discount) => (
                    <MenuItem key={discount.id} value={discount.id}>
                      {discount.discount_percentage}%
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <CustomButton
                fullWidth
                onClick={handleSaveClient}
                disabled={isFormIncomplete || isLoading}
                startIcon={values.id ? <SaveActionIcon /> : <AddActionIcon />}
              >
                {isLoading ? "Guardando..." : values.id ? "Actualizar" : "Crear"} cliente
              </CustomButton>
            </Grid>
          </Grid>
        </Grid>
      </ModalBody>
    </CustomModal>
  );
};

export default ClientModal;
