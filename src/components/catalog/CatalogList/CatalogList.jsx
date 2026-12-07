import React, { useState } from "react";
import DataTable from "../../ui/DataTable/DataTable";
import CustomButton from "../../ui/Button/Button";
import CatalogModal from "../CatalogModal/CatalogModal";
import { showConfirm, showWarning } from "../../../utils/alerts";
import { useUser } from "../../../context/UserContext";
import { isOwner } from "../../../constants/routeAccess";
import { useCrudMutation } from "../../../hooks/useCrudMutation";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import CustomTooltip from "../../ui/Tooltip";
import { useModal } from "../../../hooks/useModal";
import PageHeader from "../../ui/PageHeader";
import { Grid } from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";

/**
 * Listado de catálogos que solo tienen nombre (marcas, departamentos).
 * `labels` contiene los textos en español de cada entidad; `queryKey` es la raíz
 * del query de `useData` que se invalida al eliminar.
 */
const CatalogList = ({ useData, queryKey, deleteFn, useCreate, useUpdate, labels }) => {
  const { user } = useUser();
  const [selectedRows, setSelectedRows] = useState([]);
  const modal = useModal();
  const { data = [], isLoading: loading } = useData();
  const deleteMutation = useCrudMutation(deleteFn, {
    queryKey,
    successMessage: labels.deleted,
    errorAction: labels.deleteAction,
  });

  const handleDelete = async () => {
    const productsCount = selectedRows.reduce((sum, el) => sum + el.product_count, 0);
    if (productsCount > 0) {
      showWarning(`No se pudo ${labels.deleteAction}`, labels.hasProducts);
      return;
    }
    const confirmed = await showConfirm(labels.confirmTitle, `Se eliminarán ${selectedRows.length} ${labels.countUnit}`);
    if (!confirmed) return;
    deleteMutation.mutate(selectedRows.map((el) => el.id));
  };

  return (
    <>
      <CatalogModal
        isOpen={modal.isOpen}
        item={modal.data}
        onClose={modal.close}
        useCreate={useCreate}
        useUpdate={useUpdate}
        entityLabel={labels.singular}
      />

      <Grid item xs={12} className="card">
        <PageHeader title={labels.title}>
          <CustomButton fullWidth onClick={() => modal.open()} startIcon={<AddOutlinedIcon />}>
            {labels.create}
          </CustomButton>
        </PageHeader>

        {isOwner(user) && (
          <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
            <Grid item xs={12} md={3}>
              <CustomButton
                fullWidth
                onClick={handleDelete}
                disabled={selectedRows.length === 0 || deleteMutation.isPending}
                startIcon={<DeleteOutlinedIcon />}
              >
                {labels.deleteSelected}
              </CustomButton>
            </Grid>
          </Grid>
        )}

        <DataTable
          progressPending={loading}
          noDataComponent={labels.empty}
          searcher
          data={data}
          setSelectedRows={setSelectedRows}
          columns={[
            { name: "Nombre", selector: (row) => row.name },
            { name: "Número de productos", selector: (row) => row.product_count },
            {
              name: "Acciones",
              width: 90,
              cell: (row) => (
                <CustomTooltip text={`Editar ${labels.singular}`}>
                  <CustomButton onClick={() => modal.open(row)}>
                    <EditOutlinedIcon />
                  </CustomButton>
                </CustomTooltip>
              ),
            },
          ]}
        />
      </Grid>
    </>
  );
};

export default CatalogList;
