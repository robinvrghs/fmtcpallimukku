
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
    faBuilding,
    faUsers,
    faUserGroup,
    faSitemap,
    faEllipsis,
    faPen,
    faTrash,
    faCalendarDays,
} from "@fortawesome/free-solid-svg-icons";

const TYPE_CONFIG = {
    department: {
        label: "Department",
        icon: faBuilding,
    },
    club: {
        label: "Club",
        icon: faUsers,
    },
    association: {
        label: "Association",
        icon: faUserGroup,
    },
    committee: {
        label: "Committee",
        icon: faSitemap,
    },
    other: {
        label: "Other",
        icon: faEllipsis,
    },
};

const isEnabled = (value) =>
    value === true || Number(value) === 1;

export default function OrganizerTable({
    organizers = [],
    loading = false,
    page = 0,
    rowsPerPage = 10,
    total = 0,
    onPageChange,
    onRowsPerPageChange,
    onEdit,
    onDelete,
    onStatusChange,
}) {
    return (
        <Paper variant="outlined" sx={{ borderRadius: 2 }}>
            <TableContainer>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Organizer</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Description</TableCell>
                            <TableCell align="center">Events</TableCell>
                            <TableCell align="center">Order</TableCell>
                            <TableCell align="center">Status</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {!loading && organizers.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={7} align="center">
                                    <Box sx={{ py: 5 }}>
                                        <Typography
                                            variant="body1"
                                            fontWeight={600}
                                        >
                                            No organizers found
                                        </Typography>

                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ mt: 0.5 }}
                                        >
                                            Add an organizer to get started.
                                        </Typography>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        )}

                        {loading && (
                            <TableRow>
                                <TableCell colSpan={7} align="center">
                                    <Typography
                                        color="text.secondary"
                                        sx={{ py: 4 }}
                                    >
                                        Loading organizers...
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        )}

                        {!loading && organizers.map((organizer) => {
                            const type =
                                TYPE_CONFIG[organizer.organizer_type] ||
                                TYPE_CONFIG.other;

                            const active = isEnabled(organizer.is_active);
                            const eventCount =
                                Number(organizer.event_count) || 0;

                            return (
                                <TableRow
                                    key={organizer.id}
                                    hover
                                >
                                    <TableCell>
                                        <Stack
                                            direction="row"
                                            sx={{ alignItems: "center" }}
                                            spacing={1.5}
                                        >
                                            <Avatar
                                                sx={{
                                                    width: 38,
                                                    height: 38,
                                                    bgcolor: "action.selected",
                                                    color: "text.secondary",
                                                }}
                                            >
                                                <FontAwesomeIcon
                                                    icon={type.icon}
                                                    size="sm"
                                                />
                                            </Avatar>

                                            <Box>
                                                <Typography
                                                    variant="body2"
                                                    fontWeight={600}
                                                >
                                                    {organizer.name}
                                                </Typography>

                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                >
                                                    {organizer.slug || ""}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    </TableCell>

                                    <TableCell>
                                        <Chip
                                            label={type.label}
                                            size="small"
                                            variant="outlined"
                                        />
                                    </TableCell>

                                    <TableCell>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{
                                                maxWidth: 240,
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {organizer.description || "—"}
                                        </Typography>
                                    </TableCell>

                                    <TableCell align="center">
                                        <Stack
                                            direction="row"
                                            sx={{
                                                alignItems: "center",
                                                justifyContent: "center",
                                            }}
                                            spacing={0.75}
                                        >
                                            <FontAwesomeIcon
                                                icon={faCalendarDays}
                                                size="xs"
                                            />

                                            <Typography variant="body2">
                                                {eventCount}
                                            </Typography>
                                        </Stack>
                                    </TableCell>

                                    <TableCell align="center">
                                        {organizer.sort_order ?? 0}
                                    </TableCell>

                                    <TableCell align="center">
                                        <Stack
                                            direction="row"
                                            sx={{
                                                alignItems: "center",
                                                justifyContent: "center"
                                            }}
                                        >
                                            <Switch
                                                size="small"
                                                checked={active}
                                                onChange={(event) =>
                                                    onStatusChange?.(
                                                        organizer,
                                                        event.target.checked
                                                    )
                                                }
                                            />

                                            <Typography
                                                variant="caption"
                                                color={
                                                    active
                                                        ? "success.main"
                                                        : "text.secondary"
                                                }
                                            >
                                                {active ? "Active" : "Inactive"}
                                            </Typography>
                                        </Stack>
                                    </TableCell>

                                    <TableCell align="right">
                                        <Stack
                                            direction="row"
                                            justifyContent="flex-end"
                                            spacing={0.5}
                                        >
                                            <Tooltip title="Edit organizer">
                                                <IconButton
                                                    size="small"
                                                    onClick={() =>
                                                        onEdit?.(organizer)
                                                    }
                                                >
                                                    <FontAwesomeIcon
                                                        icon={faPen}
                                                        size="xs"
                                                    />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip
                                                title={
                                                    eventCount > 0
                                                        ? "Organizer has assigned events"
                                                        : "Delete organizer"
                                                }
                                            >
                                                <span>
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        disabled={eventCount > 0}
                                                        onClick={() =>
                                                            onDelete?.(organizer)
                                                        }
                                                    >
                                                        <FontAwesomeIcon
                                                            icon={faTrash}
                                                            size="xs"
                                                        />
                                                    </IconButton>
                                                </span>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>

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
