
"use client";

import {
    Box,
    Chip,
    IconButton,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Paper,
    Typography,
} from "@mui/material";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faPen,
    faTrash,
    faStar,
    faCalendarCheck,
} from "@fortawesome/free-solid-svg-icons";

function formatDate(date) {
    if (!date) return "—";

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

export default function AcademicYearTable({
    years = [],
    onEdit,
    onDelete,
    onStatusChange,
    onSetCurrent,
    actionLoadingId = null,
}) {
    if (!years.length) {
        return (
            <Paper
                variant="outlined"
                sx={{
                    p: 5,
                    textAlign: "center",
                    borderRadius: 3,
                }}
            >
                <Typography variant="h6" gutterBottom>
                    No academic years found
                </Typography>

                <Typography color="text.secondary" variant="body2">
                    Add an academic year to get started.
                </Typography>
            </Paper>
        );
    }

    return (
        <TableContainer
            component={Paper}
            variant="outlined"
            sx={{ borderRadius: 3 }}
        >
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell>Academic Year</TableCell>
                        <TableCell>Duration</TableCell>
                        <TableCell align="center">Events</TableCell>
                        <TableCell align="center">Current</TableCell>
                        <TableCell align="center">Active</TableCell>
                        <TableCell align="right">Actions</TableCell>
                    </TableRow>
                </TableHead>

                <TableBody>
                    {years.map((year) => {
                        const busy = actionLoadingId === year.id;

                        return (
                            <TableRow
                                key={year.id}
                                hover
                            >
                                <TableCell>
                                    <Box>
                                        <Typography fontWeight={600}>
                                            {year.name}
                                        </Typography>

                                        {Boolean(year.is_current) && (
                                            <Chip
                                                size="small"
                                                color="success"
                                                label="Current year"
                                                sx={{ mt: 0.5 }}
                                            />
                                        )}
                                    </Box>
                                </TableCell>

                                <TableCell>
                                    <Typography variant="body2">
                                        {formatDate(year.start_date)}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        to {formatDate(year.end_date)}
                                    </Typography>
                                </TableCell>

                                <TableCell align="center">
                                    {year.event_count ?? 0}
                                </TableCell>

                                <TableCell align="center">
                                    {Boolean(year.is_current) ? (
                                        <Tooltip title="Current academic year">
                                            <FontAwesomeIcon
                                                icon={faCalendarCheck}
                                                color="#2e7d32"
                                            />
                                        </Tooltip>
                                    ) : (
                                        <Tooltip title="Set as current">
                                            <IconButton
                                                size="small"
                                                onClick={() =>
                                                    onSetCurrent?.(year)
                                                }
                                                disabled={busy || !year.is_active}
                                                aria-label={`Set ${year.name} as current`}
                                            >
                                                <FontAwesomeIcon
                                                    icon={faStar}
                                                />
                                            </IconButton>
                                        </Tooltip>
                                    )}
                                </TableCell>

                                <TableCell align="center">
                                    <Switch
                                        size="small"
                                        checked={Boolean(year.is_active)}
                                        onChange={(event) =>
                                            onStatusChange?.(
                                                year,
                                                event.target.checked
                                            )
                                        }
                                        disabled={busy || Boolean(year.is_current)}
                                        slotProps={{
                                            input: {
                                                "aria-label": `Toggle ${year.name}`,
                                            }
                                        }}
                                    />
                                </TableCell>

                                <TableCell align="right">
                                    <Tooltip title="Edit">
                                        <IconButton
                                            size="small"
                                            onClick={() => onEdit?.(year)}
                                            disabled={busy}
                                            aria-label={`Edit ${year.name}`}
                                        >
                                            <FontAwesomeIcon icon={faPen} />
                                        </IconButton>
                                    </Tooltip>

                                    <Tooltip title="Delete">
                                        <IconButton
                                            size="small"
                                            color="error"
                                            onClick={() => onDelete?.(year)}
                                            disabled={
                                                busy ||
                                                Boolean(year.is_current) ||
                                                Number(year.event_count) > 0
                                            }
                                            aria-label={`Delete ${year.name}`}
                                        >
                                            <FontAwesomeIcon icon={faTrash} />
                                        </IconButton>
                                    </Tooltip>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </TableContainer>
    );
}
