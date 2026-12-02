
'use client';

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';

const API_URL = 'https://fmtcpallimukku.ac.in/api';

const AuthContext = createContext(null);

const isApiSuccess = (response, result) => {
    return response.ok && (
        result.status === true ||
        result.success === true
    );
};

const getPayload = (result) => {
    return result.data ?? result;
};

export const AuthProvider = ({ children }) => {
    const [authenticated, setAuthenticated] = useState(false);
    const [admin, setAdmin] = useState(null);
    const [csrfToken, setCsrfToken] = useState(null);
    const [loading, setLoading] = useState(true);

    const checkAuth = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/auth/check.php`, {
                method: 'GET',
                credentials: 'include',
                cache: 'no-store',
                headers: {
                    Accept: 'application/json',
                },
            });

            const result = await response.json();
            const data = getPayload(result);

            if (
                isApiSuccess(response, result) &&
                data.authenticated === true
            ) {
                setAuthenticated(true);

                setAdmin({
                    id: data.admin_id ?? data.id,
                });

                setCsrfToken(data.csrf_token ?? null);

                return true;
            }

            setAuthenticated(false);
            setAdmin(null);
            setCsrfToken(null);

            return false;

        } catch (error) {
            console.error('Authentication error:', error);

            setAuthenticated(false);
            setAdmin(null);
            setCsrfToken(null);

            return false;

        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/auth/logout.php`, {
                method: 'POST',
                credentials: 'include',
                cache: 'no-store',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-Token': csrfToken || '',
                },
            });

            const result = await response.json();

            if (!isApiSuccess(response, result)) {
                throw new Error(
                    result.message || 'Logout failed'
                );
            }

            setAuthenticated(false);
            setAdmin(null);
            setCsrfToken(null);

            return true;

        } catch (error) {
            console.error('Logout error:', error);
            throw error;
        }
    }, [csrfToken]);

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    return (
        <AuthContext.Provider
            value={{
                authenticated,
                admin,
                csrfToken,
                loading,
                checkAuth,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth must be used inside AuthProvider'
        );
    }

    return context;
};
