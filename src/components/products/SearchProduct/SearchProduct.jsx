import React, { useRef, useState } from "react";
import { Box, Chip, Grid, InputAdornment, IconButton, CircularProgress, LinearProgress, useMediaQuery, useTheme } from "@mui/material";
import { TextField } from "../../ui/Field/Field";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import PushPinIcon from "@mui/icons-material/PushPin";
import PushPinOutlinedIcon from "@mui/icons-material/PushPinOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import EditOffOutlinedIcon from "@mui/icons-material/EditOffOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import QrCodeScannerOutlinedIcon from "@mui/icons-material/QrCodeScannerOutlined";
import CustomButton from "../../ui/Button/Button";
import CustomTooltip from "../../ui/Tooltip";
import PageHeader from "../../ui/PageHeader";
import BarcodeScanner from "../../ui/BarcodeScanner/BarcodeScanner";
import StockModal from "../../inventory/StockModal/StockModal";
import ProductModal from "../ProductModal/ProductModal";
import ProductCarousel from "../ProductCarousel/ProductCarousel";
import { showAlert } from "../../../utils/alerts";
import { handlePrintTicket } from "../../../utils/print";
import { usePrinterStatus } from "../../../hooks/usePrinterStatus";
import { isGeneralView, isSeller } from "../../../constants/routeAccess";
import { QUERY_TYPES } from "../../../constants";
import SearchSuggestions from "./SearchSuggestions";
import SearchModeSelectors from "./SearchModeSelectors";
import SearchResultsTable from "./SearchResultsTable";
import StockVerificationSnackbar from "./StockVerificationSnackbar";
import { useSearchProductController } from "./useSearchProductController";


// En móvil el campo ocupa la mitad (como un select de arriba) y los botones la otra mitad
const SEARCH_FIELD_MOBILE_SX = { flex: "0 0 calc(50% - 6px)", minWidth: 0 };
const BUTTONS_MOBILE_SX = { flex: 1, minWidth: 0, display: "flex", gap: 0.5, "& > span": { flex: 1, minWidth: 0 } };

const SearchProduct = ({ searchInputRef }) => {
  const localRef = useRef(null);
  const inputRef = searchInputRef || localRef;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const search = useSearchProductController(inputRef);
  const { user, queryType, isTextMode, searching, data, stockModal, productModal, suggestions } = search;
  const isCodeMode = queryType === QUERY_TYPES.CODE;
  // En móvil los botones miden lo mismo que el campo y los selects (40 px)
  const buttonSize = isMobile ? 40 : 36;
  const squareButtonSx = { width: isMobile ? "100%" : buttonSize, height: buttonSize, color: "common.white", borderRadius: "var(--radius-base)" };

  const storePrinter = user?.store_printer;
  const { connected: printerConnected } = usePrinterStatus(storePrinter);

  const handlePrinterClick = () => {
    if (!storePrinter) {
      showAlert("info", "Impresora no configurada", "Para configurar la impresora, contacte a soporte técnico. Recomendamos la Epson TM-88V.");
    } else {
      handlePrintTicket("test", {});
    }
  };

  const closeStockModal = () => {
    stockModal.close();
    if (!search.keepListOpen) {
      search.clearSearch();
    } else if (queryType === QUERY_TYPES.NAME && data.length === 0 && suggestions.suggestions.length > 0) {
      suggestions.setOpen(true);
    }
  };

  const closeProductModal = () => {
    productModal.close();
    search.clearSearch();
  };

  const searchButton = (
    <CustomTooltip text="Buscar" position="bottom">
      <IconButton
        size="small"
        aria-label="Buscar"
        onClick={isCodeMode ? search.runBarcodeSearch : search.handleSearchProduct}
        disabled={searching}
        sx={{ ...squareButtonSx, bgcolor: "primary.main" }}
      >
        {searching ? <CircularProgress size={18} color="inherit" /> : <SearchOutlinedIcon fontSize="small" />}
      </IconButton>
    </CustomTooltip>
  );

  return (
    <>
      <StockModal isOpen={stockModal.isOpen} product={stockModal.data} onClose={closeStockModal} />
      <ProductModal
        isOpen={productModal.isOpen}
        product={productModal.data}
        onClose={closeProductModal}
        onUpdate={search.handleProductCreated}
      />

      <StockVerificationSnackbar
        open={search.stockVerification.open && !isSeller(user) && !isGeneralView(user)}
        productCode={search.stockVerification.productCode}
        onClose={search.closeStockVerification}
      />

      <PageHeader title="Vender" dense={isMobile}>
        {!isMobile && (
          <CustomButton
            fullWidth
            onClick={handlePrinterClick}
            startIcon={printerConnected ? <CheckCircleOutlinedIcon fontSize="small" sx={{ color: "success.main" }} /> : <CancelOutlinedIcon fontSize="small" sx={{ color: "error.main" }} />}
            color={printerConnected ? "success" : undefined}
          >
            {!storePrinter ? "Configurar impresora" : printerConnected ? (
              <span className="default-text">Impresora conectada</span>
            ) : "Impresora desconectada"}
          </CustomButton>
        )}
      </PageHeader>

      <SearchModeSelectors
        isMobile={isMobile}
        queryType={queryType}
        onQueryTypeChange={search.changeQueryType}
        movementType={search.movementType}
        onMovementTypeChange={search.handleMovementTypeChange}
        permissions={{ allowSale: search.allowSale, allowDistribution: search.allowDistribution, allowTransfer: search.allowTransfer }}
      />

      <Grid container spacing={1} sx={{ mb: 0.5 }}>
        <Grid item xs={12} ref={setAnchorEl} sx={{ display: "flex", gap: isMobile ? 1.5 : 1, alignItems: "center" }}>
          <TextField size="small" fullWidth
            sx={isMobile ? SEARCH_FIELD_MOBILE_SX : undefined}
            inputRef={inputRef}
            type="text"
            value={isCodeMode ? search.barcode : search.query}
            placeholder={isCodeMode ? "Buscar producto por código (Ctrl+B)" : "Buscar producto por nombre (Ctrl+B)"}
            onChange={search.handleInputChange}
            onKeyDown={search.handleInputKeyDown}
            onFocus={() => setIsInputFocused(true)}
            onBlur={() => setIsInputFocused(false)}
            autoComplete="off"
            spellCheck="false"
            autoCorrect="off"
            autoCapitalize="off"
            InputProps={{
              startAdornment: isTextMode && !isMobile ? (
                <InputAdornment position="start">
                  <IconButton size="small" aria-label="Buscar" onClick={search.handleSearchProduct} disabled={searching} sx={{ p: 0.5 }}>
                    {searching ? <CircularProgress size={18} /> : <SearchOutlinedIcon fontSize="small" />}
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />
          <Box sx={isMobile ? BUTTONS_MOBILE_SX : { display: "contents" }}>
            {searchButton}
            {isCodeMode && isMobile && (
              <CustomTooltip text="Escanear con la cámara" position="bottom">
                <IconButton
                  size="small"
                  aria-label="Escanear con la cámara"
                  onClick={() => setScannerOpen(true)}
                  sx={{ ...squareButtonSx, bgcolor: "success.main" }}
                >
                  <QrCodeScannerOutlinedIcon fontSize="small" />
                </IconButton>
              </CustomTooltip>
            )}
            <CustomTooltip text={isInputFocused ? "Campo activo: puedes escribir o escanear" : "Haz clic en el campo para escribir o escanear"} position="bottom">
              <IconButton
                size="small"
                aria-label={isInputFocused ? "Campo activo" : "Campo inactivo"}
                sx={{
                  ...squareButtonSx,
                  bgcolor: isInputFocused ? "primary.main" : "warning.main",
                  "&:hover": { bgcolor: isInputFocused ? "primary.dark" : "warning.dark" },
                }}
              >
                {isInputFocused ? <EditOutlinedIcon fontSize="small" /> : <EditOffOutlinedIcon fontSize="small" />}
              </IconButton>
            </CustomTooltip>
            {isTextMode && (
              <CustomTooltip text={search.keepListOpen ? "La lista seguirá abierta" : "Mantener la lista abierta"} position="bottom">
                <IconButton
                  size="small"
                  aria-label="Mantener la lista abierta"
                  onClick={search.toggleKeepListOpen}
                  sx={{
                    ...squareButtonSx,
                    bgcolor: search.keepListOpen ? "primary.main" : "transparent",
                    color: search.keepListOpen ? "common.white" : "text.secondary",
                    "&:hover": { bgcolor: search.keepListOpen ? "primary.dark" : "action.hover" },
                  }}
                >
                  {search.keepListOpen ? <PushPinIcon fontSize="small" /> : <PushPinOutlinedIcon fontSize="small" />}
                </IconButton>
              </CustomTooltip>
            )}
          </Box>
          {isTextMode && !isMobile && data.length > 0 && (
            <Chip label={`${data.length} resultados`} color="primary" size="small" sx={{ height: buttonSize }} />
          )}
        </Grid>

        {isTextMode && isMobile && data.length > 0 && (
          <Grid item xs={12}>
            <Chip label={`${data.length} resultados`} color="primary" size="small" />
          </Grid>
        )}

        {queryType === QUERY_TYPES.NAME && (
          <SearchSuggestions
            anchorEl={anchorEl}
            open={suggestions.open}
            loading={suggestions.loading}
            noResults={suggestions.noResults}
            suggestions={suggestions.suggestions}
            highlightedIndex={search.highlightedIndex}
            onHover={search.setHighlightedIndex}
            onSelect={search.handleSuggestionSelect}
            onClickAway={() => suggestions.setOpen(false)}
          />
        )}

        {searching && (
          <Grid item xs={12}>
            <LinearProgress />
          </Grid>
        )}

        {data.length > 0 && queryType === QUERY_TYPES.VISUAL && (
          <Grid item xs={12}>
            <ProductCarousel
              products={data}
              movementType={search.movementType}
              onSelect={(sp) => search.handleAddToCartIfAvailable(sp, stockModal)}
            />
          </Grid>
        )}

        {data.length > 0 && queryType !== QUERY_TYPES.VISUAL && (
          <Grid item xs={12}>
            <SearchResultsTable
              isMobile={isMobile}
              data={data}
              movementType={search.movementType}
              allowTransfer={search.allowTransfer}
              onAdd={(row) => search.handleAddToCartIfAvailable(row, stockModal)}
              onOpenStock={stockModal.open}
            />
          </Grid>
        )}
      </Grid>

      <BarcodeScanner
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={search.handleScanDetected}
      />
    </>
  );
};

export default SearchProduct;
