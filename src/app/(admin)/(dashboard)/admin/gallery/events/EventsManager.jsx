
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CircularProgress,
    FormControl,
    Grid,
    InputAdornment,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
    faPlus,
    faCalendarDays,
    faCheckCircle,
    faFileCircleCheck,
    faSearch,
} from "@fortawesome/free-solid-svg-icons";

import {
    getEvents,
    addEvent,
    updateEvent,
    deleteEvent,
    updateEventStatus,
    updateEventFeatured,
} from "./eventApi";

import { getAcademicYears } from "../academic-years/academicYearApi";
import { getCategories } from "../categories/categoryApi";
import { getOrganizers } from "../organizers/organizerApi";

import EventDialog from "./EventDialog";
import EventTable from "./EventTable";
import ConfirmDialog from "../academic-years/ConfirmDialog";

export default function EventsManager({ csrfToken }) {
    const router = useRouter();

    const [events, setEvents] = useState([]);
    const [total, setTotal] = useState(0);

    const [academicYears, setAcademicYears] = useState([]);
    const [categories, setCategories] = useState([]);
    const [organizers, setOrganizers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmLoading, setConfirmLoading] = useState(false);
    const [confirmAction, setConfirmAction] = useState(null);
    const [confirmMessage, setConfirmMessage] = useState("");

    // Load dropdown data
    const loadDropdownData = useCallback(async () => {
        try {
            const [
                yearResult,
                categoryResult,
                organizerResult,
            ] = await Promise.all([
                getAcademicYears(),
                getCategories(),
                getOrganizers(),
            ]);

            setAcademicYears(yearResult.data?.years || []);
            setCategories(categoryResult.data?.categories || []);
            setOrganizers(organizerResult.data?.organizers || []);
        } catch (err) {
            setError(
                err.message || "Unable to load event dropdown information."
            );
        }
    }, []);

    // Load events

    const loadEvents = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await getEvents({
                page: page + 1,
                per_page: rowsPerPage,
                search,
                status: statusFilter === "all" ? "" : statusFilter,
            });

            setEvents(result.events || []);
            setTotal(Number(result.total) || 0);

        } catch (err) {
            setError(err.message || "Unable to load events.");
            setEvents([]);
            setTotal(0);
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage, search, statusFilter]);

    useEffect(() => {
        loadDropdownData();
    }, [loadDropdownData]);

    useEffect(() => {
        loadEvents();
    }, [loadEvents]);

    // Summary counts for the currently loaded page
    const publishedCount = events.filter(
        (event) =>
            event.is_published === true ||
            Number(event.is_published) === 1
    ).length;

    const featuredCount = events.filter(
        (event) =>
            event.is_featured === true ||
            Number(event.is_featured) === 1
    ).length;

    // Add event
    const handleAdd = () => {
        setSelectedEvent(null);
        setDialogOpen(true);
    };

    // Edit event
    const handleEdit = (event) => {
        setSelectedEvent(event);
        setDialogOpen(true);
    };

    // Save event
    const handleSave = async (formData) => {
        setSaving(true);
        setError("");
        setSuccess("");

        try {
            if (selectedEvent) {
                await updateEvent(
                    {
                        id: selectedEvent.id,
                        ...formData,
                    },
                    csrfToken
                );

                setSuccess("Event updated successfully.");
            } else {
                await addEvent(formData, csrfToken);
                setSuccess("Event created successfully.");
            }

            setDialogOpen(false);
            setSelectedEvent(null);

            await loadEvents();
        } catch (err) {
            setError(err.message || "Unable to save event.");
            throw err;
        } finally {
            setSaving(false);
        }
    };

    // Delete event confirmation
    const handleDelete = (event) => {
        setConfirmAction({
            type: "delete",
            event,
        });

        setConfirmMessage(
            `Are you sure you want to delete "${event.title}"? This will also remove its gallery photos.`
        );

        setConfirmOpen(true);
    };

    // Publication status confirmation
    const handleStatusChange = (event, isPublished) => {
        setConfirmAction({
            type: "status",
            event,
            value: isPublished,
        });

        setConfirmMessage(
            `Are you sure you want to ${isPublished ? "publish" : "unpublish"
            } "${event.title}"?`
        );

        setConfirmOpen(true);
    };

    // Featured status confirmation
    const handleFeaturedChange = (event, isFeatured) => {
        setConfirmAction({
            type: "featured",
            event,
            value: isFeatured,
        });

        setConfirmMessage(
            `Are you sure you want to ${isFeatured ? "feature" : "remove from featured"
            } "${event.title}"?`
        );

        setConfirmOpen(true);
    };

    // Execute confirmed action
    const handleConfirm = async () => {
        if (!confirmAction) return;

        setConfirmLoading(true);
        setError("");
        setSuccess("");

        try {
            const { type, event, value } = confirmAction;

            if (type === "delete") {
                await deleteEvent(event.id, csrfToken);
                setSuccess("Event deleted successfully.");
            }

            if (type === "status") {
                await updateEventStatus(
                    event.id,
                    value,
                    csrfToken
                );

                setSuccess(
                    `Event ${value ? "published" : "unpublished"} successfully.`
                );
            }

            if (type === "featured") {
                await updateEventFeatured(
                    event.id,
                    value,
                    csrfToken
                );

                setSuccess(
                    `Event ${value ? "marked as featured" : "removed from featured"} successfully.`
                );
            }

            setConfirmOpen(false);
            setConfirmAction(null);

            await loadEvents();
        } catch (err) {
            setError(err.message || "Operation failed.");
        } finally {
            setConfirmLoading(false);
        }
    };

    const handleSearchChange = (event) => {
        setSearch(event.target.value);
        setPage(0);
    };

    const handleStatusFilter = (event) => {
        setStatusFilter(event.target.value);
        setPage(0);
    };

    return (
        <Box>
            {/* Header */}
            <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                    justifyContent: "space-between",
                    alignItems: { xs: "stretch", sm: "center" },
                    mb: 3
                }}
            >
                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        Gallery Events
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                    >
                        Manage events, publications and gallery photos.
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<FontAwesomeIcon icon={faPlus} />}
                    onClick={handleAdd}
                >
                    Add Event
                </Button>
            </Stack>

            {/* Notifications */}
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

            {/* Summary cards */}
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
                                    <FontAwesomeIcon icon={faCalendarDays} />
                                </Box>

                                <Box>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Total Events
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
                                        Published on This Page
                                    </Typography>

                                    <Typography variant="h5" fontWeight={700}>
                                        {publishedCount}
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
                                    <FontAwesomeIcon icon={faFileCircleCheck} />
                                </Box>

                                <Box>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Featured on This Page
                                    </Typography>

                                    <Typography variant="h5" fontWeight={700}>
                                        {featuredCount}
                                    </Typography>
                                </Box>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Search and filters */}
            <Card variant="outlined" sx={{ mb: 2 }}>
                <CardContent>
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 12, md: 8 }}>
                            <TextField
                                fullWidth
                                size="small"
                                placeholder="Search event, venue, category or organizer..."
                                value={search}
                                onChange={handleSearchChange}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <FontAwesomeIcon
                                                    icon={faSearch}
                                                />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                        </Grid>

                        <Grid size={{ xs: 12, md: 4 }}>
                            <FormControl fullWidth size="small">
                                <InputLabel id="event-status-filter">
                                    Publication Status
                                </InputLabel>

                                <Select
                                    labelId="event-status-filter"
                                    value={statusFilter}
                                    label="Publication Status"
                                    onChange={handleStatusFilter}
                                >
                                    <MenuItem value="all">
                                        All Events
                                    </MenuItem>

                                    <MenuItem value="published">
                                        Published
                                    </MenuItem>

                                    <MenuItem value="draft">
                                        Draft
                                    </MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* Event table */}
            {loading && events.length === 0 ? (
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
                <EventTable
                    events={events}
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
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                    onFeaturedChange={handleFeaturedChange}
                    onManagePhotos={(event) =>
                        router.push(`/admin/gallery/events/${event.id}`)
                    }
                    onView={(event) =>
                        router.push(`/admin/gallery/events/${event.id}`)
                    }
                />
            )}

            {/* Add / Edit dialog */}
            <EventDialog
                open={dialogOpen}
                event={selectedEvent}
                academicYears={academicYears}
                categories={categories}
                organizers={organizers}
                loading={saving}
                onClose={() => {
                    if (!saving) {
                        setDialogOpen(false);
                        setSelectedEvent(null);
                    }
                }}
                onSubmit={handleSave}
            />

            {/* Confirmation dialog */}
            <ConfirmDialog
                open={confirmOpen}
                title={
                    confirmAction?.type === "delete"
                        ? "Delete Event"
                        : confirmAction?.type === "status"
                            ? "Change Publication Status"
                            : "Change Featured Status"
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
