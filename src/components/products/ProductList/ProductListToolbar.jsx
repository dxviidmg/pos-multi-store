import React from "react";
import { Grid } from "@mui/material";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import TextFormatOutlinedIcon from "@mui/icons-material/TextFormatOutlined";
import PriceChangeOutlinedIcon from "@mui/icons-material/PriceChangeOutlined";
import CustomButton from "../../ui/Button/Button";
import CustomTooltip from "../../ui/Tooltip";
import ViewModeToggle from "../../ui/ViewModeToggle/ViewModeToggle";
import CodeNameSearchBar, { hasProductFilters } from "../shared/CodeNameSearchBar";
import ProductFilterFields from "../shared/ProductFilterFields";
import { useCatalogOptions } from "../shared/useCatalogOptions";
import { useCodeNameSearch } from "../../../hooks/useCodeNameSearch";
import { useUser } from "../../../context/UserContext";
import { isOwner } from "../../../constants/routeAccess";
import { PRODUCT_VIEW_OPTIONS } from "../../../constants";

/**
 * Búsqueda, filtros y acciones masivas de /productos/.
 */
const ProductListToolbar = ({
  params,
  setParams,
  onSearch,
  showViewToggle,
  viewMode,
  onViewModeChange,
  onDownload,
  canDownload,
  selectedCount,
  onDelete,
  onFormatCodes,
  onUpdatePrices,
}) => {
  const { user } = useUser();
  const owner = isOwner(user);
  const { brands, departments, loaded } = useCatalogOptions();
  const { searchField, handleSearchFieldChange, handleSearchChange } = useCodeNameSearch(setParams);

  return (
    <Grid container className="fill-row" spacing={2} sx={{ mb: 3 }}>
      <CodeNameSearchBar
        searchField={searchField}
        onSearchFieldChange={handleSearchFieldChange}
        value={params[searchField]}
        onChange={handleSearchChange}
        onSearch={onSearch}
        disabled={!hasProductFilters(params)}
      />

      <ProductFilterFields
        params={params}
        setParams={setParams}
        brands={brands}
        departments={departments}
        loaded={loaded}
        withNoDepartment
      />
      {showViewToggle && (
        <Grid item xs={12} md={3}>
          <ViewModeToggle value={viewMode} onChange={onViewModeChange} options={PRODUCT_VIEW_OPTIONS} />
        </Grid>
      )}

      <Grid item xs={12} md={3}>
        <CustomButton fullWidth onClick={onDownload} disabled={!canDownload} startIcon={<DownloadOutlinedIcon />}>
          Descargar
        </CustomButton>
      </Grid>
      <Grid item xs={12} md={3}>
        <CustomButton fullWidth onClick={onDelete} disabled={selectedCount === 0 || !owner} startIcon={<DeleteOutlinedIcon />}>
          Eliminar
        </CustomButton>
      </Grid>
      {owner && (
        <Grid item xs={12} md={3}>
          <CustomTooltip text="Formatea a mayúsculas y reemplaza la comilla simple (') por guión medio (-)" fullWidth>
            <CustomButton fullWidth onClick={onFormatCodes} startIcon={<TextFormatOutlinedIcon />}>
              Formatear códigos
            </CustomButton>
          </CustomTooltip>
        </Grid>
      )}
      <Grid item xs={12} md={3}>
        <CustomButton
          fullWidth
          onClick={onUpdatePrices}
          disabled={selectedCount < 2 || !owner}
          startIcon={<PriceChangeOutlinedIcon />}
        >
          Actualizar precios
        </CustomButton>
      </Grid>
    </Grid>
  );
};

export default ProductListToolbar;
