import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: async ({ queryKey }: { queryKey: readonly unknown[] }) => {
        const url = queryKey[0] as string;
        const token = localStorage.getItem('authToken');

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };

        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(url, {
          headers,
        });

        if (!response.ok) {
          if (response.status === 401) {
            localStorage.removeItem('authToken');
            window.location.href = '/login';
          }
          const errorData = await response.json();
          throw new Error(errorData.message || "Network response was not ok");
        }

        return await response.json();
      },
      retry: (failureCount, error: any) => {
        if (error?.status === 404) return false;
        return failureCount < 2;
      },
      staleTime: 2 * 60 * 1000, // 2 minutes default stale time
      refetchOnWindowFocus: false,
      refetchOnReconnect: false
    },
  },
});

export async function apiRequest(method: string, url: string, body?: any) {
  const token = localStorage.getItem('authToken');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    const errorData = await response.json();
    throw new Error(errorData.message || "Network response was not ok");
  }

  return response;
}