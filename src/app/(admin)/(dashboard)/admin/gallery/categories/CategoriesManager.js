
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

import CategoryDialog from "./CategoryDialog";
import CategoryTable from "./CategoryTable";
import ConfirmDialog from "../academic-years/ConfirmDialog";

import {
    getCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    updateCategoryStatus,
} from "./categoryApi";

function isEnabled(value) {
    return value === true || Number(value) === 1;
}

export default function CategoriesManager({ csrfToken }) {
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [actionLoadingId, setActionLoadingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const [confirmation, setConfirmation] = useState(null);

    // Load categories
    const loadCategories = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await getCategories();

            const data = result.data;

            const records = Array.isArray(data)
                ? data
                : data?.categories || [];

            setCategories(records);
        } catch (err) {
            setError(
                err.message || "Unable to load categories."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadCategories();
    }, [loadCategories]);

    // Clear notifications
    const clearMessages = () => {
        setError("");
        setSuccess("");
    };

    // Open Add dialog
    const handleAdd = () => {
        clearMessages();
        setEditingCategory(null);
        setDialogOpen(true);
    };

    // Open Edit dialog
    const handleEdit = (category) => {
        clearMessages();
        setEditingCategory(category);
        setDialogOpen(true);
    };

    // Close Add/Edit dialog
    const handleCloseDialog = () => {
        if (saving) return;

        setDialogOpen(false);
        setEditingCategory(null);
    };

    // Save category
    const handleSave = async (formData) => {
        if (!csrfToken) {
            throw new Error(
                "CSRF token is unavailable. Please check authentication."
            );
        }

        setSaving(true);
        clearMessages();

        try {
            if (editingCategory) {
                await updateCategory(
                    {
                        ...formData,
                        id: editingCategory.id,
                    },
                    csrfToken
                );

                setSuccess(
                    "Category updated successfully."
                );
            } else {
                await addCategory(
                    formData,
                    csrfToken
                );

                setSuccess(
                    "Category created successfully."
                );
            }

            setDialogOpen(false);
            setEditingCategory(null);

            await loadCategories();
        } finally {
            setSaving(false);
        }
    };

    // Ask before deleting
    const handleDelete = (category) => {
        clearMessages();

        setConfirmation({
            type: "delete",
            category,
            title: "Delete Category?",
            message: `Are you sure you want to delete "${category.name}"? This action cannot be undone.`,
            confirmText: "Delete",
            color: "error",
        });
    };

    // Ask before changing status
    const handleStatusChange = (category, isActive) => {
        clearMessages();

        setConfirmation({
            type: "status",
            category,
            isActive,
            title: isActive
                ? "Activate Category?"
                : "Deactivate Category?",
            message: `Are you sure you want to ${isActive ? "activate" : "deactivate"
                } "${category.name}"?`,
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

        const { type, category, isActive } = confirmation;

        setSaving(true);
        setActionLoadingId(category.id);
        clearMessages();

        try {
            if (type === "delete") {
                await deleteCategory(
                    category.id,
                    csrfToken
                );

                setSuccess(
                    "Category deleted successfully."
                );
            }

            if (type === "status") {
                await updateCategoryStatus(
                    category.id,
                    isActive,
                    csrfToken
                );

                setSuccess(
                    `Category ${isActive ? "activated" : "deactivated"
                    } successfully.`
                );
            }

            setConfirmation(null);

            await loadCategories();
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
    const totalCategories = categories.length;

    const activeCategories = categories.filter(
        (category) => isEnabled(category.is_active)
    ).length;

    const totalEvents = categories.reduce(
        (total, category) =>
            total + Number(category.event_count || 0),
        0
    );

    const summary = [
        {
            label: "Total Categories",
            value: totalCategories,
        },
        {
            label: "Active Categories",
            value: activeCategories,
        },
        {
            label: "Events Categorized",
            value: totalEvents,
        },
    ];

    return (
        <Stack spacing={3}>

            {/* Page Header */}
            <Box
                sx={{
                    display: "flex",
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
                        Gallery Categories
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        Organize gallery events using categories.
                    </Typography>
                </Box>

                <Stack
                    direction="row"
                    spacing={1}
                >
                    <Button
                        variant="outlined"
                        startIcon={
                            <FontAwesomeIcon icon={faRotate} />
                        }
                        onClick={loadCategories}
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
                        Add Category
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

            {/* Summary Cards */}
            <Box
                display="grid"
                gridTemplateColumns={{
                    xs: "1fr",
                    sm: "repeat(3, minmax(0, 1fr))",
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
                        >
                            {item.value}
                        </Typography>
                    </Box>
                ))}
            </Box>

            {/* Category Table */}
            {loading ? (
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        py: 8,
                    }}
                >
                    <CircularProgress />
                </Box>
            ) : (
                <CategoryTable
                    categories={categories}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                    actionLoadingId={actionLoadingId}
                />
            )
            }

            {/* Add / Edit Dialog */}
            <CategoryDialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                onSubmit={handleSave}
                initialData={editingCategory}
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

        </Stack >
    );
}
