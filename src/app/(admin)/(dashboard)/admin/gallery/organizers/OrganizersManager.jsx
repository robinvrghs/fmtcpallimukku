
"use client";

import { useCallback, useEffect, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CircularProgress,
    Grid,
    Stack,
    Typography,
} from "@mui/material";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faPlus,
    faUsers,
    faCheckCircle,
    faCalendarDays,
} from "@fortawesome/free-solid-svg-icons";

import {
    getOrganizers,
    addOrganizer,
    updateOrganizer,
    deleteOrganizer,
    updateOrganizerStatus,
} from "./organizerApi";

import OrganizerDialog from "./OrganizerDialog";
import OrganizerTable from "./OrganizerTable";
import ConfirmDialog from "../academic-years/ConfirmDialog";

export default function OrganizersManager({ csrfToken }) {
    const [organizers, setOrganizers] = useState([]);
    const [total, setTotal] = useState(0);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedOrganizer, setSelectedOrganizer] = useState(null);

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmLoading, setConfirmLoading] = useState(false);
    const [confirmAction, setConfirmAction] = useState(null);
    const [confirmMessage, setConfirmMessage] = useState("");

    const loadOrganizers = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await getOrganizers();
            const data = result.data || {};

            setOrganizers(data.organizers || []);
            setTotal(Number(data.total) || 0);
        } catch (err) {
            setError(err.message || "Failed to load organizers.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadOrganizers();
    }, [loadOrganizers]);

    const activeCount = organizers.filter(
        (item) => item.is_active === true || Number(item.is_active) === 1
    ).length;

    const eventCount = organizers.reduce(
        (sum, item) => sum + (Number(item.event_count) || 0),
        0
    );

    const handleAdd = () => {
        setSelectedOrganizer(null);
        setDialogOpen(true);
    };

    const handleEdit = (organizer) => {
        setSelectedOrganizer(organizer);
        setDialogOpen(true);
    };

    const handleSave = async (formData) => {
        setSaving(true);
        setError("");
        setSuccess("");

        try {
            if (selectedOrganizer) {
                await updateOrganizer(
                    {
                        id: selectedOrganizer.id,
                        ...formData,
                    },
                    csrfToken
                );

                setSuccess("Organizer updated successfully.");
            } else {
                await addOrganizer(formData, csrfToken);
                setSuccess("Organizer added successfully.");
            }

            setDialogOpen(false);
            setSelectedOrganizer(null);

            await loadOrganizers();
        } catch (err) {
            setError(err.message || "Unable to save organizer.");
            throw err;
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteRequest = (organizer) => {
        setConfirmAction({
            type: "delete",
            organizer,
        });

        setConfirmMessage(
            `Are you sure you want to delete "${organizer.name}"? This action cannot be undone.`
        );

        setConfirmOpen(true);
    };

    const handleStatusRequest = (organizer, isActive) => {
        setConfirmAction({
            type: "status",
            organizer,
            isActive,
        });

        setConfirmMessage(
            `Are you sure you want to ${isActive ? "activate" : "deactivate"
            } "${organizer.name}"?`
        );

        setConfirmOpen(true);
    };

    const handleConfirm = async () => {
        if (!confirmAction) return;

        setConfirmLoading(true);
        setError("");
        setSuccess("");

        try {
            if (confirmAction.type === "delete") {
                await deleteOrganizer(
                    confirmAction.organizer.id,
                    csrfToken
                );

                setSuccess("Organizer deleted successfully.");
            }

            if (confirmAction.type === "status") {
                await updateOrganizerStatus(
                    confirmAction.organizer.id,
                    confirmAction.isActive,
                    csrfToken
                );

                setSuccess(
                    `Organizer ${confirmAction.isActive ? "activated" : "deactivated"
                    } successfully.`
                );
            }

            setConfirmOpen(false);
            setConfirmAction(null);

            await loadOrganizers();
        } catch (err) {
            setError(err.message || "Operation failed.");
        } finally {
            setConfirmLoading(false);
        }
    };

    return (
        <Box>
            <Stack
                direction={{ xs: "column", sm: "row" }}
                sx={{
                    justifyContent: "space-between",
                    alignItems: { xs: "stretch", sm: "center" },
                    mb: 3
                }}
                spacing={2}
            >
                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        Gallery Organizers
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                    >
                        Manage departments, clubs, associations and committees.
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<FontAwesomeIcon icon={faPlus} />}
                    onClick={handleAdd}
                >
                    Add Organizer
                </Button>
            </Stack>

            {error && (
                <Alert
                    severity="error"
                    sx={{ mb: 2 }}
                    onClose={() => setError("")}
                >
                    {error}
                </Alert>
            )}

            {success && (
                <Alert
                    severity="success"
                    sx={{ mb: 2 }}
                    onClose={() => setSuccess("")}
                >
                    {success}
                </Alert>
            )}

            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <Card variant="outlined">
                        <CardContent>
                            <Stack
                                direction="row"
                                sx={{ alignItems: "center" }}
                                spacing={2}
                            >
                                <Box
                                    sx={{
                                        width: 44,
                                        height: 44,
                                        borderRadius: 2,
                                        bgcolor: "action.selected",
                                        display: "grid",
                                        placeItems: "center",
                                    }}
                                >
                                    <FontAwesomeIcon icon={faUsers} />
                                </Box>

                                <Box>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Total Organizers
                                    </Typography>

                                    <Typography variant="h5" fontWeight={700}>
                                        {total}
                                    </Typography>
                                </Box>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                    <Card variant="outlined">
                        <CardContent>
                            <Stack
                                direction="row"
                                sx={{ alignItems: "center" }}
                                spacing={2}
                            >
                                <Box
                                    sx={{
                                        width: 44,
                                        height: 44,
                                        borderRadius: 2,
                                        bgcolor: "success.light",
                                        color: "success.dark",
                                        display: "grid",
                                        placeItems: "center",
                                    }}
                                >
                                    <FontAwesomeIcon icon={faCheckCircle} />
                                </Box>

                                <Box>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Active Organizers
                                    </Typography>

                                    <Typography variant="h5" fontWeight={700}>
                                        {activeCount}
                                    </Typography>
                                </Box>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                    <Card variant="outlined">
                        <CardContent>
                            <Stack
                                direction="row"
                                sx={{ alignItems: "center" }}
                                spacing={2}
                            >
                                <Box
                                    sx={{
                                        width: 44,
                                        height: 44,
                                        borderRadius: 2,
                                        bgcolor: "action.selected",
                                        display: "grid",
                                        placeItems: "center",
                                    }}
                                >
                                    <FontAwesomeIcon icon={faCalendarDays} />
                                </Box>

                                <Box>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Events Assigned
                                    </Typography>

                                    <Typography variant="h5" fontWeight={700}>
                                        {eventCount}
                                    </Typography>
                                </Box>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {loading && organizers.length === 0 ? (
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        py: 8,
                    }}
                >
                    <CircularProgress />
                </Box>
            ) : (
                <OrganizerTable
                    organizers={organizers}
                    loading={loading}
                    page={page}
                    rowsPerPage={rowsPerPage}
                    total={total}
                    onPageChange={setPage}
                    onRowsPerPageChange={(value) => {
                        setRowsPerPage(value);
                        setPage(0);
                    }}
                    onEdit={handleEdit}
                    onDelete={handleDeleteRequest}
                    onStatusChange={handleStatusRequest}
                />
            )}

            <OrganizerDialog
                open={dialogOpen}
                organizer={selectedOrganizer}
                loading={saving}
                onClose={() => {
                    if (!saving) {
                        setDialogOpen(false);
                        setSelectedOrganizer(null);
                    }
                }}
                onSubmit={handleSave}
            />

            <ConfirmDialog
                open={confirmOpen}
                title={
                    confirmAction?.type === "delete"
                        ? "Delete Organizer"
                        : "Change Organizer Status"
                }
                message={confirmMessage}
                loading={confirmLoading}
                onClose={() => {
                    if (!confirmLoading) {
                        setConfirmOpen(false);
                        setConfirmAction(null);
                    }
                }}
                onConfirm={handleConfirm}
            />
        </Box>
    );
}
