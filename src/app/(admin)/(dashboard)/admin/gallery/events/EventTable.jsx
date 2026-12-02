
"use client";

import {
    Avatar,
    Box,
    Chip,
    IconButton,
    Paper,
    Stack,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    Tooltip,
    Typography,
} from "@mui/material";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
    faCalendarDays,
    faStar,
    faPen,
    faTrash,
    faImages,
    faEye,
} from "@fortawesome/free-solid-svg-icons";

// =====================================
// IMAGE URL
// =====================================

const UPLOAD_BASE_URL = "https://fmtcpallimukku.ac.in/";

const getImageUrl = (path) => {
    if (!path) return "";

    if (
        path.startsWith("http://") ||
        path.startsWith("https://")
    ) {
        return path;
    }

    return `${UPLOAD_BASE_URL}${path.replace(/^\/+/, "")}`;
};

// =====================================
// HELPERS
// =====================================

const isEnabled = (value) =>
    value === true || Number(value) === 1;

const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(
        `${String(date).slice(0, 10)}T00:00:00`
    );

    if (Number.isNaN(parsed.getTime())) {
        return "—";
    }

    return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

// =====================================
// EVENT TABLE
// =====================================

export default function EventTable({
    events = [],
    loading = false,
    page = 0,
    rowsPerPage = 10,
    total = 0,
    onPageChange,
    onRowsPerPageChange,
    onEdit,
    onDelete,
    onStatusChange,
    onFeaturedChange,
    onManagePhotos,
    onView,
}) {
    return (
        <Paper
            variant="outlined"
            sx={{ borderRadius: 2 }}
        >
            <TableContainer>
                <Table sx={{ minWidth: 1050 }}>

                    {/* TABLE HEADER */}

                    <TableHead>
                        <TableRow>
                            <TableCell>Event</TableCell>
                            <TableCell>Academic Year</TableCell>
                            <TableCell>Category</TableCell>
                            <TableCell>Organizer</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell align="center">
                                Featured
                            </TableCell>
                            <TableCell align="center">
                                Published
                            </TableCell>
                            <TableCell align="right">
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    {/* TABLE BODY */}

                    <TableBody>

                        {/* EMPTY STATE */}

                        {!loading && events.length === 0 && (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    align="center"
                                >
                                    <Box sx={{ py: 5 }}>
                                        <Typography
                                            variant="body1"
                                            fontWeight={600}
                                        >
                                            No events found
                                        </Typography>

                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ mt: 0.5 }}
                                        >
                                            Create your first gallery event.
                                        </Typography>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        )}

                        {/* LOADING STATE */}

                        {loading && (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    align="center"
                                >
                                    <Typography
                                        color="text.secondary"
                                        sx={{ py: 4 }}
                                    >
                                        Loading events...
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        )}

                        {/* EVENT ROWS */}

                        {!loading && events.map((event) => {
                            const published = isEnabled(
                                event.is_published
                            );

                            const featured = isEnabled(
                                event.is_featured
                            );

                            const imageUrl = getImageUrl(
                                event.cover_image
                            );

                            return (
                                <TableRow
                                    key={event.id}
                                    hover
                                >

                                    {/* EVENT DETAILS */}

                                    <TableCell>
                                        <Stack
                                            direction="row"
                                            spacing={1.5}
                                            sx={{
                                                minWidth: 240,
                                                alignItems: "center",
                                            }}
                                        >
                                            <Avatar
                                                variant="rounded"
                                                src={imageUrl || undefined}
                                                alt={event.title || "Event"}
                                                sx={{
                                                    width: 64,
                                                    height: 48,
                                                    bgcolor: "action.selected",
                                                    borderRadius: 1.5,
                                                }}
                                            >
                                                <FontAwesomeIcon
                                                    icon={faCalendarDays}
                                                />
                                            </Avatar>

                                            <Box sx={{ minWidth: 0 }}>
                                                <Typography
                                                    variant="body2"
                                                    fontWeight={600}
                                                    sx={{
                                                        maxWidth: 210,
                                                        overflow: "hidden",
                                                        textOverflow: "ellipsis",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    {event.title}
                                                </Typography>

                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                >
                                                    {event.venue || "No venue"}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    </TableCell>

                                    {/* ACADEMIC YEAR */}

                                    <TableCell>
                                        <Typography variant="body2">
                                            {event.academic_year_name || "—"}
                                        </Typography>
                                    </TableCell>

                                    {/* CATEGORY */}

                                    <TableCell>
                                        <Typography variant="body2">
                                            {event.category_name || "—"}
                                        </Typography>
                                    </TableCell>

                                    {/* ORGANIZER */}

                                    <TableCell>
                                        <Typography variant="body2">
                                            {event.organizer_name || "—"}
                                        </Typography>
                                    </TableCell>

                                    {/* DATE */}

                                    <TableCell>
                                        <Typography
                                            variant="body2"
                                            sx={{ whiteSpace: "nowrap" }}
                                        >
                                            {formatDate(event.event_date)}
                                        </Typography>
                                    </TableCell>

                                    {/* FEATURED */}

                                    <TableCell align="center">
                                        <Tooltip
                                            title={
                                                featured
                                                    ? "Remove from featured"
                                                    : "Mark as featured"
                                            }
                                        >
                                            <span>
                                                <IconButton
                                                    size="small"
                                                    color={
                                                        featured
                                                            ? "warning"
                                                            : "default"
                                                    }
                                                    disabled={loading}
                                                    aria-label={
                                                        featured
                                                            ? `Remove ${event.title} from featured`
                                                            : `Feature ${event.title}`
                                                    }
                                                    onClick={() =>
                                                        onFeaturedChange?.(
                                                            event,
                                                            !featured
                                                        )
                                                    }
                                                >
                                                    <FontAwesomeIcon
                                                        icon={faStar}
                                                    />
                                                </IconButton>
                                            </span>
                                        </Tooltip>
                                    </TableCell>

                                    {/* PUBLISHED STATUS */}

                                    <TableCell align="center">
                                        <Stack
                                            direction="row"
                                            sx={{
                                                justifyContent: "center",
                                                alignItems: "center",
                                            }}
                                            spacing={0.5}
                                        >
                                            <Switch
                                                size="small"
                                                checked={published}
                                                disabled={loading}
                                                inputProps={{
                                                    "aria-label": `Publish ${event.title}`,
                                                }}
                                                onChange={(e) =>
                                                    onStatusChange?.(
                                                        event,
                                                        e.target.checked
                                                    )
                                                }
                                            />

                                            <Chip
                                                size="small"
                                                label={
                                                    published
                                                        ? "Published"
                                                        : "Draft"
                                                }
                                                color={
                                                    published
                                                        ? "success"
                                                        : "default"
                                                }
                                                variant="outlined"
                                            />
                                        </Stack>
                                    </TableCell>

                                    {/* ACTIONS */}

                                    <TableCell align="right">
                                        <Stack
                                            direction="row"
                                            justifyContent="flex-end"
                                            spacing={0.25}
                                        >

                                            {/* MANAGE PHOTOS */}

                                            <Tooltip title="Manage photos">
                                                <IconButton
                                                    size="small"
                                                    color="primary"
                                                    disabled={loading}
                                                    aria-label={`Manage photos for ${event.title}`}
                                                    onClick={() =>
                                                        onManagePhotos?.(event)
                                                    }
                                                >
                                                    <FontAwesomeIcon
                                                        icon={faImages}
                                                        size="xs"
                                                    />
                                                </IconButton>
                                            </Tooltip>

                                            {/* VIEW EVENT */}

                                            <Tooltip title="View event">
                                                <IconButton
                                                    size="small"
                                                    disabled={loading}
                                                    aria-label={`View ${event.title}`}
                                                    onClick={() =>
                                                        onView?.(event)
                                                    }
                                                >
                                                    <FontAwesomeIcon
                                                        icon={faEye}
                                                        size="xs"
                                                    />
                                                </IconButton>
                                            </Tooltip>

                                            {/* EDIT EVENT */}

                                            <Tooltip title="Edit event">
                                                <IconButton
                                                    size="small"
                                                    disabled={loading}
                                                    aria-label={`Edit ${event.title}`}
                                                    onClick={() =>
                                                        onEdit?.(event)
                                                    }
                                                >
                                                    <FontAwesomeIcon
                                                        icon={faPen}
                                                        size="xs"
                                                    />
                                                </IconButton>
                                            </Tooltip>

                                            {/* DELETE EVENT */}

                                            <Tooltip title="Delete event">
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    disabled={loading}
                                                    aria-label={`Delete ${event.title}`}
                                                    onClick={() =>
                                                        onDelete?.(event)
                                                    }
                                                >
                                                    <FontAwesomeIcon
                                                        icon={faTrash}
                                                        size="xs"
                                                    />
                                                </IconButton>
                                            </Tooltip>

                                        </Stack>
                                    </TableCell>

                                </TableRow>
                            );
                        })}

                    </TableBody>
                </Table>
            </TableContainer>

            {/* PAGINATION */}

            <TablePagination
                component="div"
                count={total}
                page={page}
                onPageChange={(_, nextPage) =>
                    onPageChange?.(nextPage)
                }
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(event) =>
                    onRowsPerPageChange?.(
                        Number(event.target.value)
                    )
                }
                rowsPerPageOptions={[5, 10, 25, 50]}
            />

        </Paper>
    );
}
