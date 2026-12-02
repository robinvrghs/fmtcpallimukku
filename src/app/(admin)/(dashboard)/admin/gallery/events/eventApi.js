
const API_URL = "https://fmtcpallimukku.ac.in/api/gallery/events";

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

            if (value instanceof File) {
                formData.append(key, value);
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

// Admin event listing
export const getEvents = ({
    page = 1,
    per_page = 10,
    search = "",
    status = "",
} = {}) =>
    request("event_admin_list.php", {
        params: {
            page,
            per_page,
            search,
            status,
        },
    });

// Add event
export const addEvent = (data, csrfToken) =>
    request("event_add.php", {
        method: "POST",
        data,
        csrfToken,
    });

// Update event
export const updateEvent = (data, csrfToken) =>
    request("event_update.php", {
        method: "POST",
        data,
        csrfToken,
    });

// Delete event
export const deleteEvent = (id, csrfToken) =>
    request("event_delete.php", {
        method: "POST",
        data: { id },
        csrfToken,
    });

// Publish / unpublish event
export const updateEventStatus = (id, is_published, csrfToken) =>
    request("event_status.php", {
        method: "POST",
        data: {
            id,
            is_published: is_published ? 1 : 0,
        },
        csrfToken,
    });

// Mark / unmark featured event
export const updateEventFeatured = (id, is_featured, csrfToken) =>
    request("event_featured.php", {
        method: "POST",
        data: {
            id,
            is_featured: is_featured ? 1 : 0,
        },
        csrfToken,
    });



export const getEventDetails = async (id) => {
    return request("event_admin_details.php", {
        params: { id },
    });
};

