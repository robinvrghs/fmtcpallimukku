
"use client";

import { useEffect, useState } from "react";

import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    TextField,
} from "@mui/material";

export default function CategoryDialog({
    open,
    onClose,
    onSubmit,
    initialData = null,
    loading = false,
}) {
    const isEdit = Boolean(initialData);

    const [form, setForm] = useState({
        name: "",
        description: "",
        sort_order: 0,
    });

    const [error, setError] = useState("");

    useEffect(() => {
        if (!open) return;

        setForm({
            name: initialData?.name || "",
            description: initialData?.description || "",
            sort_order: initialData?.sort_order ?? 0,
        });

        setError("");
    }, [open, initialData]);

    const handleChange = (field, value) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        const name = form.name.trim();

        if (!name) {
            setError("Please enter a category name.");
            return;
        }

        if (name.length > 150) {
            setError("Category name cannot exceed 150 characters.");
            return;
        }

        const sortOrder = Number(form.sort_order);

        if (!Number.isInteger(sortOrder) || sortOrder < 0) {
            setError("Display order must be a non-negative integer.");
            return;
        }

        try {
            await onSubmit({
                name,
                description: form.description.trim(),
                sort_order: sortOrder,
            });
        } catch (err) {
            setError(
                err?.message || "Unable to save category."
            );
        }
    };

    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : onClose}
            fullWidth
            maxWidth="sm"
        >
            <form onSubmit={handleSubmit}>
                <DialogTitle>
                    {isEdit ? "Edit Category" : "Add Category"}
                </DialogTitle>

                <DialogContent>
                    <Stack spacing={2.5} sx={{ pt: 1 }}>
                        {error && (
                            <Alert severity="error">
                                {error}
                            </Alert>
                        )}

                        <TextField
                            label="Category Name"
                            placeholder="Example: Arts and Cultural Events"
                            value={form.name}
                            onChange={(event) =>
                                handleChange("name", event.target.value)
                            }
                            fullWidth
                            required
                            autoFocus
                            disabled={loading}
                            slotProps={{
                                input: { maxLength: 150 }
                            }}
                        />

                        <TextField
                            label="Description"
                            placeholder="Enter a short description of this category"
                            value={form.description}
                            onChange={(event) =>
                                handleChange(
                                    "description",
                                    event.target.value
                                )
                            }
                            fullWidth
                            multiline
                            minRows={3}
                            maxRows={6}
                            disabled={loading}
                        />

                        <TextField
                            label="Display Order"
                            type="number"
                            value={form.sort_order}
                            onChange={(event) =>
                                handleChange(
                                    "sort_order",
                                    event.target.value
                                )
                            }
                            fullWidth
                            disabled={loading}
                            helperText="Lower numbers appear first."
                            slotProps={{
                                htmlInput: {
                                    min: 0,
                                    step: 1,
                                },
                            }}
                        />
                    </Stack>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                    <Button
                        onClick={onClose}
                        color="inherit"
                        disabled={loading}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading}
                    >
                        {loading
                            ? "Saving..."
                            : isEdit
                                ? "Update Category"
                                : "Create Category"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
