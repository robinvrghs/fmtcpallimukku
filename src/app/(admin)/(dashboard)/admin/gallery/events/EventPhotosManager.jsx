
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    IconButton,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
    faArrowLeft,
    faCloudArrowUp,
    faImage,
    faTrash,
    faPen,
    faGripVertical,
    faXmark,
    faSave,
    faImages,
} from "@fortawesome/free-solid-svg-icons";

import {
    DndContext,
    closestCenter,
    PointerSensor,
    useSensor,
    useSensors,
} from "@dnd-kit/core";

import {
    SortableContext,
    useSortable,
    arrayMove,
    rectSortingStrategy,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

import {
    getEventPhotos,
    uploadEventPhotos,
    updateEventPhoto,
    deleteEventPhoto,
    reorderEventPhotos,
} from "./photoApi";

// =====================================
// CONFIGURATION
// =====================================

const UPLOAD_BASE_URL = "https://fmtcpallimukku.ac.in/";

const MAX_FILES = 30;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_TEXT_LENGTH = 255;
const PAGE_SIZE = 100;

const ALLOWED_FILE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

const EMPTY_FORM = {
    caption: "",
    alt_text: "",
};

// =====================================
// IMAGE URL HELPER
// =====================================

const getImageUrl = (path) => {
    if (!path) return "";

    return `${UPLOAD_BASE_URL}${String(path).replace(/^\/+/, "")}`;
};

// =====================================
// SORTABLE PHOTO CARD
// =====================================

function SortablePhoto({
    photo,
    onEdit,
    onDelete,
    disabled = false,
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: String(photo.id),
        disabled,
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <Card
            ref={setNodeRef}
            style={style}
            variant="outlined"
            sx={{
                height: "100%",
                overflow: "hidden",
                borderRadius: 2,
            }}
        >
            <Box
                sx={{
                    position: "relative",
                    aspectRatio: "4 / 3",
                    bgcolor: "grey.100",
                }}
            >
                <Box
                    component="img"
                    src={getImageUrl(photo.image_path)}
                    alt={photo.alt_text || photo.caption || "Gallery photo"}
                    sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                    }}
                />

                {/* Drag handle */}

                <IconButton
                    {...attributes}
                    {...listeners}
                    size="small"
                    disabled={disabled}
                    aria-label="Drag to reorder photo"
                    sx={{
                        position: "absolute",
                        top: 8,
                        left: 8,
                        bgcolor: "rgba(255,255,255,0.9)",
                        cursor: disabled ? "default" : "grab",
                        "&:hover": {
                            bgcolor: "white",
                        },
                    }}
                >
                    <FontAwesomeIcon icon={faGripVertical} />
                </IconButton>

                {/* Actions */}

                <Stack
                    direction="row"
                    spacing={0.5}
                    sx={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                    }}
                >
                    <IconButton
                        size="small"
                        disabled={disabled}
                        onClick={() => onEdit(photo)}
                        aria-label="Edit photo"
                        sx={{
                            bgcolor: "rgba(255,255,255,0.9)",
                            "&:hover": {
                                bgcolor: "white",
                            },
                        }}
                    >
                        <FontAwesomeIcon icon={faPen} />
                    </IconButton>

                    <IconButton
                        size="small"
                        disabled={disabled}
                        onClick={() => onDelete(photo)}
                        aria-label="Delete photo"
                        sx={{
                            bgcolor: "rgba(255,255,255,0.9)",
                            color: "error.main",
                            "&:hover": {
                                bgcolor: "white",
                            },
                        }}
                    >
                        <FontAwesomeIcon icon={faTrash} />
                    </IconButton>
                </Stack>
            </Box>

            <CardContent sx={{ py: 1.5 }}>
                <Typography
                    variant="body2"
                    fontWeight={600}
                    noWrap
                >
                    {photo.caption || "Untitled photo"}
                </Typography>

                <Typography
                    variant="caption"
                    color="text.secondary"
                    noWrap
                    display="block"
                >
                    {photo.alt_text || "No alternative text"}
                </Typography>
            </CardContent>
        </Card>
    );
}

// =====================================
// MAIN COMPONENT
// =====================================

export default function EventPhotosManager({
    eventId,
    csrfToken,
    eventTitle = "Event photos",
    onBack,
}) {
    const fileInputRef = useRef(null);
    const requestIdRef = useRef(0);

    // =====================================
    // STATES
    // =====================================

    const [photos, setPhotos] = useState([]);

    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previews, setPreviews] = useState([]);

    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [reordering, setReordering] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [editOpen, setEditOpen] = useState(false);
    const [editingPhoto, setEditingPhoto] = useState(null);
    const [editForm, setEditForm] = useState(EMPTY_FORM);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deletingPhoto, setDeletingPhoto] = useState(null);

    // =====================================
    // BUSY STATE
    // =====================================

    const busy = uploading || saving || deleting || reordering;

    // =====================================
    // DND SENSORS
    // =====================================

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 6,
            },
        })
    );

    // =====================================
    // LOAD PHOTOS
    // =====================================

    const loadPhotos = useCallback(async () => {
        if (!eventId) {
            setPhotos([]);
            setLoading(false);
            return;
        }

        const currentRequestId = ++requestIdRef.current;

        setLoading(true);
        setError("");

        try {
            // First page
            const firstResult = await getEventPhotos({
                event_id: eventId,
                page: 1,
                limit: PAGE_SIZE,
            });

            const pagination = firstResult.data?.pagination;

            const totalPages = Math.max(
                1,
                Number(pagination?.total_pages || 1)
            );

            let allPhotos = firstResult.data?.photos || [];

            // Remaining pages
            for (let page = 2; page <= totalPages; page++) {
                const result = await getEventPhotos({
                    event_id: eventId,
                    page,
                    limit: PAGE_SIZE,
                });

                allPhotos = [
                    ...allPhotos,
                    ...(result.data?.photos || []),
                ];
            }

            if (currentRequestId !== requestIdRef.current) return;

            setPhotos(allPhotos);

        } catch (err) {

            if (currentRequestId !== requestIdRef.current) return;

            setError(err.message || "Unable to load photos.");

        } finally {

            if (currentRequestId === requestIdRef.current) {
                setLoading(false);
            }
        }
    }, [eventId]);

    useEffect(() => {
        loadPhotos();

        return () => {
            requestIdRef.current++;
        };
    }, [loadPhotos]);

    // =====================================
    // PREVIEW URL MANAGEMENT
    // =====================================

    useEffect(() => {
        const urls = selectedFiles.map((file) =>
            URL.createObjectURL(file)
        );

        setPreviews(urls);

        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [selectedFiles]);

    // =====================================
    // FILE SELECTION
    // =====================================

    const handleFileSelection = (event) => {
        const files = Array.from(event.target.files || []);

        if (!files.length) return;

        const remainingSlots = MAX_FILES - selectedFiles.length;

        if (remainingSlots <= 0) {
            setError(
                `You can upload a maximum of ${MAX_FILES} photos at a time.`
            );

            event.target.value = "";
            return;
        }

        const validFiles = [];
        let rejectedCount = 0;

        files.forEach((file) => {
            const validType = ALLOWED_FILE_TYPES.includes(file.type);
            const validSize = file.size > 0 && file.size <= MAX_FILE_SIZE;

            if (validType && validSize) {
                validFiles.push(file);
            } else {
                rejectedCount++;
            }
        });

        const acceptedFiles = validFiles.slice(0, remainingSlots);

        if (rejectedCount > 0) {
            setError(
                "Some files were rejected. Only JPEG, PNG and WebP images up to 5 MB are allowed."
            );
        } else if (validFiles.length > remainingSlots) {
            setError(
                `Only ${remainingSlots} additional photo(s) can be selected.`
            );
        } else {
            setError("");
        }

        setSelectedFiles((previous) => [
            ...previous,
            ...acceptedFiles,
        ]);

        event.target.value = "";
    };

    // =====================================
    // REMOVE SELECTED FILE
    // =====================================

    const removeSelectedFile = (index) => {
        setSelectedFiles((previous) =>
            previous.filter((_, i) => i !== index)
        );
    };

    // =====================================
    // UPLOAD PHOTOS
    // =====================================

    const handleUpload = async () => {
        if (!selectedFiles.length || busy) return;

        setUploading(true);
        setError("");
        setSuccess("");

        try {
            const result = await uploadEventPhotos({
                event_id: eventId,
                photos: selectedFiles,
                csrfToken,
            });

            setSelectedFiles([]);

            setSuccess(
                result.message || "Photos uploaded successfully."
            );

            await loadPhotos();

        } catch (err) {

            setError(err.message || "Photo upload failed.");

        } finally {

            setUploading(false);
        }
    };

    // =====================================
    // OPEN EDIT DIALOG
    // =====================================

    const openEditDialog = (photo) => {
        if (busy) return;

        setEditingPhoto(photo);

        setEditForm({
            caption: photo.caption || "",
            alt_text: photo.alt_text || "",
        });

        setEditOpen(true);
    };

    // =====================================
    // UPDATE PHOTO
    // =====================================

    const handleUpdatePhoto = async () => {
        if (!editingPhoto || busy) return;

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            await updateEventPhoto(
                {
                    id: editingPhoto.id,
                    caption: editForm.caption.trim(),
                    alt_text: editForm.alt_text.trim(),
                },
                csrfToken
            );

            setEditOpen(false);
            setEditingPhoto(null);
            setEditForm(EMPTY_FORM);

            setSuccess("Photo details updated.");

            await loadPhotos();

        } catch (err) {

            setError(err.message || "Unable to update photo.");

        } finally {

            setSaving(false);
        }
    };

    // =====================================
    // OPEN DELETE DIALOG
    // =====================================

    const openDeleteDialog = (photo) => {
        if (busy) return;

        setDeletingPhoto(photo);
        setDeleteOpen(true);
    };

    // =====================================
    // DELETE PHOTO
    // =====================================

    const handleDeletePhoto = async () => {
        if (!deletingPhoto || busy) return;

        setDeleting(true);
        setError("");
        setSuccess("");

        try {
            const result = await deleteEventPhoto(
                deletingPhoto.id,
                csrfToken
            );

            setDeleteOpen(false);
            setDeletingPhoto(null);

            if (result.data?.file_delete_warning) {
                setSuccess(
                    "Photo record deleted. The image file may need manual cleanup."
                );
            } else {
                setSuccess("Photo deleted successfully.");
            }

            await loadPhotos();

        } catch (err) {

            setError(err.message || "Unable to delete photo.");

        } finally {

            setDeleting(false);
        }
    };

    // =====================================
    // REORDER PHOTOS
    // =====================================

    const handleDragEnd = async ({ active, over }) => {
        if (!over || active.id === over.id || busy || loading) {
            return;
        }

        const oldIndex = photos.findIndex(
            (photo) => String(photo.id) === String(active.id)
        );

        const newIndex = photos.findIndex(
            (photo) => String(photo.id) === String(over.id)
        );

        if (oldIndex < 0 || newIndex < 0) return;

        const previousPhotos = [...photos];

        const reordered = arrayMove(
            photos,
            oldIndex,
            newIndex
        );

        setPhotos(reordered);
        setReordering(true);
        setError("");
        setSuccess("");

        try {
            await reorderEventPhotos(
                eventId,
                reordered.map((photo) => photo.id),
                csrfToken
            );

            setSuccess("Photo order updated.");

        } catch (err) {

            setPhotos(previousPhotos);

            setError(
                err.message || "Unable to reorder photos."
            );

        } finally {

            setReordering(false);
        }
    };

    // =====================================
    // RENDER
    // =====================================

    return (
        <Box>

            {/* =====================================
                HEADER
            ===================================== */}

            <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                    mb: 3,
                    alignItems: { sm: "center" },
                    justifyContent: "space-between",
                }}
            >
                <Stack
                    direction="row"
                    sx={{ alignItems: "center" }}
                    spacing={2}
                >
                    <IconButton
                        onClick={onBack}
                        aria-label="Go back"
                        disabled={busy}
                    >
                        <FontAwesomeIcon icon={faArrowLeft} />
                    </IconButton>

                    <Box>
                        <Typography variant="h5" fontWeight={700}>
                            Event photos
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            {eventTitle}
                        </Typography>
                    </Box>
                </Stack>

                <Button
                    variant="contained"
                    startIcon={
                        <FontAwesomeIcon icon={faCloudArrowUp} />
                    }
                    onClick={() => fileInputRef.current?.click()}
                    disabled={busy || loading}
                >
                    Select photos
                </Button>
            </Stack>

            {/* =====================================
                ALERTS
            ===================================== */}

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

            {/* =====================================
                FILE INPUT
            ===================================== */}

            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                onChange={handleFileSelection}
            />

            {/* =====================================
                SELECTED PHOTOS
            ===================================== */}

            {selectedFiles.length > 0 && (
                <Card
                    variant="outlined"
                    sx={{
                        mb: 3,
                        borderRadius: 2,
                    }}
                >
                    <CardContent>

                        <Stack
                            direction="row"
                            sx={{
                                alignItems: "center",
                                justifyContent: "space-between",
                                mb: 2,
                            }}
                        >
                            <Box>
                                <Typography fontWeight={700}>
                                    Selected photos
                                </Typography>

                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                >
                                    {selectedFiles.length} image(s) ready to upload
                                </Typography>
                            </Box>

                            <Button
                                variant="contained"
                                onClick={handleUpload}
                                disabled={busy || loading}
                                startIcon={
                                    uploading ? (
                                        <CircularProgress
                                            size={16}
                                            color="inherit"
                                        />
                                    ) : (
                                        <FontAwesomeIcon icon={faCloudArrowUp} />
                                    )
                                }
                            >
                                {uploading ? "Uploading..." : "Upload photos"}
                            </Button>
                        </Stack>

                        <Grid container spacing={2}>
                            {previews.map((preview, index) => (
                                <Grid
                                    key={`${selectedFiles[index]?.name}-${index}`}
                                    size={{
                                        xs: 6,
                                        sm: 4,
                                        md: 3,
                                        lg: 2,
                                    }}
                                >
                                    <Box
                                        sx={{
                                            position: "relative",
                                            aspectRatio: "1",
                                            borderRadius: 2,
                                            overflow: "hidden",
                                            bgcolor: "grey.100",
                                        }}
                                    >
                                        <Box
                                            component="img"
                                            src={preview}
                                            alt={
                                                selectedFiles[index]?.name ||
                                                "Selected image"
                                            }
                                            sx={{
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "cover",
                                            }}
                                        />

                                        <IconButton
                                            size="small"
                                            onClick={() =>
                                                removeSelectedFile(index)
                                            }
                                            disabled={uploading}
                                            aria-label="Remove selected photo"
                                            sx={{
                                                position: "absolute",
                                                top: 5,
                                                right: 5,
                                                bgcolor: "white",
                                            }}
                                        >
                                            <FontAwesomeIcon icon={faXmark} />
                                        </IconButton>
                                    </Box>

                                    <Typography
                                        variant="caption"
                                        noWrap
                                        display="block"
                                        mt={0.5}
                                    >
                                        {selectedFiles[index]?.name}
                                    </Typography>
                                </Grid>
                            ))}
                        </Grid>
                    </CardContent>
                </Card>
            )}

            {/* =====================================
                UPLOADED PHOTOS
            ===================================== */}

            <Card
                variant="outlined"
                sx={{ borderRadius: 2 }}
            >
                <CardContent>

                    <Stack
                        direction="row"
                        sx={{
                            alignItems: "center",
                            justifyContent: "space-between",
                            mb: 2,
                        }}
                    >
                        <Stack
                            direction="row"
                            sx={{ alignItems: "center" }}
                            spacing={1}
                        >
                            <FontAwesomeIcon icon={faImages} />

                            <Typography fontWeight={700}>
                                Uploaded photos
                            </Typography>
                        </Stack>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            {photos.length} photo(s)
                        </Typography>
                    </Stack>

                    {loading ? (
                        <Box
                            display="flex"
                            justifyContent="center"
                            py={6}
                        >
                            <CircularProgress />
                        </Box>
                    ) : photos.length === 0 ? (
                        <Box
                            textAlign="center"
                            py={7}
                            color="text.secondary"
                        >
                            <FontAwesomeIcon
                                icon={faImage}
                                size="3x"
                            />

                            <Typography
                                fontWeight={600}
                                mt={2}
                            >
                                No photos uploaded yet
                            </Typography>

                            <Typography
                                variant="body2"
                                mb={2}
                            >
                                Select images to add them to this event.
                            </Typography>

                            <Button
                                variant="outlined"
                                onClick={() =>
                                    fileInputRef.current?.click()
                                }
                            >
                                Select photos
                            </Button>
                        </Box>
                    ) : (
                        <>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                display="block"
                                mb={2}
                            >
                                Drag the grip icon to change the display order.
                                {reordering && " Saving new order..."}
                            </Typography>

                            <DndContext
                                sensors={sensors}
                                collisionDetection={closestCenter}
                                onDragEnd={handleDragEnd}
                            >
                                <SortableContext
                                    items={photos.map((photo) =>
                                        String(photo.id)
                                    )}
                                    strategy={rectSortingStrategy}
                                >
                                    <Grid container spacing={2}>
                                        {photos.map((photo) => (
                                            <Grid
                                                key={photo.id}
                                                size={{
                                                    xs: 12,
                                                    sm: 6,
                                                    md: 4,
                                                    lg: 3,
                                                }}
                                            >
                                                <SortablePhoto
                                                    photo={photo}
                                                    onEdit={openEditDialog}
                                                    onDelete={openDeleteDialog}
                                                    disabled={busy || loading}
                                                />
                                            </Grid>
                                        ))}
                                    </Grid>
                                </SortableContext>
                            </DndContext>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* =====================================
                EDIT PHOTO DIALOG
            ===================================== */}

            <Dialog
                open={editOpen}
                onClose={() => !saving && setEditOpen(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>
                    Edit photo details
                </DialogTitle>

                <DialogContent>
                    <Stack spacing={2} mt={1}>

                        <TextField
                            label="Caption"
                            fullWidth
                            value={editForm.caption}
                            onChange={(event) =>
                                setEditForm((previous) => ({
                                    ...previous,
                                    caption: event.target.value,
                                }))
                            }
                            slotProps={{
                                htmlInput: {
                                    maxLength: MAX_TEXT_LENGTH,
                                },
                            }}
                        />

                        <TextField
                            label="Alternative text"
                            fullWidth
                            value={editForm.alt_text}
                            onChange={(event) =>
                                setEditForm((previous) => ({
                                    ...previous,
                                    alt_text: event.target.value,
                                }))
                            }
                            slotProps={{
                                htmlInput: {
                                    maxLength: MAX_TEXT_LENGTH,
                                },
                            }}
                            helperText="Describe the image for accessibility."
                        />

                    </Stack>
                </DialogContent>

                <DialogActions>
                    <Button
                        onClick={() => setEditOpen(false)}
                        disabled={saving}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        onClick={handleUpdatePhoto}
                        disabled={saving}
                        startIcon={
                            <FontAwesomeIcon icon={faSave} />
                        }
                    >
                        {saving ? "Saving..." : "Save changes"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* =====================================
                DELETE CONFIRMATION
            ===================================== */}

            <Dialog
                open={deleteOpen}
                onClose={() => !deleting && setDeleteOpen(false)}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle>
                    Delete photo?
                </DialogTitle>

                <DialogContent>
                    <Typography variant="body2">
                        This photo will be permanently deleted.
                        This action cannot be undone.
                    </Typography>
                </DialogContent>

                <DialogActions>
                    <Button
                        onClick={() => setDeleteOpen(false)}
                        disabled={deleting}
                    >
                        Cancel
                    </Button>

                    <Button
                        color="error"
                        variant="contained"
                        onClick={handleDeletePhoto}
                        disabled={deleting}
                    >
                        {deleting ? "Deleting..." : "Delete"}
                    </Button>
                </DialogActions>
            </Dialog>

        </Box>
    );
}
