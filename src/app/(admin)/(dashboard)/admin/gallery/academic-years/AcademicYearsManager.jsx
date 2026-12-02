"use client";

import { useCallback, useEffect, useState } from "react";

import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Stack,
    Typography,
} from "@mui/material";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faPlus,
    faRotate,
} from "@fortawesome/free-solid-svg-icons";

import AcademicYearDialog from "./AcademicYearDialog";
import AcademicYearTable from "./AcademicYearTable";
import ConfirmDialog from "./ConfirmDialog";

import {
    getAcademicYears,
    addAcademicYear,
    updateAcademicYear,
    deleteAcademicYear,
    updateAcademicYearStatus,
    setCurrentAcademicYear,
} from "./academicYearApi";

function isEnabled(value) {
    return value === true || Number(value) === 1;
}

export default function AcademicYearsManager({ csrfToken }) {
    const [years, setYears] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [actionLoadingId, setActionLoadingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingYear, setEditingYear] = useState(null);

    const [confirmation, setConfirmation] = useState(null);

    // Load academic years
    const loadYears = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await getAcademicYears();
            const data = result.data;

            const records = Array.isArray(data)
                ? data
                : data?.years || [];

            setYears(records);
        } catch (err) {
            setError(
                err.message || "Unable to load academic years."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadYears();
    }, [loadYears]);

    // Clear notifications
    const clearMessages = () => {
        setError("");
        setSuccess("");
    };

    // Add
    const handleAdd = () => {
        clearMessages();
        setEditingYear(null);
        setDialogOpen(true);
    };

    // Edit
    const handleEdit = (year) => {
        clearMessages();
        setEditingYear(year);
        setDialogOpen(true);
    };

    // Close add/edit dialog
    const handleCloseDialog = () => {
        if (saving) return;

        setDialogOpen(false);
        setEditingYear(null);
    };

    // Save academic year
    const handleSave = async (formData) => {
        if (!csrfToken) {
            throw new Error(
                "CSRF token is unavailable. Please check authentication."
            );
        }

        setSaving(true);
        clearMessages();

        try {
            if (editingYear) {
                await updateAcademicYear(
                    {
                        ...formData,
                        id: editingYear.id,
                    },
                    csrfToken
                );

                setSuccess(
                    "Academic year updated successfully."
                );
            } else {
                await addAcademicYear(
                    formData,
                    csrfToken
                );

                setSuccess(
                    "Academic year created successfully."
                );
            }

            setDialogOpen(false);
            setEditingYear(null);

            await loadYears();
        } finally {
            setSaving(false);
        }
    };

    // Ask before deleting
    const handleDelete = (year) => {
        clearMessages();

        setConfirmation({
            type: "delete",
            year,
            title: "Delete Academic Year?",
            message: `Are you sure you want to delete "${year.name}"? This action cannot be undone.`,
            confirmText: "Delete",
            color: "error",
        });
    };

    // Ask before changing current year
    const handleSetCurrent = (year) => {
        clearMessages();

        setConfirmation({
            type: "current",
            year,
            title: "Change Current Academic Year?",
            message: `Do you want to set "${year.name}" as the current academic year?`,
            confirmText: "Set as Current",
            color: "primary",
        });
    };

    // Ask before changing status
    const handleStatusChange = (year, isActive) => {
        clearMessages();

        setConfirmation({
            type: "status",
            year,
            isActive,
            title: isActive
                ? "Activate Academic Year?"
                : "Deactivate Academic Year?",
            message: `Are you sure you want to ${isActive ? "activate" : "deactivate"
                } "${year.name}"?`,
            confirmText: isActive ? "Activate" : "Deactivate",
            color: isActive ? "primary" : "warning",
        });
    };

    // Close confirmation dialog
    const handleCloseConfirmation = () => {
        if (saving) return;
        setConfirmation(null);
    };

    // Execute confirmed action
    const handleConfirm = async () => {
        if (!confirmation) return;

        if (!csrfToken) {
            setError(
                "CSRF token is unavailable. Please check authentication."
            );
            return;
        }

        const { type, year, isActive } = confirmation;

        setSaving(true);
        setActionLoadingId(year.id);
        clearMessages();

        try {
            if (type === "delete") {
                await deleteAcademicYear(
                    year.id,
                    csrfToken
                );

                setSuccess(
                    "Academic year deleted successfully."
                );
            }

            if (type === "current") {
                await setCurrentAcademicYear(
                    year.id,
                    csrfToken
                );

                setSuccess(
                    "Current academic year updated successfully."
                );
            }

            if (type === "status") {
                await updateAcademicYearStatus(
                    year.id,
                    isActive,
                    csrfToken
                );

                setSuccess(
                    "Academic year status updated successfully."
                );
            }

            setConfirmation(null);
            await loadYears();
        } catch (err) {
            setError(
                err.message || "The operation could not be completed."
            );
        } finally {
            setSaving(false);
            setActionLoadingId(null);
        }
    };

    // Summary calculations
    const totalYears = years.length;

    const activeYears = years.filter(
        (year) => isEnabled(year.is_active)
    ).length;

    const currentYear = years.find(
        (year) => isEnabled(year.is_current)
    );

    const summary = [
        {
            label: "Total Academic Years",
            value: totalYears,
        },
        {
            label: "Active Academic Years",
            value: activeYears,
        },
        {
            label: "Current Academic Year",
            value: currentYear?.name || "Not Set",
        },
    ];

    return (
        <Stack spacing={3}>
            {/* Header */}
            <Box
                display="flex"
                sx={{
                    justifyContent: "space-between",
                    alignItems: {
                        xs: "flex-start",
                        sm: "center",
                    },
                    flexDirection: {
                        xs: "column",
                        sm: "row",
                    }
                }}
                gap={2}
            >
                <Box>
                    <Typography
                        variant="h5"
                        fontWeight={700}
                    >
                        Academic Years
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        Manage academic years for the gallery.
                    </Typography>
                </Box>

                <Stack
                    direction="row"
                    spacing={1}
                    sx={{ flexWrap: "wrap" }}
                >
                    <Button
                        variant="outlined"
                        startIcon={
                            <FontAwesomeIcon icon={faRotate} />
                        }
                        onClick={loadYears}
                        disabled={loading || saving}
                    >
                        Refresh
                    </Button>

                    <Button
                        variant="contained"
                        startIcon={
                            <FontAwesomeIcon icon={faPlus} />
                        }
                        onClick={handleAdd}
                        disabled={saving}
                    >
                        Add Academic Year
                    </Button>
                </Stack>
            </Box>

            {/* Notifications */}
            {error && (
                <Alert
                    severity="error"
                    onClose={() => setError("")}
                >
                    {error}
                </Alert>
            )}

            {success && (
                <Alert
                    severity="success"
                    onClose={() => setSuccess("")}
                >
                    {success}
                </Alert>
            )}

            {/* Summary */}
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(3, minmax(0, 1fr))",
                    }
                }}
                gap={2}
            >
                {summary.map((item) => (
                    <Box
                        key={item.label}
                        sx={{
                            p: 2.5,
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: 3,
                            minWidth: 0,
                        }}
                    >
                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            {item.label}
                        </Typography>

                        <Typography
                            variant="h5"
                            fontWeight={700}
                            mt={1}
                            sx={{
                                overflowWrap: "anywhere",
                            }}
                        >
                            {item.value}
                        </Typography>
                    </Box>
                ))}
            </Box>

            {/* Table */}
            {loading ? (
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        py: 8
                    }}
                >
                    <CircularProgress />
                </Box>
            ) : (
                <AcademicYearTable
                    years={years}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                    onSetCurrent={handleSetCurrent}
                    actionLoadingId={actionLoadingId}
                />
            )}

            {/* Add / Edit Dialog */}
            <AcademicYearDialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                onSubmit={handleSave}
                initialData={editingYear}
                loading={saving}
            />

            {/* Confirmation Dialog */}
            <ConfirmDialog
                open={Boolean(confirmation)}
                title={confirmation?.title}
                message={confirmation?.message}
                confirmText={confirmation?.confirmText}
                color={confirmation?.color}
                loading={saving}
                onConfirm={handleConfirm}
                onClose={handleCloseConfirmation}
            />
        </Stack>
    );
}
