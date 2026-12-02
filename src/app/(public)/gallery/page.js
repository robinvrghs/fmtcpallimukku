
"use client";

import {
    useMemo,
    useState,
    useCallback,
    useEffect,
} from "react";

import {
    Alert,
    Box,
    CircularProgress,
    Stack,
    Typography,
} from "@mui/material";

import GalleryHero from "./components/GalleryHero";
import GalleryFilters from "./components/GalleryFilters";
import GalleryGrid from "./components/GalleryGrid";
import GalleryEventDialog from "./components/GalleryEventDialog";
import GalleryLightbox from "./components/GalleryLightbox";

import {
    getPublicEvents,
    getPublicEventPhotos,
} from "./galleryApi";

export default function GalleryPage() {
    const [galleryData, setGalleryData] = useState([]);

    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedYear, setSelectedYear] = useState("All");

    const [selectedEvent, setSelectedEvent] = useState(null);
    const [selectedPhoto, setSelectedPhoto] = useState(null);

    const [loading, setLoading] = useState(true);
    const [loadingEventId, setLoadingEventId] = useState(null);
    const [error, setError] = useState("");

    // Load public events
    const loadEvents = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const events = await getPublicEvents();
            setGalleryData(events);
        } catch (err) {
            console.error("Gallery events error:", err);
            setError(err.message || "Unable to load gallery events.");
            setGalleryData([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadEvents();
    }, [loadEvents]);

    // Build category filters from live events
    const categories = useMemo(
        () =>
            [...new Set(
                galleryData
                    .map((event) => event.category)
                    .filter(Boolean)
            )].sort(),
        [galleryData]
    );

    // Build academic-year filters from live events
    const years = useMemo(
        () =>
            [...new Set(
                galleryData
                    .map((event) => event.academicYear)
                    .filter(Boolean)
            )].sort().reverse(),
        [galleryData]
    );

    // Filter events
    const filteredEvents = useMemo(() => {
        return galleryData.filter((event) => {
            const matchesCategory =
                selectedCategory === "All" ||
                event.category === selectedCategory;

            const matchesYear =
                selectedYear === "All" ||
                event.academicYear === selectedYear;

            return matchesCategory && matchesYear;
        });
    }, [galleryData, selectedCategory, selectedYear]);

    const eventPhotos = selectedEvent?.photos || [];

    const currentIndex = eventPhotos.findIndex(
        (photo) => photo.id === selectedPhoto?.id
    );

    // Open event and load its photos
    const handleEventClick = async (event) => {
        setSelectedPhoto(null);
        setLoadingEventId(event.id);
        setError("");

        try {
            const photos = await getPublicEventPhotos(event.id);

            setSelectedEvent({
                ...event,
                photos,
            });
        } catch (err) {
            console.error("Gallery photos error:", err);
            setError(
                err.message || "Unable to load photos for this event."
            );
        } finally {
            setLoadingEventId(null);
        }
    };

    const handlePrevious = useCallback(() => {
        if (eventPhotos.length < 2 || currentIndex < 0) return;

        const previousIndex =
            (currentIndex - 1 + eventPhotos.length) %
            eventPhotos.length;

        setSelectedPhoto(eventPhotos[previousIndex]);
    }, [eventPhotos, currentIndex]);

    const handleNext = useCallback(() => {
        if (eventPhotos.length < 2 || currentIndex < 0) return;

        const nextIndex = (currentIndex + 1) % eventPhotos.length;

        setSelectedPhoto(eventPhotos[nextIndex]);
    }, [eventPhotos, currentIndex]);

    const handlePhotoClick = (photo) => {
        setSelectedPhoto(photo);
    };

    const handleLightboxClose = () => {
        setSelectedPhoto(null);
    };

    const handleEventClose = () => {
        setSelectedEvent(null);
        setSelectedPhoto(null);
    };

    return (
        <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
            <GalleryHero />

            {error && (
                <Box sx={{ maxWidth: 1400, mx: "auto", px: 2, pt: 2 }}>
                    <Alert
                        severity="error"
                        onClose={() => setError("")}
                    >
                        {error}
                    </Alert>
                </Box>
            )}

            {!loading && (
                <GalleryFilters
                    categories={categories}
                    years={years}
                    selectedCategory={selectedCategory}
                    selectedYear={selectedYear}
                    onCategoryChange={setSelectedCategory}
                    onYearChange={setSelectedYear}
                    totalCount={filteredEvents.length}
                />
            )}

            {loading ? (
                <Stack
                    spacing={2}
                    sx={{
                        py: 12,
                        alignItems: "center",
                        justifyContent: "center"
                    }}
                >
                    <CircularProgress />

                    <Typography color="text.secondary">
                        Loading gallery events...
                    </Typography>
                </Stack>
            ) : (
                <GalleryGrid
                    events={filteredEvents}
                    onEventClick={handleEventClick}
                />
            )}

            {loadingEventId !== null && (
                <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                        py: 2,
                        alignItems: "center",
                        justifyContent: "center"
                    }}
                >
                    <CircularProgress size={20} />

                    <Typography variant="body2" color="text.secondary">
                        Loading event photos...
                    </Typography>
                </Stack>
            )}

            <GalleryEventDialog
                event={selectedEvent}
                onClose={handleEventClose}
                onPhotoClick={handlePhotoClick}
            />

            <GalleryLightbox
                photos={eventPhotos}
                selectedPhoto={selectedPhoto}
                onClose={handleLightboxClose}
                onPrevious={handlePrevious}
                onNext={handleNext}
            />
        </Box>
    );
}
