
const API_URL = "https://fmtcpallimukku.ac.in/api/gallery/photos";

async function request(endpoint, {
    method = "GET",
    data = null,
    csrfToken = null,
    params = null,
} = {}) {
    const headers = {
        Accept: "application/json",
    };

    if (csrfToken) {
        headers["X-CSRF-Token"] = csrfToken;
    }

    const url = new URL(
        `${API_URL}/${endpoint}`,
        window.location.origin
    );

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
                url.searchParams.set(key, value);
            }
        });
    }

    const options = {
        method,
        headers,
        credentials: "include",
        cache: "no-store",
    };

    if (data) {
        const formData = new FormData();

        Object.entries(data).forEach(([key, value]) => {
            if (value === undefined || value === null) return;

            if (Array.isArray(value)) {
                value.forEach((item) => {
                    formData.append(`${key}[]`, item);
                });
            } else {
                formData.append(key, value);
            }
        });

        options.body = formData;
    }

    const response = await fetch(url.toString(), options);

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("Invalid response from server.");
    }

    if (!response.ok || result.status === false) {
        throw new Error(
            result.message || "Something went wrong. Please try again."
        );
    }

    return result;
}

// Get photos belonging to an event
export const getEventPhotos = ({
    event_id,
    page = 1,
    per_page = 30,
} = {}) =>
    request("photo_list.php", {
        params: {
            event_id,
            page,
            limit: per_page,
        },
    });


// Upload multiple photos
export const uploadEventPhotos = async ({
    event_id,
    photos,
    captions = [],
    alt_texts = [],
    csrfToken,
}) => {
    if (!photos?.length) {
        throw new Error("Please select at least one photo.");
    }

    if (photos.length > 30) {
        throw new Error("You can upload a maximum of 30 photos at a time.");
    }

    const formData = new FormData();

    formData.append("event_id", event_id);

    photos.forEach((photo) => {
        formData.append("photos[]", photo);
    });

    captions.forEach((caption) => {
        formData.append("captions[]", caption);
    });

    alt_texts.forEach((altText) => {
        formData.append("alt_texts[]", altText);
    });

    const response = await fetch(
        `${API_URL}/photo_upload.php`,
        {
            method: "POST",
            headers: {
                Accept: "application/json",
                ...(csrfToken
                    ? { "X-CSRF-Token": csrfToken }
                    : {}),
            },
            credentials: "include",
            body: formData,
        }
    );

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("Invalid response from server.");
    }

    if (!response.ok || result.status === false) {
        throw new Error(
            result.message || "Photo upload failed."
        );
    }

    return result;
};


// Update photo caption and alt text
export const updateEventPhoto = (data, csrfToken) =>
    request("photo_update.php", {
        method: "POST",
        data,
        csrfToken,
    });

// Delete a photo
export const deleteEventPhoto = (id, csrfToken) =>
    request("photo_delete.php", {
        method: "POST",
        data: { id },
        csrfToken,
    });

// Reorder photos
export const reorderEventPhotos = (
    event_id,
    photoIds,
    csrfToken
) =>
    request("photo_reorder.php", {
        method: "POST",
        data: {
            event_id,
            photo_ids: photoIds,
        },
        csrfToken,
    });
