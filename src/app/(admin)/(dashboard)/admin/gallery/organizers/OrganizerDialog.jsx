
"use client";

import { useEffect, useState } from "react";

import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
} from "@mui/material";

const ORGANIZER_TYPES = [
    { value: "department", label: "Department" },
    { value: "club", label: "Club" },
    { value: "association", label: "Association" },
    { value: "committee", label: "Committee" },
    { value: "other", label: "Other" },
];

const INITIAL_FORM = {
    name: "",
    organizer_type: "other",
    description: "",
    sort_order: 0,
};

export default function OrganizerDialog({
    open,
    organizer = null,
    loading = false,
    onClose,
    onSubmit,
}) {
    const [form, setForm] = useState(INITIAL_FORM);
    const [error, setError] = useState("");

    const isEditing = Boolean(organizer);

    useEffect(() => {
        if (open) {
            setForm(
                organizer
                    ? {
                        name: organizer.name || "",
                        organizer_type: organizer.organizer_type || "other",
                        description: organizer.description || "",
                        sort_order: organizer.sort_order ?? 0,
                    }
                    : INITIAL_FORM
            );

            setError("");
        }
    }, [open, organizer]);

    const handleChange = (field) => (event) => {
        setForm((previous) => ({
            ...previous,
            [field]: event.target.value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        const name = form.name.trim();
        const sortOrder = Number(form.sort_order);

        if (!name) {
            setError("Please enter the organizer name.");
            return;
        }

        if (name.length > 180) {
            setError("Organizer name cannot exceed 180 characters.");
            return;
        }

        if (!ORGANIZER_TYPES.some(
            (type) => type.value === form.organizer_type
        )) {
            setError("Please select a valid organizer type.");
            return;
        }

        if (!Number.isInteger(sortOrder) || sortOrder < 0) {
            setError("Display order must be a non-negative integer.");
            return;
        }

        await onSubmit({
            ...form,
            name,
            description: form.description.trim(),
            sort_order: sortOrder,
        });
    };

    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : onClose}
            fullWidth
            maxWidth="sm"
        >
            <DialogTitle>
                {isEditing ? "Edit Organizer" : "Add Organizer"}
            </DialogTitle>

            <form onSubmit={handleSubmit}>
                <DialogContent>
                    <Stack spacing={2.5} sx={{ pt: 1 }}>
                        {error && (
                            <Alert severity="error">
                                {error}
                            </Alert>
                        )}

                        <TextField
                            label="Organizer Name"
                            value={form.name}
                            onChange={handleChange("name")}
                            fullWidth
                            required
                            autoFocus
                            inputProps={{ maxLength: 180 }}
                            placeholder="e.g. Computer Science Department"
                        />

                        <FormControl fullWidth required>
                            <InputLabel id="organizer-type-label">
                                Organizer Type
                            </InputLabel>

                            <Select
                                labelId="organizer-type-label"
                                value={form.organizer_type}
                                label="Organizer Type"
                                onChange={handleChange("organizer_type")}
                            >
                                {ORGANIZER_TYPES.map((type) => (
                                    <MenuItem
                                        key={type.value}
                                        value={type.value}
                                    >
                                        {type.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <TextField
                            label="Description"
                            value={form.description}
                            onChange={handleChange("description")}
                            fullWidth
                            multiline
                            minRows={3}
                            placeholder="Brief description of this organizer"
                        />

                        <TextField
                            label="Display Order"
                            type="number"
                            value={form.sort_order}
                            onChange={handleChange("sort_order")}
                            fullWidth
                            slotProps={{
                                htmlInput: {
                                    min: 0,
                                    step: 1,
                                },
                            }}
                            helperText="Lower numbers appear first."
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
                            : isEditing
                                ? "Update Organizer"
                                : "Add Organizer"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}