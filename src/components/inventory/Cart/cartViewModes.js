import ViewAgendaOutlinedIcon from "@mui/icons-material/ViewAgendaOutlined";
import ViewWeekOutlinedIcon from "@mui/icons-material/ViewWeekOutlined";

// Vistas del carrito en escritorio (en móvil siempre se usan tarjetas)
export const CART_VIEW = { TABLE: "table", CARDS: "cards" };

export const CART_VIEW_OPTIONS = [
  { value: CART_VIEW.TABLE, label: "Vista de tabla", Icon: ViewAgendaOutlinedIcon },
  { value: CART_VIEW.CARDS, label: "Vista de tarjetas", Icon: ViewWeekOutlinedIcon },
];
