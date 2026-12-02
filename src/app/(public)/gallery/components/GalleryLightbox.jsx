
"use client";

import { useEffect } from "react";

import {
    Box,
    Dialog,
    IconButton,
    Typography,
    Tooltip,
} from "@mui/material";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
    faXmark,
    faChevronLeft,
    faChevronRight,
} from "@fortawesome/free-solid-svg-icons";

export default function GalleryLightbox({
    photos,
    selectedPhoto,
    onClose,
    onPrevious,
    onNext,
}) {
    useEffect(() => {
        if (!selectedPhoto) return;

        const handleKeyDown = (event) => {
            if (event.key === "Escape") onClose();
            if (event.key === "ArrowLeft") onPrevious();
            if (event.key === "ArrowRight") onNext();
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [selectedPhoto, onClose, onPrevious, onNext]);

    if (!selectedPhoto) return null;

    const currentIndex = photos.findIndex(
        (photo) => photo.id === selectedPhoto.id
    );

    return (
        <Dialog
            open={Boolean(selectedPhoto)}
            onClose={onClose}
            fullScreen
            slotProps={{
                paper: {
                    sx: {
                        bgcolor: "#071F3A",
                        color: "#FFFFFF",
                        overflow: "hidden",
                    },
                }
            }}
        >
            <Box
                sx={{
                    width: "100%",
                    height: "100dvh",
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                {/* TOP TOOLBAR */}
                <Box
                    sx={{
                        minHeight: 76,
                        px: { xs: 2, md: 4 },
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 2,
                        borderBottom: "1px solid rgba(255,255,255,0.12)",
                    }}
                >
                    <Box sx={{ minWidth: 0 }}>
                        <Typography
                            fontWeight={700}
                            noWrap
                            sx={{ maxWidth: { xs: 220, md: 600 } }}
                        >
                            {selectedPhoto.title}
                        </Typography>

                        <Typography
                            variant="caption"
                            sx={{ color: "rgba(255,255,255,0.65)" }}
                        >
                            {selectedPhoto.category} · {selectedPhoto.year}
                        </Typography>
                    </Box>

                    <Tooltip title="Close viewer (Esc)">
                        <IconButton
                            onClick={onClose}
                            aria-label="Close gallery viewer"
                            sx={{
                                color: "#FFFFFF",
                                bgcolor: "rgba(255,255,255,0.12)",
                                width: 44,
                                height: 44,
                                "&:hover": {
                                    bgcolor: "secondary.main",
                                },
                            }}
                        >
                            <FontAwesomeIcon icon={faXmark} />
                        </IconButton>
                    </Tooltip>
                </Box>

                {/* IMAGE VIEWER */}
                <Box
                    sx={{
                        flex: 1,
                        minHeight: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        position: "relative",
                        px: { xs: 2, md: 10 },
                        py: 2,
                    }}
                >
                    {/* PREVIOUS */}
                    <IconButton
                        onClick={onPrevious}
                        disabled={photos.length < 2}
                        aria-label="Previous photo"
                        sx={{
                            position: "absolute",
                            left: { xs: 8, md: 28 },
                            zIndex: 2,
                            color: "#FFFFFF",
                            bgcolor: "rgba(255,255,255,0.14)",
                            width: { xs: 42, md: 52 },
                            height: { xs: 42, md: 52 },
                            "&:hover": {
                                bgcolor: "secondary.main",
                            },
                            "&.Mui-disabled": {
                                color: "rgba(255,255,255,0.3)",
                            },
                        }}
                    >
                        <FontAwesomeIcon icon={faChevronLeft} />
                    </IconButton>

                    {/* MAIN IMAGE */}
                    <Box
                        component="img"
                        key={selectedPhoto.id}
                        src={selectedPhoto.image}
                        alt={selectedPhoto.title}
                        sx={{
                            display: "block",
                            maxWidth: "100%",
                            maxHeight: "100%",
                            width: "auto",
                            height: "auto",
                            objectFit: "contain",
                        }}
                    />

                    {/* NEXT */}
                    <IconButton
                        onClick={onNext}
                        disabled={photos.length < 2}
                        aria-label="Next photo"
                        sx={{
                            position: "absolute",
                            right: { xs: 8, md: 28 },
                            zIndex: 2,
                            color: "#FFFFFF",
                            bgcolor: "rgba(255,255,255,0.14)",
                            width: { xs: 42, md: 52 },
                            height: { xs: 42, md: 52 },
                            "&:hover": {
                                bgcolor: "secondary.main",
                            },
                            "&.Mui-disabled": {
                                color: "rgba(255,255,255,0.3)",
                            },
                        }}
                    >
                        <FontAwesomeIcon icon={faChevronRight} />
                    </IconButton>
                </Box>

                {/* BOTTOM NAVIGATION */}
                <Box
                    sx={{
                        minHeight: 76,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 2,
                        borderTop: "1px solid rgba(255,255,255,0.12)",
                        px: 2,
                    }}
                >
                    <Typography
                        variant="body2"
                        sx={{
                            color: "rgba(255,255,255,0.7)",
                            whiteSpace: "nowrap",
                        }}
                    >
                        {currentIndex + 1} / {photos.length}
                    </Typography>

                    <Typography
                        variant="caption"
                        sx={{
                            display: { xs: "none", sm: "block" },
                            color: "rgba(255,255,255,0.45)",
                        }}
                    >
                        Use ← → to navigate · Esc to close
                    </Typography>
                </Box>
            </Box>
        </Dialog>
    );
}
