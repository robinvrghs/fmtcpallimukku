
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Divider,
    Paper,
    Stack,
    Typography,
} from "@mui/material";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
    faArrowLeft,
    faCalendar,
    faLocationDot,
    faLayerGroup,
    faUserGroup,
    faImages,
} from "@fortawesome/free-solid-svg-icons";

import { useAuth } from "@/context/AuthContext";

import { getEventDetails } from "../eventApi";
import EventPhotosManager from "../EventPhotosManager";

export default function EventPhotosPage() {
    const params = useParams();
    const router = useRouter();

    const { csrfToken } = useAuth();

    const eventId = params.id;

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadEvent = useCallback(async () => {
        if (!eventId) return;

        setLoading(true);
        setError("");

        try {
            const result = await getEventDetails(eventId);

            const eventData = result.event;

            if (!result.status || !eventData) {
                throw new Error("Event details not found.");
            }

            setEvent(eventData);

        } catch (err) {
            setError(
                err.message || "Unable to load event details."
            );
        } finally {
            setLoading(false);
        }
    }, [eventId]);

    useEffect(() => {
        loadEvent();
    }, [loadEvent]);

    if (loading) {
        return (
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    minHeight: "50vh",
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    if (error || !event) {
        return (
            <Paper
                sx={{
                    borderRadius: 2,
                    boxShadow: '4px 14px 28px rgba(0, 0, 0, 0.1)',
                    p: 5, m: 3,
                }}
                data-aos="fade-up"
            >
                <Button
                    startIcon={
                        <FontAwesomeIcon icon={faArrowLeft} />
                    }
                    onClick={() =>
                        router.push("/admin/gallery/events")
                    }
                    sx={{ mb: 2 }}
                >
                    Back to events
                </Button>

                <Alert severity="error">
                    {error || "Event not found."}
                </Alert>

                <Button
                    onClick={loadEvent}
                    sx={{ mt: 2 }}
                >
                    Try again
                </Button>
            </Paper>
        );
    }

    const coverImage = event.cover_image
        ? event.cover_image.startsWith("http")
            ? event.cover_image
            : `/${event.cover_image.replace(/^\/+/, "")}`
        : null;

    return (

        <Paper
            sx={{
                borderRadius: 2,
                boxShadow: '4px 14px 28px rgba(0, 0, 0, 0.1)',
                p: 5, m: 3,
            }}
            data-aos="fade-up"
        >
            <Button
                startIcon={
                    <FontAwesomeIcon icon={faArrowLeft} />
                }
                onClick={() =>
                    router.push("/admin/gallery/events")
                }
                sx={{ mb: 2 }}
            >
                Back to events
            </Button>

            <Card
                variant="outlined"
                sx={{
                    borderRadius: 2,
                    mb: 3,
                    overflow: "hidden",
                }}
            >
                {coverImage && (
                    <Box
                        component="img"
                        src={coverImage}
                        alt={event.title}
                        sx={{
                            width: "100%",
                            height: {
                                xs: 180,
                                sm: 260,
                            },
                            objectFit: "cover",
                            display: "block",
                        }}
                    />
                )}

                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                    <Stack
                        direction={{
                            xs: "column",
                            sm: "row",
                        }}
                        sx={{
                            justifyContent: "space-between",
                            alignItems: { sm: "flex-start" }
                        }}
                        spacing={2}
                    >
                        <Box>
                            <Typography
                                variant="h5"
                                fontWeight={700}
                            >
                                {event.title}
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                                mt={0.5}
                            >
                                {event.academic_year_name || "No academic year"}
                            </Typography>
                        </Box>

                        <Stack
                            direction="row"
                            spacing={1}
                            flexWrap="wrap"
                        >
                            <Chip
                                label={
                                    Number(event.is_published) === 1
                                        ? "Published"
                                        : "Draft"
                                }
                                color={
                                    Number(event.is_published) === 1
                                        ? "success"
                                        : "default"
                                }
                                size="small"
                            />

                            {Number(event.is_featured) === 1 && (
                                <Chip
                                    label="Featured"
                                    color="primary"
                                    size="small"
                                />
                            )}
                        </Stack>
                    </Stack>

                    <Divider sx={{ my: 2 }} />

                    <Stack
                        direction={{
                            xs: "column",
                            sm: "row",
                        }}
                        flexWrap="wrap"
                        gap={2}
                    >
                        <Stack
                            direction="row"
                            spacing={1}
                            sx={{ alignItems: "center" }}
                        >
                            <FontAwesomeIcon icon={faCalendar} />

                            <Typography variant="body2">
                                {event.event_date || "Date not specified"}
                            </Typography>
                        </Stack>

                        <Stack
                            direction="row"
                            spacing={1}
                            sx={{ alignItems: "center" }}
                        >
                            <FontAwesomeIcon icon={faLocationDot} />

                            <Typography variant="body2">
                                {event.venue || "Venue not specified"}
                            </Typography>
                        </Stack>

                        <Stack
                            direction="row"
                            spacing={1}
                            sx={{ alignItems: "center" }}
                        >
                            <FontAwesomeIcon icon={faLayerGroup} />

                            <Typography variant="body2">
                                {event.category_name || "Uncategorized"}
                            </Typography>
                        </Stack>

                        <Stack
                            direction="row"
                            spacing={1}
                            sx={{ alignItems: "center" }}
                        >
                            <FontAwesomeIcon icon={faUserGroup} />

                            <Typography variant="body2">
                                {event.organizer_name || "No organizer"}
                            </Typography>
                        </Stack>
                    </Stack>

                    {event.description && (
                        <>
                            <Divider sx={{ my: 2 }} />

                            <Typography
                                variant="subtitle2"
                                fontWeight={700}
                                mb={0.5}
                            >
                                Description
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ whiteSpace: "pre-line" }}
                            >
                                {event.description}
                            </Typography>
                        </>
                    )}
                </CardContent>
            </Card>

            <Stack
                direction="row"
                sx={{ alignItems: "center", mb: 2 }}
                spacing={1}
            >
                <FontAwesomeIcon icon={faImages} />

                <Typography
                    variant="h6"
                    fontWeight={700}
                >
                    Manage event photos
                </Typography>
            </Stack>

            <EventPhotosManager
                eventId={event.id}
                csrfToken={csrfToken}
                eventTitle={event.title}
                onBack={() =>
                    router.push("/admin/gallery/events")
                }
            />
        </Paper>
    );
}
