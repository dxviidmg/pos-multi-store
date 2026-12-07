/**
 * Menu configuration — Datos puros del menú.
 * No contiene lógica; solo estructura y mapeos.
 */

import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import PersonSearchOutlinedIcon from "@mui/icons-material/PersonSearchOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import InventoryOutlinedIcon from "@mui/icons-material/InventoryOutlined";
import ReceiptOutlinedIcon from "@mui/icons-material/ReceiptOutlined";
import StoreOutlinedIcon from "@mui/icons-material/StoreOutlined";
import EngineeringOutlinedIcon from "@mui/icons-material/EngineeringOutlined";
import SwapHorizOutlinedIcon from "@mui/icons-material/SwapHorizOutlined";
import PointOfSaleOutlinedIcon from "@mui/icons-material/PointOfSaleOutlined";
import SyncOutlinedIcon from "@mui/icons-material/SyncOutlined";
import MiscellaneousServicesOutlinedIcon from "@mui/icons-material/MiscellaneousServicesOutlined";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import PolicyOutlinedIcon from "@mui/icons-material/PolicyOutlined";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import { STORE_TYPES } from "../../../constants";
import {
  SALES_DASHBOARD_PATH,
  SALES_DASHBOARD_RESTRICTION_MESSAGE,
  isSalesDashboardRestricted,
} from "../../../constants/routeAccess";

/**
 * Acciones especiales del menú (no son rutas).
 */
export const MENU_ACTIONS = {
  STORE_SELECTOR: "store-selector",
  GO_BACK: "go-back",
};

/**
 * Etiqueta del selector de sucursal; también es la llave de su submenú.
 */
export const STORE_SELECTOR_LABEL = "Tienda";

/**
 * Mapeo de etiquetas de menú a iconos MUI.
 */
export const ICONS = {
  Vender: ShoppingCartOutlinedIcon,
  "Ventas y apartados": ReceiptOutlinedIcon,
  Clientes: PersonSearchOutlinedIcon,
  Tableros: BarChartOutlinedIcon,
  [STORE_SELECTOR_LABEL]: LocalShippingOutlinedIcon,
  Distribuciones: LocalShippingOutlinedIcon,
  Traspasos: SwapHorizOutlinedIcon,
  Movimientos: SwapHorizOutlinedIcon,
  Caja: PointOfSaleOutlinedIcon,
  Productos: InventoryOutlinedIcon,
  Tiendas: StoreOutlinedIcon,
  Vendedores: EngineeringOutlinedIcon,
  Servicios: MiscellaneousServicesOutlinedIcon,
  Sincronizar: SyncOutlinedIcon,
  Distribuir: LocalShippingOutlinedIcon,
  "Auditoría": PolicyOutlinedIcon,
  Facturación: ReceiptOutlinedIcon,
  Regresar: ArrowBackOutlinedIcon,
  Inventario: Inventory2OutlinedIcon,
  "Marcas y departamentos": CategoryOutlinedIcon,
  Importar: UploadFileOutlinedIcon,
  "Ajustes de inventario": TuneOutlinedIcon,
  Historial: HistoryOutlinedIcon,
};

/**
 * Retorna el componente del ícono para una etiqueta de menú.
 * @param {string} label - Etiqueta del menú
 * @returns {JSX.Element} Componente de ícono MUI
 */
export const getMenuIcon = (label) => {
  const Icon = ICONS[label] || DashboardOutlinedIcon;
  return <Icon />;
};

/**
 * Estructura de menú por tipo de vista (tienda, almacén, general).
 * Datos puros sin lógica de permisos (se filtra después en filterMenu).
 * 
 * @param {Object} user - Usuario
 * @param {Array} storeSwitcher - Items del selector de sucursal
 * @returns {Object} Menú por tipo de vista
 * @private
 */
export const buildLinksByType = (user, storeSwitcher) => ({
  [STORE_TYPES.STORE]: [
    ...storeSwitcher,
    { label: "Vender", href: "/vender/" },
    {
      label: "Ventas y apartados",
      dropdown: [
        { section: "sales" },
        { label: "Importar ventas", href: "/importar-ventas/" },
      ],
    },
    { section: "cash" },
    { label: "Clientes", href: "/clientes/" },
    { section: "transfers" },
    {
      label: "Productos",
      dropdown: [
        { label: "Productos", href: "/productos/" },
        { section: "imports" },
        { section: "catalog" },
      ],
    },
    { section: "inventory" },
    { section: "history" },
  ],
  [STORE_TYPES.WAREHOUSE]: [
    ...storeSwitcher,
    { label: "Distribuir", href: "/distribuir/" },
    { section: "transfers" },
    {
      label: "Productos",
      dropdown: [
        { label: "Productos", href: "/productos/" },
        { section: "imports" },
        { section: "catalog" },
      ],
    },
    { section: "inventory" },
    { section: "history" },
  ],
  [STORE_TYPES.GENERAL]: [
    {
      label: "Tableros",
      dropdown: [
        { label: "Ventas exitosas", href: SALES_DASHBOARD_PATH, disabled: isSalesDashboardRestricted(user), disabledMessage: SALES_DASHBOARD_RESTRICTION_MESSAGE },
        { label: "Ventas canceladas", href: "/tablero-ventas-canceladas/" },
        { label: "Verificación de stock", href: "/tablero-verificacion-stock/" },
        { label: "Marcas y productos", href: "/tablero-marcas-productos/" },
        { label: "Por departamento", href: "/tablero-por-departamento/" },
        { label: "Traspasos pendientes", href: "/tablero-traspasos-pendientes/" },
      ],
    },
    { label: "Tiendas", href: "/tiendas/" },
    { label: "Vendedores", href: "/vendedores/" },
    { label: "Clientes", href: "/clientes/" },
    {
      label: "Productos",
      dropdown: [
        { section: "products" },
        { section: "imports" },
        { label: "Ajustes de inventario", href: "/ajustes-inventario/" },
        { section: "catalog" },
      ],
    },
    { section: "audit" },
    { section: "billing" },
    { label: "Servicios", href: "/servicios/" },
    { label: "Sincronizar", href: "/sincronizar/" },
  ],
});
