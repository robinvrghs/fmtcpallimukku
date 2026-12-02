
"use client";

import { useEffect, useState } from "react";

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    FormControlLabel,
    Switch,
    Stack,
    Alert,
} from "@mui/material";

export default function AcademicYearDialog({
    open,
    onClose,
    onSubmit,
    initialData = null,
    loading = false,
}) {
    const isEdit = Boolean(initialData);

    const [form, setForm] = useState({
        name: "",
        start_date: "",
        end_date: "",
        is_current: false,
        is_active: true,
    });

    const [error, setError] = useState("");

    useEffect(() => {
        if (open) {
            setForm({
                name: initialData?.name || "",
                start_date: initialData?.start_date || "",
                end_date: initialData?.end_date || "",
                is_current: Number(initialData?.is_current) === 1,
                is_active: initialData
                    ? Number(initialData.is_active) === 1
                    : true,
            });

            setError("");
        }
    }, [open, initialData]);

    const handleChange = (field, value) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!form.name.trim()) {
            setError("Please enter an academic year name.");
            return;
        }

        if (!form.start_date || !form.end_date) {
            setError("Please select both start and end dates.");
            return;
        }

        if (form.end_date < form.start_date) {
            setError("End date must be after the start date.");
            return;
        }

        if (!form.is_active && form.is_current) {
            setError("An inactive academic year cannot be current.");
            return;
        }

        try {
            await onSubmit({
                ...form,
                name: form.name.trim(),
                is_current: form.is_current ? 1 : 0,
                is_active: form.is_active ? 1 : 0,
            });
        } catch (err) {
            setError(
                err?.message || "Unable to save academic year."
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
                    {isEdit ? "Edit Academic Year" : "Add Academic Year"}
                </DialogTitle>

                <DialogContent>
                    <Stack spacing={2.5} sx={{ pt: 1 }}>
                        {error && (
                            <Alert severity="error">
                                {error}
                            </Alert>
                        )}

                        <TextField
                            label="Academic Year"
                            placeholder="2026-2027"
                            value={form.name}
                            onChange={(e) =>
                                handleChange("name", e.target.value)
                            }
                            fullWidth
                            required
                            disabled={loading}
                            inputProps={{ maxLength: 20 }}
                        />

                        <TextField
                            label="Start Date"
                            type="date"
                            value={form.start_date}
                            onChange={(e) =>
                                handleChange("start_date", e.target.value)
                            }
                            fullWidth
                            required
                            disabled={loading}
                            slotProps={{
                                inputLabel: { shrink: true },
                            }}
                        />

                        <TextField
                            label="End Date"
                            type="date"
                            value={form.end_date}
                            onChange={(e) =>
                                handleChange("end_date", e.target.value)
                            }
                            fullWidth
                            required
                            disabled={loading}
                            slotProps={{
                                inputLabel: { shrink: true },
                            }}
                        />

                        <FormControlLabel
                            control={
                                <Switch
                                    checked={form.is_current}
                                    onChange={(e) =>
                                        handleChange(
                                            "is_current",
                                            e.target.checked
                                        )
                                    }
                                    disabled={loading || !form.is_active}
                                />
                            }
                            label="Set as current academic year"
                        />

                        <FormControlLabel
                            control={
                                <Switch
                                    checked={form.is_active}
                                    onChange={(e) =>
                                        handleChange(
                                            "is_active",
                                            e.target.checked
                                        )
                                    }
                                    disabled={loading}
                                />
                            }
                            label="Active academic year"
                        />
                    </Stack>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                    <Button
                        onClick={onClose}
                        disabled={loading}
                        color="inherit"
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
                                ? "Update Academic Year"
                                : "Create Academic Year"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
