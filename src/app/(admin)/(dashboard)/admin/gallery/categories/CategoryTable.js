
"use client";

import {
    Box,
    Chip,
    IconButton,
    Paper,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography,
} from "@mui/material";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
    faPen,
    faTrash,
    faLayerGroup,
} from "@fortawesome/free-solid-svg-icons";

function isEnabled(value) {
    return value === true || Number(value) === 1;
}

export default function CategoryTable({
    categories = [],
    onEdit,
    onDelete,
    onStatusChange,
    actionLoadingId = null,
}) {
    if (!categories.length) {
        return (
            <Paper
                variant="outlined"
                sx={{
                    p: 5,
                    textAlign: "center",
                    borderRadius: 3,
                }}
            >
                <Box mb={2}>
                    <FontAwesomeIcon
                        icon={faLayerGroup}
                        size="2x"
                    />
                </Box>

                <Typography variant="h6" gutterBottom>
                    No categories found
                </Typography>

                <Typography
                    variant="body2"
                    color="text.secondary"
                >
                    Create your first gallery category to get started.
                </Typography>
            </Paper>
        );
    }

    return (
        <TableContainer
            component={Paper}
            variant="outlined"
            sx={{
                borderRadius: 3,
                overflowX: "auto",
            }}
        >
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell width="25%">
                            Category
                        </TableCell>

                        <TableCell>
                            Description
                        </TableCell>

                        <TableCell align="center">
                            Events
                        </TableCell>

                        <TableCell align="center">
                            Display Order
                        </TableCell>

                        <TableCell align="center">
                            Status
                        </TableCell>

                        <TableCell align="right">
                            Actions
                        </TableCell>
                    </TableRow>
                </TableHead>

                <TableBody>
                    {categories.map((category) => {
                        const busy =
                            actionLoadingId === category.id;

                        const active = isEnabled(
                            category.is_active
                        );

                        const eventCount = Number(
                            category.event_count || 0
                        );

                        return (
                            <TableRow
                                key={category.id}
                                hover
                            >
                                <TableCell>
                                    <Typography
                                        fontWeight={600}
                                    >
                                        {category.name}
                                    </Typography>

                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                    >
                                        /{category.slug}
                                    </Typography>
                                </TableCell>

                                <TableCell>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{
                                            maxWidth: 280,
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            display: "-webkit-box",
                                            WebkitLineClamp: 2,
                                            WebkitBoxOrient: "vertical",
                                        }}
                                    >
                                        {category.description || "—"}
                                    </Typography>
                                </TableCell>

                                <TableCell align="center">
                                    <Chip
                                        size="small"
                                        label={eventCount}
                                        variant="outlined"
                                    />
                                </TableCell>

                                <TableCell align="center">
                                    {category.sort_order ?? 0}
                                </TableCell>

                                <TableCell align="center">
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center"
                                        }}
                                        gap={1}
                                    >
                                        <Switch
                                            size="small"
                                            checked={active}
                                            disabled={busy}
                                            onChange={(event) =>
                                                onStatusChange?.(
                                                    category,
                                                    event.target.checked
                                                )
                                            }
                                            slotProps={{
                                                input: {
                                                    "aria-label": `Toggle ${category.name}`,
                                                }
                                            }}
                                        />

                                        <Chip
                                            size="small"
                                            label={
                                                active
                                                    ? "Active"
                                                    : "Inactive"
                                            }
                                            color={
                                                active
                                                    ? "success"
                                                    : "default"
                                            }
                                            variant="outlined"
                                        />
                                    </Box>
                                </TableCell>

                                <TableCell align="right">
                                    <Tooltip title="Edit category">
                                        <IconButton
                                            size="small"
                                            onClick={() =>
                                                onEdit?.(category)
                                            }
                                            disabled={busy}
                                            aria-label={`Edit ${category.name}`}
                                        >
                                            <FontAwesomeIcon
                                                icon={faPen}
                                            />
                                        </IconButton>
                                    </Tooltip>

                                    <Tooltip title={
                                        eventCount > 0
                                            ? "Remove assigned events before deleting"
                                            : "Delete category"
                                    }>
                                        <span>
                                            <IconButton
                                                size="small"
                                                color="error"
                                                onClick={() =>
                                                    onDelete?.(category)
                                                }
                                                disabled={
                                                    busy ||
                                                    eventCount > 0
                                                }
                                                aria-label={`Delete ${category.name}`}
                                            >
                                                <FontAwesomeIcon
                                                    icon={faTrash}
                                                />
                                            </IconButton>
                                        </span>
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
