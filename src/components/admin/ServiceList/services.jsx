import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import WifiOutlinedIcon from "@mui/icons-material/WifiOutlined";
import IntegrationInstructionsOutlinedIcon from "@mui/icons-material/IntegrationInstructionsOutlined";

export const STORE_UPDATE = "store-update";
export const INTEGRATION_CONSULT = "integration-consult";

export const SERVICES = [
  {
    icon: <StorefrontOutlinedIcon />,
    title: "Quiero tener x tiendas y y almacenes",
    price: null,
    tag: "Consultar precios",
    notes: "Agrega una nueva tienda o almacén a tu cuenta.",
    action: STORE_UPDATE,
    actionLabel: "Actualizar",
  },
  {
    icon: <PrintOutlinedIcon />,
    title: "Impresora vía USB",
    price: 0,
    notes: "Implementación de 1 a 2 semanas, según disponibilidad.",
  },
  {
    icon: <WifiOutlinedIcon />,
    title: "Impresora vía WiFi",
    price: 100,
    notes: "Implementación de 2 a 4 semanas, según disponibilidad.",
  },
  {
    icon: <IntegrationInstructionsOutlinedIcon />,
    title: "Integración con terceros",
    price: null,
    tag: "Precio variable",
    notes: "El precio y la fecha de entrega varía según disponibilidad y complejidad",
    action: INTEGRATION_CONSULT,
    actionLabel: "Consultar",
  },
];
