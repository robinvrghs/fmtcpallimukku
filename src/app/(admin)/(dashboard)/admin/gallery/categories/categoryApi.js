
const API_URL = "https://fmtcpallimukku.ac.in/api/gallery/categories";

async function sendRequest(endpoint, {
    method = "GET",
    data = null,
    csrfToken = null,
} = {}) {
    const headers = {
        Accept: "application/json",
    };

    if (csrfToken) {
        headers["X-CSRF-Token"] = csrfToken;
    }

    const options = {
        method,
        credentials: "include",
        headers,
        cache: "no-store",
    };

    if (data) {
        const formData = new FormData();

        Object.entries(data).forEach(([key, value]) => {
            formData.append(key, value ?? "");
        });

        options.body = formData;
    }

    const response = await fetch(
        `${API_URL}/${endpoint}`,
        options
    );

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || result.status !== true) {
        throw new Error(
            result.message || "The request could not be completed."
        );
    }

    return result;
}

// Retrieve all categories for admin
export async function getCategories() {
    return sendRequest("category_admin_list.php");
}

// Add category
export async function addCategory(data, csrfToken) {
    return sendRequest("category_add.php", {
        method: "POST",
        data,
        csrfToken,
    });
}

// Update category
export async function updateCategory(data, csrfToken) {
    return sendRequest("category_update.php", {
        method: "POST",
        data,
        csrfToken,
    });
}

// Delete category
export async function deleteCategory(id, csrfToken) {
    return sendRequest("category_delete.php", {
        method: "POST",
        data: { id },
        csrfToken,
    });
}

// Activate / deactivate category
export async function updateCategoryStatus(
    id,
    isActive,
    csrfToken
) {
    return sendRequest("category_status.php", {
        method: "POST",
        data: {
            id,
            is_active: isActive ? 1 : 0,
        },
        csrfToken,
    });
}
