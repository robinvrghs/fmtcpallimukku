
"use client";

import { useState, useEffect } from "react";

import {
    Alert,
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    FormControlLabel,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

const INITIAL_FORM = {
    title: "",
    academic_year_id: "",
    category_id: "",
    organizer_id: "",
    description: "",
    event_date: "",
    venue: "",
    is_featured: false,
    is_published: false,
};

const getImageUrl = (path) => {
    if (!path) return "";

    if (
        path.startsWith("http://") ||
        path.startsWith("https://")
    ) {
        return path;
    }

    return `/${path.replace(/^\/+/, "")}`;
};

export default function EventDialog({
    open,
    event = null,
    academicYears = [],
    categories = [],
    organizers = [],
    loading = false,
    onClose,
    onSubmit,
}) {
    const [form, setForm] = useState(INITIAL_FORM);

    const [coverImage, setCoverImage] = useState(null);
    const [removeCover, setRemoveCover] = useState(false);
    const [previewUrl, setPreviewUrl] = useState("");
    const [error, setError] = useState("");

    const isEditing = Boolean(event);

    const existingCover =
        event?.cover_image && !removeCover
            ? getImageUrl(event.cover_image)
            : "";

    // =====================================
    // INITIALIZE FORM
    // =====================================

    useEffect(() => {
        if (!open) return;

        setForm(
            event
                ? {
                    title: event.title || "",
                    academic_year_id:
                        event.academic_year_id ?? "",
                    category_id:
                        event.category_id ?? "",
                    organizer_id:
                        event.organizer_id ?? "",
                    description:
                        event.description || "",
                    event_date: event.event_date
                        ? String(event.event_date).slice(0, 10)
                        : "",
                    venue: event.venue || "",
                    is_featured:
                        event.is_featured === true ||
                        Number(event.is_featured) === 1,
                    is_published:
                        event.is_published === true ||
                        Number(event.is_published) === 1,
                }
                : { ...INITIAL_FORM }
        );

        setCoverImage(null);
        setRemoveCover(false);
        setError("");
    }, [open, event]);

    // =====================================
    // COVER IMAGE PREVIEW
    // =====================================

    useEffect(() => {
        if (!coverImage) {
            setPreviewUrl(existingCover);
            return;
        }

        const objectUrl = URL.createObjectURL(coverImage);

        setPreviewUrl(objectUrl);

        return () => {
            URL.revokeObjectURL(objectUrl);
        };
    }, [coverImage, existingCover]);

    // =====================================
    // FORM HANDLERS
    // =====================================

    const handleChange = (field) => (event) => {
        setForm((previous) => ({
            ...previous,
            [field]: event.target.value,
        }));
    };

    const handleCheckbox = (field) => (event) => {
        setForm((previous) => ({
            ...previous,
            [field]: event.target.checked,
        }));
    };

    // =====================================
    // COVER IMAGE HANDLER
    // =====================================

    const handleCoverChange = (event) => {
        const file = event.target.files?.[0] || null;

        setError("");

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setError(
                "Please select a JPEG, PNG or WebP image."
            );

            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError(
                "Cover image must be smaller than 5 MB."
            );

            event.target.value = "";
            return;
        }

        setCoverImage(file);
        setRemoveCover(false);
    };

    // =====================================
    // SUBMIT FORM
    // =====================================

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        const title = form.title.trim();

        if (!title) {
            setError("Please enter the event title.");
            return;
        }

        if (title.length > 255) {
            setError(
                "Event title cannot exceed 255 characters."
            );
            return;
        }

        if (!form.academic_year_id) {
            setError("Please select an academic year.");
            return;
        }

        const formData = {
            ...form,

            title,

            academic_year_id: Number(
                form.academic_year_id
            ),

            category_id: form.category_id
                ? Number(form.category_id)
                : "",

            organizer_id: form.organizer_id
                ? Number(form.organizer_id)
                : "",

            event_date: form.event_date || "",

            venue: form.venue.trim(),

            description: form.description.trim(),

            is_featured: form.is_featured ? 1 : 0,

            is_published: form.is_published ? 1 : 0,

            cover_image: coverImage,

            remove_cover: removeCover ? 1 : 0,
        };

        try {
            await onSubmit(formData);
        } catch (err) {
            setError(
                err.message || "Unable to save event."
            );
        }
    };

    // =====================================
    // RENDER
    // =====================================

    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : onClose}
            fullWidth
            maxWidth="md"
        >
            <DialogTitle>
                {isEditing
                    ? "Edit Event"
                    : "Add Gallery Event"}
            </DialogTitle>

            <form onSubmit={handleSubmit}>
                <DialogContent>
                    <Stack spacing={3} sx={{ pt: 1 }}>

                        {error && (
                            <Alert
                                severity="error"
                                onClose={() => setError("")}
                            >
                                {error}
                            </Alert>
                        )}

                        {/* Basic Information */}

                        <Typography
                            variant="subtitle2"
                            fontWeight={700}
                        >
                            Basic Information
                        </Typography>

                        <TextField
                            label="Event Title"
                            value={form.title}
                            onChange={handleChange("title")}
                            fullWidth
                            required
                            autoFocus
                            disabled={loading}
                            slotProps={{
                                htmlInput: {
                                    maxLength: 255,
                                },
                            }}
                        />

                        <Grid container spacing={2}>

                            {/* Academic Year */}

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <FormControl
                                    fullWidth
                                    required
                                >
                                    <InputLabel id="event-year-label">
                                        Academic Year
                                    </InputLabel>

                                    <Select
                                        labelId="event-year-label"
                                        value={String(
                                            form.academic_year_id
                                        )}
                                        label="Academic Year"
                                        onChange={handleChange(
                                            "academic_year_id"
                                        )}
                                        disabled={loading}
                                    >
                                        {academicYears.map((year) => (
                                            <MenuItem
                                                key={year.id}
                                                value={String(year.id)}
                                                disabled={
                                                    Number(year.is_active) === 0
                                                }
                                            >
                                                {year.name}

                                                {Number(year.is_current) === 1
                                                    ? " (Current)"
                                                    : ""}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Event Date */}

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    label="Event Date"
                                    type="date"
                                    value={form.event_date}
                                    onChange={handleChange("event_date")}
                                    fullWidth
                                    disabled={loading}
                                    slotProps={{
                                        inputLabel: {
                                            shrink: true,
                                        },
                                    }}
                                />
                            </Grid>

                            {/* Category */}

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <FormControl fullWidth>
                                    <InputLabel id="event-category-label">
                                        Category
                                    </InputLabel>

                                    <Select
                                        labelId="event-category-label"
                                        value={String(form.category_id)}
                                        label="Category"
                                        onChange={handleChange("category_id")}
                                        disabled={loading}
                                    >
                                        <MenuItem value="">
                                            <em>None</em>
                                        </MenuItem>

                                        {categories.map((category) => (
                                            <MenuItem
                                                key={category.id}
                                                value={String(category.id)}
                                                disabled={
                                                    Number(category.is_active) === 0
                                                }
                                            >
                                                {category.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Organizer */}

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <FormControl fullWidth>
                                    <InputLabel id="event-organizer-label">
                                        Organizer
                                    </InputLabel>

                                    <Select
                                        labelId="event-organizer-label"
                                        value={String(form.organizer_id)}
                                        label="Organizer"
                                        onChange={handleChange("organizer_id")}
                                        disabled={loading}
                                    >
                                        <MenuItem value="">
                                            <em>None</em>
                                        </MenuItem>

                                        {organizers.map((organizer) => (
                                            <MenuItem
                                                key={organizer.id}
                                                value={String(organizer.id)}
                                                disabled={
                                                    Number(organizer.is_active) === 0
                                                }
                                            >
                                                {organizer.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                        </Grid>

                        {/* Venue */}

                        <TextField
                            label="Venue"
                            value={form.venue}
                            onChange={handleChange("venue")}
                            fullWidth
                            disabled={loading}
                            placeholder="e.g. College Auditorium"
                        />

                        {/* Description */}

                        <TextField
                            label="Event Description"
                            value={form.description}
                            onChange={handleChange("description")}
                            fullWidth
                            multiline
                            minRows={4}
                            disabled={loading}
                            placeholder="Describe the event..."
                        />

                        {/* Cover Image */}

                        <Box>
                            <Typography
                                variant="subtitle2"
                                fontWeight={700}
                                sx={{ mb: 1.5 }}
                            >
                                Cover Image
                            </Typography>

                            {previewUrl && (
                                <Box
                                    component="img"
                                    src={previewUrl}
                                    alt="Event cover preview"
                                    sx={{
                                        display: "block",
                                        width: "100%",
                                        maxWidth: 420,
                                        maxHeight: 220,
                                        objectFit: "cover",
                                        borderRadius: 2,
                                        mb: 1.5,
                                    }}
                                />
                            )}

                            <Button
                                component="label"
                                variant="outlined"
                                disabled={loading}
                            >
                                {coverImage
                                    ? "Choose Another Image"
                                    : "Upload Cover Image"}

                                <input
                                    hidden
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleCoverChange}
                                />
                            </Button>

                            <Typography
                                variant="caption"
                                display="block"
                                color="text.secondary"
                                sx={{ mt: 1 }}
                            >
                                JPEG, PNG or WebP. Maximum size: 5 MB.
                            </Typography>

                            {event?.cover_image && !coverImage && (
                                <FormControlLabel
                                    sx={{
                                        mt: 1,
                                        display: "flex",
                                    }}
                                    control={
                                        <Checkbox
                                            checked={removeCover}
                                            disabled={loading}
                                            onChange={(e) =>
                                                setRemoveCover(
                                                    e.target.checked
                                                )
                                            }
                                        />
                                    }
                                    label="Remove existing cover image"
                                />
                            )}
                        </Box>

                        {/* Publishing Options */}

                        <Box>
                            <Typography
                                variant="subtitle2"
                                fontWeight={700}
                                sx={{ mb: 1 }}
                            >
                                Publishing Options
                            </Typography>

                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={form.is_featured}
                                        onChange={handleCheckbox("is_featured")}
                                        disabled={loading}
                                    />
                                }
                                label="Mark as featured event"
                            />

                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={form.is_published}
                                        onChange={handleCheckbox("is_published")}
                                        disabled={loading}
                                    />
                                }
                                label="Publish event"
                            />
                        </Box>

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
                                ? "Update Event"
                                : "Create Event"}
                    </Button>

                </DialogActions>
            </form>
        </Dialog>
    );
}
