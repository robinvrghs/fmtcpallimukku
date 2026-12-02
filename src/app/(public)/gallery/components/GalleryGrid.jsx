
"use client";

import {
    Box,
    Card,
    CardContent,
    Container,
    Typography,
} from "@mui/material";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faImages,
    faCalendarDays,
} from "@fortawesome/free-solid-svg-icons";

export default function GalleryGrid({ events, onEventClick }) {
    if (!events.length) {
        return (
            <Container maxWidth="lg">
                <Box sx={{ py: 10, textAlign: "center" }}>
                    <Typography variant="h5" gutterBottom>
                        No events found
                    </Typography>

                    <Typography color="text.secondary">
                        Try selecting another category or academic year.
                    </Typography>
                </Box>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg">
            <Box
                sx={{
                    py: 4,
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, minmax(0, 1fr))",
                        md: "repeat(3, minmax(0, 1fr))",
                    },
                    gap: { xs: 2, md: 3 },
                }}
            >
                {events.map((event) => (
                    <Card
                        key={event.id}
                        onClick={() => onEventClick(event)}
                        sx={{
                            cursor: "pointer",
                            overflow: "hidden",
                            transition: "transform 0.25s ease, box-shadow 0.25s ease",
                            "&:hover": {
                                transform: "translateY(-5px)",
                                boxShadow: "0 12px 30px rgba(11,45,83,0.14)",
                            },
                            "&:hover .event-image": {
                                transform: "scale(1.05)",
                            },
                        }}
                    >
                        <Box
                            sx={{
                                position: "relative",
                                aspectRatio: "4 / 3",
                                overflow: "hidden",
                                bgcolor: "action.hover",
                            }}
                        >
                            <Box
                                component="img"
                                className="event-image"
                                src={event.coverImage}
                                alt={event.title}
                                loading="lazy"
                                sx={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                    display: "block",
                                    transition: "transform 0.5s ease",
                                }}
                            />

                            <Box
                                sx={{
                                    position: "absolute",
                                    top: 12,
                                    left: 12,
                                    bgcolor: "secondary.main",
                                    color: "secondary.contrastText",
                                    px: 1.5,
                                    py: 0.5,
                                    borderRadius: 1,
                                    fontSize: 12,
                                    fontWeight: 600,
                                }}
                            >
                                {event.category}
                            </Box>

                            <Box
                                sx={{
                                    position: "absolute",
                                    bottom: 12,
                                    right: 12,
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.75,
                                    px: 1.5,
                                    py: 0.75,
                                    borderRadius: 1,
                                    bgcolor: "rgba(7,31,58,0.85)",
                                    color: "#FFFFFF",
                                    fontSize: 12,
                                }}
                            >
                                <FontAwesomeIcon icon={faImages} />
                                {event.photos.length} Photos
                            </Box>
                        </Box>

                        <CardContent sx={{ p: 2.5 }}>
                            <Typography
                                variant="h6"
                                sx={{ fontSize: "1.15rem", mb: 1 }}
                            >
                                {event.title}
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                    mb: 2,
                                    minHeight: 40,
                                    display: "-webkit-box",
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: "vertical",
                                    overflow: "hidden",
                                }}
                            >
                                {event.description}
                            </Typography>

                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: 1,
                                }}
                            >
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                >
                                    <FontAwesomeIcon
                                        icon={faCalendarDays}
                                        style={{ marginRight: 6 }}
                                    />
                                    {new Date(event.date).toLocaleDateString(
                                        "en-IN",
                                        {
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric",
                                        }
                                    )}
                                </Typography>

                                <Typography
                                    variant="caption"
                                    fontWeight={600}
                                    color="primary.main"
                                >
                                    {event.academicYear}
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                ))}
            </Box>
        </Container>
    );
}
