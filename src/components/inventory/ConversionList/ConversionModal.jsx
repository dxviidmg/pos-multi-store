import React, { useState, useEffect } from "react";
import CustomModal, { ModalBody } from "../../ui/Modal/Modal";
import CustomButton from "../../ui/Button/Button";
import { Box, Grid, Typography, Autocomplete, CircularProgress } from "@mui/material";
import { TextField } from "../../ui/Field/Field";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import SwapHorizOutlinedIcon from "@mui/icons-material/SwapHorizOutlined";
import { useCreateConversion, useUpdateConversion } from "../../../hooks/useConversions";
import { useDebouncedSearch } from "../../../hooks/useDebouncedSearch";
import { getProducts } from "../../../api/products";

const INITIAL_FORM = {
  source_product: null,
  target_product: null,
  factor: "",
};

const searchProducts = async (name, config) => {
  const res = await getProducts({ name }, config);
  const products = res.data || res;
  return (Array.isArray(products) ? products : []).map((p) => ({
    id: p.id,
    label: p.name || `Producto ${p.id}`,
  }));
};

const ConversionModal = ({ isOpen, onClose, conversion }) => {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [sourceSearch, setSourceSearch] = useState("");
  const [targetSearch, setTargetSearch] = useState("");
  const [selectedSource, setSelectedSource] = useState(null);
  const [selectedTarget, setSelectedTarget] = useState(null);

  const createMutation = useCreateConversion({ onSuccess: () => onClose() });
  const updateMutation = useUpdateConversion({ onSuccess: () => onClose() });

  const isEditing = Boolean(conversion);

  useEffect(() => {
    if (conversion) {
      setFormData({
        source_product: conversion.source_product,
        target_product: conversion.target_product,
        factor: conversion.factor,
      });
      setSelectedSource({ id: conversion.source_product, label: conversion.source_product_name });
      setSelectedTarget({ id: conversion.target_product, label: conversion.target_product_name });
    } else {
      setFormData(INITIAL_FORM);
      setSelectedSource(null);
      setSelectedTarget(null);
    }
  }, [conversion, isOpen]);

  const { results: sourceOptions, loading: sourceLoading } = useDebouncedSearch(sourceSearch, searchProducts);
  const { results: targetOptions, loading: targetLoading } = useDebouncedSearch(targetSearch, searchProducts);

  const handleSubmit = () => {
    const payload = {
      source_product: formData.source_product,
      target_product: formData.target_product,
      factor: Number(formData.factor),
    };

    if (isEditing) {
      updateMutation.mutate({ id: conversion.id, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const isFormIncomplete =
    !formData.source_product ||
    !formData.target_product ||
    !formData.factor;

  const loading = createMutation.isPending || updateMutation.isPending;

  return (
    <CustomModal
      showOut={isOpen}
      onClose={onClose}
      title={isEditing ? "Editar conversión" : "Nueva conversión"}
    >
      <ModalBody sx={{ maxWidth: 500, mx: "auto" }}>
        <Typography variant="body2" sx={{ mb: 2.5, color: "text.secondary" }}>
          Define la equivalencia entre dos productos. Ejemplo: 1 Costal = 10 Kilogramos.
        </Typography>

        <Grid container spacing={2}>
          {/* Producto origen */}
          <Grid item xs={12}>
            <Autocomplete
              size="small"
              options={sourceOptions}
              getOptionLabel={(option) => option.label || ""}
              value={selectedSource}
              onChange={(_, value) => {
                setSelectedSource(value);
                setFormData((prev) => ({ ...prev, source_product: value?.id || null }));
              }}
              onInputChange={(_, value) => setSourceSearch(value)}
              loading={sourceLoading}
              noOptionsText={sourceSearch.length < 2 ? "Escribe para buscar" : "Sin resultados"}
              isOptionEqualToValue={(option, value) => option.id === value?.id}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Producto origen (ej: Costal)"
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {sourceLoading && <CircularProgress size={18} />}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
          </Grid>

          {/* Factor */}
          <Grid item xs={12}>
            <TextField
              size="small"
              fullWidth
              label="Factor"
              placeholder="Ej: 10"
              type="number"
              value={formData.factor}
              onChange={(e) => setFormData((prev) => ({ ...prev, factor: e.target.value }))}
              inputProps={{ min: 0.001, step: "any" }}
            />
          </Grid>

          {/* Indicador visual */}
          <Grid item xs={12}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, py: 1 }}>
              <Typography variant="body2" color="text.secondary">
                1 {selectedSource?.label || "—"}
              </Typography>
              <SwapHorizOutlinedIcon color="primary" />
              <Typography variant="body2" color="text.secondary">
                {formData.factor || "?"} {selectedTarget?.label || "—"}
              </Typography>
            </Box>
          </Grid>

          {/* Producto destino */}
          <Grid item xs={12}>
            <Autocomplete
              size="small"
              options={targetOptions}
              getOptionLabel={(option) => option.label || ""}
              value={selectedTarget}
              onChange={(_, value) => {
                setSelectedTarget(value);
                setFormData((prev) => ({ ...prev, target_product: value?.id || null }));
              }}
              onInputChange={(_, value) => setTargetSearch(value)}
              loading={targetLoading}
              noOptionsText={targetSearch.length < 2 ? "Escribe para buscar" : "Sin resultados"}
              isOptionEqualToValue={(option, value) => option.id === value?.id}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Producto destino (ej: Kilo)"
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {targetLoading && <CircularProgress size={18} />}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
          </Grid>

          {/* Botón guardar */}
          <Grid item xs={12}>
            <CustomButton
              fullWidth
              onClick={handleSubmit}
              disabled={isFormIncomplete || loading}
              startIcon={<SaveOutlinedIcon />}
              sx={{ height: "40px", mt: 0.5 }}
            >
              {loading ? "Guardando..." : isEditing ? "Actualizar conversión" : "Crear conversión"}
            </CustomButton>
          </Grid>
        </Grid>
      </ModalBody>
    </CustomModal>
  );
};

export default ConversionModal;
