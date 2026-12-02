
"use client";

import {
    Box,
    Dialog,
    DialogContent,
    IconButton,
    Typography,
} from "@mui/material";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
    faXmark,
    faImages,
    faCalendarDays,
} from "@fortawesome/free-solid-svg-icons";

export default function GalleryEventDialog({
    event,
    onClose,
    onPhotoClick,
}) {
    if (!event) return null;

    return (
        <Dialog
            open={Boolean(event)}
            onClose={onClose}
            fullWidth
            maxWidth="lg"
            scroll="paper"
        >
            <Box
                sx={{
                    position: "relative",
                    bgcolor: "primary.main",
                    color: "#FFFFFF",
                    p: { xs: 2.5, md: 4 },
                }}
            >
                <IconButton
                    onClick={onClose}
                    aria-label="Close event"
                    sx={{
                        position: "absolute",
                        top: 12,
                        right: 12,
                        color: "#FFFFFF",
                        bgcolor: "rgba(255,255,255,0.12)",
                        "&:hover": {
                            bgcolor: "secondary.main",
                        },
                    }}
                >
                    <FontAwesomeIcon icon={faXmark} />
                </IconButton>

                <Typography
                    variant="overline"
                    sx={{
                        color: "warning.main",
                        fontWeight: 700,
                        letterSpacing: 2,
                    }}
                >
                    {event.category}
                </Typography>

                <Typography
                    variant="h4"
                    sx={{
                        pr: 5,
                        mb: 1.5,
                        fontSize: { xs: "1.5rem", md: "2rem" },
                    }}
                >
                    {event.title}
                </Typography>

                <Typography
                    sx={{
                        color: "rgba(255,255,255,0.75)",
                        maxWidth: 700,
                        mb: 2,
                    }}
                >
                    {event.description}
                </Typography>

                <Box
                    sx={{
                        display: "flex",
                        gap: 3,
                        flexWrap: "wrap",
                        color: "rgba(255,255,255,0.85)",
                    }}
                >
                    <Typography variant="caption">
                        <FontAwesomeIcon
                            icon={faCalendarDays}
                            style={{ marginRight: 7 }}
                        />
                        {new Date(event.date).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                        })}
                    </Typography>

                    <Typography variant="caption">
                        <FontAwesomeIcon
                            icon={faImages}
                            style={{ marginRight: 7 }}
                        />
                        {event.photos.length} Photos
                    </Typography>

                    <Typography variant="caption">
                        {event.academicYear}
                    </Typography>
                </Box>
            </Box>

            <DialogContent sx={{ p: { xs: 2, md: 3 } }}>
                <Typography
                    variant="h6"
                    fontWeight={700}
                    sx={{ mb: 2.5 }}
                >
                    Event photographs
                </Typography>

                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "repeat(2, minmax(0, 1fr))",
                            sm: "repeat(3, minmax(0, 1fr))",
                        },
                        gap: 2,
                    }}
                >
                    {event.photos.map((photo) => (
                        <Box
                            key={photo.id}
                            onClick={() => onPhotoClick(photo)}
                            sx={{
                                cursor: "pointer",
                                overflow: "hidden",
                                borderRadius: 2,
                                position: "relative",
                                aspectRatio: "4 / 3",
                                bgcolor: "action.hover",
                                "&:hover img": {
                                    transform: "scale(1.06)",
                                },
                            }}
                        >
                            <Box
                                component="img"
                                src={photo.image}
                                alt={photo.title}
                                loading="lazy"
                                sx={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                    display: "block",
                                    transition: "transform 0.35s ease",
                                }}
                            />

                            <Box
                                sx={{
                                    position: "absolute",
                                    inset: "auto 0 0",
                                    p: 1.5,
                                    background: "linear-gradient(transparent, rgba(0,0,0,0.75))",
                                }}
                            >
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: "#FFFFFF",
                                        fontWeight: 600,
                                    }}
                                >
                                    {photo.title}
                                </Typography>
                            </Box>
                        </Box>
                    ))}
                </Box>
            </DialogContent>
        </Dialog>
    );
}
