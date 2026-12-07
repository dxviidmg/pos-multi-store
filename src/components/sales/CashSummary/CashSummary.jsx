import React, { useEffect, useState } from "react";
import SimpleTable from "../../ui/SimpleTable/SimpleTable";
import CustomButton from "../../ui/Button/Button";
import { useUser } from "../../../context/UserContext";
import { exportToExcel, getFormattedDate, formatCurrency } from "../../../utils/utils";
import { getCashSummary } from "../../../api/sales";
import { getDuplicateSales } from "../../../api/notifications";
import { showWarning, showRequestError } from "../../../utils/alerts";
import { CustomSpinner } from "../../ui/Spinner/Spinner";
import PageHeader from "../../ui/PageHeader";
import { Grid, Box, Typography, Stack } from "@mui/material";
import { TextField } from "../../ui/Field/Field";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import PaymentOutlinedIcon from "@mui/icons-material/PaymentOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import PointOfSaleOutlinedIcon from "@mui/icons-material/PointOfSaleOutlined";
import ReceiptOutlinedIcon from "@mui/icons-material/ReceiptOutlined";
import { logger } from "../../../utils/logger";

const summaryColumns = [
  { name: "Tipo", selector: (row) => row.name },
  { name: "Cantidad", selector: (row) => formatCurrency(row.amount) },
];

const CashSummary = () => {
  const { user } = useUser();
  const [cashSummary, setCashSummary] = useState([]);
  const [paymentMethodsSummary, setPaymentMethodsSummary] = useState([]);
  const [salesSummary, setSalesSummary] = useState([]);
  const [cashFlowSummary, setCashFlowSummary] = useState([]);
  const [totalSummary, setTotalSummary] = useState([]);
  const today = getFormattedDate();
  const [date, setDate] = useState(today);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let ignore = false;
    const fetchData = async () => {
      setLoading(true);
      try {
        const { data } = await getCashSummary(date);
        if (ignore) return;
        setPaymentMethodsSummary(data.filter((c) => c.payment_method_data));
        setSalesSummary(data.filter((c) => c.sales_data));
        setCashFlowSummary(data.filter((c) => c.cashflow_data));
        setTotalSummary(data.filter((c) => c.total_data));
        setCashSummary(data);
      } catch (error) {
        if (!ignore) showRequestError("cargar el corte de caja", error);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchData();
    return () => { ignore = true; };
  }, [date]);

  useEffect(() => {
    let ignore = false;
    const fetchDuplicates = async () => {
      try {
        const { data } = await getDuplicateSales();
        if (!ignore && data && data.length > 0 && data[0].messages && data[0].messages.length > 0) {
          const message = `${data[0].messages.join(", ")}\n\nPosiblemente no cuadren las cuentas por esas ventas duplicadas.`;
          showWarning("Posibles ventas duplicadas", message);
        }
      } catch (err) {
        logger.error("Error fetching duplicate sales:", err);
      }
    };
    fetchDuplicates();
    return () => { ignore = true; };
  }, []);

  const handleExport = () => {
    const dateFile = `${date}`;
    exportToExcel(cashSummary, `Corte de caja ${user?.store_name} ${dateFile}`, false);
  };

  const totalColumns = [
    { name: "Tipo", selector: (row) => row.name },
    {
      name: "Cantidad",
      selector: (row) => {
        const noPrefix = ["Número de ventas", "Ventas canceladas", "Distribuciones pendientes", "Traspasos pendientes"];
        return noPrefix.includes(row.name) ? row.amount : formatCurrency(row.amount);
      },
    },
  ];

  return (
    <>
      <CustomSpinner isLoading={loading} />

      <Grid item xs={12} className="card">
        <PageHeader title="Corte de caja">
          <CustomButton fullWidth onClick={handleExport} startIcon={<DownloadOutlinedIcon />}>
            Descargar corte
          </CustomButton>
        </PageHeader>

        <Box sx={{ mb: 3, maxWidth: 300 }}>
          <TextField
            size="small"
            fullWidth
            type="date"
            label="Fecha"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            inputProps={{ max: today }}
          />
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <PaymentOutlinedIcon color="primary" />
              <Typography variant="h6">Métodos de pago</Typography>
            </Stack>
            <SimpleTable noDataComponent="Sin datos" data={paymentMethodsSummary} columns={summaryColumns} />
          </Grid>

          <Grid item xs={12} md={4}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <ReceiptOutlinedIcon color="primary" />
              <Typography variant="h6">Ventas y apartados</Typography>
            </Stack>
            <SimpleTable noDataComponent="Sin datos" data={salesSummary} columns={summaryColumns} />
          </Grid>

          <Grid item xs={12} md={4}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <AccountBalanceWalletOutlinedIcon color="primary" />
              <Typography variant="h6">Flujo de caja</Typography>
            </Stack>
            <SimpleTable noDataComponent="Sin datos" data={cashFlowSummary} columns={summaryColumns} />
          </Grid>

          <Grid item xs={12}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <PointOfSaleOutlinedIcon color="primary" />
              <Typography variant="h6">Resumen general</Typography>
            </Stack>
            <SimpleTable noDataComponent="Sin datos" data={totalSummary} columns={totalColumns} />
          </Grid>
        </Grid>
      </Grid>
    </>
  );
};

export default CashSummary;
